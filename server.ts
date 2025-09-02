import { htmlDocument } from './lib/template';
import { DashboardLayout, AppContent } from './components/layout';
import { Sidebar } from './components/sidebar';
import { Header } from './components/header';
import { getRoute } from './routes';

const PORT = process.env.PORT || 3000;

/**
 * Simple router with modular route handling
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
    
    // Handle application routes
    const route = getRoute(path);
    if (route && method === 'GET') {
      return this.handleRoute(req, route, path);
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
  
  private handleRoute(req: Request, route: any, currentPath: string): Response {
    const isHtmx = req.headers.get('HX-Request') === 'true';
    
    // Render the route content
    const routeContent = route.render();
    
    // Build the components
    const sidebar = Sidebar({ currentPath });
    const header = Header({ 
      title: route.title,
      subtitle: route.subtitle,
      breadcrumbs: route.breadcrumbs
    });
    
    if (isHtmx) {
      // Return sidebar + header + content for HTMX requests
      const partialContent = AppContent({
        sidebar,
        header,
        content: routeContent
      });
      return new Response(partialContent, {
        headers: { 'Content-Type': 'text/html' }
      });
    }
    
    // Return full page for regular requests
    const content = DashboardLayout({
      sidebar,
      header,
      content: routeContent
    });
    
    return new Response(
      htmlDocument({ 
        title: `${route.title} - HotSake Portal`,
        content 
      }), 
      {
        headers: { 'Content-Type': 'text/html' }
      }
    );
  }
}

const router = new Router();

// Register all application routes dynamically
[
  '/',
  '/blog',
  '/cli',
  '/jamcontrol',
  '/whatson'
].forEach(path => {
  router.get(path, (req) => {
    const route = getRoute(path);
    if (route) {
      return router.handle(req);
    }
    return new Response('Not Found', { status: 404 });
  });
});

// API endpoints (example)
router.post('/api/blog/build', async (req) => {
  // Simulate blog build process
  return new Response(JSON.stringify({ 
    success: true, 
    message: 'Blog built successfully!' 
  }), {
    headers: { 'Content-Type': 'application/json' }
  });
});

router.post('/api/cli/run', async (req) => {
  const body = await req.json();
  // Simulate command execution
  return new Response(JSON.stringify({ 
    success: true, 
    command: body.command,
    output: 'Command executed successfully' 
  }), {
    headers: { 'Content-Type': 'application/json' }
  });
});

// Start the server
const server = Bun.serve({
  port: PORT,
  fetch: (req) => router.handle(req),
});

console.log(`🔥 HotSake Portal running at http://localhost:${server.port}`);