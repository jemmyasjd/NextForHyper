'use client';
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { useSelector } from "react-redux";
import Link from "next/link";
import { getPosts } from "@/store/slice/postSlice";
import { deletePost } from "@/store/slice/postSlice";
import { toast } from "react-toastify";

export default function Home() {
  const dispatch = useDispatch();
  const { posts, loading } = useSelector((state) => state.posts);

  useEffect(() => {
    dispatch(getPosts());
  }, [dispatch]);

  const handleDelete = (id) => {
    dispatch(deletePost(id)).then(() => {
      toast.success("Post deleted successfully");
    });
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-100 via-white to-purple-100 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-navy-900 tracking-tight border-b-2 border-crimson-300 pb-2">
            All Posts
          </h1>
          <Link
            href="/add"
            className="bg-teal-700 text-white font-semibold py-2 px-4 rounded-lg hover:bg-crimson-300 hover:text-navy-900 transition-all duration-300 transform hover:scale-105"
          >
            Add Post
          </Link>
        </div>
        {loading ? (
          <p className="text-2xl text-teal-700 font-semibold animate-pulse text-center">
            Loading...
          </p>
        ) : (
          <div className="space-y-6">
            {posts.map((p, index) => (
              <div
                key={p.id}
                className="flex items-center bg-white rounded-xl shadow-lg p-6 transform transition-all duration-500 hover:shadow-2xl hover:scale-[1.02]"
              >
                <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center bg-crimson-300 text-white font-bold rounded-full mr-4">
                  {index + 1}
                </div>
                <div className="flex-grow">
                  <Link href={`/${p.id}`}>
                    <h2 className="text-xl md:text-2xl font-semibold text-navy-900 hover:text-teal-700 transition-colors duration-300">
                      {p.title}
                    </h2>
                  </Link>
                  <p className="text-gray-600 mt-1 line-clamp-2">
                    {p.body || "No description available."}
                  </p>
                </div>
                <div className="flex-shrink-0 flex space-x-4 ml-4">
                  <Link
                    href={`/edit/${p.id}`}
                    className="text-teal-700 font-medium hover:text-crimson-300 transition-colors duration-300"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(p.id)}
                    className="text-crimson-300 font-medium hover:text-navy-900 transition-colors duration-300"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}