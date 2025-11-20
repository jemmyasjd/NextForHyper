import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ToastContainer } from "react-toastify";
import UserNav from "./UserNav";
import { cookies } from "next/headers";
import AdminNav from "./AdminNav";
import LogNav from "./LogoutNav";
import NavWrapper from "./components/Navbar";

const geist = Geist({ subsets: ["latin"], weight: ["400", "700"] });

export default async function RootLayout({ children }) {
   const cookieStore = await cookies();
    const role = cookieStore.get("role")?.value;
  return (
    <html lang="en">
      <body
        className={`${geist.className} bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 text-gray-100 min-h-screen`}
        suppressHydrationWarning
      >
       {role=== "admin" ? <AdminNav/> : role==="user" ? <UserNav/> : <LogNav/>}
        <main className="max-w-7xl mx-auto py-8 px-4">{children}</main>
        <ToastContainer
          theme="dark"
        />
      </body>
    </html>
  );
}