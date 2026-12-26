import fetch from 'node-fetch';
import cheerio from 'cheerio';

const BLOG_URLS = [
  'https://jobalertbd.blogspot.com/',
  'https://fearyourcreatorndonotwasteothersright.blogspot.com/',
  'https://jobpreparation.jobalertbd.com/',
  'https://jobcircular.jobalertbd.com/',
  'https://prebd.com/',
];

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
};

async function fetchHTML(url) {
  const res = await fetch(url, { headers: HEADERS, timeout: 30000 });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

function extractPosts($, blogUrl) {
  const posts = [];
  const selectors = [
    'div.post-outer',
    'div.blog-post',
    'article.post',
    'div.post',
    '.post-outer',
    '.blog-post',
    '[class*="post-outer"]',
    '[class*="blog-post"]',
    'div[class*="post"]',
  ];

  let elements = [];
  for (const sel of selectors) {
    elements = $(sel);
    if (elements.length > 0) break;
  }

  elements.each((_, el) => {
    const $el = $(el);
    const titleElem = $el.find('h2.post-title a, h3.post-title a, h2 a, h3 a, .post-title a, a').first();
    const title = titleElem.text().trim();
    const url = titleElem.attr('href') || '';

    const snippetElem = $el.find('.post-snippet, .post-body, p').first();
    const snippet = snippetElem.text().trim().slice(0, 300);

    const imgElem = $el.find('img').first();
    let image = null;
    if (imgElem.length) {
      image = imgElem.attr('src') || imgElem.attr('data-src') || null;
    }

    const dateElem = $el.find('.post-date, .date-header, time').first();
    const date = dateElem.text().trim();

    const labels = [];
    $el.find('.post-labels a, .label a').each((_, le) => {
      labels.push($(le).text().trim());
    });

    if (title || url) {
      posts.push({ title, url, snippet, image, date, labels, blog: blogUrl });
    }
  });

  return posts;
}

export async function crawlBlog(blogUrl) {
  try {
    const html = await fetchHTML(blogUrl);
    const $ = cheerio.load(html);
    const posts = extractPosts($, blogUrl);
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
