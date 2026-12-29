import { listPosts } from '@/lib/prebd';
import { FEED_LABELS } from '@/lib/i18n';
import { getSiteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export default async function sitemap() {
  const siteUrl = getSiteUrl();
  const now = new Date();

  const staticEntries = [
    {
      url: siteUrl,
      lastModified: now,
      changeFrequency: 'hourly',
      priority: 1,
    },
    ...Object.keys(FEED_LABELS)
      .filter((key) => key !== 'latest')
      .map((key) => ({
        url: `${siteUrl}/?feed=${key}`,
        lastModified: now,
        changeFrequency: 'hourly',
        priority: 0.85,
      })),
  ];

  const seen = new Set(staticEntries.map((item) => item.url));
  const postEntries = [];

  // Pull recent notices from primary & key feeds so Google discovers posts automatically.
  const feedsToIndex = ['latest', 'circular', 'notice', 'govt', 'bank'];
  const results = await Promise.allSettled(
    feedsToIndex.map((feed) => listPosts({ feed, count: 25, perPage: 25 }))
  );

  for (const res of results) {
    if (res.status !== 'fulfilled') continue;
    for (const post of res.value?.posts || []) {
      const path = post.detailUrl || post.href || (post.id ? `/post/${post.id}` : null);
      if (!path || !path.startsWith('/')) continue;
      const fullUrl = `${siteUrl}${path}`;
      if (seen.has(fullUrl)) continue;
      seen.add(fullUrl);
      const modified = post.modified || post.date;
      const parsedDate = modified ? new Date(modified) : now;
      postEntries.push({
        url: fullUrl,
        lastModified: Number.isNaN(parsedDate.getTime()) ? now : parsedDate,
        changeFrequency: 'daily',
        priority: 0.75,
      });
    }
  }

  return [...staticEntries, ...postEntries];
}
