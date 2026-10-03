import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  // Tracking logic will be added here in the future
  return NextResponse.redirect(new URL('/resume.pdf', request.url));
}
