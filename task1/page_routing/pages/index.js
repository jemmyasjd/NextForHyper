import Link from 'next/link';
import { posts } from '../lib/data';

export default function Home() {
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Blog Post</h1>
      <div className="grid gap-4">
        {posts.map((post) => (
          <Link href={`/posts/${post.id}`} key={post.id} className="block">
            <div className="p-4 border rounded-lg hover:bg-gray-100 transition">
              <h2 className="text-xl font-semibold">{post.title}</h2>
              <p className="text-gray-600">{post.body.substring(0, 100)}...</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}