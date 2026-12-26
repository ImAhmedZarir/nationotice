import { crawlAllBlogs } from '../../lib/crawler';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const data = await crawlAllBlogs();
    let allPosts = [];
    for (const [blog, blogData] of Object.entries(data)) {
      for (const post of blogData.posts) {
        allPosts.push({ ...post, blog });
      }
    }
    return Response.json({
      total: allPosts.length,
      crawledAt: new Date().toISOString(),
      posts: allPosts,
    });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
