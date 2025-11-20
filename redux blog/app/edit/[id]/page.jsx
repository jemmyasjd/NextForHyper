'use client';

import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { getPost, updatePost } from "../../../store/slice/postSlice";
import { useParams } from "next/navigation";
import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";

export default function EditPost() {
  const { id } = useParams();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const dispatch = useDispatch();
  const router = useRouter();

  const allPost = useSelector((state) => state.posts.posts);
  const item = allPost.find((item) => item.id === Number(id));

  useEffect(() => {
    if (item) {
      setTitle(item.title);
      setBody(item.body);
    }
  }, [item]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(updatePost({ id, title, body }));
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-white to-purple-100 flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="max-w-lg w-full bg-white rounded-xl shadow-lg p-8 transform transition-all duration-500 hover:shadow-2xl"
      >
        <h2 className="text-2xl md:text-3xl font-bold text-navy-900 mb-6 tracking-tight border-b-2 border-crimson-300 pb-2">
          Edit Post
        </h2>
        <div className="mb-4">
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="w-full p-3 rounded-lg border-2 border-gray-300 focus:border-teal-700 focus:ring-2 focus:ring-teal-200 outline-none transition-colors duration-300 text-gray-700 placeholder-gray-400"
          />
        </div>
        <div className="mb-6">
          <textarea
            type="text"
            placeholder="Description"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            required
            className="w-full p-3 rounded-lg border-2 border-gray-300 focus:border-teal-700 focus:ring-2 focus:ring-teal-200 outline-none transition-colors duration-300 text-gray-700 placeholder-gray-400"
          />
        </div>
        <button
          type="submit"
          className="w-full bg-teal-700 text-white font-semibold py-3 rounded-lg hover:bg-crimson-300 hover:text-navy-900 transition-all duration-300 transform hover:scale-105"
        >
          Update Post
        </button>
      </form>
    </div>
  );
}