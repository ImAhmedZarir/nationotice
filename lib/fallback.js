// Public Blogspot wrapper layer.
//
// The Android app's feeds ultimately come from public Blogger label pages
// (jobcircular / jobpreparation). This module turns those public pages
// into an in-app feed: list pages are parsed from the schema.org
// BlogPosting JSON-LD Blogger embeds, and single posts are fetched and
// sanitized server-side so readers stay inside National Notice — card
// clicks open /post/fb/... internal detail pages, never a redirect to
// the original blog. No key, no bypass: plain public pages, honest UA,
// 10-minute cache, source attribution kept on every post.

import { extractDeadlineFromText, extractExamDateFromText } from './dates';

const HOSTS = {
  jc: 'https://jobcircular.jobalertbd.com',
  jp: 'https://jobpreparation.jobalertbd.com',
};

// Android-app-like feeds. Every label below was verified live
// (2026-12-27) to return BlogPosting entries; Railway and nuinfo
// returned 0 posts and were dropped.
export const FEEDS = [
  { key: 'latest', label: 'সর্বশেষ', host: 'jc', path: '/search/label/zzlatest' },
  { key: 'circular', label: 'সার্কুলার', host: 'jc', path: '/search/label/new' },
  { key: 'notice', label: 'নোটিস', host: 'jc', path: '/search/label/Notice' },
  { key: 'hot', label: 'জনপ্রিয়', host: 'jc', path: '/search/label/hot' },
  { key: 'govt', label: 'সরকারি', host: 'jc', path: '/search/label/govt' },
  { key: 'bank', label: 'ব্যাংক', host: 'jc', path: '/search/label/bank' },
  { key: 'ngo', label: 'এনজিও', host: 'jc', path: '/search/label/ngo' },
  { key: 'teacher', label: 'শিক্ষক', host: 'jc', path: '/search/label/Teacher' },
  { key: 'defense', label: 'প্রতিরক্ষা', host: 'jc', path: '/search/label/Defense' },
  { key: 'health', label: 'স্বাস্থ্য', host: 'jc', path: '/search/label/Health' },
  { key: 'exclusive', label: 'এক্সক্লুসিভ', host: 'jc', path: '/search/label/Exclusive' },
  { key: 'preparation', label: 'প্রস্তুতি', host: 'jp', path: '/' },
];

export function getFeed(key) {
  return FEEDS.find((feed) => feed.key === key) || FEEDS[0];
}

const UA = 'NationalNotice/1.0 (+https://nationotice.byzar.cyou)';

// Serve post images through our own domain so they always load in-app.
export function proxiedImage(src) {
  if (!src || !/^https:\/\//i.test(src)) return src || null;
  return `/api/img?src=${encodeURIComponent(src)}`;
}

async function fetchPublic(url) {
  // Blogger occasionally rate-limits (429) datacenter IPs: retry with
  // backoff, and cache 30 min so repeat views rarely hit upstream.
  let lastError;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const res = await fetch(url, {
        headers: { Accept: 'text/html', 'User-Agent': UA },
        signal: AbortSignal.timeout(15000),
        next: { revalidate: 1800 },
      });
      if (res.ok) return res.text();
      lastError = new Error(`Public source responded HTTP ${res.status}`);
      if (res.status !== 429 && res.status < 500) break;
    } catch (err) {
      lastError = err;
    }
    if (attempt < 2) {
      await new Promise((resolve) =>
        setTimeout(resolve, 1200 * (attempt + 1))
      );
    }
  }
  throw lastError;
}

export function decodeEntities(text) {
  return String(text || '')
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) =>
      String.fromCodePoint(Number.parseInt(hex, 16))
    )
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'");
}

// Map a public post URL to its internal detail path (no redirect).
export function detailUrlFor(sourceUrl) {
  try {
    const url = new URL(sourceUrl);
    const hostKey = Object.entries(HOSTS).find(
      ([, base]) => new URL(base).hostname === url.hostname
    )?.[0];
    if (!hostKey) return null;
    return `/post/fb/${hostKey}${url.pathname}`;
  } catch {
    return null;
  }
}

// Inverse: internal detail segments -> public source URL (allowlisted hosts).
export function sourceUrlForSegments(segments) {
  if (!Array.isArray(segments) || segments.length < 2) return null;
  const [hostKey, ...rest] = segments;
  const base = HOSTS[hostKey];
  if (!base) return null;
  const path = `/${rest.map((s) => encodeURIComponent(decodeURIComponent(s))).join('/')}`;
  if (!/^\/\d{4}\/\d{2}\/[^/]+\.html$/.test(decodeURIComponent(path))) return null;
  return `${base}${path}`;
}

function parseBlogPostings(html, feedLabel) {
  const posts = [];
  const seen = new Set();
  const scriptRe =
    /<script[^>]*type=['"]application\/ld\+json['"][^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = scriptRe.exec(html)) !== null) {
    let data;
    try {
      data = JSON.parse(decodeEntities(match[1]).trim());
    } catch {
      continue;
    }
    if (!data || data['@type'] !== 'BlogPosting') continue;
    const url = data.mainEntityOfPage?.['@id'] || data.url || null;
    const title = decodeEntities(data.headline || '').trim();
    if (!url || !title || seen.has(url)) continue;
    // Blogger home pages embed junk placeholder postings.
    if (/^no title$/i.test(title)) continue;
    const published = Date.parse(data.datePublished || '');
    if (!Number.isNaN(published) && published > Date.now() + 86400000) continue;
    seen.add(url);
    const image =
      typeof data.image === 'string' ? data.image : data.image?.url || null;
    const excerpt = decodeEntities(data.description || '').trim();
    const combinedText = `${title} ${excerpt}`;
    const detailUrl = detailUrlFor(url);
    posts.push({
      id: detailUrl || url,
      slug: null,
      title,
      excerpt,
      date: data.datePublished || null,
      modified: data.dateModified || null,
      link: url,
      detailUrl,
      href: detailUrl || url,
      external: false,
      sticky: false,
      categories: feedLabel ? [{ name: feedLabel }] : [{ name: 'নোটিস' }],
      tags: [],
      featuredImage: proxiedImage(image),
      deadlineDate: extractDeadlineFromText(combinedText),
      examDate: extractExamDateFromText(combinedText),
      source: 'fallback-blogspot',
    });
  }
  return posts;
}

// One app feed (label page). `count` grows via Blogger max-results for
// the "আরও দেখুন" (load more) flow.
export async function listFeedPosts(feedKey, { count = 20 } = {}) {
  const feed = getFeed(feedKey);
  const safeCount = Math.min(100, Math.max(1, Number(count) || 20));
  const fetchCount = Math.min(100, safeCount + 10);
  const url = `${HOSTS[feed.host]}${feed.path}?m=1&max-results=${fetchCount}`;
  const html = await fetchPublic(url);
  const posts = parseBlogPostings(html, feed.label).slice(0, safeCount);
  posts.sort((a, b) =>
    String(b.date || '').localeCompare(String(a.date || ''))
  );
  return {
    feed: feed.key,
    label: feed.label,
    page: 1,
    perPage: safeCount,
    total: posts.length,
    totalPages: 1,
    hasMore: posts.length >= safeCount && safeCount < 100,
    source: 'fallback-blogspot',
    posts,
  };
}

// Internal search across the public blog search page (stays in-app).
export async function searchFallbackPosts(search, { count = 20 } = {}) {
  const safeCount = Math.min(60, Math.max(1, Number(count) || 20));
  const url = `${HOSTS.jc}/search?q=${encodeURIComponent(search)}&m=1&max-results=${safeCount}`;
  const html = await fetchPublic(url);
  const posts = parseBlogPostings(html, 'অনুসন্ধান');
  return {
    page: 1,
    perPage: safeCount,
    total: posts.length,
    totalPages: 1,
    source: 'fallback-blogspot',
    posts,
  };
}

const FALLBACK_PAGES = [
  'https://jobcircular.jobalertbd.com/search/label/Notice?m=1',
  'https://jobcircular.jobalertbd.com/?m=1',
  'https://jobpreparation.jobalertbd.com/?m=1',
];

export async function listFallbackPosts({ perPage = 20, search } = {}) {
  if (search) {
    try {
      const result = await searchFallbackPosts(search, { count: perPage });
      if (result.posts.length) return result;
    } catch {
      // Fall through to label pages + local filter.
    }
  }
  const all = [];
  const seen = new Set();
  for (const pageUrl of FALLBACK_PAGES) {
    try {
      const html = await fetchPublic(pageUrl);
      for (const post of parseBlogPostings(html)) {
        if (seen.has(post.link)) continue;
        seen.add(post.link);
        all.push(post);
      }
    } catch {
      // Try the next public page.
    }
    if (all.length >= perPage && !search) break;
  }
  all.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  const filtered = search
    ? all.filter((post) =>
        `${post.title} ${post.excerpt}`
          .toLowerCase()
          .includes(String(search).toLowerCase())
      )
    : all;
  return {
    page: 1,
    perPage,
    total: filtered.length,
    totalPages: 1,
    source: 'fallback-blogspot',
    posts: filtered.slice(0, perPage),
  };
}

// --- Single post: full text + images, sanitized, rendered in-app ---

function extractPostBody(html) {
  const open = html.match(/<div[^>]*class=['"][^'"]*post-body[^'"]*['"][^>]*>/i);
  if (!open) return '';
  const start = open.index + open[0].length;
  const tagRe = /<(\/?)div\b[^>]*>/gi;
  tagRe.lastIndex = start;
  let depth = 1;
  let match;
  while ((match = tagRe.exec(html)) !== null) {
    depth += match[1] ? -1 : 1;
    if (depth === 0) return html.slice(start, match.index);
  }
  return html.slice(start);
}

const ALLOWED_TAGS = new Set([
  'p', 'br', 'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'u', 's',
  'a', 'img', 'table', 'thead', 'tbody', 'tr', 'td', 'th',
  'h2', 'h3', 'h4', 'blockquote', 'span', 'div', 'figure', 'figcaption',
]);

export function sanitizeArticleHtml(rawHtml) {
  let html = String(rawHtml || '');
  // Cut boilerplate: disclaimer + social promo signature blocks.
  const cutMarkers = [/DISCLAIMER/i, /class=['"][^'"]*mysig/i, /fb\.com\/groups/i];
  for (const marker of cutMarkers) {
    const idx = html.search(marker);
    if (idx > 0) {
      const cutAt = html.lastIndexOf('<', idx);
      html = html.slice(0, cutAt > 0 ? cutAt : idx);
    }
  }
  html = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');

  // Allowlist tags; keep only safe attributes. Internal blog links are
  // rewritten to internal detail pages so reading never leaves the app.
  html = html.replace(/<\/?([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>/g, (full, tag, attrs) => {
    const name = tag.toLowerCase();
    if (!ALLOWED_TAGS.has(name)) return '';
    if (full.startsWith('</')) return `</${name}>`;
    if (name === 'br') return '<br>';
    if (name === 'img') {
      const src = attrs.match(/src=['"]([^'"]+)['"]/i)?.[1];
      if (!src || !/^https:\/\//i.test(src)) return '';
      const alt = attrs.match(/alt=['"]([^'"]*)['"]/i)?.[1] || '';
      return `<img src="${proxiedImage(src)}" alt="${alt.replace(/"/g, '')}" referrerpolicy="no-referrer">`;
    }
    if (name === 'a') {
      const href = attrs.match(/href=['"]([^'"]+)['"]/i)?.[1];
      if (!href) return '<a>';
      const internal = detailUrlFor(decodeEntities(href));
      if (internal) return `<a href="${internal}">`;
      if (/^https:\/\//i.test(href)) {
        return `<a href="${href}" target="_blank" rel="noopener noreferrer">`;
      }
      return '<a>';
    }
    return `<${name}>`;
  });

  // Drop empty spacer paragraphs.
  html = html.replace(/<p>(\s|&nbsp;|<br>)*<\/p>/gi, '');
  return html.trim();
}

function stripToText(html) {
  return decodeEntities(String(html || '').replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

export async function getFallbackPost(sourceUrl) {
  const html = await fetchPublic(`${sourceUrl}?m=1`);
  const [meta] = parseBlogPostings(html);
  const bodyHtml = sanitizeArticleHtml(extractPostBody(html));
  const images = [
    ...bodyHtml.matchAll(/<img[^>]+src="([^"]+)"/g),
  ].map((m) => m[1]);
  const title =
    meta?.title ||
    stripToText(
      html.match(/<h3[^>]*class=['"][^'"]*post-title[^'"]*['"][^>]*>([\s\S]*?)<\/h3>/i)?.[1] || ''
    );
  if (!title && !bodyHtml) {
    throw new Error('Post content could not be parsed from the public page');
  }
  const plainText = stripToText(bodyHtml);
  const fullText = `${title} ${meta?.excerpt || ''} ${plainText}`;
  return {
    id: detailUrlFor(sourceUrl) || sourceUrl,
    title,
    excerpt: meta?.excerpt || plainText.slice(0, 240),
    date: meta?.date || null,
    modified: meta?.modified || null,
    link: sourceUrl,
    detailUrl: detailUrlFor(sourceUrl),
    featuredImage: meta?.featuredImage || proxiedImage(images[0]) || null,
    images,
    content: bodyHtml,
    text: plainText,
    deadlineDate: extractDeadlineFromText(fullText),
    examDate: extractExamDateFromText(fullText),
    categories: meta?.categories || [],
    source: 'fallback-blogspot',
  };
}
