import { getPost, listPosts } from '@/lib/prebd';
import { sanitizeArticleHtml } from '@/lib/fallback';
import {
  SiteTopBar,
  ArticleView,
  SiteFooter,
  BottomNav,
} from '../../components';

export const dynamic = 'force-dynamic';

export default async function PostPage({ params }) {
  let post = null;
  let hasError = false;
  try {
    const rawPost = await getPost(params.id);
    if (rawPost) {
      post = {
        ...rawPost,
        content: sanitizeArticleHtml(rawPost.content || ''),
      };
    }
  } catch {
    hasError = true;
  }

  let related = [];
  try {
    const latest = await listPosts({ perPage: 6 });
    related = (latest.posts || [])
      .filter((item) => String(item.id) !== String(post?.id))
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
