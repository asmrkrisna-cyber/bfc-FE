import { NextRequest, NextResponse } from 'next/server';

const PROTECTED_PREFIXES = ['/pos', '/dashboard'];
const AUTH_PAGES = ['/', '/auth/login'];

/**
 * Mengecek struktur dasar dan masa berlaku (exp) JWT dari HTTP-only cookie sebagai guard UX di sisi Next.js.
 * Validasi tanda tangan kriptografi JWT tetap wajib dijalankan penuh oleh Backend Express (`authenticateToken`).
 */
function hasValidSessionCookie(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;

  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const payload = JSON.parse(atob(padded)) as { exp?: number; id?: number };
    if (!payload || !payload.id) return false;
    if (typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now()) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

// Route guard Next.js: cek cookie JWT sebelum render /pos atau /dashboard, redirect ke login jika kosong/expired
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('token')?.value;
  const isAuthenticated = hasValidSessionCookie(token);

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (isProtected && !isAuthenticated) {
    const loginUrl = new URL('/auth/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    const response = NextResponse.redirect(loginUrl);
    if (token) {
      response.cookies.delete('token');
    }
    return response;
  }

  if (AUTH_PAGES.includes(pathname) && isAuthenticated) {
    return NextResponse.redirect(new URL('/pos', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\..*).*)'],
};
