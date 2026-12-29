import { cache } from 'react';
import { getPost, listPosts } from '@/lib/prebd';
import { sanitizeArticleHtml } from '@/lib/fallback';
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
} from '../../components';

export const dynamic = 'force-dynamic';

const loadPost = cache(async (id) => {
  try {
    const rawPost = await getPost(id);
    if (!rawPost) return { post: null, hasError: false };
    return {
      post: {
        ...rawPost,
        content: sanitizeArticleHtml(rawPost.content || ''),
      },
      hasError: false,
    };
  } catch {
    return { post: null, hasError: true };
  }
});

export async function generateMetadata({ params }) {
  const { post } = await loadPost(params.id);
  const path = `/post/${params.id}`;

  if (!post) {
    return {
      title: 'বিজ্ঞপ্তি পাওয়া যায়নি',
      robots: { index: false, follow: true },
    };
  }

  const title = cleanMetaText(post.title, 62);
  const description = buildNoticeDescription(post);
  const canonical = absoluteUrl(path);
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

export default async function PostPage({ params }) {
  const { post, hasError } = await loadPost(params.id);

  let related = [];
  try {
    const latest = await listPosts({ perPage: 6 });
    related = (latest.posts || [])
      .filter((item) => String(item.id) !== String(post?.id))
      .slice(0, 5);
  } catch {
    related = [];
  }

  const jsonLd = post ? buildNoticeJsonLd(post, `/post/${params.id}`) : [];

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
