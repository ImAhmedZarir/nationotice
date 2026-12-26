// Shared helpers for the /api/* wrapper routes: CORS (so the API can be
// used from anywhere), JSON responses, and consistent error shapes.

export const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Max-Age': '86400',
};

export function jsonResponse(body, status = 200) {
  return Response.json(body, { status, headers: CORS_HEADERS });
}

export function optionsResponse() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export function errorResponse(err) {
  if (err && err.code === 'api_key_not_configured') {
    return jsonResponse(
      {
        error: 'API key not configured',
        code: err.code,
        hint:
          'Set PREBD_API_KEY (or API_KEY) in your environment ' +
          '(.env.local locally, host env settings in production), then restart/redeploy.',
      },
      503
    );
  }
  const status = err?.status && err.status >= 400 ? err.status : 500;
  return jsonResponse(
    {
      error: err?.message || 'Internal server error',
      code: err?.code || 'internal_error',
    },
    status
  );
}

// Wrap a route handler so every route gets CORS + uniform errors.
export function withApi(handler) {
  return async function GET(request, context) {
    try {
      const result = await handler(request, context);
      return jsonResponse(result);
    } catch (err) {
      return errorResponse(err);
    }
  };
}

export function searchParams(request) {
  return new URL(request.url).searchParams;
}

export function isTruthy(value) {
  return value === '1' || value === 'true' || value === 'yes';
}
