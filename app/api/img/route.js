// Image proxy so post images always load inside the app (no hotlink /
// referrer issues). Allowlisted public image hosts only, long cache.
const ALLOWED_HOSTS = new Set([
  'blogger.googleusercontent.com',
  'prebd.com',
  'www.prebd.com',
]);

export async function GET(request) {
  const src = new URL(request.url).searchParams.get('src') || '';
  let url;
  try {
    url = new URL(src);
  } catch {
    return new Response('Bad src', { status: 400 });
  }
  if (url.protocol !== 'https:' || !ALLOWED_HOSTS.has(url.hostname)) {
    return new Response('Host not allowed', { status: 403 });
  }
  const upstream = await fetch(url, {
    headers: {
      'User-Agent': 'NationalNotice/1.0 (+https://nationotice.byzar.cyou)',
    },
    signal: AbortSignal.timeout(15000),
    next: { revalidate: 86400 },
  });
  if (!upstream.ok) {
    return new Response('Upstream image error', { status: 502 });
  }
  return new Response(upstream.body, {
    headers: {
      'Content-Type': upstream.headers.get('content-type') || 'image/jpeg',
      'Cache-Control': 'public, max-age=86400, s-maxage=86400, immutable',
    },
  });
}
