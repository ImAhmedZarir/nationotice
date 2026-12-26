import { listPosts } from '@/lib/prebd';
import { withApi, optionsResponse, searchParams } from '@/lib/api-response';

// GET /api/feed?feed=bank&count=20 — Android-app-like label feeds.
// Items include detailUrl (internal, no redirect) + source link.
export const GET = withApi(async (request) => {
  const params = searchParams(request);
  return listPosts({
    feed: params.get('feed') || 'latest',
    count: params.get('count'),
    perPage: params.get('per_page') || params.get('count'),
    search: params.get('search'),
  });
});

export const OPTIONS = optionsResponse;
