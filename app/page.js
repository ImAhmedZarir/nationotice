import Link from 'next/link';
import {
  listPosts,
  listCategories,
  getAnnouncement,
  getTotalVacancy,
  getNoticeCategoryIds,
  getNewsCategoryIds,
} from '@/lib/prebd';

export const dynamic = 'force-dynamic';

const bnNum = (n) =>
  n === null || n === undefined ? '' : Number(n).toLocaleString('bn-BD');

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

async function safe(promise, fallback) {
  try {
    return await promise;
  } catch (err) {
    return { ...fallback, __error: err.message };
  }
}

function PostMeta({ post }) {
  return (
    <div className="meta">
      {post.date && <span>{fmtDate(post.date)}</span>}
      {post.categories?.[0]?.name && (
        <span className="badge">{post.categories[0].name}</span>
      )}
      {post.deadlineDate && (
        <span className="badge deadline">
          শেষ তারিখ: {fmtDate(post.deadlineDate)}
        </span>
      )}
      {post.examDate && (
        <span className="badge">পরীক্ষা: {fmtDate(post.examDate)}</span>
      )}
      {post.source === 'fallback-blogspot' && (
        <span className="badge">বিকল্প সূত্র</span>
      )}
    </div>
  );
}

function Thumb({ post }) {
  return post.featuredImage ? (
    <img src={post.featuredImage} alt="" loading="lazy" referrerPolicy="no-referrer" />
  ) : (
    <div className="noimg" aria-hidden="true">
      National Notice
    </div>
  );
}

function postHref(post) {
  return post.href || `/post/${post.id}`;
}

function Card({ post }) {
  return (
    <article className="card">
      <Link href={postHref(post)} aria-label={post.title} {...(post.external ? { target: '_blank', rel: 'noreferrer' } : {})}>
        <Thumb post={post} />
      </Link>
      <div className="body">
        <h3>
          <Link href={postHref(post)} {...(post.external ? { target: '_blank', rel: 'noreferrer' } : {})}>{post.title}</Link>
        </h3>
        {post.excerpt && <p className="excerpt">{post.excerpt}</p>}
        <PostMeta post={post} />
      </div>
    </article>
  );
}

function Empty({ title, text }) {
  return (
    <div className="empty">
      <b>{title}</b>
      {text}
    </div>
  );
}

export default async function Home({ searchParams }) {
  const search = searchParams?.search || '';
  const category = searchParams?.category || '';

  let circulars = [];
  let notices = [];
  let news = [];
  let categories = [];
  let announcement = null;
  let totalVacancy = null;

  let upstreamError = null;
  {
    const noticeIds = getNoticeCategoryIds();
    const newsIds = getNewsCategoryIds();
    const [circ, notc, nws, cats, ann, vac] = await Promise.all([
      safe(
        listPosts({
          perPage: 13,
          search: search || undefined,
          category: category || undefined,
        }),
        { posts: [] }
      ),
      safe(
        noticeIds.length
          ? listPosts({ perPage: 6, category: noticeIds.join(',') })
          : listPosts({ perPage: 6, sticky: true, categoriesExclude: '1,186' }),
        { posts: [] }
      ),
      safe(
        listPosts({
          perPage: 6,
          category: newsIds.length ? newsIds.join(',') : undefined,
        }),
        { posts: [] }
      ),
      safe(listCategories({ perPage: 24 }), { categories: [] }),
      safe(getAnnouncement(), { announcement: null }),
      safe(getTotalVacancy(), { totalVacancy: null }),
    ]);
    circulars = circ.posts || [];
    upstreamError = circ.__error || null;
    notices = notc.posts || [];
    news = nws.posts || [];
    categories = cats.categories || [];
    announcement = ann.announcement;
    totalVacancy =
      typeof vac.totalVacancy === 'number'
        ? vac.totalVacancy
        : vac.totalVacancy?.total ?? vac.totalVacancy?.count ?? null;
  }

  const [featured, ...rest] = circulars;
  const gridPosts = rest.slice(0, 6);
  const sidePosts = (notices.length ? notices : rest.slice(6, 12)).slice(0, 6);
  const announcementText =
    announcement?.announcement_title || announcement?.title || null;
  const today = new Date().toLocaleDateString('bn-BD', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <>
      <div className="topbar">
        <div className="wrap">
          <span>{today} | ঢাকা, বাংলাদেশ</span>
          <span className="live">
            <i />
            সর্বশেষ চাকরির খবর
          </span>
        </div>
      </div>

      <header className="masthead">
        <div className="wrap">
          <Link href="/" className="brand">
            <span className="brand-mark">
              <span>N</span>
            </span>
            <span>
              <h1>
                National <em>Notice</em>
              </h1>
              <p>চাকরির নোটিস, সার্কুলার ও নিউজ — সবার আগে, সঠিকভাবে</p>
            </span>
          </Link>
          <form className="search" action="/" method="get" role="search">
            <input
              type="search"
              name="search"
              placeholder="চাকরি খুঁজুন… যেমন: ব্যাংক, শিক্ষক, পুলিশ"
              defaultValue={search}
              aria-label="চাকরি খুঁজুন"
            />
            <button type="submit">খুঁজুন</button>
          </form>
        </div>
      </header>

      <nav className="nav" aria-label="প্রধান মেনু">
        <div className="wrap">
          <Link href="/">হোম</Link>
          <Link href="/#circulars">জব সার্কুলার</Link>
          <Link href="/#notices">নোটিস</Link>
          <Link href="/#news">নিউজ</Link>
          <Link href="/#categories">ক্যাটাগরি</Link>
          <Link href="/api/health">API</Link>
        </div>
      </nav>

      <main className="wrap">
        {announcementText && (
          <div className="ticker" role="note">
            <b>জরুরি নোটিস</b>
            <p>{announcementText}</p>
          </div>
        )}

        {upstreamError && !circulars.length && (
          <section className="setup">
            <h2>খবর লোড করা যাচ্ছে না</h2>
            <p>
              তথ্যসূত্রের সার্ভার থেকে এই মুহূর্তে খবর আনা যাচ্ছে না।
              কিছুক্ষণ পর আবার চেষ্টা করুন।
            </p>
          </section>
        )}

        {search && (
          <section className="section">
            <div className="section-head">
              <h2>“{search}” — অনুসন্ধানের ফলাফল</h2>
              <Link href="/">সব দেখুন</Link>
            </div>
            {circulars.length ? (
              <div className="grid">
                {circulars.map((post) => (
                  <Card key={post.id} post={post} />
                ))}
              </div>
            ) : (
              <Empty
                title="কোনো ফলাফল পাওয়া যায়নি"
                text="অন্য শব্দ দিয়ে আবার খুঁজে দেখুন।"
              />
            )}
          </section>
        )}

        {!search && (
          <>
            <section className="hero" aria-label="প্রধান খবর">
              {featured ? (
                <article className="hero-main">
                  <Link href={postHref(featured)} {...(featured.external ? { target: '_blank', rel: 'noreferrer' } : {})}>
                    <Thumb post={featured} />
                  </Link>
                  <div className="body">
                    <span className="kicker">প্রধান সার্কুলার</span>
                    <h2>
                      <Link href={postHref(featured)} {...(featured.external ? { target: '_blank', rel: 'noreferrer' } : {})}>
                        {featured.title}
                      </Link>
                    </h2>
                    {featured.excerpt && (
                      <p className="excerpt">{featured.excerpt}</p>
                    )}
                    <PostMeta post={featured} />
                  </div>
                </article>
              ) : (
                <div className="hero-main">
                  <div className="noimg" style={{ height: 340 }}>
                    National Notice
                  </div>
                  <div className="body">
                    <span className="kicker">প্রধান সার্কুলার</span>
                    <h2>সর্বশেষ সরকারি ও বেসরকারি চাকরির সার্কুলার</h2>
                    <p className="excerpt">
                      ব্যাংক, শিক্ষক, পুলিশ, রেলওয়ে, স্বাস্থ্য ও এনজিওসহ
                      সব ধরনের চাকরির খবর এক জায়গায় — আবেদনের শেষ তারিখ ও
                      পরীক্ষার তারিখসহ।
                    </p>
                  </div>
                </div>
              )}

              <aside className="side" id="notices">
                <h2>সর্বশেষ নোটিস</h2>
                {sidePosts.length ? (
                  <ul>
                    {sidePosts.map((post) => (
                      <li key={post.id}>
                        <h3>
                          <Link href={postHref(post)} {...(post.external ? { target: '_blank', rel: 'noreferrer' } : {})}>{post.title}</Link>
                        </h3>
                        <PostMeta post={post} />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="excerpt" style={{ marginTop: 14 }}>
                    সর্বশেষ নোটিসগুলো শীঘ্রই এখানে দেখা যাবে।
                  </p>
                )}
              </aside>
            </section>

            <section className="section" id="circulars">
              <div className="section-head">
                <h2>সর্বশেষ জব সার্কুলার</h2>
                <Link href="/api/circulars">API দেখুন →</Link>
              </div>
              {gridPosts.length ? (
                <div className="grid">
                  {gridPosts.map((post) => (
                    <Card key={post.id} post={post} />
                  ))}
                </div>
              ) : (
                <Empty
                  title="সার্কুলার শীঘ্রই আসছে"
                  text="সর্বশেষ সার্কুলারগুলো ছবি, তারিখ ও আবেদনের শেষ তারিখসহ শীঘ্রই এখানে দেখা যাবে।"
                />
              )}
            </section>

            <div className="two-col section">
              <section id="news" style={{ marginTop: 0 }}>
                <div className="section-head">
                  <h2>চাকরির নিউজ</h2>
                  <Link href="/api/news">API দেখুন →</Link>
                </div>
                {news.length ? (
                  news.map((post) => (
                    <article className="list-item" key={post.id}>
                      <Link href={postHref(post)} {...(post.external ? { target: '_blank', rel: 'noreferrer' } : {})}>
                        <Thumb post={post} />
                      </Link>
                      <div>
                        <h3>
                          <Link href={postHref(post)} {...(post.external ? { target: '_blank', rel: 'noreferrer' } : {})}>{post.title}</Link>
                        </h3>
                        {post.excerpt && (
                          <p className="excerpt">{post.excerpt}</p>
                        )}
                        <PostMeta post={post} />
                      </div>
                    </article>
                  ))
                ) : (
                  <Empty
                    title="নিউজ শীঘ্রই আসছে"
                    text="চাকরি সংক্রান্ত সর্বশেষ খবর এখানে প্রকাশিত হবে।"
                  />
                )}
              </section>

              <aside>
                <div className="section-head">
                  <h2>এক নজরে</h2>
                </div>
                <div className="vacancy">
                  <div className="num">
                    {totalVacancy !== null ? bnNum(totalVacancy) : '—'}
                  </div>
                  <p>মোট শূন্য পদ (লাইভ তথ্য)</p>
                </div>

                <div className="section-head" style={{ marginTop: 30 }}>
                  <h2 id="categories">ক্যাটাগরি</h2>
                </div>
                {categories.length ? (
                  <div className="chips">
                    {categories.map((cat) => (
                      <Link key={cat.id} href={`/?category=${cat.id}`}>
                        {cat.name}
                        {cat.count !== null ? ` (${bnNum(cat.count)})` : ''}
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="chips">
                    {['সরকারি চাকরি', 'ব্যাংক', 'শিক্ষক', 'পুলিশ', 'রেলওয়ে', 'স্বাস্থ্য', 'এনজিও', 'ডিফেন্স'].map(
                      (label) => (
                        <Link key={label} href={`/?search=${encodeURIComponent(label)}`}>
                          {label}
                        </Link>
                      )
                    )}
                  </div>
                )}
              </aside>
            </div>
          </>
        )}
      </main>

      <footer>
        <div className="wrap">
          <div>
            <h3>National Notice</h3>
            <p>
              বাংলাদেশের চাকরির নোটিস, সার্কুলার ও নিউজের নির্ভরযোগ্য
              ঠিকানা। প্রতিটি খবরে আবেদনের শেষ তারিখ ও পরীক্ষার তথ্য
              যাচাই করে প্রকাশ করা হয়।
            </p>
          </div>
          <div>
            <h3>বিভাগ</h3>
            <ul>
              <li>
                <Link href="/#circulars">জব সার্কুলার</Link>
              </li>
              <li>
                <Link href="/#notices">নোটিস</Link>
              </li>
              <li>
                <Link href="/#news">নিউজ</Link>
              </li>
              <li>
                <Link href="/#categories">ক্যাটাগরি</Link>
              </li>
            </ul>
          </div>
          <div>
            <h3>ডেভেলপার API</h3>
            <ul>
              <li>
                <Link href="/api/circulars">/api/circulars</Link>
              </li>
              <li>
                <Link href="/api/notices">/api/notices</Link>
              </li>
              <li>
                <Link href="/api/news">/api/news</Link>
              </li>
              <li>
                <Link href="/api/health">/api/health</Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="copy">
          © {new Date().getFullYear()} National Notice · তথ্যসূত্র:{' '}
          <a href="https://prebd.com" target="_blank" rel="noreferrer">
            prebd.com
          </a>{' '}
          · API: carea / API Anything
        </div>
      </footer>
    </>
  );
}
