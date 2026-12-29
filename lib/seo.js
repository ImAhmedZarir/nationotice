import { FEED_LABELS } from './i18n';
import { formatDateLocalized } from './dates';

const DEFAULT_SITE_URL = 'https://nationotice.byzar.cyou';

export function getSiteUrl() {
  const raw = process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL || '';
  const cleaned = String(raw).trim().replace(/\/+$/, '');
  if (cleaned && !/your-app\.vercel\.app/i.test(cleaned)) {
    return cleaned;
  }
  return DEFAULT_SITE_URL;
}

export function absoluteUrl(path = '/') {
  if (!path) return getSiteUrl();
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${getSiteUrl()}${normalized}`;
}

export function cleanMetaText(text, maxLen = 158) {
  const plain = String(text || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!plain) return '';
  if (plain.length <= maxLen) return plain;
  const sliced = plain.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > maxLen * 0.65 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

export function buildNoticeDescription(post) {
  const base = cleanMetaText(post?.excerpt || post?.text || post?.title || '', 115);
  const parts = [];
  if (base) parts.push(base);
  if (post?.deadlineDate) {
    parts.push(`আবেদনের শেষ তারিখ: ${formatDateLocalized(post.deadlineDate, 'bn')}`);
  }
  if (post?.examDate) {
    parts.push(`পরীক্ষার তারিখ: ${formatDateLocalized(post.examDate, 'bn')}`);
  }
  const combined = parts.join(' | ');
  if (combined.length >= 90) return cleanMetaText(combined, 160);
  return cleanMetaText(
    `${combined} — NatioNotice-এ সম্পূর্ণ চাকরির বিজ্ঞপ্তি, যোগ্যতা ও আবেদনের নিয়ম পড়ুন।`,
    160
  );
}

export function buildWebsiteJsonLd() {
  const siteUrl = getSiteUrl();
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'NatioNotice',
      alternateName: ['ন্যাশনোটিস', 'NatioNotice Bangladesh'],
      url: siteUrl,
      inLanguage: ['bn-BD', 'en'],
      description:
        'বাংলাদেশের সর্বশেষ সরকারি ও বেসরকারি চাকরির বিজ্ঞপ্তি, নোটিস, আবেদনের শেষ তারিখ ও পরীক্ষার সময়সূচি।',
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: `${siteUrl}/?search={search_term_string}`,
        },
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'NatioNotice',
      url: siteUrl,
      logo: `${siteUrl}/icon.svg`,
      founder: {
        '@type': 'Person',
        name: 'Ahmed Ishtiaque Zarir',
        url: 'https://ahmedzarir.dev',
      },
      sameAs: ['https://ahmedzarir.dev'],
    },
  ];
}

export function buildFeedJsonLd({ feedKey = 'latest', posts = [] }) {
  const siteUrl = getSiteUrl();
  const labelBn = FEED_LABELS[feedKey]?.bn || 'সর্বশেষ';
  const labelEn = FEED_LABELS[feedKey]?.en || 'Latest';
  const pageUrl = feedKey === 'latest' ? siteUrl : `${siteUrl}/?feed=${feedKey}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${labelBn} — NatioNotice`,
    alternateName: `${labelEn} Job Circulars & Notices`,
    url: pageUrl,
    inLanguage: 'bn-BD',
    isPartOf: {
      '@type': 'WebSite',
      name: 'NatioNotice',
      url: siteUrl,
    },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: posts.length,
      itemListElement: posts.slice(0, 20).map((post, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: post.title,
        url: absoluteUrl(post.detailUrl || post.href || `/post/${post.id}`),
      })),
    },
  };
}

export function buildNoticeJsonLd(post, pagePath) {
  if (!post) return [];
  const siteUrl = getSiteUrl();
  const pageUrl = absoluteUrl(pagePath);
  const categoryName = post.categories?.[0]?.name || 'চাকরির বিজ্ঞপ্তি';
  const description = buildNoticeDescription(post);
  const imageUrl = post.featuredImage
    ? absoluteUrl(post.featuredImage)
    : `${siteUrl}/opengraph-image`;

  const newsArticle = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: cleanMetaText(post.title, 110),
    description,
    image: [imageUrl],
    datePublished: post.date || undefined,
    dateModified: post.modified || post.date || undefined,
    author: {
      '@type': 'Organization',
      name: 'NatioNotice',
      url: siteUrl,
    },
    publisher: {
      '@type': 'Organization',
      name: 'NatioNotice',
      logo: {
        '@type': 'ImageObject',
        url: `${siteUrl}/icon.svg`,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': pageUrl,
    },
    articleSection: categoryName,
    inLanguage: 'bn-BD',
  };

  const breadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'NatioNotice',
        item: siteUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: categoryName,
        item: `${siteUrl}/?feed=notice`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: cleanMetaText(post.title, 80),
        item: pageUrl,
      },
    ],
  };

  const items = [newsArticle, breadcrumbs];

  // Emit JobPosting schema when a deadline is available so Google Jobs / rich snippets can parse it.
  if (post.deadlineDate && /^\d{4}-\d{2}-\d{2}$/.test(String(post.deadlineDate))) {
    items.push({
      '@context': 'https://schema.org',
      '@type': 'JobPosting',
      title: cleanMetaText(post.title, 100),
      description,
      datePosted: post.date ? String(post.date).slice(0, 10) : undefined,
      validThrough: `${post.deadlineDate}T23:59:59+06:00`,
      employmentType: 'FULL_TIME',
      hiringOrganization: {
        '@type': 'Organization',
        name: categoryName,
        sameAs: siteUrl,
      },
      jobLocation: {
        '@type': 'Place',
        address: {
          '@type': 'PostalAddress',
          addressCountry: 'BD',
          addressLocality: 'Dhaka',
        },
      },
      url: pageUrl,
    });
  }

  return items;
}

export function safeJsonLd(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
