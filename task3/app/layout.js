
import "./globals.css";
import Link from "next/link";
import Category from "./products/Category";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning className="bg-gray-100 font-sans">
        <nav className="bg-gradient-to-r from-indigo-800 to-rose-800 p-4 shadow-lg sticky top-0 z-10">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div className="flex space-x-6">
              <Link
                href="/"
                className="text-white text-lg font-semibold hover:text-rose-200 transition-colors duration-200"
              >
                Home
              </Link>
              <Link
                href="/admin"
                className="text-white text-lg font-semibold hover:text-rose-200 transition-colors duration-200"
              >
                Admin
              </Link>
              <Link
                href="/products"
                className="text-white text-lg font-semibold hover:text-rose-200 transition-colors duration-200"
              >
                All Products
              </Link>
            </div>
            <div>
              <Category />
            </div>
          </div>
        </nav>
        <main className="max-w-7xl mx-auto py-8 px-4">{children}</main>
      </body>
    </html>
  );
}
