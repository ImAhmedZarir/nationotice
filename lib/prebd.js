// Server-side client for the prebd.com WordPress REST API.
//
// Framing only: the API key is read exclusively from the environment
// (PREBD_API_KEY, or API_KEY as an alias). No key is hardcoded, extracted,
// or logged anywhere in this codebase. Put your own key in .env.local
// (locally) or in your host's env settings (e.g. Vercel) and every
// /api/* wrapper route starts working.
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
// Auth: X-API-KEY request header.

const DEFAULT_BASE_URL = 'https://prebd.com';
const DEFAULT_TIMEOUT_MS = 15000;
const DEFAULT_REVALIDATE_SECONDS = 600; // 10 min cache

export function getApiKey() {
  return process.env.PREBD_API_KEY || process.env.API_KEY || '';
}

export function getBaseUrl() {
  return (process.env.PREBD_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, '');
}

export function isConfigured() {
  return Boolean(getApiKey());
}

function parseIdList(value) {
  if (!value) return [];
  return value
    .split(',')
    .map((part) => part.trim())
    .filter((part) => /^\d+$/.test(part));
}

// Category mapping is not yet verified against the live site, so the IDs
// are configurable via env. TODO(verify): confirm these IDs once a key is
// available (GET /api/categories) and update the defaults / env values.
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

export class NotConfiguredError extends Error {
  constructor() {
    super('API key not configured');
    this.status = 503;
    this.code = 'api_key_not_configured';
  }
}

async function prebdFetch(path, params = {}) {
  const apiKey = getApiKey();
  if (!apiKey) throw new NotConfiguredError();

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
        'X-API-KEY': apiKey,
        Accept: 'application/json',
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
        'Upstream blocked the request (Cloudflare challenge or invalid API key). ' +
          'Check PREBD_API_KEY/API_KEY and that the server IP is allowed.',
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
  const normalized = {
    id: post.id,
    slug: post.slug || null,
    title: stripHtml(post.title?.rendered || ''),
    excerpt: stripHtml(post.excerpt?.rendered || ''),
    date: post.date || null,
    modified: post.modified || null,
    link: post.link || null,
    sticky: Boolean(post.sticky),
    categories: embeddedTerms(post, 'category').length
      ? embeddedTerms(post, 'category')
      : (post.categories || []).map((id) => ({ id })),
    tags: embeddedTerms(post, 'post_tag'),
    featuredImage: featuredImage(post),
    deadlineDate: meta._deadline_date || post._deadline_date || null,
    examDate: meta._exam_date || post._exam_date || null,
    source: 'prebd.com',
  };
  if (includeContent) {
    normalized.content = post.content?.rendered || '';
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
} = {}) {
  const safePage = clampInt(page, 1, 1, 10000);
  const safePerPage = clampInt(perPage, 20, 1, 100);
  const { data, total, totalPages } = await prebdFetch(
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
  const { data, total, totalPages } = await prebdFetch(
    '/wp-json/wp/v2/categories',
    {
      page: safePage,
      per_page: safePerPage,
      hide_empty: 'true',
      exclude,
    }
  );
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
  const { data } = await prebdFetch('/wp-json/custom/v1/announcement');
  return { announcement: data ?? null, source: 'prebd.com' };
}

export async function getTotalVacancy() {
  const { data } = await prebdFetch('/wp-json/custom/v1/total-vacancy');
  return { totalVacancy: data ?? null, source: 'prebd.com' };
}
