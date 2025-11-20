import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ToastContainer } from "react-toastify";
import Link from "next/link";

const geist = Geist({ subsets: ["latin"], weight: ["400", "700"] });

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${geist.className} bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 text-gray-100 min-h-screen`}
        suppressHydrationWarning
      >
        <nav className="bg-gradient-to-r from-emerald-950 to-indigo-950 p-4 shadow-lg sticky top-0 z-50">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <h1 className="text-2xl font-bold text-amber-300 tracking-tight">
              Blog
            </h1>
            <div className="space-x-4">
              <Link
                href="/blogs"
                className="text-rose-200 hover:text-amber-300 transition-colors duration-300 font-medium px-4 py-2 rounded-lg hover:bg-emerald-900/50"
              >
                All Blogs
              </Link>
              <Link
                href="/create"
                className="text-rose-200 hover:text-amber-300 transition-colors duration-300 font-medium px-4 py-2 rounded-lg hover:bg-emerald-900/50"
              >
                Create Blog
              </Link>
            </div>
          </div>
        </nav>
        <main className="max-w-7xl mx-auto py-8 px-4">{children}</main>
        <ToastContainer
          position="top-center"
          autoClose={1500}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover={false}
          theme="dark"
          className="toast-container"
        />
      </body>
    </html>
  );
}