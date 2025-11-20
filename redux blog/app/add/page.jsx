'use client';
import { createPost } from "@/store/slice/postSlice";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { useRouter } from "next/navigation";

export default function AddPost() {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const dispatch = useDispatch();
  const router = useRouter();

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(createPost({ title, body }));
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-white to-purple-100 flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="max-w-lg w-full bg-white rounded-xl shadow-lg p-8 transform transition-all duration-500 hover:shadow-2xl"
      >
        <h2 className="text-2xl md:text-3xl font-bold text-navy-900 mb-6 tracking-tight border-b-2 border-crimson-300 pb-2">
          Create a New Post
        </h2>
        <div className="mb-4">
          <input
            type="text"
            placeholder="Title"
            required
            onChange={(e) => setTitle(e.target.value)}
            className="w-full p-3 rounded-lg border-2 border-gray-300 focus:border-teal-700 focus:ring-2 focus:ring-teal-200 outline-none transition-colors duration-300 text-gray-700 placeholder-gray-400"
          />
        </div>
        <div className="mb-6">
          <input
            type="text"
            placeholder="Description"
            required
            onChange={(e) => setBody(e.target.value)}
            className="w-full p-3 rounded-lg border-2 border-gray-300 focus:border-teal-700 focus:ring-2 focus:ring-teal-200 outline-none transition-colors duration-300 text-gray-700 placeholder-gray-400"
          />
        </div>
        <button
          type="submit"
          className="w-full bg-teal-700 text-white font-semibold py-3 rounded-lg hover:bg-crimson-300 hover:text-navy-900 transition-all duration-300 transform hover:scale-105"
        >
          Add Post
        </button>
      </form>
    </div>
  );
}