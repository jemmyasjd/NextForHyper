'use client'
import { useSession, SessionProvider } from "next-auth/react";
import { signOut } from "next-auth/react"
import './globals.css'
import { getServerSession } from "next-auth";
import { authOptions } from "./api/auth/[...nextauth]/route";

export function LogoutBtn() {
  const { data: session } = useSession();
  if (!session) {
    return null;
  }
  return (
    <button onClick={() => signOut()} className="logout-btn">
      Logout
    </button>
  )
}


export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <SessionProvider>
         <LogoutBtn />
          {children}
        </SessionProvider>
      </body>
    </html>
  );
}
