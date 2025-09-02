/**
 * Dashboard route - main home page
 */

import { Card, StatCard } from '../components/card';
import { Button, ButtonGroup, List, Badge } from '../components/ui';

export function renderDashboard(): string {
  const recentActivity = [
    {
      id: '1',
      title: 'New blog post published',
      subtitle: '2 hours ago',
      icon: '✍️',
      badge: { label: 'Blog', variant: 'primary' as const }
    },
    {
      id: '2',
      title: 'JamControl event completed',
      subtitle: '5 hours ago',
      icon: '🎸',
      badge: { label: 'Event', variant: 'success' as const }
    },
    {
      id: '3',
      title: 'CLI tools configuration updated',
      subtitle: 'Yesterday',
      icon: '⚡',
      badge: { label: 'System', variant: 'warning' as const }
    }
  ];

  return `
    <div class="p-6 animate-fade-in">
      <!-- Welcome Section -->
      <div class="mb-8">
        <h3 class="text-3xl font-bold text-text-primary mb-2">Welcome back!</h3>
        <p class="text-text-secondary">Here's what's happening with your HotSake tools today.</p>
      </div>
      
      <!-- Stats Grid -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        ${StatCard({ value: 42, label: 'Blog Posts', trend: 'up', className: 'hover:shadow-lg hover:scale-105 transition-all duration-300' })}
        ${StatCard({ value: 7, label: 'Active Events', trend: 'neutral', className: 'hover:shadow-lg hover:scale-105 transition-all duration-300' })}
        ${StatCard({ value: 156, label: 'CLI Commands', trend: 'up', className: 'hover:shadow-lg hover:scale-105 transition-all duration-300' })}
        ${StatCard({ value: '98%', label: 'Uptime', trend: 'up', className: 'hover:shadow-lg hover:scale-105 transition-all duration-300' })}
      </div>
      
      <!-- Main Content Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Recent Activity - 2 columns wide -->
        <div class="lg:col-span-2">
          ${Card({ 
            title: 'Recent Activity',
            content: List({ 
              items: recentActivity,
              className: '-mx-6 -mb-6'
            }),
            actions: [
              { label: 'View All', url: '/activity', className: 'text-accent-primary hover:text-accent-primary/80' }
            ]
          })}
        </div>
        
        <!-- Quick Actions - 1 column -->
        <div>
          ${Card({ 
            title: 'Quick Actions',
            content: `
              <div class="space-y-3 -mx-2">
                ${Button({ 
                  label: 'Create New Post', 
                  icon: '✍️', 
                  variant: 'ghost',
                  fullWidth: true,
                  htmxAttrs: { 'hx-get': '/blog/new', 'hx-target': '#main-area' }
                })}
                ${Button({ 
                  label: 'Start Jam Session', 
                  icon: '🎸', 
                  variant: 'ghost',
                  fullWidth: true,
                  htmxAttrs: { 'hx-get': '/jamcontrol/new', 'hx-target': '#main-area' }
                })}
                ${Button({ 
                  label: 'Add Event', 
                  icon: '📅', 
                  variant: 'ghost',
                  fullWidth: true,
                  htmxAttrs: { 'hx-get': '/whatson/new', 'hx-target': '#main-area' }
                })}
                ${Button({ 
                  label: 'Run Command', 
                  icon: '⚡', 
                  variant: 'ghost',
                  fullWidth: true,
                  htmxAttrs: { 'hx-get': '/cli', 'hx-target': '#main-area' }
                })}
              </div>
            `
          })}
        </div>
      </div>
      
      <!-- System Status -->
      <div class="mt-6">
        ${Card({
          title: 'System Overview',
          content: `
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
        })}
      </div>
    </div>
  `;
}