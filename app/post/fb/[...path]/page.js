import Link from 'next/link';
import {
  getFallbackPost,
  listFeedPosts,
  sourceUrlForSegments,
} from '@/lib/fallback';
import {
  AppHeader,
  AppFooter,
  BottomNav,
  FeedCard,
  fmtDate,
} from '../../../components';

export const dynamic = 'force-dynamic';

export default async function FallbackPostPage({ params }) {
  const sourceUrl = sourceUrlForSegments(params.path || []);
  let post = null;
  let error = null;
  if (!sourceUrl) {
    error = 'ভুল লিংক।';
  } else {
    try {
      post = await getFallbackPost(sourceUrl);
    } catch (err) {
      error = err.message;
    }
  }

  let related = [];
  try {
    const latest = await listFeedPosts('latest', { count: 8 });
    related = latest.posts
      .filter((item) => item.detailUrl !== post?.detailUrl)
      .slice(0, 5);
  } catch {
    related = [];
  }

  return (
    <>
      <AppHeader />
      <main className="wrap feed-main">
        <article className="article">
          <Link href="/" className="back">
            ← ফিডে ফিরুন
          </Link>
          {post ? (
            <>
              <h1 style={{ marginTop: 16 }}>{post.title}</h1>
              <div className="meta">
                {post.date && <span>{fmtDate(post.date)}</span>}
                {post.categories?.[0]?.name && (
                  <span className="badge">{post.categories[0].name}</span>
                )}
                <span className="badge">National Notice</span>
              </div>
              {post.featuredImage &&
                !post.images.some((src) =>
                  decodeURIComponent(src).includes(
                    decodeURIComponent(post.featuredImage)
                      .split('/')
                      .pop()
                      .split('?')[0]
                  )
                ) && (
                <img
                  className="hero-img"
                  src={post.featuredImage}
                  alt=""
                  referrerPolicy="no-referrer"
                />
              )}
              <div
                className="content"
                dangerouslySetInnerHTML={{ __html: post.content || '' }}
              />
              <p className="source-line">
                সূত্র: Job Circular / Career Guide — তথ্য যাচাই করতে
                সংশ্লিষ্ট প্রতিষ্ঠানের অফিসিয়াল ওয়েবসাইট দেখুন।
              </p>
            </>
          ) : (
            <>
              <h1 style={{ marginTop: 16 }}>খবরটি এখন পাওয়া যাচ্ছে না</h1>
              <p className="excerpt">
                {error || 'এই পোস্টটি খুঁজে পাওয়া যায়নি।'} কিছুক্ষণ পর
                আবার চেষ্টা করুন।
              </p>
              <p style={{ marginTop: 16 }}>
                <Link href="/" className="back">
                  ← সর্বশেষ ফিড দেখুন
                </Link>
              </p>
            </>
          )}
        </article>

        {related.length > 0 && (
          <section className="section">
            <div className="section-head">
              <h2>আরও সর্বশেষ খবর</h2>
              <Link href="/">সব ফিড →</Link>
            </div>
            <div className="feed-list">
              {related.map((item) => (
                <FeedCard key={item.id} post={item} />
              ))}
            </div>
          </section>
        )}
      </main>
      <AppFooter />
      <BottomNav />
    </>
  );
}
