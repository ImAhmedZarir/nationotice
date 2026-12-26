import { listPosts, getNewsCategoryIds } from '@/lib/prebd';
import { withApi, optionsResponse, searchParams, isTruthy } from '@/lib/api-response';

// GET /api/news?page=1&per_page=15
// News = posts in NEWS_CATEGORY_IDS (env; default 188, observed in the
// app as a special list — label unverified).
// TODO(verify): confirm news category IDs via GET /api/categories
// once a key is configured, then set NEWS_CATEGORY_IDS.
export const GET = withApi(async (request) => {
  const params = searchParams(request);
  const newsCategories = getNewsCategoryIds();
  return listPosts({
    page: params.get('page'),
    perPage: params.get('per_page') || 15,
    category: newsCategories.length ? newsCategories.join(',') : undefined,
    search: params.get('search'),
    raw: isTruthy(params.get('raw')),
  });
});

export const OPTIONS = optionsResponse;
