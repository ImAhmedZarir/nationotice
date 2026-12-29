// Server-side client for the prebd.com WordPress REST API.
//
// The prebd.com WordPress REST API is publicly accessible without a key
// (verified 2026-12-27: posts, announcement, total-vacancy, app-version
// all return 200 unauthenticated), so the wrapper runs in public mode by
// default. An API key is OPTIONAL: if PREBD_API_KEY (or API_KEY alias) is
// set in the environment it is sent as the X-API-KEY header. No key is
// hardcoded, extracted, or logged anywhere in this codebase.
//
// Upstream contract (from /rea research of com.careerguidebd.jobcircular):
//   GET {base}/wp-json/wp/v2/posts            (per_page, page, _embed,
//                                              sticky, categories,
//                                              categories_exclude, search,
//                                              meta_key/meta_value)
//   GET {base}/wp-json/wp/v2/posts/{id}
//   GET {base}/wp-json/wp/v2/categories
//   GET {base}/wp-json/custom/v1/announcement
//   GET {base}/wp-json/custom/v1/total-vacancy
// Auth: none required (public). Optional X-API-KEY header if env key set.

import { listFallbackPosts, listFeedPosts, proxiedImage } from './fallback';
import { extractDeadlineFromText, extractExamDateFromText } from './dates';

export { FEEDS, getFeed } from './fallback';

const DEFAULT_BASE_URL = 'https://prebd.com';
const DEFAULT_TIMEOUT_MS = 15000;
const DEFAULT_REVALIDATE_SECONDS = 600; // 10 min cache

export function getApiKey() {
  return process.env.PREBD_API_KEY || process.env.API_KEY || '';
}

export function getBaseUrl() {
  return (process.env.PREBD_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, '');
}

export function hasApiKey() {
  return Boolean(getApiKey());
}

export function getMode() {
  return hasApiKey() ? 'key' : 'public';
}

// Public mode needs no key, so the wrapper is always usable.
export function isConfigured() {
  return true;
}

function parseIdList(value) {
  if (!value) return [];
  return value
    .split(',')
    .map((part) => part.trim())
    .filter((part) => /^\d+$/.test(part));
}

// Category IDs are configurable via env; verify against GET /api/categories
// (public, no key needed) and update defaults / env values as needed.
export function getNoticeCategoryIds() {
  return parseIdList(process.env.NOTICE_CATEGORY_IDS);
}

export function getNewsCategoryIds() {
  // 188 was observed in the app as a special list; label unverified.
  return parseIdList(process.env.NEWS_CATEGORY_IDS || '188');
}

export class UpstreamError extends Error {
  constructor(message, { status = 502, code = 'upstream_error' } = {}) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function prebdFetch(path, params = {}) {
  const apiKey = getApiKey();

  const url = new URL(`${getBaseUrl()}${path}`);
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    url.searchParams.set(key, String(value));
  }

  const timeoutMs =
    Number(process.env.PREBD_TIMEOUT_MS) || DEFAULT_TIMEOUT_MS;
  const revalidate =
    Number(process.env.PREBD_REVALIDATE_SECONDS) ||
    DEFAULT_REVALIDATE_SECONDS;

  let res;
  try {
    res = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'NationalNotice/1.0 (+https://nationotice.byzar.cyou)',
        ...(apiKey ? { 'X-API-KEY': apiKey } : {}),
      },
      signal: AbortSignal.timeout(timeoutMs),
      // Next.js data cache; ignored outside Next.
      next: { revalidate },
    });
  } catch (err) {
    if (err && (err.name === 'TimeoutError' || err.name === 'AbortError')) {
      throw new UpstreamError('Upstream request timed out', {
        status: 504,
        code: 'upstream_timeout',
      });
    }
    throw new UpstreamError(`Upstream request failed: ${err.message}`, {
      status: 502,
      code: 'upstream_unreachable',
    });
  }

  const contentType = res.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');

  if (!res.ok || !isJson) {
    // Cloudflare challenge pages come back as HTML, typically 403.
    if (res.status === 403 && !isJson) {
      throw new UpstreamError(
        'Upstream blocked the request (Cloudflare challenge). ' +
          'The server IP may be challenged; retry later or set PREBD_API_KEY/API_KEY if you have a legit key.',
        { status: 502, code: 'upstream_blocked' }
      );
    }
    throw new UpstreamError(`Upstream responded with HTTP ${res.status}`, {
      status: 502,
      code: 'upstream_http_error',
    });
  }

  const data = await res.json();
  return {
    data,
    total: Number(res.headers.get('x-wp-total')) || null,
    totalPages: Number(res.headers.get('x-wp-totalpages')) || null,
  };
}

function stripHtml(html) {
  if (!html) return '';
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function featuredImage(post) {
  const media = post?._embedded?.['wp:featuredmedia']?.[0];
  if (!media) return null;
  return (
    media.media_details?.sizes?.medium_large?.source_url ||
    media.media_details?.sizes?.large?.source_url ||
    media.source_url ||
    null
  );
}

function embeddedTerms(post, taxonomy) {
  const groups = post?._embedded?.['wp:term'] || [];
  for (const group of groups) {
    if (Array.isArray(group) && group[0]?.taxonomy === taxonomy) {
      return group.map((term) => ({
        id: term.id,
        name: term.name,
        slug: term.slug,
      }));
    }
  }
  return [];
}

export function normalizePost(post, { includeContent = false } = {}) {
  if (!post || typeof post !== 'object') return null;
  const meta = post.meta || {};
  const title = stripHtml(post.title?.rendered || '');
  const excerpt = stripHtml(post.excerpt?.rendered || '');
  const contentHtml = post.content?.rendered || '';
  const searchCorpus = `${title} ${excerpt}${includeContent ? ` ${stripHtml(contentHtml)}` : ''}`;
  const normalized = {
    id: post.id,
    slug: post.slug || null,
    title,
    excerpt,
    date: post.date || null,
    modified: post.modified || null,
    link: post.link || null,
    detailUrl: post.id ? `/post/${post.id}` : null,
    href: post.id ? `/post/${post.id}` : null,
    external: false,
    sticky: Boolean(post.sticky),
    categories: embeddedTerms(post, 'category').length
      ? embeddedTerms(post, 'category')
      : (post.categories || []).map((id) => ({ id })),
    tags: embeddedTerms(post, 'post_tag'),
    featuredImage: proxiedImage(featuredImage(post)),
    deadlineDate:
      meta._deadline_date ||
      post._deadline_date ||
      extractDeadlineFromText(searchCorpus) ||
      null,
    examDate:
      meta._exam_date ||
      post._exam_date ||
      extractExamDateFromText(searchCorpus) ||
      null,
    source: 'prebd.com',
  };
  if (includeContent) {
    normalized.content = contentHtml;
  }
  return normalized;
}

function clampInt(value, fallback, min, max) {
  const num = Number.parseInt(value, 10);
  if (Number.isNaN(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

export async function listPosts({
  page,
  perPage,
  category,
  categoriesExclude,
  search,
  sticky,
  metaKey,
  metaValue,
  raw = false,
  feed,
  count,
} = {}) {
  const safePage = clampInt(page, 1, 1, 10000);
  const safePerPage = clampInt(perPage, 20, 1, 100);
  // App label feeds (bank, teacher, notice, ...) live on the public
  // Blogger label pages; serve them directly as in-app feeds.
  if (feed && !raw && !search) {
    return listFeedPosts(feed, { count: count || safePerPage });
  }
  let result;
  try {
    result = await prebdFetch(
    '/wp-json/wp/v2/posts',
    {
      page: safePage,
      per_page: safePerPage,
      _embed: 'true',
      categories: category,
      categories_exclude: categoriesExclude,
      search,
      sticky: sticky === undefined ? undefined : String(Boolean(sticky)),
      meta_key: metaKey,
        meta_value: metaValue,
      }
    );
  } catch (err) {
    if (raw) throw err;
    // Primary source unreachable/blocked: serve real public fallback
    // content, clearly labeled, instead of an empty error.
    const fallback = await listFallbackPosts({
      perPage: safePerPage,
      search,
    });
    if (fallback.posts.length) return fallback;
    throw err;
  }
  const { data, total, totalPages } = result;
  const posts = Array.isArray(data) ? data : [];
  return {
    page: safePage,
    perPage: safePerPage,
    total,
    totalPages,
    posts: raw ? posts : posts.map((post) => normalizePost(post)),
  };
}

export async function getPost(id, { raw = false } = {}) {
  const safeId = Number.parseInt(id, 10);
  if (Number.isNaN(safeId) || safeId <= 0) {
    throw new UpstreamError('Invalid post id', {
      status: 400,
      code: 'invalid_id',
    });
  }
  const { data } = await prebdFetch(`/wp-json/wp/v2/posts/${safeId}`, {
    _embed: 'true',
  });
  return raw ? data : normalizePost(data, { includeContent: true });
}

export async function listCategories({ page, perPage, exclude } = {}) {
  const safePage = clampInt(page, 1, 1, 1000);
  const safePerPage = clampInt(perPage, 100, 1, 100);
  let result;
  try {
    result = await prebdFetch('/wp-json/wp/v2/categories', {
      page: safePage,
      per_page: safePerPage,
      hide_empty: 'true',
      exclude,
    });
  } catch (err) {
    return {
      page: safePage,
      perPage: safePerPage,
      total: 0,
      totalPages: 0,
      source: 'fallback-blogspot',
      upstreamError: err.message,
      categories: [],
    };
  }
  const { data, total, totalPages } = result;
  const categories = Array.isArray(data) ? data : [];
  return {
    page: safePage,
    perPage: safePerPage,
    total,
    totalPages,
    categories: categories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      description: stripHtml(cat.description || ''),
      count: cat.count ?? null,
      parent: cat.parent ?? 0,
    })),
  };
}

export async function getAnnouncement() {
  try {
    const { data } = await prebdFetch('/wp-json/custom/v1/announcement');
    return { announcement: data ?? null, source: 'prebd.com' };
  } catch (err) {
    return {
      announcement: null,
      source: 'fallback-blogspot',
      upstreamError: err.message,
    };
  }
}

export async function getTotalVacancy() {
  try {
    const { data } = await prebdFetch('/wp-json/custom/v1/total-vacancy');
    return { totalVacancy: data ?? null, source: 'prebd.com' };
  } catch (err) {
    return {
      totalVacancy: null,
      source: 'fallback-blogspot',
      upstreamError: err.message,
    };
  }
}
