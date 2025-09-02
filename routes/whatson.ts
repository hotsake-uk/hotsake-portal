/**
 * WhatsOn event guide route
 */

import { ToolCard, Card } from '../components/card';
import { Button, List, Badge } from '../components/ui';

export function renderWhatsOn(): string {
  const upcomingEvents = [
    {
      id: '1',
      title: 'Live Jazz Night',
      subtitle: 'Tomorrow • 8:00 PM • The Venue',
      icon: '🎺',
      badge: { label: 'Music', variant: 'primary' as const },
      actions: [
        { label: '✏️', href: '/whatson/edit/1' },
        { label: '👁️', href: '/whatson/view/1' }
      ]
    },
    {
      id: '2',
      title: 'Comedy Open Mic',
      subtitle: 'Friday • 7:30 PM • The Funny Bone',
      icon: '🎭',
      badge: { label: 'Comedy', variant: 'warning' as const },
      actions: [
        { label: '✏️', href: '/whatson/edit/2' },
        { label: '👁️', href: '/whatson/view/2' }
      ]
    },
    {
      id: '3',
      title: 'Art Exhibition Opening',
      subtitle: 'Saturday • 6:00 PM • Gallery Space',
      icon: '🎨',
      badge: { label: 'Art', variant: 'success' as const },
      actions: [
        { label: '✏️', href: '/whatson/edit/3' },
        { label: '👁️', href: '/whatson/view/3' }
      ]
    }
  ];

  const venues = [
    { name: 'The Venue', events: 12 },
    { name: 'Bootleg Social', events: 8 },
    { name: 'The Funny Bone', events: 6 },
    { name: 'Gallery Space', events: 4 }
  ];

  const categories = [
    { name: 'Music', count: 24, color: 'bg-accent-primary' },
    { name: 'Comedy', count: 15, color: 'bg-accent-warning' },
    { name: 'Art', count: 10, color: 'bg-accent-success' },
    { name: 'Theater', count: 8, color: 'bg-accent-secondary' }
  ];

  return `
    <div class="p-6 animate-fade-in">
      <!-- Header -->
      <div class="flex items-center justify-between mb-6">
        <div>
          <h2 class="text-2xl font-bold text-text-primary">WhatsOn Blackpool</h2>
          <p class="text-sm text-text-secondary mt-1">Your guide to local events and entertainment</p>
        </div>
        <div class="flex gap-2">
          ${Button({ 
            label: 'Add Event', 
            icon: '➕',
            variant: 'primary',
            htmxAttrs: { 'hx-get': '/whatson/new', 'hx-target': '#main-area' }
          })}
          ${Button({ 
            label: 'Calendar View', 
            icon: '📅',
            variant: 'secondary',
            htmxAttrs: { 'hx-get': '/whatson/calendar', 'hx-target': '#main-area' }
          })}
        </div>
      </div>
      
      <!-- Quick Stats -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        ${ToolCard({
          title: 'This Week',
          description: '${upcomingEvents.length} events happening',
          icon: '📅',
          actions: [
            { label: 'View All', url: '/whatson/week' }
          ]
        })}
        
        ${ToolCard({
          title: 'Venues',
          description: '${venues.length} active venues',
          icon: '🏛️',
          actions: [
            { label: 'Manage', url: '/whatson/venues' }
          ]
        })}
        
        ${ToolCard({
          title: 'Analytics',
          description: 'Event performance metrics',
          icon: '📊',
          actions: [
            { label: 'View Stats', url: '/whatson/stats' }
          ]
        })}
      </div>
      
      <!-- Main Content -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Events List -->
        <div class="lg:col-span-2 space-y-6">
          ${Card({
            title: 'Upcoming Events',
            content: List({ 
              items: upcomingEvents,
              className: '-mx-6 -mb-6'
            }),
            actions: [
              { label: 'View All Events', url: '/whatson/events' },
              { label: 'Export', url: '/whatson/export' }
            ]
          })}
          
          <!-- Featured Event -->
          ${Card({
            title: 'Featured Event',
            content: `
              <div class="relative overflow-hidden rounded-lg">
                <!-- Event Image Placeholder -->
                <div class="h-48 bg-gradient-to-br from-accent-primary to-accent-secondary flex items-center justify-center">
                  <span class="text-6xl">🎸</span>
                </div>
                
                <!-- Event Details -->
                <div class="p-4 space-y-3">
                  <div class="flex items-start justify-between">
                    <div>
                      <h3 class="text-lg font-semibold text-text-primary">Summer Music Festival</h3>
                      <p class="text-sm text-text-secondary mt-1">
                        Join us for a day of live music featuring local and touring bands
                      </p>
                    </div>
                    ${Badge({ label: 'Featured', variant: 'primary' })}
                  </div>
                  
                  <div class="flex items-center gap-4 text-sm text-text-secondary">
                    <span>📅 July 15, 2024</span>
                    <span>⏰ 2:00 PM - 11:00 PM</span>
                  </div>
                  
                  <div class="flex items-center gap-4 text-sm text-text-secondary">
                    <span>📍 Stanley Park</span>
                    <span>💷 £25</span>
                  </div>
                  
                  <div class="flex gap-2 pt-2">
                    ${Button({ 
                      label: 'Edit Event', 
                      variant: 'primary',
                      size: 'sm',
                      fullWidth: true
                    })}
                    ${Button({ 
                      label: 'View Details', 
                      variant: 'secondary',
                      size: 'sm',
                      fullWidth: true
                    })}
                  </div>
                </div>
              </div>
            `
          })}
        </div>
        
        <!-- Sidebar -->
        <div class="space-y-4">
          <!-- Categories -->
          ${Card({
            title: 'Categories',
            content: `
              <div class="space-y-3">
                ${categories.map(cat => `
                  <div class="flex items-center justify-between">
                    <div class="flex items-center gap-2">
                      <div class="w-3 h-3 rounded-full ${cat.color}"></div>
                      <span class="text-sm text-text-primary">${cat.name}</span>
                    </div>
                    <span class="text-sm font-semibold text-text-secondary">${cat.count}</span>
                  </div>
                `).join('')}
              </div>
            `,
            actions: [
              { label: 'Manage Categories', url: '/whatson/categories' }
            ]
          })}
          
          <!-- Top Venues -->
          ${Card({
            title: 'Top Venues',
            content: `
              <div class="space-y-3">
                ${venues.map((venue, i) => `
                  <div class="flex items-center justify-between">
                    <div class="flex items-center gap-2">
                      <span class="text-sm font-semibold text-text-secondary">${i + 1}.</span>
                      <span class="text-sm text-text-primary">${venue.name}</span>
                    </div>
                    <span class="text-xs text-text-secondary">${venue.events} events</span>
                  </div>
                `).join('')}
              </div>
            `,
            actions: [
              { label: 'All Venues', url: '/whatson/venues' }
            ]
          })}
          
          <!-- Quick Actions -->
          ${Card({
            title: 'Quick Actions',
            content: `
              <div class="space-y-2">
                ${Button({ 
                  label: 'Import Events', 
                  icon: '📥',
                  variant: 'ghost',
                  fullWidth: true,
                  size: 'sm'
                })}
                ${Button({ 
                  label: 'Export Calendar', 
                  icon: '📤',
                  variant: 'ghost',
                  fullWidth: true,
                  size: 'sm'
                })}
                ${Button({ 
                  label: 'Email Newsletter', 
                  icon: '📧',
                  variant: 'ghost',
                  fullWidth: true,
                  size: 'sm'
                })}
              </div>
            `
          })}
        </div>
      </div>
    </div>
  `;
}