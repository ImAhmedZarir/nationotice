import { cache } from 'react';
import {
  getFallbackPost,
  listFeedPosts,
  sourceUrlForSegments,
} from '@/lib/fallback';
import {
  absoluteUrl,
  buildNoticeDescription,
  buildNoticeJsonLd,
  cleanMetaText,
  safeJsonLd,
} from '@/lib/seo';
import {
  SiteTopBar,
  ArticleView,
  SiteFooter,
  BottomNav,
} from '../../../components';

export const dynamic = 'force-dynamic';

const loadFallbackPost = cache(async (segments = []) => {
  const sourceUrl = sourceUrlForSegments(segments);
  if (!sourceUrl) return { post: null, hasError: false };
  try {
    const post = await getFallbackPost(sourceUrl);
    return { post, hasError: false };
  } catch {
    return { post: null, hasError: true };
  }
});

export async function generateMetadata({ params }) {
  const segments = params.path || [];
  const { post } = await loadFallbackPost(segments);
  const path = `/post/fb/${segments.map((s) => encodeURIComponent(s)).join('/')}`;

  if (!post) {
    return {
      title: 'বিজ্ঞপ্তি পাওয়া যায়নি',
      robots: { index: false, follow: true },
    };
  }

  const title = cleanMetaText(post.title, 62);
  const description = buildNoticeDescription(post);
  const canonical = absoluteUrl(post.detailUrl || path);
  const ogImage = post.featuredImage
    ? absoluteUrl(post.featuredImage)
    : absoluteUrl('/opengraph-image');

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: 'article',
      url: canonical,
      title: `${title} | NatioNotice`,
      description,
      siteName: 'NatioNotice',
      publishedTime: post.date || undefined,
      modifiedTime: post.modified || post.date || undefined,
      section: post.categories?.[0]?.name || 'চাকরির বিজ্ঞপ্তি',
      images: [{ url: ogImage, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | NatioNotice`,
      description,
      images: [ogImage],
    },
    robots: { index: true, follow: true },
  };
}

export default async function FallbackPostPage({ params }) {
  const segments = params.path || [];
  const { post, hasError } = await loadFallbackPost(segments);

  let related = [];
  try {
    const latest = await listFeedPosts('latest', { count: 8 });
    related = (latest.posts || [])
      .filter((item) => item.detailUrl !== post?.detailUrl)
      .slice(0, 5);
  } catch {
    related = [];
  }

  const pagePath =
    post?.detailUrl ||
    `/post/fb/${segments.map((s) => encodeURIComponent(s)).join('/')}`;
  const jsonLd = post ? buildNoticeJsonLd(post, pagePath) : [];

  return (
    <>
      {jsonLd.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
        />
      )}
      <SiteTopBar />
      <main className="wrap page-main" id="main-content">
        <ArticleView post={post} related={related} hasError={hasError} />
      </main>
      <SiteFooter />
      <BottomNav />
    </>
  );
}
