import { htmlDocument } from './lib/template';

const PORT = process.env.PORT || 3000;

/**
 * Simple router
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
    
    // Serve static files
    if (path.startsWith('/htmx.min.js') || path.startsWith('/styles.css')) {
      const file = Bun.file(`./public${path}`);
      if (await file.exists()) {
        return new Response(file);
      }
    }
    
    // Find exact match
    const routeKey = `${method}:${path}`;
    const handler = this.routes.get(routeKey);
    
    if (handler) {
      return handler(req);
    }
    
    // Find pattern match (simple wildcard support)
    for (const [pattern, routeHandler] of this.routes.entries()) {
      if (pattern.startsWith(`${method}:`)) {
        const routePath = pattern.slice(method.length + 1);
        if (this.matchPath(path, routePath)) {
          return routeHandler(req);
        }
      }
    }
    
    return new Response('Not Found', { status: 404 });
  }
  
  private matchPath(path: string, pattern: string): boolean {
    // Simple wildcard matching
    if (pattern.includes('*')) {
      const regex = new RegExp('^' + pattern.replace('*', '.*') + '$');
      return regex.test(path);
    }
    return false;
  }
}

const router = new Router();

// Homepage route
router.get('/', (req) => {
  const isHtmx = req.headers.get('HX-Request') === 'true';
  
  const content = `
    <div class="layout">
      <aside class="sidebar">
        <h1>HotSake Portal</h1>
        <nav>
          <a href="/" hx-get="/" hx-target="#content" hx-push-url="true">Dashboard</a>
          <a href="/blog" hx-get="/blog" hx-target="#content" hx-push-url="true">Blog</a>
          <a href="/cli" hx-get="/cli" hx-target="#content" hx-push-url="true">CLI Tools</a>
          <a href="/jamcontrol" hx-get="/jamcontrol" hx-target="#content" hx-push-url="true">JamControl</a>
          <a href="/whatson" hx-get="/whatson" hx-target="#content" hx-push-url="true">WhatsOn</a>
        </nav>
      </aside>
      <main class="main">
        <header class="header">
          <h2>Dashboard</h2>
        </header>
        <div id="content" class="content">
          <div class="welcome-card">
            <h3>Welcome to HotSake Portal</h3>
            <p>Your central hub for managing all HotSake tools and projects.</p>
            <div class="stats-grid">
              <div class="stat-card">
                <span class="stat-number">0</span>
                <span class="stat-label">Blog Posts</span>
              </div>
              <div class="stat-card">
                <span class="stat-number">0</span>
                <span class="stat-label">Active Events</span>
              </div>
              <div class="stat-card">
                <span class="stat-number">0</span>
                <span class="stat-label">CLI Commands</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  `;
  
  if (isHtmx) {
    // Return just the content for HTMX requests
    return new Response(content, {
      headers: { 'Content-Type': 'text/html' }
    });
  }
  
  // Return full page for regular requests
  return new Response(htmlDocument({ content }), {
    headers: { 'Content-Type': 'text/html' }
  });
});

// Blog route
router.get('/blog', (req) => {
  const isHtmx = req.headers.get('HX-Request') === 'true';
  
  const fragment = `
    <div class="page-content">
      <h2>Blog Management</h2>
      <div class="tools-grid">
        <div class="tool-card">
          <h3>Create Post</h3>
          <p>Start a new blog post</p>
          <button hx-post="/api/blog/new-post" class="btn-primary">New Post</button>
        </div>
        <div class="tool-card">
          <h3>Build & Deploy</h3>
          <p>Build and publish your blog</p>
          <button hx-post="/api/blog/build" class="btn-secondary">Build Site</button>
        </div>
        <div class="tool-card">
          <h3>Recent Posts</h3>
          <p>View and edit recent posts</p>
          <div id="recent-posts">
            <p class="muted">Loading posts...</p>
          </div>
        </div>
      </div>
    </div>
  `;
  
  if (isHtmx) {
    return new Response(fragment, {
      headers: { 'Content-Type': 'text/html' }
    });
  }
  
  const fullPage = `
    <div class="layout">
      <aside class="sidebar">
        <h1>HotSake Portal</h1>
        <nav>
          <a href="/" hx-get="/" hx-target="#content" hx-push-url="true">Dashboard</a>
          <a href="/blog" hx-get="/blog" hx-target="#content" hx-push-url="true" class="active">Blog</a>
          <a href="/cli" hx-get="/cli" hx-target="#content" hx-push-url="true">CLI Tools</a>
          <a href="/jamcontrol" hx-get="/jamcontrol" hx-target="#content" hx-push-url="true">JamControl</a>
          <a href="/whatson" hx-get="/whatson" hx-target="#content" hx-push-url="true">WhatsOn</a>
        </nav>
      </aside>
      <main class="main">
        <header class="header">
          <h2>Blog Management</h2>
        </header>
        <div id="content" class="content">
          ${fragment}
        </div>
      </main>
    </div>
  `;
  
  return new Response(htmlDocument({ title: 'Blog - HotSake Portal', content: fullPage }), {
    headers: { 'Content-Type': 'text/html' }
  });
});

// CLI route
router.get('/cli', (req) => {
  const isHtmx = req.headers.get('HX-Request') === 'true';
  
  const fragment = `
    <div class="page-content">
      <h2>CLI Tools</h2>
      <div class="tools-grid">
        <div class="tool-card">
          <h3>Settings</h3>
          <p>Configure CLI tools and paths</p>
          <button hx-get="/api/cli/settings" hx-target="#settings-modal" class="btn-primary">Configure</button>
        </div>
        <div class="tool-card">
          <h3>Command History</h3>
          <p>View recent command executions</p>
          <div id="command-history">
            <p class="muted">No recent commands</p>
          </div>
        </div>
      </div>
    </div>
    <div id="settings-modal"></div>
  `;
  
  if (isHtmx) {
    return new Response(fragment, {
      headers: { 'Content-Type': 'text/html' }
    });
  }
  
  const fullPage = `
    <div class="layout">
      <aside class="sidebar">
        <h1>HotSake Portal</h1>
        <nav>
          <a href="/" hx-get="/" hx-target="#content" hx-push-url="true">Dashboard</a>
          <a href="/blog" hx-get="/blog" hx-target="#content" hx-push-url="true">Blog</a>
          <a href="/cli" hx-get="/cli" hx-target="#content" hx-push-url="true" class="active">CLI Tools</a>
          <a href="/jamcontrol" hx-get="/jamcontrol" hx-target="#content" hx-push-url="true">JamControl</a>
          <a href="/whatson" hx-get="/whatson" hx-target="#content" hx-push-url="true">WhatsOn</a>
        </nav>
      </aside>
      <main class="main">
        <header class="header">
          <h2>CLI Tools</h2>
        </header>
        <div id="content" class="content">
          ${fragment}
        </div>
      </main>
    </div>
  `;
  
  return new Response(htmlDocument({ title: 'CLI Tools - HotSake Portal', content: fullPage }), {
    headers: { 'Content-Type': 'text/html' }
  });
});

// JamControl route
router.get('/jamcontrol', (req) => {
  const isHtmx = req.headers.get('HX-Request') === 'true';
  
  const fragment = `
    <div class="page-content">
      <h2>JamControl</h2>
      <div class="tools-grid">
        <div class="tool-card">
          <h3>Active Events</h3>
          <p>Currently running jam nights</p>
          <div id="active-events">
            <p class="muted">No active events</p>
          </div>
        </div>
        <div class="tool-card">
          <h3>Organizations</h3>
          <p>Manage your organizations</p>
          <button hx-get="/api/jamcontrol/orgs" hx-target="#orgs-list" class="btn-primary">View Organizations</button>
          <div id="orgs-list"></div>
        </div>
        <div class="tool-card">
          <h3>Quick Actions</h3>
          <p>Common JamControl tasks</p>
          <button class="btn-secondary">Create Event</button>
          <button class="btn-secondary">View Participants</button>
        </div>
      </div>
    </div>
  `;
  
  if (isHtmx) {
    return new Response(fragment, {
      headers: { 'Content-Type': 'text/html' }
    });
  }
  
  const fullPage = `
    <div class="layout">
      <aside class="sidebar">
        <h1>HotSake Portal</h1>
        <nav>
          <a href="/" hx-get="/" hx-target="#content" hx-push-url="true">Dashboard</a>
          <a href="/blog" hx-get="/blog" hx-target="#content" hx-push-url="true">Blog</a>
          <a href="/cli" hx-get="/cli" hx-target="#content" hx-push-url="true">CLI Tools</a>
          <a href="/jamcontrol" hx-get="/jamcontrol" hx-target="#content" hx-push-url="true" class="active">JamControl</a>
          <a href="/whatson" hx-get="/whatson" hx-target="#content" hx-push-url="true">WhatsOn</a>
        </nav>
      </aside>
      <main class="main">
        <header class="header">
          <h2>JamControl</h2>
        </header>
        <div id="content" class="content">
          ${fragment}
        </div>
      </main>
    </div>
  `;
  
  return new Response(htmlDocument({ title: 'JamControl - HotSake Portal', content: fullPage }), {
    headers: { 'Content-Type': 'text/html' }
  });
});

// WhatsOn route
router.get('/whatson', (req) => {
  const isHtmx = req.headers.get('HX-Request') === 'true';
  
  const fragment = `
    <div class="page-content">
      <h2>WhatsOn Events</h2>
      <div class="tools-grid">
        <div class="tool-card">
          <h3>Upcoming Events</h3>
          <p>Events happening soon</p>
          <div id="upcoming-events">
            <p class="muted">Loading events...</p>
          </div>
        </div>
        <div class="tool-card">
          <h3>Event Management</h3>
          <p>Add and edit events</p>
          <button class="btn-primary">Add Event</button>
          <button class="btn-secondary">Manage Venues</button>
        </div>
        <div class="tool-card">
          <h3>Statistics</h3>
          <p>Event analytics</p>
          <div class="stats-mini">
            <div>Total Events: <strong>0</strong></div>
            <div>This Week: <strong>0</strong></div>
            <div>Active Venues: <strong>0</strong></div>
          </div>
        </div>
      </div>
    </div>
  `;
  
  if (isHtmx) {
    return new Response(fragment, {
      headers: { 'Content-Type': 'text/html' }
    });
  }
  
  const fullPage = `
    <div class="layout">
      <aside class="sidebar">
        <h1>HotSake Portal</h1>
        <nav>
          <a href="/" hx-get="/" hx-target="#content" hx-push-url="true">Dashboard</a>
          <a href="/blog" hx-get="/blog" hx-target="#content" hx-push-url="true">Blog</a>
          <a href="/cli" hx-get="/cli" hx-target="#content" hx-push-url="true">CLI Tools</a>
          <a href="/jamcontrol" hx-get="/jamcontrol" hx-target="#content" hx-push-url="true">JamControl</a>
          <a href="/whatson" hx-get="/whatson" hx-target="#content" hx-push-url="true" class="active">WhatsOn</a>
        </nav>
      </aside>
      <main class="main">
        <header class="header">
          <h2>WhatsOn Events</h2>
        </header>
        <div id="content" class="content">
          ${fragment}
        </div>
      </main>
    </div>
  `;
  
  return new Response(htmlDocument({ title: 'WhatsOn - HotSake Portal', content: fullPage }), {
    headers: { 'Content-Type': 'text/html' }
  });
});

// Start the server
const server = Bun.serve({
  port: PORT,
  fetch: (req) => router.handle(req),
});

console.log(`🔥 HotSake Portal running at http://localhost:${server.port}`);