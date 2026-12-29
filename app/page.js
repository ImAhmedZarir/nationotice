import { cache } from 'react';
import {
  listPosts,
  getAnnouncement,
  getTotalVacancy,
} from '@/lib/prebd';
import { getFeed } from '@/lib/fallback';
import { FEED_LABELS } from '@/lib/i18n';
import { buildFeedJsonLd, cleanMetaText, getSiteUrl, safeJsonLd } from '@/lib/seo';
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

const loadFeedData = cache(async (feedKey, count, search) => {
  try {
    return await listPosts({
      feed: search ? undefined : feedKey,
      count,
      perPage: count,
      search: search || undefined,
    });
  } catch {
    return { posts: [], __error: true };
  }
});

async function safe(promise, fallback) {
  try {
    return await promise;
  } catch {
    return { ...fallback, __error: true };
  }
}

export async function generateMetadata({ searchParams }) {
  const search = String(searchParams?.search || '').trim();
  const feedKey = getFeed(searchParams?.feed || 'latest').key;
  const siteUrl = getSiteUrl();

  if (search) {
    const title = `“${cleanMetaText(search, 38)}” অনুসন্ধানের ফলাফল | NatioNotice`;
    return {
      title: { absolute: title },
      description: cleanMetaText(
        `NatioNotice-এ “${search}” সম্পর্কিত সর্বশেষ সরকারি ও বেসরকারি চাকরির বিজ্ঞপ্তি, নোটিস এবং আবেদনের শেষ তারিখ দেখুন।`,
        158
      ),
      robots: { index: false, follow: true },
      alternates: { canonical: '/' },
    };
  }

  if (feedKey === 'latest') {
    return {
      title: { absolute: 'NatioNotice – চাকরির বিজ্ঞপ্তি, নোটিস ও শেষ তারিখ' },
      alternates: { canonical: siteUrl },
    };
  }

  const bnLabel = FEED_LABELS[feedKey]?.bn || 'বিজ্ঞপ্তি';
  const enLabel = FEED_LABELS[feedKey]?.en || 'Notices';
  const title = `${bnLabel} চাকরির বিজ্ঞপ্তি ও নোটিস (${enLabel}) | NatioNotice`;
  const description = cleanMetaText(
    `বাংলাদেশের সর্বশেষ ${bnLabel} (${enLabel}) চাকরির বিজ্ঞপ্তি, নোটিস, আবেদনের শেষ তারিখ এবং পরীক্ষার সময়সূচি পড়ুন NatioNotice-এ।`,
    158
  );
  const canonical = `${siteUrl}/?feed=${feedKey}`;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    openGraph: {
      type: 'website',
      url: canonical,
      title,
      description,
      siteName: 'NatioNotice',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

export default async function Home({ searchParams }) {
  const search = String(searchParams?.search || '').trim();
  const feedKey = searchParams?.feed || 'latest';
  const feed = getFeed(feedKey);
  const count = Math.min(100, Math.max(20, Number(searchParams?.count) || 20));

  const [result, ann, vac] = await Promise.all([
    loadFeedData(feed.key, count, search),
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
  const feedJsonLd = !search && posts.length > 0
    ? buildFeedJsonLd({ feedKey: feed.key, posts })
    : null;

  return (
    <>
      {feedJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(feedJsonLd) }}
        />
      )}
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
