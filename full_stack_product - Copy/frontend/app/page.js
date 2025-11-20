import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 flex flex-col items-center justify-center p-8 sm:p-20 gap-12 font-[family-name:var(--font-geist-sans)]">
      <main className="flex flex-col gap-8 items-center text-center max-w-3xl">
    
        <div className="flex flex-col items-center gap-4">
          <h1 className="text-4xl sm:text-5xl font-bold text-amber-300 tracking-tight">
            Welcome to Blog
          </h1>
        </div>

        <div className="flex gap-4 flex-col sm:flex-row">
          <Link
            href="/blogs"
            className="bg-emerald-900 text-amber-300 font-medium text-sm sm:text-base h-12 px-6 flex items-center justify-center rounded-lg hover:bg-emerald-800 transition-colors duration-300"
            aria-label="View all blog posts"
          >
            Explore Blogs
          </Link>
          <Link
            href="/create"
            className="border border-emerald-900 text-rose-200 font-medium text-sm sm:text-base h-12 px-6 flex items-center justify-center rounded-lg hover:bg-emerald-900 hover:text-amber-300 transition-colors duration-300"
            aria-label="Create a new blog post"
          >
            Write a Blog
          </Link>
        </div>

    
      </main>

    </div>
  );
}