import Link from 'next/link';
import {
  listPosts,
  getAnnouncement,
  getTotalVacancy,
} from '@/lib/prebd';
import { getFeed } from '@/lib/fallback';
import {
  AppHeader,
  AppFooter,
  BottomNav,
  FeedCard,
  PostMeta,
  Thumb,
  postHref,
} from './components';

export const dynamic = 'force-dynamic';

const bnNum = (n) =>
  n === null || n === undefined ? '' : Number(n).toLocaleString('bn-BD');

async function safe(promise, fallback) {
  try {
    return await promise;
  } catch (err) {
    return { ...fallback, __error: err.message };
  }
}

export default async function Home({ searchParams }) {
  const search = searchParams?.search || '';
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
  const [featured, ...rest] = posts;
  const announcementText =
    ann.announcement?.announcement_title || ann.announcement?.title || null;
  const totalVacancy =
    typeof vac.totalVacancy === 'number'
      ? vac.totalVacancy
      : vac.totalVacancy?.total ?? vac.totalVacancy?.count ?? null;
  const hasMore = !search && posts.length >= count && count < 100;
  const moreHref = `/?feed=${feed.key}&count=${count + 20}`;

  return (
    <>
      <AppHeader activeFeed={feed.key} search={search} />

      <main className="wrap feed-main">
        {announcementText && (
          <div className="ticker" role="note">
            <b>জরুরি নোটিস</b>
            <p>{announcementText}</p>
          </div>
        )}

        <div className="section-head feed-head">
          <h2>
            {search ? `“${search}” — অনুসন্ধানের ফলাফল` : `${feed.label} ফিড`}
          </h2>
          {totalVacancy !== null && (
            <span className="vacancy-pill">
              মোট শূন্য পদ: {bnNum(totalVacancy)}
            </span>
          )}
        </div>

        {posts.length ? (
          <>
            {featured && (
              <article className="hero-main feed-hero">
                <Link href={postHref(featured)}>
                  <Thumb post={featured} eager />
                </Link>
                <div className="body">
                  <span className="kicker">{search ? 'সেরা ফলাফল' : 'প্রধান খবর'}</span>
                  <h2>
                    <Link href={postHref(featured)}>{featured.title}</Link>
                  </h2>
                  {featured.excerpt && (
                    <p className="excerpt">{featured.excerpt}</p>
                  )}
                  <PostMeta post={featured} />
                </div>
              </article>
            )}

            <div className="feed-list">
              {rest.map((post) => (
                <FeedCard key={post.id} post={post} />
              ))}
            </div>

            {hasMore && (
              <div className="load-more">
                <Link href={moreHref}>আরও দেখুন ↓</Link>
              </div>
            )}
          </>
        ) : (
          <div className="empty">
            <b>
              {search
                ? 'কোনো ফলাফল পাওয়া যায়নি'
                : 'এই ফিডে এখন কোনো খবর নেই'}
            </b>
            {result.__error
              ? 'তথ্যসূত্র থেকে এই মুহূর্তে খবর আনা যাচ্ছে না। কিছুক্ষণ পর আবার চেষ্টা করুন।'
              : 'অন্য ফিড বা অন্য শব্দ দিয়ে আবার দেখুন।'}
            <div style={{ marginTop: 16 }}>
              <Link href="/" className="back">
                ← সর্বশেষ ফিডে ফিরুন
              </Link>
            </div>
          </div>
        )}
      </main>

      <AppFooter />
      <BottomNav activeFeed={feed.key} />
    </>
  );
}
