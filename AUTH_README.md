# Authentication Setup Guide

## Overview

HotSake Portal uses OAuth2/OIDC authentication with Authentik as the identity provider. The implementation includes:

- OAuth2 authorization code flow with PKCE
- Session-based authentication (secure httpOnly cookies)
- Automatic token refresh
- Role-based access control (RBAC) using Authentik groups
- HTMX-compatible authentication flow

## Prerequisites

1. **Authentik Instance**: You need a running Authentik instance (local or remote)
2. **OAuth2 Application**: Create an OAuth2 application in Authentik

## Authentik Configuration

### 1. Create OAuth2 Application in Authentik

1. Log into your Authentik admin panel
2. Navigate to **Applications** → **Applications**
3. Click **Create** and configure:
   - **Name**: HotSake Portal
   - **Slug**: `hotsake-portal`
   - **Provider**: Create a new OAuth2/OpenID Provider

### 2. Configure OAuth2 Provider

1. Go to **Applications** → **Providers**
2. Create a new **OAuth2/OpenID Provider** with:
   - **Name**: HotSake Portal OAuth
   - **Authorization flow**: Choose your authorization flow
   - **Client type**: Confidential
   - **Client ID**: (auto-generated, copy this)
   - **Client Secret**: (auto-generated, copy this)
   - **Redirect URIs**: `http://localhost:3000/auth/callback`
   - **Scopes**: Select:
     - `openid`
     - `email`
     - `profile`
     - `groups`

### 3. Create Groups (Optional)

For role-based access:
1. Go to **Directory** → **Groups**
2. Create groups:
   - `app-admins` - For admin access
   - `app-moderators` - For moderator access
   - `app-users` - For regular users

### 4. Assign Users to Groups

1. Go to **Directory** → **Users**
2. Edit user and add to appropriate groups

## Application Configuration

### 1. Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
# Authentik OAuth Configuration
AUTHENTIK_BASE_URL=http://localhost:9000  # Your Authentik URL
CLIENT_ID=your_client_id_here            # From Authentik provider
CLIENT_SECRET=your_client_secret_here    # From Authentik provider
APP_SLUG=hotsake-portal                  # Your app slug

# Application Settings
APP_BASE_URL=http://localhost:3000       # Your app URL
SESSION_SECRET=generate_random_32_chars   # Random secret for sessions
NODE_ENV=development                      # or 'production'
PORT=3000
```

### 2. Generate Session Secret

Generate a secure random string:

```bash
openssl rand -hex 32
```

## Running the Application

1. Install dependencies:
```bash
bun install
```

2. Ensure `.env` is configured

3. Start the server:
```bash
bun run server.ts
```

4. Visit http://localhost:3000 - you'll be redirected to login

## Authentication Flow

### Login Process
1. User visits protected route → Redirected to `/login`
2. User clicks "Login with Authentik"
3. Redirected to Authentik for authentication
4. After successful auth, redirected back to `/auth/callback`
5. Session created, cookie set
6. User redirected to homepage

### Session Management
- Sessions stored in memory (TODO: Redis for production)
- Session duration: 7 days
- Automatic token refresh before expiry
- Secure httpOnly cookies

### Logout Process
1. User clicks logout
2. Session destroyed server-side
3. Cookie cleared
4. Redirected to Authentik logout
5. Finally redirected to login page

## Protected Routes

### Public Routes
- `/login` - Login page
- `/auth/login` - OAuth initiation
- `/auth/callback` - OAuth callback
- Static files (`/styles.css`, `/htmx.min.js`)

### Protected Routes (Require Authentication)
- `/` - Dashboard
- `/blog` - Blog management
- `/cli` - CLI tools
- `/jamcontrol` - Event management
- `/whatson` - Event guide
- `/api/*` - API endpoints

### Admin Routes (Require `app-admins` group)
- `/admin` - Admin panel
- `/admin/sessions` - View active sessions
- `/admin/users` - User management

## Role-Based Access Control

### Checking Groups in Routes

```typescript
// Require specific group
router.get('/admin', (req) => 
  requireGroup(req, 'app-admins', async (req, session) => {
    // Only users in 'app-admins' group can access
  })
);

// Require any of multiple groups
router.get('/moderate', (req) => 
  requireAnyGroup(req, ['app-admins', 'app-moderators'], async (req, session) => {
    // Users in either group can access
  })
);
```

### Conditional UI Elements

In Handlebars templates:
```handlebars
{{#if isAdmin}}
  <button>Admin Action</button>
{{/if}}
```

## HTMX Integration

### Protected HTMX Requests
- Unauthorized requests return `401` with `HX-Redirect` header
- Browser automatically redirects to login

### Logout with HTMX
```html
<button hx-post="/auth/logout">Logout</button>
```

## Security Features

1. **PKCE**: Protection against authorization code interception
2. **State Parameter**: CSRF protection in OAuth flow
3. **Secure Cookies**: httpOnly, sameSite, secure (in production)
4. **Token Refresh**: Automatic refresh before expiry
5. **Session Validation**: Sessions checked on every request

## Testing Checklist

- [ ] User can access `/login` when not authenticated
- [ ] Login button redirects to Authentik
- [ ] After Authentik login, user returns to app
- [ ] Session persists across page refreshes
- [ ] Protected routes redirect to login when not authenticated
- [ ] Admin routes require `app-admins` group
- [ ] Logout clears session and redirects properly
- [ ] Token refresh works when access token expires
- [ ] HTMX requests handle auth properly

## Troubleshooting

### Common Issues

1. **"Invalid OAuth configuration"**
   - Check all required env variables are set
   - Verify Authentik is accessible at configured URL

2. **Redirect URI mismatch**
   - Ensure redirect URI in Authentik matches `APP_BASE_URL/auth/callback`

3. **Groups not showing**
   - Check user has groups assigned in Authentik
   - Verify `groups` scope is enabled in provider

4. **Session not persisting**
   - Check cookies are being set (browser dev tools)
   - Verify `APP_BASE_URL` matches actual URL

## Production Considerations

1. **Use Redis for Sessions**: Replace in-memory store
2. **HTTPS Required**: Set `NODE_ENV=production` for secure cookies
3. **Session Secret**: Use strong, unique secret
4. **Rate Limiting**: Add rate limiting to auth endpoints
5. **Monitoring**: Log auth events, monitor failed attempts

## Development Tips

- Check console logs for auth flow debugging
- View active sessions at `/admin/sessions` (admin only)
- Session data available in `req.session` in protected routes
- Use browser dev tools to inspect cookies and network requests