import Link from 'next/link';
import { getPost } from '@/lib/prebd';
import { sanitizeArticleHtml } from '@/lib/fallback';
import {
  AppHeader,
  AppFooter,
  BottomNav,
  fmtDate,
} from '../../components';

export const dynamic = 'force-dynamic';

export default async function PostPage({ params }) {
  let post = null;
  let error = null;
  try {
    post = await getPost(params.id);
  } catch (err) {
    error = err.message;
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
                {post.deadlineDate && (
                  <span className="badge deadline">
                    আবেদনের শেষ তারিখ: {fmtDate(post.deadlineDate)}
                  </span>
                )}
                {post.examDate && (
                  <span className="badge">
                    পরীক্ষা: {fmtDate(post.examDate)}
                  </span>
                )}
              </div>
              {post.featuredImage && (
                <img
                  className="hero-img"
                  src={post.featuredImage}
                  alt=""
                  referrerPolicy="no-referrer"
                />
              )}
              <div
                className="content"
                dangerouslySetInnerHTML={{
                  __html: sanitizeArticleHtml(post.content || ''),
                }}
              />
              <p className="source-line">
                সূত্র: prebd.com — তথ্য যাচাই করতে সংশ্লিষ্ট প্রতিষ্ঠানের
                অফিসিয়াল ওয়েবসাইট দেখুন।
              </p>
            </>
          ) : (
            <>
              <h1 style={{ marginTop: 16 }}>খবরটি এখন পাওয়া যাচ্ছে না</h1>
              <p className="excerpt">
                {error || 'এই পোস্টটি খুঁজে পাওয়া যায়নি।'}
              </p>
              <p style={{ marginTop: 16 }}>
                <Link href="/" className="back">
                  ← সর্বশেষ ফিড দেখুন
                </Link>
              </p>
            </>
          )}
        </article>
      </main>
      <AppFooter />
      <BottomNav />
    </>
  );
}
