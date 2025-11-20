import { NextResponse } from 'next/server';

export function middleware(request) {
  const token = request.cookies.get('token')?.value;
  const role = request.cookies.get('role')?.value; 
  const verified = request.cookies.get('verified')?.value;


  const protectedRoutes = ['/', '/products', '/create', '/edit','/verify', '/updateprofile', '/orders', '/cart'];
  const publicRoutes = ['/signup', '/login'];
  const adminRoutes = ['/admin']; 

  const { pathname } = request.nextUrl;

  if (publicRoutes.some(route => pathname.startsWith(route))) {
    return NextResponse.next();
  }

  if (pathname.startsWith('/verify')) {
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    if (verified === '1' || role === 'admin') { 
      return  NextResponse.next();
    }
    return NextResponse.next();
  }

  if (
    protectedRoutes.some(route => pathname === route || pathname.startsWith(route + '/'))
  ) {
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    if(verified === '0' && role !== 'admin'){
      return NextResponse.redirect(new URL('/verify', request.url));
    }
  }
  if (
    adminRoutes.some(route => pathname === route || pathname.startsWith(route + '/'))
  ) {
    if (!token || role !== 'admin') {
      return NextResponse.redirect(new URL('/products', request.url));
    }
  }



  return NextResponse.next();
}
