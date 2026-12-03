const BLOCKED_ADMIN_PREFIXES = [
  '/_studio',
  '/studio-gate',
  '/admin',
  '/administrator',
  '/auth',
  '/backend',
  '/cms',
  '/config',
  '/console',
  '/control',
  '/controlpanel',
  '/cpanel',
  '/dashboard',
  '/edit',
  '/editor',
  '/login',
  '/log-in',
  '/manage',
  '/management',
  '/manager',
  '/mod',
  '/moderator',
  '/panel',
  '/portal',
  '/private',
  '/root',
  '/secret',
  '/setup',
  '/signin',
  '/sign-in',
  '/signup',
  '/sign-up',
  '/studio',
  '/superadmin',
  '/sysadmin',
  '/user',
  '/users',
  '/wp-admin',
  '/wp-login',
  '/wp-login.php',
] as const;

/**
 * Returns true if the incoming pathname hits the internal _studio route directly
 * or any commonly guessed admin/auth route that must return an identical 404.
 */
export function isBlockedGuessedAdminPath(pathname: string): boolean {
  const lower = pathname.toLowerCase().replace(/\/+$/, '') || '/';
  return BLOCKED_ADMIN_PREFIXES.some(
    (prefix) => lower === prefix || lower.startsWith(`${prefix}/`) || lower.startsWith(`${prefix}.`)
  );
}

/**
 * Matches the secret ADMIN_PATH segment safely without leaking it.
 * Returns the remaining sub-path (e.g. '' or '/projects') or null if not matched.
 */
export function matchSecretAdminPath(pathname: string, secretSegment: string | undefined): string | null {
  const cleanSecret = (secretSegment ?? '').trim().replace(/^\/+|\/+$/g, '');
  if (!cleanSecret || cleanSecret.length < 16) return null;

  const prefix = `/${cleanSecret}`;
  if (pathname === prefix || pathname === `${prefix}/`) {
    return '';
  }
  if (pathname.startsWith(`${prefix}/`)) {
    return pathname.slice(prefix.length);
  }
  return null;
}

export function buildPublicCspHeader(localOrigin?: string): string {
  // Hash/self-based CSP compatible with Static Generation / ISR
  const imgSources = localOrigin
    ? `'self' ${localOrigin} https://*.supabase.co data: blob:`
    : `'self' https://*.supabase.co data: blob:`;

  return [
    "default-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    `img-src ${imgSources}`,
    "font-src 'self' https://fonts.gstatic.com data:",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "script-src 'self' 'unsafe-inline'",
    "connect-src 'self'",
  ].join('; ');
}

export function buildAdminCspHeader(nonce: string, supabaseOrigin: string): string {
  return [
    "default-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    `img-src 'self' ${supabaseOrigin} data: blob:`,
    "font-src 'self' https://fonts.gstatic.com data:",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
    `connect-src 'self' ${supabaseOrigin}`,
  ].join('; ');
}
