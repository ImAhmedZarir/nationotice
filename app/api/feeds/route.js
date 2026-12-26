import { FEEDS } from '@/lib/fallback';
import { withApi, optionsResponse } from '@/lib/api-response';

// GET /api/feeds — list of in-app feeds (tabs).
export const GET = withApi(async () => ({
  feeds: FEEDS.map(({ key, label }) => ({
    key,
    label,
    url: `/api/feed?feed=${key}`,
  })),
}));

export const OPTIONS = optionsResponse;
