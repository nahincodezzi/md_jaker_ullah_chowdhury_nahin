import { revalidatePath } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';
import { timingSafeEqual } from 'node:crypto';

function safeSecretMatch(provided: string | null, expected: string | undefined): boolean {
  if (!provided || !expected) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function POST(request: NextRequest) {
  const secretHeader = request.headers.get('x-revalidate-secret');
  if (!safeSecretMatch(secretHeader, process.env.REVALIDATE_SECRET)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  revalidatePath('/');
  revalidatePath('/cv');
  revalidatePath('/sitemap.xml');

  return NextResponse.json({ revalidated: true, timestamp: new Date().toISOString() });
}
