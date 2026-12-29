'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FEED_LABELS, TOP_NAV_KEYS } from '@/lib/i18n';
import { getDeadlineInfo } from '@/lib/dates';
import { useLanguage } from './LanguageContext';

const ALL_FEED_KEYS = Object.keys(FEED_LABELS);

export function postHref(post) {
  return post?.detailUrl || post?.href || (post?.id ? `/post/${post.id}` : '/');
}

/* --- Minimal affordance-only SVG icons --- */
function IconSearch({ size = 17 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function IconHome({ size = 19 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
    </svg>
  );
}

function IconDoc({ size = 19 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7z" />
      <path d="M14 2v5h5" />
      <path d="M9 13h6" />
      <path d="M9 17h4" />
    </svg>
  );
}

function IconBell({ size = 19 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8" />
      <path d="M10.3 20a2 2 0 0 0 3.4 0" />
    </svg>
  );
}

function IconBook({ size = 19 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );
}

function IconArrowLeft({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19 12H5" />
      <path d="m12 19-7-7 7-7" />
    </svg>
  );
}

function IconPrinter({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 9V3h12v6" />
      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
      <rect x="6" y="14" width="12" height="7" />
    </svg>
  );
}

function IconCopy({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="9" width="12" height="12" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function IconCheck({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12 5 5L20 7" />
    </svg>
  );
}

function IconExternal({ size = 13 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 4h6v6" />
      <path d="M20 4 10 14" />
      <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </svg>
  );
}

/* --- Resilient Image Thumbnail --- */
export function Thumb({ post, className = '', eager = false, compact = false }) {
  const { catLabel, t } = useLanguage();
  const [failed, setFailed] = useState(false);
  const category = catLabel(post?.categories?.[0]?.name || '');

  if (!post?.featuredImage || failed) {
    return (
      <div className={`thumb-fallback ${compact ? 'thumb-fallback-compact' : ''} ${className}`}>
        <span className="thumb-fallback-cat">
          {category || t.siteName}
        </span>
        {!compact && <span className="thumb-fallback-brand">{t.siteName}</span>}
      </div>
    );
  }

  return (
    <img
      src={post.featuredImage}
      alt={post.title || t.siteName}
      className={`thumb-img ${className}`}
      loading={eager ? 'eager' : 'lazy'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}

/* --- Unboxed Metadata Line --- */
export function MetaLine({ post }) {
  const { fmtDate, catLabel } = useLanguage();
  const category = catLabel(post?.categories?.[0]?.name || '');
  const dateText = post?.date ? fmtDate(post.date, { short: true }) : '';

  return (
    <div className="meta-line">
      {category && <span className="meta-cat">{category}</span>}
      {category && dateText && <span className="meta-sep" aria-hidden="true">·</span>}
      {dateText && <span className="tabular">{dateText}</span>}
    </div>
  );
}

/* --- Explicit Deadline Bar (Rendered on EVERY Post Card) --- */
export function DeadlineBar({ post }) {
  const { lang, t } = useLanguage();
  const info = getDeadlineInfo(post?.deadlineDate, lang);

  return (
    <div className={`deadline-bar status-${info.status}`}>
      <div className="deadline-main">
        <span className="deadline-key">{t.deadlinePrefix}:</span>
        <span className="deadline-val">
          {info.hasDate ? info.formatted : t.noDeadlineNote}
        </span>
      </div>
      {info.hasDate && (
        <span className="deadline-status">{info.shortLabel}</span>
      )}
    </div>
  );
}

/* --- Strict 3-Zone Top Bar --- */
export function SiteTopBar({ activeFeed = 'latest', search = '' }) {
  const { lang, setLang, feedLabel, t } = useLanguage();

  return (
    <>
      <a href="#main-content" className="skip-link">
        {t.skipToContent}
      </a>
      <header className="topbar">
        <div className="wrap topbar-inner">
          <Link href="/" className="brand-wordmark">
            Natio<span>Notice</span>
          </Link>

          <nav className="topbar-nav" aria-label={t.footerCategories}>
            {TOP_NAV_KEYS.map((key) => {
              const isActive = activeFeed === key && !search;
              return (
                <Link
                  key={key}
                  href={key === 'latest' ? '/' : `/?feed=${key}`}
                  className={isActive ? 'active' : ''}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {feedLabel(key)}
                </Link>
              );
            })}
          </nav>

          <div className="topbar-actions">
            <div className="lang-switch" role="group" aria-label={t.toggleLangLabel}>
              <button
                type="button"
                className={`lang-btn ${lang === 'bn' ? 'active' : ''}`}
                onClick={() => setLang('bn')}
                aria-pressed={lang === 'bn'}
              >
                বাংলা
              </button>
              <button
                type="button"
                className={`lang-btn ${lang === 'en' ? 'active' : ''}`}
                onClick={() => setLang('en')}
                aria-pressed={lang === 'en'}
              >
                EN
              </button>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}

/* --- Editorial Masthead with Search --- */
export function Masthead({
  search = '',
  totalVacancy = null,
  activeFeed = 'latest',
  compact = false,
}) {
  const { lang, fmtDate, fmtNum, feedLabel, t } = useLanguage();
  const [query, setQuery] = useState(search);
  const router = useRouter();

  useEffect(() => {
    setQuery(search);
  }, [search]);

  const todayText = fmtDate(new Date().toISOString(), { weekday: true });
  const headingText = search
    ? t.searchResultsTitle(search)
    : compact
      ? t.editionLabel
      : `${feedLabel(activeFeed)} — ${t.editionLabel}`;

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      router.push('/');
      return;
    }
    router.push(`/?search=${encodeURIComponent(trimmed)}`);
  };

  const handleClear = () => {
    setQuery('');
    if (search) router.push('/');
  };

  return (
    <section className="masthead">
      <div className="wrap masthead-inner">
        <div className="masthead-meta-row">
          <div className="masthead-meta-group">
            <span className="tabular" suppressHydrationWarning>{todayText}</span>
            <span className="meta-sep" aria-hidden="true">·</span>
            <span>{t.location}</span>
          </div>
          {totalVacancy !== null && (
            <span className="masthead-vacancy tabular">
              {t.totalVacancy}: {fmtNum(totalVacancy)}
            </span>
          )}
        </div>

        <div className="masthead-main-row">
          <div className="masthead-title-block">
            <h1>{compact ? t.siteName : headingText}</h1>
            <p>{t.tagline}</p>
          </div>

          <form
            className="search-form"
            action="/"
            method="get"
            role="search"
            id="search"
            onSubmit={handleSubmit}
          >
            <div className="search-input-wrap">
              <span className="search-icon">
                <IconSearch />
              </span>
              <input
                type="search"
                name="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                aria-label={t.searchBtn}
              />
              {query && (
                <button
                  type="button"
                  className="search-clear"
                  onClick={handleClear}
                  aria-label={t.clearSearch}
                >
                  {t.clearSearch}
                </button>
              )}
            </div>
            <button type="submit" className="search-submit">
              {t.searchBtn}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

/* --- Horizontal Category Rail --- */
export function CategoryRail({ activeFeed = 'latest', search = '' }) {
  const { feedLabel, t } = useLanguage();

  return (
    <nav className="category-rail" aria-label={t.footerCategories}>
      <div className="wrap category-rail-inner">
        {ALL_FEED_KEYS.map((key) => {
          const isActive = activeFeed === key && !search;
          return (
            <Link
              key={key}
              href={key === 'latest' ? '/' : `/?feed=${key}`}
              className={`cat-tab ${isActive ? 'active' : ''}`}
              aria-current={isActive ? 'page' : undefined}
            >
              {feedLabel(key)}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

/* --- Announcement Banner (No thick left bar!) --- */
export function AnnouncementStrip({ text }) {
  const { t } = useLanguage();
  if (!text) return null;

  return (
    <div className="notice-strip" role="note">
      <span className="notice-strip-label">{t.urgentNotice}</span>
      <p>{text}</p>
    </div>
  );
}

/* --- Secondary Story Card --- */
export function StoryCard({ post }) {
  return (
    <Link href={postHref(post)} className="story-card">
      <div className="thumb-frame story-media">
        <Thumb post={post} />
      </div>
      <div className="story-body">
        <MetaLine post={post} />
        <h3>{post.title}</h3>
        {post.excerpt && <p className="story-excerpt">{post.excerpt}</p>}
        <DeadlineBar post={post} />
      </div>
    </Link>
  );
}

/* --- Formatted Horizontal Notice Row --- */
export function LedgerRow({ post }) {
  const { lang, t } = useLanguage();
  const info = getDeadlineInfo(post?.deadlineDate, lang);

  return (
    <Link href={postHref(post)} className="ledger-row">
      <div className="thumb-frame ledger-thumb">
        <Thumb post={post} compact />
      </div>
      <div className="ledger-main">
        <MetaLine post={post} />
        <h3>{post.title}</h3>
        {post.excerpt && <p className="ledger-excerpt">{post.excerpt}</p>}
      </div>
      <div className={`ledger-deadline status-${info.status}`}>
        <span className="ledger-deadline-label">{t.deadlinePrefix}</span>
        <span className="ledger-deadline-date">
          {info.hasDate ? info.formatted : t.noDeadlineNote}
        </span>
        {info.hasDate && (
          <span className="ledger-deadline-note">{info.shortLabel}</span>
        )}
      </div>
    </Link>
  );
}

/* --- Main Feed Explorer (3-Tier Broadsheet Layout) --- */
export function FeedExplorer({
  posts = [],
  feedKey = 'latest',
  search = '',
  hasMore = false,
  nextCount = 40,
  hasError = false,
}) {
  const { lang, fmtNum, feedLabel, t } = useLanguage();
  const [filterMode, setFilterMode] = useState('all');

  const visiblePosts =
    filterMode === 'deadline'
      ? posts.filter((p) => Boolean(p.deadlineDate))
      : posts;

  const deadlineCount = posts.filter((p) => Boolean(p.deadlineDate)).length;
  const leadPost = visiblePosts[0] || null;
  const quickBoardPosts = visiblePosts.slice(1, 6);
  const highlightPosts = visiblePosts.slice(6, 12);
  const ledgerPosts = visiblePosts.slice(12);
  const moreHref = `/?feed=${feedKey}&count=${nextCount}`;

  return (
    <>
      <div className="section-bar">
        <div className="section-bar-title">
          <h2>
            {search ? t.searchResultsTitle(search) : t.feedHeading(feedLabel(feedKey))}
          </h2>
          {visiblePosts.length > 0 && (
            <span className="section-count tabular">
              {t.postCount(fmtNum(visiblePosts.length))}
            </span>
          )}
        </div>

        {posts.length > 0 && deadlineCount > 0 && (
          <div className="filter-segment" role="group">
            <button
              type="button"
              className={`filter-btn ${filterMode === 'all' ? 'active' : ''}`}
              onClick={() => setFilterMode('all')}
              aria-pressed={filterMode === 'all'}
            >
              {t.filterAll}
            </button>
            <button
              type="button"
              className={`filter-btn ${filterMode === 'deadline' ? 'active' : ''}`}
              onClick={() => setFilterMode('deadline')}
              aria-pressed={filterMode === 'deadline'}
            >
              {t.filterWithDeadline}
            </button>
          </div>
        )}
      </div>

      {visiblePosts.length === 0 ? (
        <div className="state-panel">
          <h3>{search ? t.emptySearchTitle : t.emptyTitle}</h3>
          <p>{hasError ? t.emptyErrorBody : t.emptySearchBody}</p>
          <div className="state-actions">
            <Link href="/" className="btn-primary">
              {t.backToFeed}
            </Link>
            {hasError && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => window.location.reload()}
              >
                {t.retryBtn}
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Tier 1: Dominant Lead Circular + Quick Notice Board */}
          <div className="hero-split">
            {leadPost && (
              <Link href={postHref(leadPost)} className="lead-card">
                <div className="thumb-frame lead-media">
                  <Thumb post={leadPost} eager />
                </div>
                <div className="lead-body">
                  <span className="lead-kicker">
                    {search ? t.searchBestMatch : t.leadKicker}
                  </span>
                  <h3>{leadPost.title}</h3>
                  <MetaLine post={leadPost} />
                  {leadPost.excerpt && (
                    <p className="lead-excerpt">{leadPost.excerpt}</p>
                  )}
                  <DeadlineBar post={leadPost} />
                </div>
              </Link>
            )}

            {quickBoardPosts.length > 0 && (
              <aside className="notice-board" aria-label={t.noticeBoardTitle}>
                <div className="notice-board-head">
                  <h3>{t.noticeBoardTitle}</h3>
                </div>
                <ol className="notice-board-list">
                  {quickBoardPosts.map((item, idx) => {
                    const info = getDeadlineInfo(item.deadlineDate, lang);
                    const numLabel = fmtNum(String(idx + 1).padStart(2, '0'));
                    return (
                      <li key={item.id || idx} className="notice-board-item">
                        <Link href={postHref(item)} className="notice-board-link">
                          <span className="notice-board-idx tabular">
                            {numLabel}.
                          </span>
                          <span className="notice-board-content">
                            <span className="notice-board-title">{item.title}</span>
                            <span className={`notice-board-deadline status-${info.status}`}>
                              {t.deadlinePrefix}:{' '}
                              {info.hasDate
                                ? `${info.formatted} · ${info.shortLabel}`
                                : t.noDeadlineNote}
                            </span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              </aside>
            )}
          </div>

          {/* Tier 2: Featured Circulars Grid */}
          {highlightPosts.length > 0 && (
            <section className="section-block">
              <div className="section-bar">
                <h2>{t.highlightsTitle}</h2>
              </div>
              <div className="highlights-grid">
                {highlightPosts.map((item, idx) => (
                  <StoryCard key={item.id || idx} post={item} />
                ))}
              </div>
            </section>
          )}

          {/* Tier 3: Structured Notice Ledger */}
          {ledgerPosts.length > 0 && (
            <section className="section-block">
              <div className="section-bar">
                <h2>{t.allNoticesTitle}</h2>
              </div>
              <div className="ledger">
                {ledgerPosts.map((item, idx) => (
                  <LedgerRow key={item.id || idx} post={item} />
                ))}
              </div>
            </section>
          )}

          {hasMore && filterMode === 'all' && (
            <div className="load-more-wrap">
              <Link href={moreHref} className="btn-primary">
                {t.loadMore}
              </Link>
            </div>
          )}
        </>
      )}
    </>
  );
}

/* --- Article Detail Reading View (Zero API / Upstream Leaks) --- */
export function ArticleView({ post, related = [], hasError = false }) {
  const { lang, fmtDate, catLabel, t } = useLanguage();
  const [copied, setCopied] = useState(false);

  const deadlineInfo = getDeadlineInfo(post?.deadlineDate, lang);
  const category = catLabel(post?.categories?.[0]?.name || '');
  const showHeroImage =
    post?.featuredImage &&
    !(post.images || []).some((src) => {
      try {
        const heroBase = decodeURIComponent(post.featuredImage).split('/').pop()?.split('?')[0];
        return heroBase && decodeURIComponent(src).includes(heroBase);
      } catch {
        return false;
      }
    });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="article-wrap">
      <div className="article-topbar">
        <Link href="/" className="back-link">
          <IconArrowLeft />
          {t.backToFeed}
        </Link>

        {post && (
          <div className="article-actions">
            <button type="button" className="btn-secondary" onClick={handleCopy}>
              {copied ? <IconCheck /> : <IconCopy />}
              {copied ? t.copiedBtn : t.copyBtn}
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => window.print()}
            >
              <IconPrinter />
              {t.printBtn}
            </button>
          </div>
        )}
      </div>

      <article className="article-sheet">
        {post ? (
          <>
            <header className="article-header">
              <MetaLine post={post} />
              <h1>{post.title}</h1>
            </header>

            <dl className="summary-grid" aria-label={t.summaryHeading}>
              <div className="summary-item">
                <dt>{t.categoryPrefix}</dt>
                <dd>{category || t.siteName}</dd>
              </div>
              {post.date && (
                <div className="summary-item">
                  <dt>{t.publishedPrefix}</dt>
                  <dd>{fmtDate(post.date)}</dd>
                </div>
              )}
              <div
                className={`summary-item ${
                  deadlineInfo.status === 'urgent'
                    ? 'urgent'
                    : deadlineInfo.status === 'open'
                      ? 'open'
                      : ''
                }`}
              >
                <dt>{t.deadlinePrefix}</dt>
                <dd>
                  {deadlineInfo.hasDate
                    ? deadlineInfo.formatted
                    : t.noDeadlineNote}
                  {deadlineInfo.hasDate && (
                    <span className="summary-sub">{deadlineInfo.label}</span>
                  )}
                </dd>
              </div>
              {post.examDate && (
                <div className="summary-item">
                  <dt>{t.examPrefix}</dt>
                  <dd>{fmtDate(post.examDate)}</dd>
                </div>
              )}
            </dl>

            {showHeroImage && (
              <figure className="article-hero-figure">
                <img
                  src={post.featuredImage}
                  alt={post.title}
                  referrerPolicy="no-referrer"
                />
              </figure>
            )}

            <div
              className="article-prose"
              dangerouslySetInnerHTML={{ __html: post.content || '' }}
            />

            <p className="article-note">{t.disclaimerLine}</p>
          </>
        ) : (
          <div className="state-panel" style={{ border: 0, padding: '28px 0' }}>
            <h3>{t.notFoundTitle}</h3>
            <p>{hasError ? t.errorBody : t.notFoundBody}</p>
            <div className="state-actions">
              <Link href="/" className="btn-primary">
                {t.backToFeed}
              </Link>
            </div>
          </div>
        )}
      </article>

      {related.length > 0 && (
        <section className="related-section">
          <div className="section-bar">
            <h2>{t.relatedHeading}</h2>
            <Link href="/" className="back-link">
              {t.viewAllFeed}
            </Link>
          </div>
          <div className="ledger">
            {related.map((item, idx) => (
              <LedgerRow key={item.id || idx} post={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

/* --- Mobile Bottom Navigation --- */
export function BottomNav({ activeFeed = 'latest' }) {
  const { t } = useLanguage();
  const items = [
    { key: 'latest', label: t.navHome, href: '/', icon: <IconHome /> },
    { key: 'circular', label: t.navCircular, href: '/?feed=circular', icon: <IconDoc /> },
    { key: 'notice', label: t.navNotice, href: '/?feed=notice', icon: <IconBell /> },
    { key: 'preparation', label: t.navPrep, href: '/?feed=preparation', icon: <IconBook /> },
    { key: 'search', label: t.navSearch, href: '/#search', icon: <IconSearch size={19} /> },
  ];

  return (
    <nav className="bottom-nav" aria-label={t.siteName}>
      {items.map((item) => (
        <Link
          key={item.key}
          href={item.href}
          className={item.key === activeFeed ? 'active' : ''}
        >
          {item.icon}
          <span>{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}

/* --- Footer (Clean, Zero API Links, Developer Credit Embedded) --- */
export function SiteFooter() {
  const { fmtNum, feedLabel, t } = useLanguage();
  const year = fmtNum(new Date().getFullYear());

  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div>
          <p className="footer-brand">
            Natio<span>Notice</span>
          </p>
          <p className="footer-desc">{t.footerDesc}</p>
        </div>

        <div className="footer-col">
          <h3>{t.footerCategories}</h3>
          <ul>
            {ALL_FEED_KEYS.slice(0, 6).map((key) => (
              <li key={key}>
                <Link href={key === 'latest' ? '/' : `/?feed=${key}`}>
                  {feedLabel(key)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer-col">
          <h3>{t.footerMore}</h3>
          <ul>
            {ALL_FEED_KEYS.slice(6).map((key) => (
              <li key={key}>
                <Link href={`/?feed=${key}`}>{feedLabel(key)}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer-col">
          <h3>{t.footerDevTitle}</h3>
          <p className="footer-dev-name">Ahmed Ishtiaque Zarir</p>
          <p className="footer-dev-role">{t.footerDevRole}</p>
          <a
            href="https://ahmedzarir.dev"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-dev-link"
          >
            ahmedzarir.dev
            <IconExternal />
          </a>
        </div>
      </div>

      <div className="wrap footer-bottom">
        <span>{t.footerCopyright(year)}</span>
        <span>
          {t.footerDevRole}:{' '}
          <a
            href="https://ahmedzarir.dev"
            target="_blank"
            rel="noopener noreferrer"
          >
            Ahmed Ishtiaque Zarir
          </a>
        </span>
      </div>
    </footer>
  );
}
