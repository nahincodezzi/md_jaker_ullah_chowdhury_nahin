import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import {
  buildAdminCspHeader,
  buildPublicCspHeader,
  isBlockedGuessedAdminPath,
  matchSecretAdminPath,
} from '@/lib/security/admin-path';

function applyBaselineSecurityHeaders(response: NextResponse): void {
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  response.headers.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const adminPath = (process.env.ADMIN_PATH || '').trim().replace(/^\/+|\/+$/g, '');
  const internalPassToken = adminPath && process.env.REVALIDATE_SECRET ? `${process.env.REVALIDATE_SECRET}:${adminPath}` : adminPath;

  const supabaseOrigin = (() => {
    try {
      return process.env.SUPABASE_URL ? new URL(process.env.SUPABASE_URL).origin : 'https://*.supabase.co';
    } catch {
      return 'https://*.supabase.co';
    }
  })();

  // Allow Next.js internal rewrite pass to /studio-gate only when carrying our server-set internal pass token
  if (
    pathname.startsWith('/studio-gate') &&
    Boolean(internalPassToken) &&
    request.headers.get('x-studio-proxy-pass') === internalPassToken
  ) {
    const nonce = request.headers.get('x-nonce') || crypto.randomUUID().replace(/-/g, '');
    const response = NextResponse.next({ request: { headers: request.headers } });
    applyBaselineSecurityHeaders(response);
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    response.headers.set('Referrer-Policy', 'no-referrer');
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate');
    response.headers.set('Content-Security-Policy', buildAdminCspHeader(nonce, supabaseOrigin));
    return response;
  }

  // 1. Block direct _studio/studio-gate access and all guessed admin/login paths with 404 parity
  if (isBlockedGuessedAdminPath(pathname)) {
    const parityUrl = request.nextUrl.clone();
    parityUrl.pathname = '/__not_found_parity__';
    const response = NextResponse.rewrite(parityUrl, { status: 404 });
    applyBaselineSecurityHeaders(response);
    response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    return response;
  }

  // 2. Match secret ADMIN_PATH and rewrite internally to /studio-gate
  const adminSubPath = matchSecretAdminPath(pathname, process.env.ADMIN_PATH);
  if (adminSubPath !== null) {
    const nonce = crypto.randomUUID().replace(/-/g, '');
    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = `/studio-gate${adminSubPath}`;

    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-nonce', nonce);
    requestHeaders.set('x-studio-gateway', adminPath);
    requestHeaders.set('x-studio-proxy-pass', internalPassToken);
    requestHeaders.set('x-studio-base', `/${adminPath}`);

    let response = NextResponse.rewrite(rewriteUrl, {
      request: { headers: requestHeaders },
    });

    if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
      const supabase = createServerClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY, {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) => {
              request.cookies.set(name, value);
            });
            response = NextResponse.rewrite(rewriteUrl, {
              request: { headers: requestHeaders },
            });
            cookiesToSet.forEach(({ name, value, options }) => {
              response.cookies.set(name, value, {
                ...options,
                httpOnly: true,
                sameSite: 'lax',
                secure:
                  process.env.NODE_ENV === 'production' &&
                  !(process.env.NEXT_PUBLIC_SITE_URL || '').startsWith('http://127.0.0.1') &&
                  !(process.env.NEXT_PUBLIC_SITE_URL || '').startsWith('http://localhost'),
              });
            });
          },
        },
      });
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const lastActive = Number(request.cookies.get('nahin_studio_last_active')?.value || '0');
      const now = Date.now();
      if (user && lastActive > 0 && now - lastActive <= 30 * 60 * 1000) {
        response.cookies.set('nahin_studio_last_active', String(now), {
          httpOnly: true,
          sameSite: 'lax',
          secure:
            process.env.NODE_ENV === 'production' &&
            !(process.env.NEXT_PUBLIC_SITE_URL || '').startsWith('http://127.0.0.1') &&
            !(process.env.NEXT_PUBLIC_SITE_URL || '').startsWith('http://localhost'),
          path: '/',
        });
      }
    }

    applyBaselineSecurityHeaders(response);
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    response.headers.set('Referrer-Policy', 'no-referrer');
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate');
    response.headers.set('Content-Security-Policy', buildAdminCspHeader(nonce, supabaseOrigin));
    return response;
  }

  // 3. Standard public route security headers
  const response = NextResponse.next();
  applyBaselineSecurityHeaders(response);
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  const localSupabaseOrigin = (() => {
    try {
      const u = process.env.SUPABASE_URL ? new URL(process.env.SUPABASE_URL) : null;
      return u && (u.hostname === '127.0.0.1' || u.hostname === 'localhost') ? u.origin : undefined;
    } catch {
      return undefined;
    }
  })();
  response.headers.set('Content-Security-Policy', buildPublicCspHeader(localSupabaseOrigin));
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|images/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2)$).*)'],
};
