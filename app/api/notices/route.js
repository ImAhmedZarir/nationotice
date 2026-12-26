import { listPosts, getAnnouncement, getNoticeCategoryIds } from '@/lib/prebd';
import { withApi, optionsResponse, searchParams, isTruthy } from '@/lib/api-response';

// GET /api/notices?page=1&per_page=20
// Notices = announcement banner + posts in NOTICE_CATEGORY_IDS (env).
// If NOTICE_CATEGORY_IDS is unset, falls back to sticky/featured posts
// (the app's sticky list excludes categories 1 and 186).
// TODO(verify): confirm notice category IDs via GET /api/categories
// once a key is configured, then set NOTICE_CATEGORY_IDS.
export const GET = withApi(async (request) => {
  const params = searchParams(request);
  const noticeCategories = getNoticeCategoryIds();
  const [announcement, posts] = await Promise.all([
    getAnnouncement().catch((err) => {
      if (err.code === 'api_key_not_configured') throw err;
      return { announcement: null, announcementError: err.message };
    }),
    noticeCategories.length
      ? listPosts({
          page: params.get('page'),
          perPage: params.get('per_page'),
          category: noticeCategories.join(','),
          search: params.get('search'),
          raw: isTruthy(params.get('raw')),
        })
      : listPosts({
          page: params.get('page'),
          perPage: params.get('per_page') || 6,
          sticky: true,
          categoriesExclude: '1,186',
          search: params.get('search'),
          raw: isTruthy(params.get('raw')),
        }),
  ]);
  return { ...announcement, ...posts };
});

export const OPTIONS = optionsResponse;
