/**
 * JamControl event management route
 */

import { ToolCard, Card, StatCard } from '../components/card';
import { Button, List, Badge } from '../components/ui';

export function renderJamControl(): string {
  const activeEvents = [
    {
      id: '1',
      title: 'Hot Sake Jam Night',
      subtitle: 'Bootleg Social • Tonight 8pm',
      icon: '🎸',
      badge: { label: 'LIVE', variant: 'success' as const },
      actions: [
        { label: 'Manage', href: '/jamcontrol/manage/1' }
      ]
    },
    {
      id: '2',
      title: 'Open Mic Monday',
      subtitle: 'The Venue • Monday 7pm',
      icon: '🎤',
      badge: { label: 'Upcoming', variant: 'warning' as const },
      actions: [
        { label: 'Edit', href: '/jamcontrol/edit/2' }
      ]
    }
  ];

  const participants = [
    {
      id: '1',
      title: 'John Doe',
      subtitle: 'Guitar • On stage',
      icon: '👤'
    },
    {
      id: '2',
      title: 'Jane Smith',
      subtitle: 'Vocals • Waiting',
      icon: '👤'
    },
    {
      id: '3',
      title: 'Mike Johnson',
      subtitle: 'Drums • Next up',
      icon: '👤'
    }
  ];

  return `
    <div class="p-6 animate-fade-in">
      <!-- Header with Actions -->
      <div class="flex items-center justify-between mb-6">
        <div>
          <h2 class="text-2xl font-bold text-text-primary">JamControl</h2>
          <p class="text-sm text-text-secondary mt-1">Manage jam nights and open mic events</p>
        </div>
        <div class="flex gap-2">
          ${Button({ 
            label: 'New Event', 
            icon: '➕',
            variant: 'primary',
            htmxAttrs: { 'hx-get': '/jamcontrol/new', 'hx-target': '#main-area' }
          })}
          ${Button({ 
            label: 'Organizations', 
            icon: '🏢',
            variant: 'secondary',
            htmxAttrs: { 'hx-get': '/jamcontrol/orgs', 'hx-target': '#main-area' }
          })}
        </div>
      </div>
      
      <!-- Stats Row -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        ${StatCard({ value: 2, label: 'Active Events', className: 'hover:shadow-lg transition-all' })}
        ${StatCard({ value: 24, label: 'Participants Tonight', trend: 'up', className: 'hover:shadow-lg transition-all' })}
        ${StatCard({ value: 156, label: 'Total Sessions', className: 'hover:shadow-lg transition-all' })}
        ${StatCard({ value: '4.8', label: 'Avg Rating', trend: 'up', className: 'hover:shadow-lg transition-all' })}
      </div>
      
      <!-- Main Content Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Active Events -->
        <div class="lg:col-span-2 space-y-6">
          ${Card({
            title: 'Active Events',
            content: List({ 
              items: activeEvents,
              className: '-mx-6 -mb-6'
            }),
            actions: [
              { label: 'View All Events', url: '/jamcontrol/events' }
            ]
          })}
          
          <!-- Tonight's Event Detail -->
          ${Card({
            title: "Tonight's Session",
            content: `
              <div class="space-y-4">
                <!-- Event Header -->
                <div class="flex items-center justify-between p-4 bg-surface rounded-lg">
                  <div>
                    <h4 class="font-semibold text-text-primary">Hot Sake Jam Night</h4>
                    <p class="text-sm text-text-secondary">Bootleg Social • Started 8:00 PM</p>
                  </div>
                  ${Badge({ label: 'LIVE', variant: 'success' })}
                </div>
                
                <!-- Stage Status -->
                <div class="grid grid-cols-3 gap-4 text-center">
                  <div class="p-3 bg-surface rounded-lg">
                    <div class="text-2xl mb-1">🎸</div>
                    <div class="text-xs text-text-secondary">On Stage</div>
                    <div class="font-semibold text-text-primary">3</div>
                  </div>
                  <div class="p-3 bg-surface rounded-lg">
                    <div class="text-2xl mb-1">⏳</div>
                    <div class="text-xs text-text-secondary">Waiting</div>
                    <div class="font-semibold text-text-primary">8</div>
                  </div>
                  <div class="p-3 bg-surface rounded-lg">
                    <div class="text-2xl mb-1">👥</div>
                    <div class="text-xs text-text-secondary">Total</div>
                    <div class="font-semibold text-text-primary">24</div>
                  </div>
                </div>
                
                <!-- Quick Controls -->
                <div class="flex gap-2">
                  ${Button({ 
                    label: 'Next Performer', 
                    variant: 'primary',
                    size: 'sm',
                    fullWidth: true
                  })}
                  ${Button({ 
                    label: 'View Queue', 
                    variant: 'secondary',
                    size: 'sm',
                    fullWidth: true
                  })}
                </div>
              </div>
            `
          })}
        </div>
        
        <!-- Sidebar -->
        <div class="space-y-4">
          <!-- Current Participants -->
          ${Card({
            title: 'Current Queue',
            content: List({ 
              items: participants.slice(0, 5),
              className: '-mx-6 -mb-6'
            }),
            actions: [
              { label: 'Manage Queue', url: '/jamcontrol/queue' }
            ]
          })}
          
          <!-- Quick Stats -->
          ${Card({
            title: 'Session Stats',
            content: `
              <div class="space-y-3">
                <div class="flex justify-between items-center">
                  <span class="text-sm text-text-secondary">Duration</span>
                  <span class="font-semibold text-text-primary">2h 15m</span>
                </div>
                <div class="flex justify-between items-center">
                  <span class="text-sm text-text-secondary">Songs Played</span>
                  <span class="font-semibold text-text-primary">18</span>
                </div>
                <div class="flex justify-between items-center">
                  <span class="text-sm text-text-secondary">Avg Wait Time</span>
                  <span class="font-semibold text-text-primary">12 min</span>
                </div>
                <div class="flex justify-between items-center">
                  <span class="text-sm text-text-secondary">Satisfaction</span>
                  <span class="font-semibold text-accent-success">95%</span>
                </div>
              </div>
            `
          })}
        </div>
      </div>
    </div>
  `;
}