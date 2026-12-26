import {
  getBaseUrl,
  getMode,
  hasApiKey,
  getNoticeCategoryIds,
  getNewsCategoryIds,
} from '@/lib/prebd';
import { jsonResponse, optionsResponse } from '@/lib/api-response';

// GET /api/health
// Reports configuration state only. Never reveals the key and never
// calls the upstream site. The upstream WP REST API is public, so the
// wrapper works without a key (mode: "public"); setting PREBD_API_KEY
// (or API_KEY) switches to mode: "key" and sends the X-API-KEY header.
export async function GET() {
  const keyConfigured = hasApiKey();
  return jsonResponse({
    ok: true,
    service: 'nationotice-api',
    configured: true,
    keyConfigured,
    mode: getMode(),
    upstream: getBaseUrl(),
    hint: keyConfigured
      ? 'API key is set; wrapper routes send X-API-KEY upstream.'
      : 'Public mode: upstream WP REST API needs no key. Optionally set PREBD_API_KEY (or API_KEY) in env to send X-API-KEY.',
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
