import { getToken } from "next-auth/jwt"
import { NextResponse } from "next/server"

export async function middleware(req) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET })
  const url = req.nextUrl

  const isAuth = !!token
  const isDashboard = url.pathname.startsWith("/dashboard")
  const isAdmin = url.pathname.startsWith("/admin")

  if (!isAuth && (isDashboard || isAdmin)) {
    return NextResponse.redirect(new URL("/auth/signin", req.url))
  }

  if (isAdmin && token?.role !== "admin") {
    return NextResponse.redirect(new URL("/dashboard", req.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"],
}
