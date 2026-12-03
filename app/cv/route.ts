import { NextResponse } from 'next/server';
import { getActiveCv } from '@/lib/db/portfolio';

export const revalidate = false;

export async function GET() {
  const cv = await getActiveCv();
  if (!cv) {
    return new NextResponse('CV not found', { status: 404 });
  }

  // Stream the PDF with exact Content-Disposition filename so every Download CV button works consistently
  try {
    const upstream = await fetch(cv.public_url, { cache: 'force-cache' });
    if (!upstream.ok) {
      return NextResponse.redirect(cv.public_url, 307);
    }
    const bytes = await upstream.arrayBuffer();
    const safeFilename = cv.download_filename.replace(/[^a-zA-Z0-9._-]/g, '_');
    return new NextResponse(bytes, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${safeFilename}"`,
        'Cache-Control': 'public, max-age=0, must-revalidate',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return NextResponse.redirect(cv.public_url, 307);
  }
}
