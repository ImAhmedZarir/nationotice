import { getPost } from '@/lib/prebd';
import { withApi, optionsResponse, searchParams, isTruthy } from '@/lib/api-response';

// GET /api/circulars/{id}            -> one post, with full content
// GET /api/circulars/{id}?raw=1      -> untouched WordPress payload
// (Lives under /circulars because /api/posts is the existing crawler API
//  and /api/posts/[blog] already owns that dynamic segment.)
export const GET = withApi(async (request, { params }) => {
  const query = searchParams(request);
  const post = await getPost(params.id, { raw: isTruthy(query.get('raw')) });
  return { post };
});

export const OPTIONS = optionsResponse;
