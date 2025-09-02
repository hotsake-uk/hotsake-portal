/**
 * CLI tools management route
 */

import { ToolCard, Card } from '../components/card';
import { Button, List, Badge } from '../components/ui';

export function renderCLI(): string {
  const recentCommands = [
    {
      id: '1',
      title: 'bun run dev',
      subtitle: 'Started development server • 10 mins ago',
      icon: '⚡',
      badge: { label: 'Success', variant: 'success' as const }
    },
    {
      id: '2',
      title: 'bun run build',
      subtitle: 'Built production bundle • 1 hour ago',
      icon: '📦',
      badge: { label: 'Success', variant: 'success' as const }
    },
    {
      id: '3',
      title: 'bun test',
      subtitle: 'Ran test suite • 2 hours ago',
      icon: '🧪',
      badge: { label: 'Failed', variant: 'danger' as const }
    }
  ];

  return `
    <div class="p-6 animate-fade-in">
      <!-- Header -->
      <div class="mb-6">
        <h2 class="text-2xl font-bold text-text-primary">CLI Tools</h2>
        <p class="text-sm text-text-secondary mt-1">Manage your command-line tools and scripts</p>
      </div>
      
      <!-- Tools Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        ${ToolCard({
          title: 'Terminal',
          description: 'Execute commands directly',
          icon: '💻',
          actions: [
            { label: 'Open Terminal', url: '/cli/terminal' }
          ]
        })}
        
        ${ToolCard({
          title: 'Scripts',
          description: 'Manage package.json scripts',
          icon: '📜',
          actions: [
            { label: 'View Scripts', url: '/cli/scripts' }
          ]
        })}
        
        ${ToolCard({
          title: 'Environment',
          description: 'Configure environment variables',
          icon: '🔧',
          actions: [
            { label: 'Settings', url: '/cli/env' }
          ]
        })}
      </div>
      
      <!-- Main Content -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Command History -->
        <div class="lg:col-span-2">
          ${Card({
            title: 'Command History',
            content: List({ 
              items: recentCommands,
              className: '-mx-6 -mb-6'
            }),
            actions: [
              { label: 'Clear History', onClick: 'clearHistory()' },
              { label: 'Export', url: '/cli/export' }
            ]
          })}
        </div>
        
        <!-- Quick Commands -->
        <div class="space-y-4">
          ${Card({
            title: 'Quick Commands',
            content: `
              <div class="space-y-2">
                <button class="w-full p-3 bg-surface hover:bg-hover rounded-lg text-left transition-all duration-200
                               font-mono text-sm text-accent-secondary group"
                        onclick="runCommand('bun run dev')">
                  <span class="text-text-secondary">$</span> bun run dev
                  <span class="float-right opacity-0 group-hover:opacity-100 transition-opacity">▶</span>
                </button>
                <button class="w-full p-3 bg-surface hover:bg-hover rounded-lg text-left transition-all duration-200
                               font-mono text-sm text-accent-secondary group"
                        onclick="runCommand('bun run build')">
                  <span class="text-text-secondary">$</span> bun run build
                  <span class="float-right opacity-0 group-hover:opacity-100 transition-opacity">▶</span>
                </button>
                <button class="w-full p-3 bg-surface hover:bg-hover rounded-lg text-left transition-all duration-200
                               font-mono text-sm text-accent-secondary group"
                        onclick="runCommand('bun test')">
                  <span class="text-text-secondary">$</span> bun test
                  <span class="float-right opacity-0 group-hover:opacity-100 transition-opacity">▶</span>
                </button>
                <button class="w-full p-3 bg-surface hover:bg-hover rounded-lg text-left transition-all duration-200
                               font-mono text-sm text-accent-secondary group"
                        onclick="runCommand('bun run lint')">
                  <span class="text-text-secondary">$</span> bun run lint
                  <span class="float-right opacity-0 group-hover:opacity-100 transition-opacity">▶</span>
                </button>
              </div>
            `
          })}
          
          ${Card({
            title: 'System Info',
            content: `
              <div class="space-y-2 text-sm">
                <div class="flex justify-between">
                  <span class="text-text-secondary">Bun Version</span>
                  <span class="font-mono text-text-primary">1.0.25</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-text-secondary">Node Version</span>
                  <span class="font-mono text-text-primary">20.10.0</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-text-secondary">Platform</span>
                  <span class="font-mono text-text-primary">darwin</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-text-secondary">Memory</span>
                  <span class="font-mono text-text-primary">16 GB</span>
                </div>
              </div>
            `
          })}
        </div>
      </div>
      
      <!-- Terminal Output Preview -->
      <div class="mt-6">
        ${Card({
          title: 'Output',
          content: `
            <div class="bg-black/90 rounded-lg p-4 font-mono text-xs text-green-400 overflow-x-auto">
              <div class="opacity-60">$ bun run dev</div>
              <div class="mt-2">
                <span class="text-blue-400">🔥</span> Server running at http://localhost:3000<br/>
                <span class="text-yellow-400">⚡</span> Hot reload enabled<br/>
                <span class="text-green-400">✓</span> Ready in 125ms
              </div>
            </div>
          `,
          className: 'font-mono'
        })}
      </div>
    </div>
  `;
}