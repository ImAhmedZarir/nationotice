import Link from 'next/link';
import { crawlAllBlogs } from '@/lib/crawler';

export const dynamic = 'force-dynamic';

export default async function Home() {
  let data = { total: 0, crawledAt: null, posts: [] };
  try {
    const result = await crawlAllBlogs();
    let allPosts = [];
    for (const [blog, blogData] of Object.entries(result)) {
      for (const post of blogData.posts) {
        allPosts.push({ ...post, blog });
      }
    }
    data = {
      total: allPosts.length,
      crawledAt: new Date().toISOString(),
      posts: allPosts,
    };
  } catch (err) {
    console.error('Failed to crawl posts:', err);
  }
  const posts = data.posts || [];

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">চাকরির নোটিস ও নিউজ</h1>
        
        <div className="mb-6 text-sm text-gray-600">
          মোট পোস্ট: <span className="font-semibold">{data.total}</span> | 
          শেষ আপডেট: <span className="font-semibold">{data.crawledAt ? new Date(data.crawledAt).toLocaleString('bn-BD') : 'নেই'}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post, i) => (
            <article key={i} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition">
              {post.image && (
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-full h-48 object-cover rounded mb-3"
                  loading="lazy"
                />
              )}
              <h2 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">
                <Link href={post.url} className="hover:text-blue-600">
                  {post.title || 'বिना শিরোনাম'}
                </Link>
              </h2>
              {post.snippet && (
                <p className="text-gray-600 text-sm mb-3 line-clamp-3">{post.snippet}</p>
              )}
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>{post.date || 'তারিখ নেই'}</span>
                <span>{post.blog}</span>
              </div>
              {post.labels.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1">
                  {post.labels.map((label, li) => (
                    <span key={li} className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                      {label}
                    </span>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
