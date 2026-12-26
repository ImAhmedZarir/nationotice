// Public Blogspot fallback.
//
// Used only when the prebd.com WP REST fetch fails (e.g. the server IP
// gets a Cloudflare challenge). Parses the schema.org BlogPosting
// JSON-LD that Blogger embeds in its public label pages — real titles,
// dates, descriptions and images, clearly labeled as fallback source.
// No key, no bypass: plain public pages with honest identification.

const FALLBACK_PAGES = [
  'https://jobcircular.jobalertbd.com/search/label/Notice?m=1',
  'https://jobcircular.jobalertbd.com/?m=1',
  'https://jobpreparation.jobalertbd.com/?m=1',
];

function decodeEntities(text) {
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

function parseBlogPostings(html) {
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
    const url =
      data.mainEntityOfPage?.['@id'] || data.url || null;
    const title = decodeEntities(data.headline || '').trim();
    if (!url || !title || seen.has(url)) continue;
    seen.add(url);
    const image =
      typeof data.image === 'string'
        ? data.image
        : data.image?.url || null;
    posts.push({
      id: url,
      slug: null,
      title,
      excerpt: decodeEntities(data.description || '').trim(),
      date: data.datePublished || null,
      modified: data.dateModified || null,
      link: url,
      href: url,
      external: true,
      sticky: false,
      categories: [{ name: 'নোটিস' }],
      tags: [],
      featuredImage: image,
      deadlineDate: null,
      examDate: null,
      source: 'fallback-blogspot',
    });
  }
  return posts;
}

export async function listFallbackPosts({ perPage = 20, search } = {}) {
  const all = [];
  const seen = new Set();
  for (const pageUrl of FALLBACK_PAGES) {
    try {
      const res = await fetch(pageUrl, {
        headers: {
          Accept: 'text/html',
          'User-Agent':
            'NationalNotice/1.0 (+https://nationotice.byzar.cyou)',
        },
        signal: AbortSignal.timeout(15000),
        next: { revalidate: 600 },
      });
      if (!res.ok) continue;
      const html = await res.text();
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
