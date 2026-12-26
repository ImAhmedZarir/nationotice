import { crawlBlog } from '@/lib/crawler';

export const dynamic = 'force-dynamic';

export async function GET(request, { params }) {
  try {
    const { blog } = params;
    const blogUrl = `https://${blog}/`;
    const data = await crawlBlog(blogUrl);
    return Response.json(data);
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
