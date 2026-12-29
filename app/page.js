import {
  listPosts,
  getAnnouncement,
  getTotalVacancy,
} from '@/lib/prebd';
import { getFeed } from '@/lib/fallback';
import {
  SiteTopBar,
  Masthead,
  CategoryRail,
  AnnouncementStrip,
  FeedExplorer,
  SiteFooter,
  BottomNav,
} from './components';

export const dynamic = 'force-dynamic';

async function safe(promise, fallback) {
  try {
    return await promise;
  } catch {
    return { ...fallback, __error: true };
  }
}

export default async function Home({ searchParams }) {
  const search = String(searchParams?.search || '').trim();
  const feedKey = searchParams?.feed || 'latest';
  const feed = getFeed(feedKey);
  const count = Math.min(100, Math.max(20, Number(searchParams?.count) || 20));

  const [result, ann, vac] = await Promise.all([
    safe(
      listPosts({
        feed: search ? undefined : feed.key,
        count,
        perPage: count,
        search: search || undefined,
      }),
      { posts: [] }
    ),
    safe(getAnnouncement(), { announcement: null }),
    safe(getTotalVacancy(), { totalVacancy: null }),
  ]);

  const posts = result.posts || [];
  const announcementText =
    ann.announcement?.announcement_title || ann.announcement?.title || null;
  const totalVacancy =
    typeof vac.totalVacancy === 'number'
      ? vac.totalVacancy
      : vac.totalVacancy?.total ?? vac.totalVacancy?.count ?? null;
  const hasMore = !search && posts.length >= count && count < 100;

  return (
    <>
      <SiteTopBar activeFeed={feed.key} search={search} />
      <Masthead
        activeFeed={feed.key}
        search={search}
        totalVacancy={totalVacancy}
      />
      <CategoryRail activeFeed={feed.key} search={search} />

      <main className="wrap page-main" id="main-content">
        <AnnouncementStrip text={announcementText} />
        <FeedExplorer
          posts={posts}
          feedKey={feed.key}
          search={search}
          hasMore={hasMore}
          nextCount={count + 20}
          hasError={Boolean(result.__error)}
        />
      </main>

      <SiteFooter />
      <BottomNav activeFeed={feed.key} />
    </>
  );
}
