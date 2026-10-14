import { NextResponse } from 'next/server';
import type { NextRequest, NextFetchEvent } from 'next/server';
import { trackVisit } from './lib/track/visitor';

export function proxy(request: NextRequest, event: NextFetchEvent) {
  // Run tracking in a non-blocking manner
  event.waitUntil(trackVisit(request));
  
  // Set no Set-Cookie logic is needed, but we ensure headers are unmodified
  const response = NextResponse.next();
  // Ensure we don't accidentally set any tracking cookies
  
  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - api/ (API routes)
     * Skip all asset files ending with known extensions
     */
    '/((?!_next/static|_next/image|favicon.ico|api/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js)).*)',
  ],
};
