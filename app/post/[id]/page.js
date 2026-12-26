import Link from 'next/link';
import { getPost, isConfigured } from '@/lib/prebd';

export const dynamic = 'force-dynamic';

function fmtDate(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString('bn-BD', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default async function PostPage({ params }) {
  let post = null;
  let error = null;
  if (isConfigured()) {
    try {
      post = await getPost(params.id);
    } catch (err) {
      error = err.message;
    }
  }

  return (
    <main className="wrap">
      <article className="article">
        <Link href="/" className="back">
          ← National Notice হোম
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
              <img className="hero-img" src={post.featuredImage} alt="" />
            )}
            <div
              className="content"
              dangerouslySetInnerHTML={{ __html: post.content || '' }}
            />
            {post.link && (
              <p className="meta">
                মূল সূত্র:{' '}
                <a href={post.link} target="_blank" rel="noreferrer">
                  prebd.com
                </a>
              </p>
            )}
          </>
        ) : (
          <>
            <h1 style={{ marginTop: 16 }}>খবরটি এখন পাওয়া যাচ্ছে না</h1>
            <p className="excerpt">
              {isConfigured()
                ? error || 'এই পোস্টটি খুঁজে পাওয়া যায়নি।'
                : 'API এখনো configure করা হয়নি। সার্ভারে PREBD_API_KEY সেট হলেই বিস্তারিত খবর এখানে দেখা যাবে।'}
            </p>
          </>
        )}
      </article>
    </main>
  );
}
