import {
  getFallbackPost,
  listFeedPosts,
  sourceUrlForSegments,
} from '@/lib/fallback';
import {
  SiteTopBar,
  ArticleView,
  SiteFooter,
  BottomNav,
} from '../../../components';

export const dynamic = 'force-dynamic';

export default async function FallbackPostPage({ params }) {
  const sourceUrl = sourceUrlForSegments(params.path || []);
  let post = null;
  let hasError = false;

  if (!sourceUrl) {
    hasError = false;
  } else {
    try {
      post = await getFallbackPost(sourceUrl);
    } catch {
      hasError = true;
    }
  }

  let related = [];
  try {
    const latest = await listFeedPosts('latest', { count: 8 });
    related = (latest.posts || [])
      .filter((item) => item.detailUrl !== post?.detailUrl)
      .slice(0, 5);
  } catch {
    related = [];
  }

  return (
    <>
      <SiteTopBar />
      <main className="wrap page-main" id="main-content">
        <ArticleView post={post} related={related} hasError={hasError} />
      </main>
      <SiteFooter />
      <BottomNav />
    </>
  );
}
