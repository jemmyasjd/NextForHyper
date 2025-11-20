'use client';
import { getPost } from "@/store/slice/postSlice";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";

export default function PageDetails() {
  const { id } = useParams();
  console.log("ID:", id);

  const allPost = useSelector((state) => state.posts.posts);
  const post = allPost.find((item) => item.id === Number(id));

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-white to-purple-100 flex items-center justify-center p-4">
      {post ? (
        <div className="max-w-2xl w-full bg-white rounded-xl shadow-lg p-8 transform transition-all duration-500 hover:scale-105 hover:shadow-2xl">
          <h1 className="text-3xl md:text-4xl font-bold text-navy-900 mb-4 tracking-tight border-b-2 border-crimson-300 pb-2">
            {post.title}
          </h1>
          <p className="text-gray-600 text-lg leading-relaxed">
            {post.body || "This is a placeholder for the post content."}
          </p>
        </div>
      ) : (
        <h1 className="text-2xl md:text-3xl font-semibold text-teal-700 animate-pulse">
          Loading...
        </h1>
      )}
    </div>
  );
}