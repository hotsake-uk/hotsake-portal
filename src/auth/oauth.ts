/**
 * OAuth2/OIDC implementation for Authentik
 */

import { createHash, randomBytes } from 'crypto';
import { SignJWT, jwtVerify } from 'jose';

// OAuth2 configuration from environment
const AUTHENTIK_BASE_URL = process.env.AUTHENTIK_BASE_URL!;
const CLIENT_ID = process.env.CLIENT_ID!;
const CLIENT_SECRET = process.env.CLIENT_SECRET!;
const APP_SLUG = process.env.APP_SLUG!;
const APP_BASE_URL = process.env.APP_BASE_URL!;

// OAuth2 endpoints
const AUTHORIZE_URL = `${AUTHENTIK_BASE_URL}/application/o/authorize/`;
const TOKEN_URL = `${AUTHENTIK_BASE_URL}/application/o/token/`;
const USERINFO_URL = `${AUTHENTIK_BASE_URL}/application/o/userinfo/`;
const LOGOUT_URL = `${AUTHENTIK_BASE_URL}/application/o/${APP_SLUG}/end-session/`;

// Store PKCE verifiers and state (in production, use Redis)
const pkceStore = new Map<string, { verifier: string; state: string }>();

/**
 * Generate PKCE challenge and verifier
 */
export function generatePKCE() {
  const verifier = randomBytes(32).toString('base64url');
  const challenge = createHash('sha256').update(verifier).digest('base64url');
  return { verifier, challenge };
}

/**
 * Generate state for CSRF protection
 */
export function generateState(): string {
  return randomBytes(32).toString('hex');
}

/**
 * Build authorization URL for OAuth2 flow
 */
export function getAuthorizationUrl(): { url: string; state: string; verifier: string } {
  const state = generateState();
  const { verifier, challenge } = generatePKCE();
  
  // Store PKCE verifier and state for validation on callback
  pkceStore.set(state, { verifier, state });
  
  // Clean up old entries after 10 minutes
  setTimeout(() => {
    pkceStore.delete(state);
  }, 10 * 60 * 1000);
  
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: CLIENT_ID,
    redirect_uri: `${APP_BASE_URL}/auth/callback`,
    scope: 'openid email profile groups',
    state: state,
    code_challenge: challenge,
    code_challenge_method: 'S256'
  });
  
  const url = `${AUTHORIZE_URL}?${params.toString()}`;
  console.log(`[OAuth] Generated authorization URL with state: ${state.substring(0, 8)}...`);
  
  return { url, state, verifier };
}

/**
 * Exchange authorization code for tokens
 */
export async function exchangeCodeForTokens(
  code: string,
  state: string
): Promise<{ accessToken: string; refreshToken: string; idToken: string; expiresIn: number } | null> {
  // Validate state
  const stored = pkceStore.get(state);
  if (!stored || stored.state !== state) {
    console.error('[OAuth] Invalid state parameter');
    return null;
  }
  
  const { verifier } = stored;
  pkceStore.delete(state); // Use once only
  
  try {
    const params = new URLSearchParams({
      grant_type: 'authorization_code',
      code: code,
      redirect_uri: `${APP_BASE_URL}/auth/callback`,
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      code_verifier: verifier
    });
    
    const response = await fetch(TOKEN_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString()
    });
    
    if (!response.ok) {
      const error = await response.text();
      console.error('[OAuth] Token exchange failed:', error);
      return null;
    }
    
    const data = await response.json();
    console.log('[OAuth] Successfully exchanged code for tokens');
    
    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      idToken: data.id_token,
      expiresIn: data.expires_in || 3600
    };
  } catch (error) {
    console.error('[OAuth] Token exchange error:', error);
    return null;
  }
}

/**
 * Get user info from access token
 */
export async function getUserInfo(accessToken: string): Promise<any | null> {
  try {
    const response = await fetch(USERINFO_URL, {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });
    
    if (!response.ok) {
      console.error('[OAuth] Failed to fetch user info:', response.status, response.statusText);
      const text = await response.text();
      console.error('[OAuth] Response:', text);
      return null;
    }
    
    const userInfo = await response.json();
    console.log('[OAuth] Raw user info from Authentik:', JSON.stringify(userInfo, null, 2));
    
    // Groups might be in different fields depending on Authentik configuration
    let groups = [];
    
    // Check various possible locations for groups
    if (userInfo.groups) {
      groups = Array.isArray(userInfo.groups) ? userInfo.groups : [userInfo.groups];
    } else if (userInfo.groups_list) {
      groups = Array.isArray(userInfo.groups_list) ? userInfo.groups_list : [userInfo.groups_list];
    } else if (userInfo['http://schemas.microsoft.com/ws/2008/06/identity/claims/groups']) {
      groups = userInfo['http://schemas.microsoft.com/ws/2008/06/identity/claims/groups'];
      groups = Array.isArray(groups) ? groups : [groups];
    }
    
    console.log('[OAuth] Extracted groups:', groups);
    
    const processedUserInfo = {
      id: userInfo.sub || userInfo.id || userInfo.user_id,
      email: userInfo.email,
      name: userInfo.name || userInfo.given_name || userInfo.preferred_username,
      preferred_username: userInfo.preferred_username,
      groups: groups
    };
    
    console.log('[OAuth] Processed user info:', JSON.stringify(processedUserInfo, null, 2));
    
    return processedUserInfo;
  } catch (error) {
    console.error('[OAuth] User info error:', error);
    return null;
  }
}

/**
 * Refresh access token
 */
export async function refreshAccessToken(
  refreshToken: string
): Promise<{ accessToken: string; refreshToken: string; expiresIn: number } | null> {
  try {
    const params = new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET
    });
    
    const response = await fetch(TOKEN_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString()
    });
    
    if (!response.ok) {
      console.error('[OAuth] Token refresh failed');
      return null;
    }
    
    const data = await response.json();
    console.log('[OAuth] Successfully refreshed access token');
    
    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token || refreshToken,
      expiresIn: data.expires_in || 3600
    };
  } catch (error) {
    console.error('[OAuth] Token refresh error:', error);
    return null;
  }
}

/**
 * Build logout URL
 */
export function getLogoutUrl(idToken?: string): string {
  const params = new URLSearchParams({
    redirect_uri: `${APP_BASE_URL}/login`
  });
  
  if (idToken) {
    params.append('id_token_hint', idToken);
  }
  
  return `${LOGOUT_URL}?${params.toString()}`;
}

/**
 * Validate environment configuration
 */
export function validateOAuthConfig(): boolean {
  const required = [
    'AUTHENTIK_BASE_URL',
    'CLIENT_ID',
    'CLIENT_SECRET',
    'APP_SLUG',
    'APP_BASE_URL'
  ];
  
  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    console.error('[OAuth] Missing required environment variables:', missing.join(', '));
    return false;
  }
  
  console.log('[OAuth] Configuration validated');
  console.log(`[OAuth] Authentik URL: ${AUTHENTIK_BASE_URL}`);
  console.log(`[OAuth] App URL: ${APP_BASE_URL}`);
  console.log(`[OAuth] App Slug: ${APP_SLUG}`);
  
  return true;
}