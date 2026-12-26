import fetch from 'node-fetch';

const BLOG_URLS = [
  'https://jobalertbd.blogspot.com/',
  'https://fearyourcreatorndonotwasteothersright.blogspot.com/',
  'https://jobpreparation.jobalertbd.com/',
  'https://jobcircular.jobalertbd.com/',
  'https://prebd.com/',
];

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.5',
};

async function fetchHTML(url) {
  const res = await fetch(url, { headers: HEADERS, timeout: 30000 });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

function decodeHTMLEntities(text) {
  const entityMap = {
    '&nbsp;': ' ', '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"',
    '&#39;': "'", '&apos;': "'", '&#x27;': "'", '&#x2F;': '/', '&#47;': '/',
  };
  return text
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(parseInt(code, 10)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&([a-zA-Z]+);/g, (_, name) => entityMap[name] || '&' + name + ';');
}

function extractPosts(html, blogUrl) {
  const posts = [];
  const seenUrls = new Set();

  // Blogspot post pattern: links to blog-post_*.html or date-based URLs
  const postLinkRegex = /<a[^>]*href=["']([^"']*(?:blog-post|20\d{2}\/\d{2}\/)[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;

  let match;
  while ((match = postLinkRegex.exec(html)) !== null) {
    const url = match[1];
    const title = decodeHTMLEntities(match[2]
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .trim());

    // Resolve relative URLs
    let resolvedUrl = url;
    if (url && !url.startsWith('http')) {
      try {
        resolvedUrl = new URL(url, blogUrl).href;
      } catch (e) {
        resolvedUrl = url;
      }
    }

    // Skip if no URL, empty title, or already seen
    if (!resolvedUrl || !title || seenUrls.has(resolvedUrl)) continue;
    seenUrls.add(resolvedUrl);

    // Skip non-post links (css, js, images, etc.)
    if (resolvedUrl.includes('.css') || resolvedUrl.includes('.js') || resolvedUrl.includes('.png') || resolvedUrl.includes('.jpg') || resolvedUrl.includes('.svg') || resolvedUrl.includes('.ico')) continue;

    posts.push({
      title: title || 'বिना শিরোনাম',
      url: resolvedUrl,
      snippet: '',
      image: null,
      date: '',
      labels: [],
      blog: blogUrl,
    });
  }

  return posts;
}

export async function crawlBlog(blogUrl) {
  try {
    const html = await fetchHTML(blogUrl);
    const posts = extractPosts(html, blogUrl);
    return {
      blogUrl,
      crawledAt: new Date().toISOString(),
      totalPosts: posts.length,
      posts,
      error: null,
    };
  } catch (err) {
    return {
      blogUrl,
      crawledAt: new Date().toISOString(),
      totalPosts: 0,
      posts: [],
      error: err.message,
    };
  }
}

export async function crawlAllBlogs() {
  const results = {};
  for (const url of BLOG_URLS) {
    const key = new URL(url).hostname;
    results[key] = await crawlBlog(url);
  }
  return results;
}
