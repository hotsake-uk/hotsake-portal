/**
 * Route registry and handler
 */

import { renderDashboard } from './dashboard';
import { renderBlog } from './blog';
import { renderCLI } from './cli';
import { renderJamControl } from './jamcontrol';
import { renderWhatsOn } from './whatson';

export interface Route {
  path: string;
  title: string;
  subtitle?: string;
  render: () => string;
  breadcrumbs?: Array<{ label: string; path?: string }>;
}

// Define all application routes
export const routes: Map<string, Route> = new Map([
  ['/', {
    path: '/',
    title: 'Dashboard',
    subtitle: 'Welcome back, Liam',
    render: renderDashboard
  }],
  ['/blog', {
    path: '/blog',
    title: 'Blog Management',
    subtitle: 'Create and manage your blog posts',
    render: renderBlog,
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'Blog' }
    ]
  }],
  ['/cli', {
    path: '/cli',
    title: 'CLI Tools',
    subtitle: 'Manage your command-line tools',
    render: renderCLI,
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'CLI' }
    ]
  }],
  ['/jamcontrol', {
    path: '/jamcontrol',
    title: 'JamControl',
    subtitle: 'Manage jam nights and open mic events',
    render: renderJamControl,
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'JamControl' }
    ]
  }],
  ['/whatson', {
    path: '/whatson',
    title: 'WhatsOn',
    subtitle: 'Blackpool event guide',
    render: renderWhatsOn,
    breadcrumbs: [
      { label: 'Home', path: '/' },
      { label: 'WhatsOn' }
    ]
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