import { NextResponse } from 'next/server';
import { decryptRole } from './utils/decryptrole';

export function middleware(request) {
  const token = request.cookies.get('token')?.value;
  const role = decryptRole();
  console.log(role);


  const protectedRoutes = ['/', '/songs', '/fav', "/search", "/genre", "/mood", "/trendy"];
  const publicRoutes = ['/signup', '/login'];
  const adminRoutes = ['/admin']; 

  const { pathname } = request.nextUrl;

  if (publicRoutes.some(route => pathname.startsWith(route))) {
    return NextResponse.next();
  }

  if (
    protectedRoutes.some(route => pathname === route || pathname.startsWith(route + '/'))
  ) {
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    if(role === 'admin'){
      return NextResponse.redirect(new URL('/admin/songs', request.url));
    }
  }

  if (
    adminRoutes.some(route => pathname === route || pathname.startsWith(route + '/'))
  ) {
    if (!token || role !== 'admin') {
      return NextResponse.redirect(new URL('/songs', request.url));
    }
  }



  return NextResponse.next();
}
