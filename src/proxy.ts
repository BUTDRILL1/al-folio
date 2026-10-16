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
    {
      source: '/((?!_next/static|_next/image|favicon.ico|api/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|pdf|woff|woff2|ttf|otf|txt|xml|json|map)).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
        { type: 'header', key: 'sec-purpose', value: 'prefetch' },
      ],
    },
  ],
};
