import Link from "next/link";
import Logout from "./Logout";


export default function LogNav(){
    return (
        <nav className="bg-gradient-to-r from-emerald-950 to-indigo-950 p-4 shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold text-amber-300 tracking-tight">
            Fresh Mart
          </h1>
          <div className="space-x-4">
            <Link
              href="/login"
              className="text-rose-200 hover:text-amber-300 transition-colors duration-300 font-medium px-4 py-2 rounded-lg hover:bg-emerald-900/50"
            >
              Login
            </Link>
            <Link
              href="/signup"
              className="text-rose-200 hover:text-amber-300 transition-colors duration-300 font-medium px-4 py-2 rounded-lg hover:bg-emerald-900/50"
            >
              Signup
            </Link>
          </div>
        </div>
      </nav>
    )
}