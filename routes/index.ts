/**
 * Route registry and handler with Handlebars templates
 */

import { renderTemplate } from '../lib/handlebars-setup';

export interface Route {
  path: string;
  title: string;
  subtitle?: string;
  template: string;
  getData?: () => any | Promise<any>;
  breadcrumbs?: Array<{ label: string; path?: string }>;
}

// Define all application routes
export const routes: Map<string, Route> = new Map([
  ['/', {
    path: '/',
    title: 'Dashboard',
    subtitle: 'Welcome back, Liam',
    template: 'pages/dashboard.hbs',
    getData: () => {
      return {
        stats: [
          { value: 42, label: 'Blog Posts', trend: 'up' },
          { value: 7, label: 'Active Events', trend: 'neutral' },
          { value: 156, label: 'CLI Commands', trend: 'up' },
          { value: '98%', label: 'Uptime', trend: 'up' }
        ],
        recentActivityHtml: `
          <div class="divide-y divide-border -mx-6 -mb-6">
            <div class="flex items-center gap-4 px-6 py-3 hover:bg-hover/50 transition-colors duration-200">
              <div class="text-xl">✍️</div>
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2">
                  <h4 class="text-sm font-medium text-text-primary truncate">New blog post published</h4>
                  <span class="px-2 py-0.5 text-xs rounded-full bg-accent-primary/20 text-accent-primary">Blog</span>
                </div>
                <p class="text-xs text-text-secondary mt-0.5">2 hours ago</p>
              </div>
            </div>
            <div class="flex items-center gap-4 px-6 py-3 hover:bg-hover/50 transition-colors duration-200">
              <div class="text-xl">🎸</div>
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2">
                  <h4 class="text-sm font-medium text-text-primary truncate">JamControl event completed</h4>
                  <span class="px-2 py-0.5 text-xs rounded-full bg-accent-success/20 text-accent-success">Event</span>
                </div>
                <p class="text-xs text-text-secondary mt-0.5">5 hours ago</p>
              </div>
            </div>
          </div>
        `,
        activityActions: [
          { label: 'View All', url: '/activity', className: 'text-accent-primary hover:text-accent-primary/80' }
        ],
        quickActionsHtml: `
          <div class="space-y-3 -mx-2">
            <button class="w-full px-4 py-2 bg-surface text-text-primary rounded-lg hover:bg-accent-primary hover:text-background transition-all duration-200 text-left"
                    hx-get="/blog/new" hx-target="#main-area">
              → Create New Post
            </button>
            <button class="w-full px-4 py-2 bg-surface text-text-primary rounded-lg hover:bg-accent-primary hover:text-background transition-all duration-200 text-left"
                    hx-get="/jamcontrol/new" hx-target="#main-area">
              → Start Jam Session
            </button>
            <button class="w-full px-4 py-2 bg-surface text-text-primary rounded-lg hover:bg-accent-primary hover:text-background transition-all duration-200 text-left"
                    hx-get="/whatson/new" hx-target="#main-area">
              → Add Event
            </button>
          </div>
        `,
        systemStatusHtml: `
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div class="text-center p-3 bg-surface rounded-lg">
              <div class="text-2xl mb-1">🟢</div>
              <div class="text-xs text-text-secondary">API Status</div>
              <div class="text-sm font-medium text-text-primary">Operational</div>
            </div>
            <div class="text-center p-3 bg-surface rounded-lg">
              <div class="text-2xl mb-1">📊</div>
              <div class="text-xs text-text-secondary">Database</div>
              <div class="text-sm font-medium text-text-primary">Healthy</div>
            </div>
            <div class="text-center p-3 bg-surface rounded-lg">
              <div class="text-2xl mb-1">🚀</div>
              <div class="text-xs text-text-secondary">Deployments</div>
              <div class="text-sm font-medium text-text-primary">3 Today</div>
            </div>
            <div class="text-center p-3 bg-surface rounded-lg">
              <div class="text-2xl mb-1">💾</div>
              <div class="text-xs text-text-secondary">Storage</div>
              <div class="text-sm font-medium text-text-primary">42% Used</div>
            </div>
          </div>
        `
      };
    }
  }],
  ['/blog', {
    path: '/blog',
    title: 'Blog Management',
    subtitle: 'Create and manage your blog posts',
    template: 'pages/blog.hbs',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Blog' }
    ],
    getData: () => {
      return {
        posts: [
          {
            id: '1',
            title: 'Getting Started with HTMX and Bun',
            date: '2024-01-09',
            tags: ['tech', 'tutorial'],
            status: 'published'
          },
          {
            id: '2',
            title: 'Building a Music Event Platform',
            date: '2024-01-08',
            tags: ['music', 'development'],
            status: 'published'
          },
          {
            id: '3',
            title: 'Thoughts on Modern Web Development',
            date: '2024-01-07',
            tags: ['opinion', 'tech'],
            status: 'draft'
          }
        ],
        blogStatsHtml: `
          <div class="space-y-4">
            <div class="flex justify-between items-center">
              <span class="text-sm text-text-secondary">Total Posts</span>
              <span class="text-lg font-semibold text-text-primary">3</span>
            </div>
            <div class="flex justify-between items-center">
              <span class="text-sm text-text-secondary">Published</span>
              <span class="text-lg font-semibold text-accent-success">2</span>
            </div>
            <div class="flex justify-between items-center">
              <span class="text-sm text-text-secondary">Drafts</span>
              <span class="text-lg font-semibold text-accent-warning">1</span>
            </div>
          </div>
        `,
        popularTagsHtml: `
          <div class="flex flex-wrap gap-2">
            <span class="px-2 py-0.5 text-xs rounded-full bg-accent-primary/20 text-accent-primary">#tech (12)</span>
            <span class="px-2 py-0.5 text-xs rounded-full bg-accent-primary/20 text-accent-primary">#music (8)</span>
            <span class="px-2 py-0.5 text-xs rounded-full bg-accent-primary/20 text-accent-primary">#personal (6)</span>
            <span class="px-2 py-0.5 text-xs rounded-full bg-accent-primary/20 text-accent-primary">#tutorial (5)</span>
          </div>
        `
      };
    }
  }],
  ['/cli', {
    path: '/cli',
    title: 'CLI Tools',
    subtitle: 'Manage your command-line tools',
    template: 'pages/cli.hbs',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'CLI' }
    ],
    getData: () => ({ /* CLI data */ })
  }],
  ['/jamcontrol', {
    path: '/jamcontrol',
    title: 'JamControl',
    subtitle: 'Manage jam nights and open mic events',
    template: 'pages/jamcontrol.hbs',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'JamControl' }
    ],
    getData: () => ({ /* JamControl data */ })
  }],
  ['/whatson', {
    path: '/whatson',
    title: 'WhatsOn',
    subtitle: 'Blackpool event guide',
    template: 'pages/whatson.hbs',
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'WhatsOn' }
    ],
    getData: () => ({ /* WhatsOn data */ })
  }]
]);

/**
 * Get a route by path
 */
export function getRoute(path: string): Route | undefined {
  return routes.get(path);
}

/**
 * Get all routes as an array
 */
export function getAllRoutes(): Route[] {
  return Array.from(routes.values());
}

/**
 * Render a route with its data
 */
export async function renderRoute(route: Route): Promise<string> {
  const data = route.getData ? await route.getData() : {};
  return renderTemplate(route.template, data);
}