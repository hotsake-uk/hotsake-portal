/**
 * Cookie utilities for session management
 */

const IS_PRODUCTION = process.env.NODE_ENV === 'production';

export interface CookieOptions {
  httpOnly?: boolean;
  secure?: boolean;
  sameSite?: 'strict' | 'lax' | 'none';
  maxAge?: number;
  path?: string;
  domain?: string;
}

/**
 * Parse cookies from request
 */
export function parseCookies(req: Request): Record<string, string> {
  const cookieHeader = req.headers.get('Cookie');
  const cookies: Record<string, string> = {};
  
  console.log('[Cookie] Raw cookie header:', cookieHeader);
  
  if (!cookieHeader) {
    return cookies;
  }
  
  cookieHeader.split(';').forEach(cookie => {
    const [name, value] = cookie.trim().split('=');
    if (name && value) {
      cookies[name] = decodeURIComponent(value);
    }
  });
  
  console.log('[Cookie] Parsed cookies:', Object.keys(cookies).join(', '));
  
  return cookies;
}

/**
 * Get a specific cookie value
 */
export function getCookie(req: Request, name: string): string | null {
  const cookies = parseCookies(req);
  return cookies[name] || null;
}

/**
 * Create a Set-Cookie header value
 */
export function createCookie(
  name: string,
  value: string,
  options: CookieOptions = {}
): string {
  const parts = [`${name}=${encodeURIComponent(value)}`];
  
  // Default options for security
  const opts: CookieOptions = {
    httpOnly: true,
    secure: IS_PRODUCTION,
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60, // 7 days
    ...options
  };
  
  if (opts.httpOnly) parts.push('HttpOnly');
  if (opts.secure) parts.push('Secure');
  if (opts.sameSite) parts.push(`SameSite=${opts.sameSite.charAt(0).toUpperCase() + opts.sameSite.slice(1)}`);
  if (opts.maxAge !== undefined) parts.push(`Max-Age=${opts.maxAge}`);
  if (opts.path) parts.push(`Path=${opts.path}`);
  if (opts.domain) parts.push(`Domain=${opts.domain}`);
  
  console.log('[Cookie] Creating cookie:', name, '- Full header:', parts.join('; '));
  
  return parts.join('; ');
}

/**
 * Create a cookie deletion header
 */
export function deleteCookie(name: string, path: string = '/'): string {
  return createCookie(name, '', {
    maxAge: 0,
    path
  });
}