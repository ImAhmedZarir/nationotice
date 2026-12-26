import { listCategories } from '@/lib/prebd';
import { withApi, optionsResponse, searchParams } from '@/lib/api-response';

// GET /api/categories?page=1&per_page=100&exclude=1,2,3
export const GET = withApi(async (request) => {
  const params = searchParams(request);
  return listCategories({
    page: params.get('page'),
    perPage: params.get('per_page'),
    exclude: params.get('exclude'),
  });
});

export const OPTIONS = optionsResponse;
