import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET(request: NextRequest) {
  const filePath = path.join(process.cwd(), 'public', 'resume.pdf');

  try {
    if (fs.existsSync(filePath)) {
      const fileBuffer = fs.readFileSync(filePath);
      return new NextResponse(fileBuffer, {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': 'attachment; filename="Amil_Lal_Resume.pdf"',
          'Cache-Control': 'public, max-age=3600, s-maxage=3600',
        },
      });
    }
  } catch (error) {
    console.error('Failed to read resume.pdf for direct download:', error);
  }

  // Graceful fallback to redirecting directly to the static PDF asset
  const url = request.nextUrl.clone();
  url.pathname = '/resume.pdf';
  return NextResponse.redirect(url, 307);
}
