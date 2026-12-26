import { getAnnouncement } from '@/lib/prebd';
import { withApi, optionsResponse } from '@/lib/api-response';

// GET /api/announcement -> special notice banner from
// wp-json/custom/v1/announcement
export const GET = withApi(async () => getAnnouncement());

export const OPTIONS = optionsResponse;
