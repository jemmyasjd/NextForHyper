import Link from "next/link";
import Logout from "./Logout";


export default function UserNav(){
    return (
        <nav className="bg-gradient-to-r from-emerald-950 to-indigo-950 p-4 shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold text-amber-300 tracking-tight">
            Fresh Mart
          </h1>
          <div className="space-x-4">
            <Link
              href="/products"
              className="text-rose-200 hover:text-amber-300 transition-colors duration-300 font-medium px-4 py-2 rounded-lg hover:bg-emerald-900/50"
            >
              All Products
            </Link>
            <Link
              href="/updateprofile"
              className="text-rose-200 hover:text-amber-300 transition-colors duration-300 font-medium px-4 py-2 rounded-lg hover:bg-emerald-900/50"
            >
              Update Profile
            </Link>

            <Link
              href="/orders"
              className="text-rose-200 hover:text-amber-300 transition-colors duration-300 font-medium px-4 py-2 rounded-lg hover:bg-emerald-900/50"
            >
              Orders
            </Link>
            <Link
              href="/cart"
              className="text-rose-200 hover:text-amber-300 transition-colors duration-300 font-medium px-4 py-2 rounded-lg hover:bg-emerald-900/50"
            >
              Cart
            </Link>
            <Logout/>
          </div>
        </div>
      </nav>
    )
}