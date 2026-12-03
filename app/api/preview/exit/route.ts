import { draftMode } from 'next/headers';
import { NextResponse, type NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  const draft = await draftMode();
  draft.disable();
  const redirectUrl = new URL('/', request.url);
  return NextResponse.redirect(redirectUrl, 303);
}
