import { isConfigured, getBaseUrl, getNoticeCategoryIds, getNewsCategoryIds } from '@/lib/prebd';
import { jsonResponse, optionsResponse } from '@/lib/api-response';

// GET /api/health
// Reports configuration state only. Never reveals the key and never
// calls the upstream site.
export async function GET() {
  const configured = isConfigured();
  return jsonResponse({
    ok: true,
    service: 'nationotice-api',
    configured,
    upstream: getBaseUrl(),
    hint: configured
      ? 'API key is set; wrapper routes are ready.'
      : 'Set PREBD_API_KEY (or API_KEY) in env to enable the wrapper routes.',
    categories: {
      notices: getNoticeCategoryIds(),
      news: getNewsCategoryIds(),
    },
    endpoints: [
      'GET /api/circulars',
      'GET /api/circulars/{id}',
      'GET /api/notices',
      'GET /api/news',
      'GET /api/categories',
      'GET /api/announcement',
      'GET /api/total-vacancy',
      'GET /api/health',
    ],
  });
}

export const OPTIONS = optionsResponse;
