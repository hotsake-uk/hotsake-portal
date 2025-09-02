import { htmlDocument } from './lib/template';
import { DashboardLayout } from './components/layout';
import { Sidebar } from './components/sidebar';
import { Header } from './components/header';
import { Card, StatCard, ToolCard } from './components/card';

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
  
  const dashboardContent = `
    <div class="p-6 animate-fade-in">
      <div class="mb-6">
        <h3 class="text-2xl font-bold text-theme-ink mb-2">Welcome to HotSake Portal</h3>
        <p class="text-theme-faded-ink">Your central hub for managing all HotSake tools and projects.</p>
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        ${StatCard({ value: 42, label: 'Blog Posts', trend: 'up' })}
        ${StatCard({ value: 7, label: 'Active Events' })}
        ${StatCard({ value: 156, label: 'CLI Commands', trend: 'up' })}
      </div>
      
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        ${Card({ 
          title: 'Recent Activity',
          content: `
            <div class="space-y-2">
              <div class="pb-2 border-b border-theme-faded-ink/20">
                <div class="text-xs text-theme-faded-ink">2 hours ago</div>
                <div class="text-sm text-theme-ink">New blog post published: "Getting Started with HTMX"</div>
              </div>
              <div class="pb-2 border-b border-theme-faded-ink/20">
                <div class="text-xs text-theme-faded-ink">5 hours ago</div>
                <div class="text-sm text-theme-ink">JamControl event completed successfully</div>
              </div>
              <div>
                <div class="text-xs text-theme-faded-ink">Yesterday</div>
                <div class="text-sm text-theme-ink">CLI tools configuration updated</div>
              </div>
            </div>
          `,
          actions: [{ label: 'View All', url: '/activity' }]
        })}
        
        ${Card({ 
          title: 'Quick Actions',
          content: `
            <div class="space-y-3">
              <button class="w-full px-4 py-2 bg-theme-accent text-theme-ink rounded-lg hover:bg-theme-coral hover:text-theme-paper transition-all duration-200 text-left">
                → Create New Blog Post
              </button>
              <button class="w-full px-4 py-2 bg-theme-accent text-theme-ink rounded-lg hover:bg-theme-coral hover:text-theme-paper transition-all duration-200 text-left">
                → Start Jam Night Session
              </button>
              <button class="w-full px-4 py-2 bg-theme-accent text-theme-ink rounded-lg hover:bg-theme-coral hover:text-theme-paper transition-all duration-200 text-left">
                → Add WhatsOn Event
              </button>
            </div>
          `
        })}
      </div>
    </div>
  `;
  
  if (isHtmx) {
    // Return just the dashboard content for HTMX requests
    return new Response(dashboardContent, {
      headers: { 'Content-Type': 'text/html' }
    });
  }
  
  // Return full page for regular requests
  const content = DashboardLayout({
    sidebar: Sidebar({ currentPath: '/' }),
    header: Header({ 
      title: 'Dashboard',
      subtitle: 'Welcome back, Liam'
    }),
    content: dashboardContent
  });
  
  return new Response(htmlDocument({ content }), {
    headers: { 'Content-Type': 'text/html' }
  });
});

// Blog route
router.get('/blog', (req) => {
  const isHtmx = req.headers.get('HX-Request') === 'true';
  
  const blogContent = `
    <div class="p-6 animate-fade-in">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        ${ToolCard({
          title: 'Create Post',
          description: 'Start a new blog post',
          icon: '✍️',
          actions: [
            { label: 'New Post', url: '/api/blog/new-post' }
          ]
        })}
        
        ${ToolCard({
          title: 'Build & Deploy',
          description: 'Build and publish your blog',
          icon: '🚀',
          actions: [
            { label: 'Build Site', url: '/api/blog/build' }
          ]
        })}
        
        ${ToolCard({
          title: 'Recent Posts',
          description: 'View and edit recent posts',
          icon: '📝',
          actions: [
            { label: 'View All', url: '/api/blog/posts' }
          ]
        })}
      </div>
      
      <div class="mt-8">
        ${Card({
          title: 'Latest Posts',
          content: `
            <div class="space-y-3">
              <div class="pb-3 border-b border-theme-faded-ink/20">
                <div class="text-xs text-theme-faded-ink mb-1">2024-01-09</div>
                <h4 class="text-theme-ink font-medium">Hello World...</h4>
                <div class="text-xs text-theme-faded-ink mt-1">#personal #tech</div>
              </div>
              <div class="text-sm text-theme-faded-ink italic">Loading more posts...</div>
            </div>
          `
        })}
      </div>
    </div>
  `;
  
  if (isHtmx) {
    return new Response(blogContent, {
      headers: { 'Content-Type': 'text/html' }
    });
  }
  
  const content = DashboardLayout({
    sidebar: Sidebar({ currentPath: '/blog' }),
    header: Header({ 
      title: 'Blog Management',
      subtitle: 'Create and manage your blog posts',
      breadcrumbs: [
        { label: 'Home', path: '/' },
        { label: 'Blog' }
      ]
    }),
    content: blogContent
  });
  
  return new Response(htmlDocument({ title: 'Blog - HotSake Portal', content }), {
    headers: { 'Content-Type': 'text/html' }
  });
});

// CLI route
router.get('/cli', (req) => {
  const isHtmx = req.headers.get('HX-Request') === 'true';
  
  const cliContent = `
    <div class="p-6 animate-fade-in">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        ${ToolCard({
          title: 'Settings',
          description: 'Configure CLI tools and paths',
          icon: '⚙️',
          actions: [
            { label: 'Configure', url: '/api/cli/settings' }
          ]
        })}
        
        ${ToolCard({
          title: 'Command History',
          description: 'View recent command executions',
          icon: '📜',
          actions: [
            { label: 'View History', url: '/api/cli/history' }
          ]
        })}
      </div>
      
      <div class="mt-8">
        ${Card({
          title: 'Quick Commands',
          content: `
            <div class="space-y-2">
              <code class="block p-3 bg-theme-paper rounded text-sm text-theme-mint font-mono">$ bun run dev</code>
              <code class="block p-3 bg-theme-paper rounded text-sm text-theme-mint font-mono">$ bun run build</code>
              <code class="block p-3 bg-theme-paper rounded text-sm text-theme-mint font-mono">$ bun run publish</code>
            </div>
          `
        })}
      </div>
    </div>
  `;
  
  if (isHtmx) {
    return new Response(cliContent, {
      headers: { 'Content-Type': 'text/html' }
    });
  }
  
  const content = DashboardLayout({
    sidebar: Sidebar({ currentPath: '/cli' }),
    header: Header({ 
      title: 'CLI Tools',
      subtitle: 'Manage your command-line tools',
      breadcrumbs: [
        { label: 'Home', path: '/' },
        { label: 'CLI' }
      ]
    }),
    content: cliContent
  });
  
  return new Response(htmlDocument({ title: 'CLI Tools - HotSake Portal', content }), {
    headers: { 'Content-Type': 'text/html' }
  });
});

// JamControl route
router.get('/jamcontrol', (req) => {
  const isHtmx = req.headers.get('HX-Request') === 'true';
  
  const jamContent = `
    <div class="p-6 animate-fade-in">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        ${ToolCard({
          title: 'Active Events',
          description: 'Currently running jam nights',
          icon: '🎸',
          status: 'active',
          actions: [
            { label: 'View Events', url: '/api/jamcontrol/events' }
          ]
        })}
        
        ${ToolCard({
          title: 'Organizations',
          description: 'Manage your organizations',
          icon: '🏢',
          actions: [
            { label: 'View Orgs', url: '/api/jamcontrol/orgs' }
          ]
        })}
        
        ${ToolCard({
          title: 'Quick Actions',
          description: 'Common JamControl tasks',
          icon: '⚡',
          actions: [
            { label: 'Create Event', url: '/api/jamcontrol/new' },
            { label: 'Participants', url: '/api/jamcontrol/participants' }
          ]
        })}
      </div>
      
      <div class="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        ${Card({
          title: 'Tonight\'s Event',
          content: `
            <div class="space-y-3">
              <div class="flex justify-between items-center">
                <span class="text-theme-ink font-medium">Hot Sake Jam Night</span>
                <span class="px-2 py-1 bg-theme-mint text-theme-paper rounded text-xs">LIVE</span>
              </div>
              <div class="text-sm text-theme-faded-ink">
                <div>📍 Bootleg Social</div>
                <div>👥 12 participants</div>
                <div>🎵 3 on stage</div>
              </div>
            </div>
          `
        })}
        
        ${Card({
          title: 'Recent Sessions',
          content: `
            <div class="space-y-2 text-sm">
              <div class="flex justify-between">
                <span class="text-theme-ink">Monday Jam</span>
                <span class="text-theme-faded-ink">24 participants</span>
              </div>
              <div class="flex justify-between">
                <span class="text-theme-ink">Friday Night</span>
                <span class="text-theme-faded-ink">31 participants</span>
              </div>
            </div>
          `
        })}
      </div>
    </div>
  `;
  
  if (isHtmx) {
    return new Response(jamContent, {
      headers: { 'Content-Type': 'text/html' }
    });
  }
  
  const content = DashboardLayout({
    sidebar: Sidebar({ currentPath: '/jamcontrol' }),
    header: Header({ 
      title: 'JamControl',
      subtitle: 'Manage jam nights and open mic events',
      breadcrumbs: [
        { label: 'Home', path: '/' },
        { label: 'JamControl' }
      ],
      actions: [
        { label: '+ New Event', url: '/jamcontrol/new', className: 'bg-theme-mint text-theme-paper hover:bg-theme-mint/90' }
      ]
    }),
    content: jamContent
  });
  
  return new Response(htmlDocument({ title: 'JamControl - HotSake Portal', content }), {
    headers: { 'Content-Type': 'text/html' }
  });
});

// WhatsOn route
router.get('/whatson', (req) => {
  const isHtmx = req.headers.get('HX-Request') === 'true';
  
  const whatsOnContent = `
    <div class="p-6 animate-fade-in">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        ${ToolCard({
          title: 'Upcoming Events',
          description: 'Events happening soon',
          icon: '📅',
          actions: [
            { label: 'View All', url: '/api/whatson/events' }
          ]
        })}
        
        ${ToolCard({
          title: 'Event Management',
          description: 'Add and edit events',
          icon: '✏️',
          actions: [
            { label: 'Add Event', url: '/api/whatson/new' },
            { label: 'Venues', url: '/api/whatson/venues' }
          ]
        })}
        
        ${ToolCard({
          title: 'Statistics',
          description: 'Event analytics',
          icon: '📊',
          actions: [
            { label: 'View Stats', url: '/api/whatson/stats' }
          ]
        })}
      </div>
      
      <div class="mt-8">
        ${Card({
          title: 'This Week in Blackpool',
          content: `
            <div class="space-y-3">
              <div class="pb-3 border-b border-theme-faded-ink/20">
                <div class="flex justify-between items-start">
                  <div>
                    <h4 class="text-theme-ink font-medium">Live Jazz Night</h4>
                    <div class="text-xs text-theme-faded-ink mt-1">Tomorrow • 8:00 PM • The Venue</div>
                  </div>
                  <span class="px-2 py-1 bg-theme-accent text-theme-ink rounded text-xs">Music</span>
                </div>
              </div>
              <div class="pb-3 border-b border-theme-faded-ink/20">
                <div class="flex justify-between items-start">
                  <div>
                    <h4 class="text-theme-ink font-medium">Comedy Open Mic</h4>
                    <div class="text-xs text-theme-faded-ink mt-1">Friday • 7:30 PM • The Funny Bone</div>
                  </div>
                  <span class="px-2 py-1 bg-theme-accent text-theme-ink rounded text-xs">Comedy</span>
                </div>
              </div>
            </div>
          `,
          actions: [
            { label: 'View All Events', url: '/whatson/events' }
          ]
        })}
      </div>
    </div>
  `;
  
  if (isHtmx) {
    return new Response(whatsOnContent, {
      headers: { 'Content-Type': 'text/html' }
    });
  }
  
  const content = DashboardLayout({
    sidebar: Sidebar({ currentPath: '/whatson' }),
    header: Header({ 
      title: 'WhatsOn',
      subtitle: 'Blackpool event guide',
      breadcrumbs: [
        { label: 'Home', path: '/' },
        { label: 'WhatsOn' }
      ],
      actions: [
        { label: '+ Add Event', url: '/whatson/new' }
      ]
    }),
    content: whatsOnContent
  });
  
  return new Response(htmlDocument({ title: 'WhatsOn - HotSake Portal', content }), {
    headers: { 'Content-Type': 'text/html' }
  });
});

// Start the server
const server = Bun.serve({
  port: PORT,
  fetch: (req) => router.handle(req),
});

console.log(`🔥 HotSake Portal running at http://localhost:${server.port}`);