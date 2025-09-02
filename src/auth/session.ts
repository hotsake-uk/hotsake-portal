/**
 * Session management for OAuth authentication
 */

import { randomBytes } from 'crypto';

export interface UserInfo {
  id: string;
  email: string;
  name?: string;
  groups: string[];
  preferred_username?: string;
}

export interface Session {
  id: string;
  userId: string;
  email: string;
  groups: string[];
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  createdAt: number;
  userInfo: UserInfo;
}

// In-memory session store (TODO: Replace with Redis in production)
const sessions = new Map<string, Session>();
const userSessions = new Map<string, Set<string>>(); // userId -> sessionIds

// Session configuration
const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 days
const SESSION_COOKIE_NAME = 'hotsake_session';

/**
 * Generate a secure session ID
 */
export function generateSessionId(): string {
  return randomBytes(32).toString('hex');
}

/**
 * Create a new session
 */
export function createSession(
  userInfo: UserInfo,
  accessToken: string,
  refreshToken: string,
  expiresIn: number
): Session {
  const sessionId = generateSessionId();
  const now = Date.now();
  const expiresAt = now + (expiresIn * 1000);
  
  console.log('[Session] Creating session with token expiry:', {
    expiresIn: expiresIn + ' seconds',
    expiresAt: new Date(expiresAt).toISOString(),
    now: new Date(now).toISOString()
  });
  
  const session: Session = {
    id: sessionId,
    userId: userInfo.id,
    email: userInfo.email,
    groups: userInfo.groups,
    accessToken,
    refreshToken,
    expiresAt,
    createdAt: now,
    userInfo
  };
  
  // Store session
  sessions.set(sessionId, session);
  
  // Track user sessions
  if (!userSessions.has(userInfo.id)) {
    userSessions.set(userInfo.id, new Set());
  }
  userSessions.get(userInfo.id)!.add(sessionId);
  
  console.log(`[Session] Created session for user ${userInfo.email} (${userInfo.id})`);
  console.log(`[Session] User groups: ${userInfo.groups.join(', ')}`);
  
  return session;
}

/**
 * Get session by ID
 */
export function getSession(sessionId: string): Session | null {
  const session = sessions.get(sessionId);
  
  if (!session) {
    return null;
  }
  
  // Check if session has expired
  const now = Date.now();
  if (now > session.createdAt + SESSION_DURATION) {
    destroySession(sessionId);
    return null;
  }
  
  return session;
}

/**
 * Update session tokens
 */
export function updateSessionTokens(
  sessionId: string,
  accessToken: string,
  refreshToken: string,
  expiresIn: number
): void {
  const session = sessions.get(sessionId);
  if (session) {
    session.accessToken = accessToken;
    session.refreshToken = refreshToken;
    session.expiresAt = Date.now() + (expiresIn * 1000);
    console.log(`[Session] Updated tokens for session ${sessionId}`);
  }
}

/**
 * Destroy a session
 */
export function destroySession(sessionId: string): void {
  const session = sessions.get(sessionId);
  
  if (session) {
    // Remove from user sessions tracking
    const userSessionSet = userSessions.get(session.userId);
    if (userSessionSet) {
      userSessionSet.delete(sessionId);
      if (userSessionSet.size === 0) {
        userSessions.delete(session.userId);
      }
    }
    
    // Remove session
    sessions.delete(sessionId);
    console.log(`[Session] Destroyed session ${sessionId} for user ${session.email}`);
  }
}

/**
 * Destroy all sessions for a user
 */
export function destroyUserSessions(userId: string): void {
  const sessionIds = userSessions.get(userId);
  
  if (sessionIds) {
    sessionIds.forEach(sessionId => {
      sessions.delete(sessionId);
    });
    userSessions.delete(userId);
    console.log(`[Session] Destroyed all sessions for user ${userId}`);
  }
}

/**
 * Check if session access token needs refresh
 */
export function needsTokenRefresh(session: Session): boolean {
  const now = Date.now();
  const bufferTime = 5 * 60 * 1000; // 5 minutes buffer
  
  // Debug logging
  console.log('[Session] Token refresh check:', {
    now: new Date(now).toISOString(),
    expiresAt: new Date(session.expiresAt).toISOString(),
    needsRefresh: now >= (session.expiresAt - bufferTime)
  });
  
  return now >= (session.expiresAt - bufferTime);
}

/**
 * Get session statistics (for debugging)
 */
export function getSessionStats() {
  return {
    totalSessions: sessions.size,
    totalUsers: userSessions.size,
    sessions: Array.from(sessions.values()).map(s => ({
      id: s.id,
      userId: s.userId,
      email: s.email,
      groups: s.groups,
      expiresAt: new Date(s.expiresAt).toISOString(),
      createdAt: new Date(s.createdAt).toISOString()
    }))
  };
}

export { SESSION_COOKIE_NAME };