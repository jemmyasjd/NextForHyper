import { useRouter } from 'next/router';
import Link from 'next/link';
import { posts, users } from '../../lib/data';

export default function Post() {
  const router = useRouter();
  const { id } = router.query;

  const post = posts.find((p) => p.id === parseInt(id));
  const author = post ? users.find((u) => u.id === post.authorId) : null;

  if (!post) {
    return (
      <div className="container mx-auto p-4">
        <h1 className="text-2xl font-bold">Post Not Found</h1>
        <Link href="/" className="text-blue-500 hover:underline">
          Back to Posts
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-4">{post.title}</h1>
      <p className="text-gray-700 mb-6">{post.body}</p>
      <div className="mb-6">
        <h2 className="text-xl font-semibold">Author</h2>
        <p className="text-gray-600">Name: {author ? author.name : 'Unknown'}</p>
        <p className="text-gray-600">Email: {author ? author.email : 'N/A'}</p>
      </div>
      <Link href="/" className="inline-block px-4 py-2 bg-white text-black border-3 rounded hover:bg-gray-100 transition">
        Back to Posts
      </Link>
    </div>
  );
}