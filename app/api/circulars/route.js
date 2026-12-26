import { listPosts } from '@/lib/prebd';
import { withApi, optionsResponse, searchParams, isTruthy } from '@/lib/api-response';

// GET /api/circulars?page=1&per_page=20&category=12,34&search=bank
// Optional: &sticky=1 &meta_key=_deadline_date&meta_value=2027-01-31 &raw=1
export const GET = withApi(async (request) => {
  const params = searchParams(request);
  return listPosts({
    page: params.get('page'),
    perPage: params.get('per_page'),
    category: params.get('category') || params.get('categories'),
    categoriesExclude: params.get('categories_exclude'),
    search: params.get('search'),
    sticky: params.has('sticky') ? isTruthy(params.get('sticky')) : undefined,
    metaKey: params.get('meta_key'),
    metaValue: params.get('meta_value'),
    raw: isTruthy(params.get('raw')),
  });
});

export const OPTIONS = optionsResponse;
