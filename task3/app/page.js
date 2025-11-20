import Link from "next/link";

export default async function Home() {
  
  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-rose-50 flex flex-col items-center justify-center p-6">
    <div className="text-center">
      <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-rose-600 mb-4">
        Welcome to Our Store
      </h1>
      <p className="text-lg text-gray-600 mb-8 max-w-md mx-auto">
        Discover curated collections with a touch of elegance and style. Explore now!
      </p>
      <Link
        href="/products"
        className="inline-block px-8 py-3 text-lg font-semibold text-white bg-gradient-to-r from-indigo-500 to-rose-500 rounded-full shadow-lg hover:from-indigo-600 hover:to-rose-600 transition-all duration-300"
      >
        Shop Now
      </Link>
    </div>
  </main>
  );
}
