import { crawlAllBlogs } from '../../lib/crawler';

export const dynamic = 'force-dynamic';

export async function POST() {
  try {
    const data = await crawlAllBlogs();
    let total = 0;
    for (const blogData of Object.values(data)) {
      total += blogData.totalPosts;
    }
    return Response.json({ message: 'Crawl complete', totalPosts: total, blogs: data });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
