import { getTotalVacancy } from '@/lib/prebd';
import { withApi, optionsResponse } from '@/lib/api-response';

// GET /api/total-vacancy -> wp-json/custom/v1/total-vacancy
export const GET = withApi(async () => getTotalVacancy());

export const OPTIONS = optionsResponse;
