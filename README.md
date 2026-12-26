# nationotice

Job circular / notice / news app and API.

## Wrapper API

Server-side Next.js route handlers that wrap the WordPress REST API of
[prebd.com](https://prebd.com/) (the source behind the Job Circular app),
so the data can be consumed from anywhere as clean, normalized JSON.
CORS is open (`Access-Control-Allow-Origin: *`) on all wrapper routes.

### Setup — just add your key

The framing is complete; it only needs your own upstream API key in the
environment. No key is hardcoded anywhere in this repo.

```bash
cp .env.example .env.local
# edit .env.local and set:
#   PREBD_API_KEY=your-key-here     (or API_KEY=your-key-here)
npm install
npm run dev
```

In production (e.g. Vercel), set `PREBD_API_KEY` in the project's
environment variables and redeploy.

Until a key is set, wrapper routes return `503` with
`{"error":"API key not configured", ...}` and `GET /api/health`
reports `"configured": false`. Health never reveals the key and never
calls the upstream site.

### Environment variables

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `PREBD_API_KEY` | no | — | Optional upstream API key, sent as `X-API-KEY` header (server-side only) |
| `API_KEY` | alias | — | Alias for `PREBD_API_KEY` |
| `PREBD_BASE_URL` | no | `https://prebd.com` | Upstream WordPress base URL |
| `NOTICE_CATEGORY_IDS` | no | — (sticky fallback) | Comma-separated WP category IDs for `/api/notices` |
| `NEWS_CATEGORY_IDS` | no | `188` | Comma-separated WP category IDs for `/api/news` (verify label via /api/categories) |
| `PREBD_REVALIDATE_SECONDS` | no | `600` | Upstream response cache lifetime |
| `PREBD_TIMEOUT_MS` | no | `15000` | Upstream request timeout |

### Endpoints

| Endpoint | Description |
| --- | --- |
| `GET /api/health` | Configuration state + endpoint list (no upstream call) |
| `GET /api/circulars?page=1&per_page=20&category=12&search=bank` | Circular/post list. Also `sticky=1`, `categories_exclude=1,186`, `meta_key=_deadline_date&meta_value=YYYY-MM-DD`, `raw=1` |
| `GET /api/circulars/{id}` | Single post with full content (`?raw=1` for the untouched WP payload) |
| `GET /api/notices` | Announcement banner + notice-category posts (sticky fallback until `NOTICE_CATEGORY_IDS` is set) |
| `GET /api/news` | News-category posts (`NEWS_CATEGORY_IDS`) |
| `GET /api/categories` | WordPress categories (`page`, `per_page`, `exclude`) |
| `GET /api/announcement` | Special notice banner (`custom/v1/announcement`) |
| `GET /api/total-vacancy` | Total vacancy (`custom/v1/total-vacancy`) |
| `GET /api/feeds` | In-app feed tabs (latest, circular, notice, govt, bank, ngo, teacher, defense, health, exclusive, preparation, …) |
| `GET /api/feed?feed=bank&count=20` | One app feed; items carry internal `detailUrl` (no external redirect) |
| `GET /api/post/fb/jc/2026/12/blog-post_348.html` | Full in-app post detail JSON: sanitized text HTML + images |

The web UI is a single-app wrapper: feed tabs like the Android app,
and every post opens inside National Notice (`/post/fb/...` for
Blogspot-sourced posts, `/post/{id}` for prebd posts) with images and
full text — no redirect to the original blog.

Example:

```bash
curl "https://your-app.vercel.app/api/circulars?per_page=5&search=bank"
curl "https://your-app.vercel.app/api/notices"
```

Normalized post shape:

```json
{
  "page": 1,
  "perPage": 20,
  "total": 1234,
  "totalPages": 62,
  "posts": [
    {
      "id": 123,
      "slug": "example-circular",
      "title": "Example Circular",
      "excerpt": "Short summary…",
      "date": "2026-12-27T00:00:00",
      "modified": "2026-12-27T00:00:00",
      "link": "https://prebd.com/example-circular/",
      "sticky": false,
      "categories": [{ "id": 12, "name": "Govt Job", "slug": "govt-job" }],
      "tags": [],
      "featuredImage": "https://prebd.com/wp-content/uploads/…",
      "deadlineDate": null,
      "examDate": null,
      "source": "prebd.com"
    }
  ]
}
```

Errors are JSON: `{ "error": "…", "code": "…" }` — e.g.
`upstream_blocked` (502, Cloudflare challenge), `upstream_timeout`
(504), `upstream_http_error` (502).

### Notes / TODO

- Verify category ID → label mapping via `GET /api/categories`
  (public), then set `NOTICE_CATEGORY_IDS` / `NEWS_CATEGORY_IDS`
  accordingly if the defaults are wrong.
- Content belongs to its original publishers via prebd.com; keep the
  `source` attribution and link back to the original post.
- The existing crawler API (`GET /api/posts`, `GET /api/posts/{blog}`,
  `POST /api/refresh`) is unchanged.

## Credits

- API framing built with [carea](https://github.com/ImAhmedZarir/carea)
  by Ahmed Ishtiaque Zarir; `/aapi` stage uses API Anything by
  goodnight000. Upstream data source: prebd.com.
