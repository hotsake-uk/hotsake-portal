/**
 * Blog management route
 */

import { ToolCard, Card } from '../components/card';
import { Button, List, Badge, EmptyState } from '../components/ui';

interface BlogPost {
  id: string;
  title: string;
  date: string;
  tags: string[];
  status: 'published' | 'draft';
}

const mockPosts: BlogPost[] = [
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
];

export function renderBlog(): string {
  const postItems = mockPosts.map(post => ({
    id: post.id,
    title: post.title,
    subtitle: `${post.date} • ${post.tags.map(tag => `#${tag}`).join(' ')}`,
    icon: post.status === 'published' ? '📝' : '📄',
    badge: {
      label: post.status,
      variant: post.status === 'published' ? 'success' as const : 'warning' as const
    },
    actions: [
      { label: '✏️', href: `/blog/edit/${post.id}` },
      { label: '👁️', href: `/blog/preview/${post.id}` }
    ]
  }));

  return `
    <div class="p-6 animate-fade-in">
      <!-- Actions Bar -->
      <div class="flex items-center justify-between mb-6">
        <div>
          <h2 class="text-2xl font-bold text-text-primary">Blog Management</h2>
          <p class="text-sm text-text-secondary mt-1">Create and manage your blog posts</p>
        </div>
        <div class="flex gap-2">
          ${Button({ 
            label: 'New Post', 
            icon: '✍️',
            variant: 'primary',
            htmxAttrs: { 'hx-get': '/blog/new', 'hx-target': '#main-area' }
          })}
          ${Button({ 
            label: 'Build Site', 
            icon: '🚀',
            variant: 'secondary',
            htmxAttrs: { 'hx-post': '/api/blog/build', 'hx-target': '#main-area' }
          })}
        </div>
      </div>
      
      <!-- Quick Actions Grid -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        ${ToolCard({
          title: 'Create Post',
          description: 'Start writing a new blog post',
          icon: '✍️',
          actions: [
            { label: 'New Post', url: '/blog/new' }
          ]
        })}
        
        ${ToolCard({
          title: 'Media Library',
          description: 'Manage images and assets',
          icon: '🖼️',
          actions: [
            { label: 'Browse', url: '/blog/media' }
          ]
        })}
        
        ${ToolCard({
          title: 'Analytics',
          description: 'View blog statistics',
          icon: '📊',
          actions: [
            { label: 'View Stats', url: '/blog/stats' }
          ]
        })}
      </div>
      
      <!-- Posts List -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2">
          ${Card({
            title: 'Recent Posts',
            content: mockPosts.length > 0 
              ? List({ items: postItems, className: '-mx-6 -mb-6' })
              : EmptyState({
                  icon: '📝',
                  title: 'No posts yet',
                  description: 'Start by creating your first blog post',
                  action: { label: 'Create Post', href: '/blog/new' }
                }),
            actions: mockPosts.length > 0 
              ? [{ label: 'View All Posts', url: '/blog/posts' }]
              : []
          })}
        </div>
        
        <!-- Stats Sidebar -->
        <div class="space-y-4">
          ${Card({
            title: 'Blog Stats',
            content: `
              <div class="space-y-4">
                <div class="flex justify-between items-center">
                  <span class="text-sm text-text-secondary">Total Posts</span>
                  <span class="text-lg font-semibold text-text-primary">${mockPosts.length}</span>
                </div>
                <div class="flex justify-between items-center">
                  <span class="text-sm text-text-secondary">Published</span>
                  <span class="text-lg font-semibold text-accent-success">
                    ${mockPosts.filter(p => p.status === 'published').length}
                  </span>
                </div>
                <div class="flex justify-between items-center">
                  <span class="text-sm text-text-secondary">Drafts</span>
                  <span class="text-lg font-semibold text-accent-warning">
                    ${mockPosts.filter(p => p.status === 'draft').length}
                  </span>
                </div>
              </div>
            `
          })}
          
          ${Card({
            title: 'Popular Tags',
            content: `
              <div class="flex flex-wrap gap-2">
                ${Badge({ label: '#tech (12)', variant: 'primary' })}
                ${Badge({ label: '#music (8)', variant: 'primary' })}
                ${Badge({ label: '#personal (6)', variant: 'primary' })}
                ${Badge({ label: '#tutorial (5)', variant: 'primary' })}
              </div>
            `
          })}
        </div>
      </div>
    </div>
  `;
}