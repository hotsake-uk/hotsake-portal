import 'dotenv/config';
import { renderTemplate, initHandlebars } from './lib/handlebars-setup';
import { getRoute, renderRoute } from './routes';
import { 
  getAuthorizationUrl, 
  exchangeCodeForTokens, 
  getUserInfo, 
  getLogoutUrl,
  validateOAuthConfig 
} from './src/auth/oauth';
import { 
  createSession, 
  destroySession, 
  SESSION_COOKIE_NAME,
  getSessionStats 
} from './src/auth/session';
import { 
  requireAuth, 
  requireGroup,
  getSessionFromRequest 
} from './src/auth/middleware';
import { createCookie, deleteCookie, getCookie } from './src/utils/cookies';

const PORT = process.env.PORT || 3000;

// Validate OAuth configuration on startup
if (!validateOAuthConfig()) {
  console.error('Invalid OAuth configuration. Please check your .env file.');
  process.exit(1);
}

// Navigation items for sidebar
const navItems = [
  { path: '/', label: 'Dashboard', icon: '🏠' },
  { path: '/blog', label: 'Blog', icon: '✍️' },
  { path: '/cli', label: 'Hot Sake CLI', icon: '⚡' },
  { path: '/jamcontrol', label: 'JamControl', icon: '🎸' },
  { path: '/whatson', label: 'WhatsOn', icon: '📅' },
];

// Admin navigation items
const adminNavItems = [
  { path: '/admin', label: 'Admin Panel', icon: '🔐' },
  { path: '/admin/users', label: 'Users', icon: '👥' },
  { path: '/admin/sessions', label: 'Sessions', icon: '🔑' },
];

/**
 * Router with authentication
 */
class Router {
  private routes: Map<string, (req: Request) => Response | Promise<Response>> = new Map();
  
  get(path: string, handler: (req: Request) => Response | Promise<Response>) {
    this.routes.set(`GET:${path}`, handler);
  }
  
  post(path: string, handler: (req: Request) => Response | Promise<Response>) {
    this.routes.set(`POST:${path}`, handler);
  }
  
  async handle(req: Request): Promise<Response> {
    const url = new URL(req.url);
    const path = url.pathname;
    const method = req.method;
    
    // Serve static files (always public)
    if (path.startsWith('/htmx.min.js') || path.startsWith('/styles.css')) {
      const file = Bun.file(`./public${path}`);
      if (await file.exists()) {
        return new Response(file);
      }
    }
    
    // Find exact match for custom handlers
    const routeKey = `${method}:${path}`;
    const handler = this.routes.get(routeKey);
    
    if (handler) {
      return handler(req);
    }
    
    // 404 for unmatched routes
    return new Response('Not Found', { status: 404 });
  }
}

const router = new Router();

// ============= PUBLIC ROUTES =============

// Login page
router.get('/login', async (req) => {
  console.log('[Auth] Login page requested');
  
  // Check if already logged in
  const sessionId = getCookie(req, SESSION_COOKIE_NAME);
  console.log('[Auth] Session cookie present:', !!sessionId);
  
  if (sessionId) {
    const session = await getSessionFromRequest(req);
    console.log('[Auth] Valid session found:', !!session);
    
    if (session) {
      console.log('[Auth] User already logged in, redirecting to home');
      const redirectUrl = process.env.APP_BASE_URL || `http://localhost:${PORT}`;
      return Response.redirect(redirectUrl, 302);
    }
  }
  
  const url = new URL(req.url);
  const error = url.searchParams.get('error');
  if (error) {
    console.log('[Auth] Login page error:', error);
  }
  
  const html = renderTemplate('pages/login.hbs', { error });
  return new Response(html, {
    headers: { 'Content-Type': 'text/html' }
  });
});

// ============= AUTH ROUTES =============

// Initiate OAuth login
router.get('/auth/login', async (req) => {
  const { url, state } = getAuthorizationUrl();
  
  // Store state in a secure cookie for CSRF validation
  const stateCookie = createCookie('oauth_state', state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 600, // 10 minutes
    path: '/'
  });
  
  return new Response(null, {
    status: 302,
    headers: {
      'Location': url,
      'Set-Cookie': stateCookie
    }
  });
});

// OAuth callback
router.get('/auth/callback', async (req) => {
  console.log('[Auth] Callback initiated');
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const error = url.searchParams.get('error');
  
  // Check for OAuth errors
  if (error) {
    console.error('[Auth] OAuth error:', error);
    const errorDescription = url.searchParams.get('error_description');
    if (errorDescription) {
      console.error('[Auth] Error description:', errorDescription);
    }
    return Response.redirect(`${process.env.APP_BASE_URL}/login?error=${encodeURIComponent(error)}`, 302);
  }
  
  if (!code || !state) {
    console.error('[Auth] Missing code or state');
    return Response.redirect(`${process.env.APP_BASE_URL}/login?error=Invalid callback parameters`, 302);
  }
  
  console.log('[Auth] Code and state present, validating state...');
  
  // Validate state from cookie
  const storedState = getCookie(req, 'oauth_state');
  if (!storedState || storedState !== state) {
    console.error('[Auth] State mismatch - stored:', storedState?.substring(0, 8), 'received:', state.substring(0, 8));
    return Response.redirect(`${process.env.APP_BASE_URL}/login?error=Authentication failed`, 302);
  }
  
  console.log('[Auth] State validated, exchanging code for tokens...');
  
  // Exchange code for tokens
  const tokens = await exchangeCodeForTokens(code, state);
  if (!tokens) {
    console.error('[Auth] Failed to exchange code for tokens');
    return Response.redirect(`${process.env.APP_BASE_URL}/login?error=Failed to exchange authorization code`, 302);
  }
  
  console.log('[Auth] Tokens received, fetching user info...');
  
  // Get user info
  const userInfo = await getUserInfo(tokens.accessToken);
  if (!userInfo) {
    console.error('[Auth] Failed to get user info');
    return Response.redirect(`${process.env.APP_BASE_URL}/login?error=Failed to get user information`, 302);
  }
  
  console.log('[Auth] User info received:', {
    id: userInfo.id,
    email: userInfo.email,
    groups: userInfo.groups
  });
  
  // Check if user is in required groups
  const requiredGroups = process.env.REQUIRED_GROUPS?.split(',').map(g => g.trim()) || [];
  const userGroups = userInfo.groups || [];
  
  console.log('[Auth] Required groups:', requiredGroups);
  console.log('[Auth] User groups:', userGroups);
  
  const hasRequiredGroup = requiredGroups.length === 0 || 
    requiredGroups.some(group => userGroups.includes(group));
  
  if (!hasRequiredGroup) {
    console.error('[Auth] User does not have required group access');
    console.error('[Auth] User groups:', userGroups);
    console.error('[Auth] Required groups:', requiredGroups);
    return Response.redirect(`${process.env.APP_BASE_URL}/login?error=Access denied - you do not have permission to access this application`, 302);
  }
  
  console.log('[Auth] User has required group access, creating session...');
  
  // Create session
  const session = createSession(
    userInfo,
    tokens.accessToken,
    tokens.refreshToken,
    tokens.expiresIn
  );
  
  console.log('[Auth] Session created:', session.id);
  
  // Set session cookie
  const sessionCookie = createCookie(SESSION_COOKIE_NAME, session.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60, // 7 days
    path: '/'
  });
  
  // Clear OAuth state cookie
  const clearStateCookie = deleteCookie('oauth_state');
  
  console.log(`[Auth] User ${userInfo.email} logged in successfully, redirecting to home...`);
  console.log('[Auth] Setting session cookie:', SESSION_COOKIE_NAME, '=', session.id.substring(0, 8) + '...');
  
  // Use absolute URL for redirect
  const redirectUrl = process.env.APP_BASE_URL || `http://localhost:${PORT}`;
  console.log('[Auth] Redirecting to:', redirectUrl);
  
  // Bun requires multiple Set-Cookie headers to be set as an array, not joined
  const headers = new Headers();
  headers.append('Location', redirectUrl);
  headers.append('Set-Cookie', sessionCookie);
  headers.append('Set-Cookie', clearStateCookie);
  
  return new Response(null, {
    status: 302,
    headers
  });
});

// Logout
router.post('/auth/logout', async (req) => {
  const sessionId = getCookie(req, SESSION_COOKIE_NAME);
  
  if (sessionId) {
    destroySession(sessionId);
  }
  
  const clearSessionCookie = deleteCookie(SESSION_COOKIE_NAME);
  const logoutUrl = getLogoutUrl();
  
  // Check if HTMX request
  const isHtmx = req.headers.get('HX-Request') === 'true';
  
  if (isHtmx) {
    return new Response(null, {
      status: 200,
      headers: {
        'HX-Redirect': logoutUrl,
        'Set-Cookie': clearSessionCookie
      }
    });
  }
  
  return new Response(null, {
    status: 302,
    headers: {
      'Location': logoutUrl,
      'Set-Cookie': clearSessionCookie
    }
  });
});

// ============= PROTECTED ROUTES =============

// Root redirect check
router.get('/', async (req) => {
  console.log('[Auth] Root path requested');
  const sessionId = getCookie(req, SESSION_COOKIE_NAME);
  console.log('[Auth] Root - Session cookie:', sessionId?.substring(0, 8));
  
  return requireAuth(req, async (req, session) => {
    console.log('[Auth] Root - Authenticated user:', session.userInfo.email);
    const route = getRoute('/');
    if (!route) {
      return new Response('Not Found', { status: 404 });
    }
    
    const isHtmx = req.headers.get('HX-Request') === 'true';
    
    // Render the route content with its data
    const content = await renderRoute(route);
    
    // Add user info to nav items
    const userNavItems = [...navItems];
    
    // Add admin items if user is admin
    if (session.groups.includes('app-admins')) {
      userNavItems.push(...adminNavItems);
    }
    
    // Prepare template data
    const templateData = {
      currentPath: '/',
      navItems: userNavItems,
      title: route.title,
      subtitle: route.subtitle,
      breadcrumbs: route.breadcrumbs,
      content,
      user: session.userInfo,
      isAdmin: session.groups.includes('app-admins')
    };
    
    if (isHtmx) {
      // Return app layout partial for HTMX requests
      const html = renderTemplate('partials/app-layout.hbs', templateData);
      return new Response(html, {
        headers: { 'Content-Type': 'text/html' }
      });
    }
    
    // Return full page for regular requests
    const appContent = renderTemplate('partials/app-layout.hbs', templateData);
    const html = renderTemplate('layouts/main.hbs', {
      title: `${route.title} - HotSake Portal`,
      content: appContent
    });
    
    return new Response(html, {
      headers: { 'Content-Type': 'text/html' }
    });
  });
});

// Other application routes
['/blog', '/cli', '/jamcontrol', '/whatson'].forEach(path => {
  router.get(path, (req) => requireAuth(req, async (req, session) => {
    const route = getRoute(path);
    if (!route) {
      return new Response('Not Found', { status: 404 });
    }
    
    const isHtmx = req.headers.get('HX-Request') === 'true';
    
    // Render the route content with its data
    const content = await renderRoute(route);
    
    // Add user info to nav items
    const userNavItems = [...navItems];
    
    // Add admin items if user is admin
    if (session.groups.includes('app-admins')) {
      userNavItems.push(...adminNavItems);
    }
    
    // Prepare template data
    const templateData = {
      currentPath: path,
      navItems: userNavItems,
      title: route.title,
      subtitle: route.subtitle,
      breadcrumbs: route.breadcrumbs,
      content,
      user: session.userInfo,
      isAdmin: session.groups.includes('app-admins')
    };
    
    if (isHtmx) {
      // Return app layout partial for HTMX requests
      const html = renderTemplate('partials/app-layout.hbs', templateData);
      return new Response(html, {
        headers: { 'Content-Type': 'text/html' }
      });
    }
    
    // Return full page for regular requests
    const appContent = renderTemplate('partials/app-layout.hbs', templateData);
    const html = renderTemplate('layouts/main.hbs', {
      title: `${route.title} - HotSake Portal`,
      content: appContent
    });
    
    return new Response(html, {
      headers: { 'Content-Type': 'text/html' }
    });
  }));
});

// Admin routes (require app-admins group)
router.get('/admin', (req) => requireGroup(req, 'app-admins', async (req, session) => {
  const isHtmx = req.headers.get('HX-Request') === 'true';
  
  const content = `
    <div class="p-6">
      <h1 class="text-3xl font-bold text-text-primary mb-4">Admin Panel</h1>
      <p class="text-text-secondary mb-6">Welcome to the admin panel, ${session.userInfo.email}</p>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="bg-card border border-border rounded-lg p-6">
          <h2 class="text-xl font-semibold text-text-primary mb-4">User Groups</h2>
          <ul class="space-y-2">
            ${session.groups.map(group => `
              <li class="text-text-secondary">• ${group}</li>
            `).join('')}
          </ul>
        </div>
        
        <div class="bg-card border border-border rounded-lg p-6">
          <h2 class="text-xl font-semibold text-text-primary mb-4">Quick Actions</h2>
          <div class="space-y-2">
            <button class="w-full px-4 py-2 bg-accent-primary text-background rounded-lg hover:bg-accent-primary/90"
                    hx-get="/admin/sessions" hx-target="#main-area">
              View Active Sessions
            </button>
            <button class="w-full px-4 py-2 bg-surface text-text-primary rounded-lg hover:bg-hover border border-border"
                    hx-get="/admin/users" hx-target="#main-area">
              Manage Users
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
  
  const templateData = {
    currentPath: '/admin',
    navItems: [...navItems, ...adminNavItems],
    title: 'Admin Panel',
    subtitle: 'System administration',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Admin' }
    ],
    content,
    user: session.userInfo,
    isAdmin: true
  };
  
  if (isHtmx) {
    const html = renderTemplate('partials/app-layout.hbs', templateData);
    return new Response(html, {
      headers: { 'Content-Type': 'text/html' }
    });
  }
  
  const appContent = renderTemplate('partials/app-layout.hbs', templateData);
  const html = renderTemplate('layouts/main.hbs', {
    title: 'Admin - HotSake Portal',
    content: appContent
  });
  
  return new Response(html, {
    headers: { 'Content-Type': 'text/html' }
  });
}));

// Admin sessions view
router.get('/admin/sessions', (req) => requireGroup(req, 'app-admins', async (req, session) => {
  const stats = getSessionStats();
  
  const content = `
    <div class="p-6">
      <h1 class="text-2xl font-bold text-text-primary mb-4">Active Sessions</h1>
      <div class="bg-card border border-border rounded-lg overflow-hidden">
        <table class="w-full">
          <thead class="bg-surface border-b border-border">
            <tr>
              <th class="px-4 py-3 text-left text-xs font-medium text-text-secondary uppercase">User</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-text-secondary uppercase">Groups</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-text-secondary uppercase">Created</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-text-secondary uppercase">Expires</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-border">
            ${stats.sessions.map(s => `
              <tr class="hover:bg-hover/50">
                <td class="px-4 py-3 text-sm text-text-primary">${s.email}</td>
                <td class="px-4 py-3 text-sm text-text-secondary">${s.groups.join(', ')}</td>
                <td class="px-4 py-3 text-sm text-text-secondary">${new Date(s.createdAt).toLocaleString()}</td>
                <td class="px-4 py-3 text-sm text-text-secondary">${new Date(s.expiresAt).toLocaleString()}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      <div class="mt-4 text-sm text-text-secondary">
        Total Sessions: ${stats.totalSessions} | Total Users: ${stats.totalUsers}
      </div>
    </div>
  `;
  
  return new Response(content, {
    headers: { 'Content-Type': 'text/html' }
  });
}));

// API endpoints
router.post('/api/blog/build', (req) => requireAuth(req, async (req, session) => {
  return new Response(JSON.stringify({ 
    success: true, 
    message: 'Blog built successfully!',
    user: session.userInfo.email
  }), {
    headers: { 'Content-Type': 'application/json' }
  });
}));

// Start the server
const server = Bun.serve({
  port: PORT,
  fetch: (req) => router.handle(req),
});

console.log(`🔥 HotSake Portal running at http://localhost:${server.port}`);
console.log(`🔐 Authentication enabled with Authentik`);