import { decrypt } from "@/utils/encdec";
import DeleteBlog from "./Delete";
import Link from "next/link";
import axios from "axios";

export default async function getBlog() {
  try {
    const res = await axios.post(
      "http://localhost:3000/v1/api/blog/list",
      {
        headers: {
          "Accept-Language": "en",
          "Content-Type": "text/plain",
        },
      }
    );
    const encryptedData = await res.data;
    const decryptedData = decrypt(encryptedData);
    const blog = decryptedData.data?.blog || [];

    return (
      <main className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {blog.length === 0 ? (
          <p className="text-center text-gray-400 col-span-full text-lg">
            No blog posts found. Create one to get started!
          </p>
        ) : (
          blog.map((post) => (
            <div
              key={post.id}
              className="bg-gradient-to-br from-gray-800 to-gray-500 rounded-xl shadow-lg p-6 hover:shadow-2xl hover:scale-105 transition-all duration-300 border border-emerald-900"
            >
              <h2 className="text-2xl font-semibold text-amber-300 mb-3 line-clamp-2">
                {post.title}
              </h2>
              <p className="text-gray-300 mb-4 line-clamp-3">{post.content}</p>
              <div className="flex justify-between items-center">
                <Link
                  href={`/edit/${post.id}`}
                  className="text-rose-200 hover:text-amber-300 font-medium px-4 py-2 rounded-lg bg-emerald-700/50 hover:bg-emerald-800 transition-colors duration-300"
                >
                  Edit
                </Link>
                <DeleteBlog id={post.id} />
              </div>
            </div>
          ))
        )}
      </main>
    );
  } catch (error) {
    console.error("Error fetching blog:", error);
    return (
      <main className="flex justify-center items-center h-64">
        <p className="text-rose-300 text-lg font-medium">
          Error loading blog posts. Please try again later.
        </p>
      </main>
    );
  }
}