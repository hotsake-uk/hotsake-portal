/**
 * Authentication middleware and helpers
 */

import { getSession, Session, SESSION_COOKIE_NAME, needsTokenRefresh, updateSessionTokens } from './session';
import { refreshAccessToken } from './oauth';
import { getCookie } from '../utils/cookies';

/**
 * Get session from request
 */
export async function getSessionFromRequest(req: Request): Promise<Session | null> {
  const sessionId = getCookie(req, SESSION_COOKIE_NAME);
  
  if (!sessionId) {
    return null;
  }
  
  const session = getSession(sessionId);
  
  if (!session) {
    return null;
  }
  
  // Check if token needs refresh - but only for sessions older than 1 minute
  // This prevents immediate refresh attempts on brand new sessions
  const sessionAge = Date.now() - session.createdAt;
  const oneMinute = 60 * 1000;
  
  if (sessionAge > oneMinute && needsTokenRefresh(session)) {
    console.log('[Auth] Token needs refresh for session:', sessionId);
    const tokens = await refreshAccessToken(session.refreshToken);
    
    if (tokens) {
      updateSessionTokens(
        sessionId,
        tokens.accessToken,
        tokens.refreshToken,
        tokens.expiresIn
      );
    } else {
      console.error('[Auth] Failed to refresh token, session invalid');
      return null;
    }
  } else if (sessionAge <= oneMinute) {
    console.log('[Auth] Session is fresh (age:', Math.round(sessionAge/1000), 'seconds), skipping refresh check');
  }
  
  return session;
}

/**
 * Check if user is authenticated
 */
export async function isAuthenticated(req: Request): Promise<boolean> {
  const session = await getSessionFromRequest(req);
  return session !== null;
}

/**
 * Check if user has required group
 */
export async function hasGroup(req: Request, group: string): Promise<boolean> {
  const session = await getSessionFromRequest(req);
  
  if (!session) {
    return false;
  }
  
  return session.groups.includes(group);
}

/**
 * Check if user has any of the required groups
 */
export async function hasAnyGroup(req: Request, groups: string[]): Promise<boolean> {
  const session = await getSessionFromRequest(req);
  
  if (!session) {
    return false;
  }
  
  return groups.some(group => session.groups.includes(group));
}

/**
 * Middleware to protect routes
 */
export async function requireAuth(
  req: Request,
  handler: (req: Request, session: Session) => Response | Promise<Response>
): Promise<Response> {
  console.log('[Middleware] requireAuth called for:', new URL(req.url).pathname);
  
  const session = await getSessionFromRequest(req);
  
  if (!session) {
    console.log('[Middleware] No valid session, redirecting to login');
    // Check if HTMX request
    const isHtmx = req.headers.get('HX-Request') === 'true';
    
    if (isHtmx) {
      // Send HTMX redirect header
      return new Response('Unauthorized', {
        status: 401,
        headers: {
          'HX-Redirect': '/login',
          'Content-Type': 'text/plain'
        }
      });
    }
    
    // Regular redirect
    const loginUrl = `${process.env.APP_BASE_URL}/login`;
    console.log('[Middleware] Redirecting to:', loginUrl);
    return Response.redirect(loginUrl, 302);
  }
  
  console.log('[Middleware] Valid session found for user:', session.userInfo.email);
  return handler(req, session);
}

/**
 * Middleware to require specific group
 */
export async function requireGroup(
  req: Request,
  group: string,
  handler: (req: Request, session: Session) => Response | Promise<Response>
): Promise<Response> {
  const session = await getSessionFromRequest(req);
  
  if (!session) {
    const isHtmx = req.headers.get('HX-Request') === 'true';
    
    if (isHtmx) {
      return new Response('Unauthorized', {
        status: 401,
        headers: {
          'HX-Redirect': '/login',
          'Content-Type': 'text/plain'
        }
      });
    }
    
    return Response.redirect(`${process.env.APP_BASE_URL}/login`, 302);
  }
  
  if (!session.groups.includes(group)) {
    return new Response('Forbidden - Insufficient permissions', {
      status: 403,
      headers: { 'Content-Type': 'text/html' }
    });
  }
  
  return handler(req, session);
}

/**
 * Middleware to require any of specified groups
 */
export async function requireAnyGroup(
  req: Request,
  groups: string[],
  handler: (req: Request, session: Session) => Response | Promise<Response>
): Promise<Response> {
  const session = await getSessionFromRequest(req);
  
  if (!session) {
    const isHtmx = req.headers.get('HX-Request') === 'true';
    
    if (isHtmx) {
      return new Response('Unauthorized', {
        status: 401,
        headers: {
          'HX-Redirect': '/login',
          'Content-Type': 'text/plain'
        }
      });
    }
    
    return Response.redirect(`${process.env.APP_BASE_URL}/login`, 302);
  }
  
  const hasRequiredGroup = groups.some(group => session.groups.includes(group));
  
  if (!hasRequiredGroup) {
    return new Response('Forbidden - Insufficient permissions', {
      status: 403,
      headers: { 'Content-Type': 'text/html' }
    });
  }
  
  return handler(req, session);
}