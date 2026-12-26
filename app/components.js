import Link from 'next/link';
import { FEEDS } from '@/lib/fallback';

export function fmtDate(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString('bn-BD', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function postHref(post) {
  // Always internal — readers never get redirected out of the app.
  return post.detailUrl || post.href || `/post/${post.id}`;
}

export function Thumb({ post, className, eager = false }) {
  return post.featuredImage ? (
    <img
      className={className}
      src={post.featuredImage}
      alt=""
      loading={eager ? "eager" : "lazy"}
      referrerPolicy="no-referrer"
    />
  ) : (
    <div className={`noimg ${className || ''}`} aria-hidden="true">
      National Notice
    </div>
  );
}

export function PostMeta({ post }) {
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
    </div>
  );
}

// App-style feed card: big tap target, thumb + title + date, internal link.
export function FeedCard({ post }) {
  return (
    <article className="feed-card">
      <Link href={postHref(post)} className="feed-card-link" aria-label={post.title}>
        <Thumb post={post} />
        <span className="feed-card-body">
          <h3>{post.title}</h3>
          {post.excerpt && <p className="excerpt">{post.excerpt}</p>}
          <PostMeta post={post} />
        </span>
      </Link>
    </article>
  );
}

export function AppHeader({ activeFeed = 'latest', search = '' }) {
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
              <p>চাকরির নোটিস, সার্কুলার ও নিউজ — সব এক অ্যাপে</p>
            </span>
          </Link>
          <form className="search" action="/" method="get" role="search" id="search">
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

      <nav className="tabs" aria-label="ফিড">
        <div className="wrap tabs-row">
          {FEEDS.map((feed) => (
            <Link
              key={feed.key}
              href={feed.key === 'latest' ? '/' : `/?feed=${feed.key}`}
              className={feed.key === activeFeed && !search ? 'tab active' : 'tab'}
              aria-current={feed.key === activeFeed && !search ? 'page' : undefined}
            >
              {feed.label}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}

export function BottomNav({ activeFeed = 'latest' }) {
  const items = [
    { key: 'latest', label: 'হোম', href: '/', icon: '⌂' },
    { key: 'circular', label: 'সার্কুলার', href: '/?feed=circular', icon: '▤' },
    { key: 'notice', label: 'নোটিস', href: '/?feed=notice', icon: '🔔' },
    { key: 'preparation', label: 'প্রস্তুতি', href: '/?feed=preparation', icon: '✎' },
    { key: 'search', label: 'খুঁজুন', href: '/#search', icon: '⌕' },
  ];
  return (
    <nav className="bottom-nav" aria-label="অ্যাপ মেনু">
      {items.map((item) => (
        <Link
          key={item.key}
          href={item.href}
          className={item.key === activeFeed ? 'active' : ''}
        >
          <span aria-hidden="true">{item.icon}</span>
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

export function AppFooter() {
  return (
    <footer>
      <div className="wrap">
        <div>
          <h3>National Notice</h3>
          <p>
            বাংলাদেশের চাকরির নোটিস, সার্কুলার ও নিউজের নির্ভরযোগ্য ঠিকানা।
            সব খবর অ্যাপের ভিতরেই পড়ুন — ছবি ও পূর্ণ বিবরণসহ।
          </p>
        </div>
        <div>
          <h3>ফিড</h3>
          <ul>
            {FEEDS.slice(0, 6).map((feed) => (
              <li key={feed.key}>
                <Link href={feed.key === 'latest' ? '/' : `/?feed=${feed.key}`}>
                  {feed.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>ডেভেলপার API</h3>
          <ul>
            <li><Link href="/api/feeds">/api/feeds</Link></li>
            <li><Link href="/api/feed?feed=notice">/api/feed</Link></li>
            <li><Link href="/api/circulars">/api/circulars</Link></li>
            <li><Link href="/api/health">/api/health</Link></li>
          </ul>
        </div>
      </div>
      <div className="copy">
        © {new Date().getFullYear()} National Notice · তথ্যসূত্র: prebd.com /
        Job Circular · API: carea / API Anything
      </div>
    </footer>
  );
}
