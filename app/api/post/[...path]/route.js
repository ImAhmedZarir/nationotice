import { getPost } from '@/lib/prebd';
import {
  getFallbackPost,
  sourceUrlForSegments,
} from '@/lib/fallback';
import { withApi, optionsResponse } from '@/lib/api-response';

// GET /api/post/12345                      -> prebd post detail JSON
// GET /api/post/fb/jc/2026/12/blog-post_348.html -> in-app fallback
// detail JSON with full text + images (no external redirect needed).
export const GET = withApi(async (request, { params }) => {
  const segments = params.path || [];
  if (segments[0] === 'fb') {
    const sourceUrl = sourceUrlForSegments(segments.slice(1));
    if (!sourceUrl) {
      const err = new Error('Invalid post path');
      err.status = 400;
      err.code = 'invalid_path';
      throw err;
    }
    return getFallbackPost(sourceUrl);
  }
  return getPost(segments[0]);
});

export const OPTIONS = optionsResponse;
