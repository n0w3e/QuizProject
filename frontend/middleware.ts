import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  const { pathname } = request.nextUrl;

  
  const publicPaths = ['/', '/auth/login', '/auth/register'];
  const isPublicPath = publicPaths.includes(pathname);

  
  const protectedPaths = ['/dashboard', '/quiz', '/room'];
  const isProtectedPath = protectedPaths.some(path => pathname.startsWith(path));

  
  if (token && (pathname === '/auth/login' || pathname === '/auth/register')) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  
  if (!token && isProtectedPath) {
    return NextResponse.redirect(new URL('/auth/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
