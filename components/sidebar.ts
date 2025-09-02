/**
 * Sidebar navigation component - Dark theme inspired by blog
 */

export interface NavItem {
  path: string;
  label: string;
}

export interface SidebarProps {
  currentPath?: string;
  navItems?: NavItem[];
}

const defaultNavItems: NavItem[] = [
  { path: '/', label: 'Home' },
  { path: '/blog', label: 'Blog' },
  { path: '/cli', label: 'Hot Sake' },
  { path: '/jamcontrol', label: 'JamControl' },
  { path: '/whatson', label: 'WhatsOn' },
];

/**
 * Elegant dark sidebar component
 */
export function Sidebar({ currentPath = '/', navItems = defaultNavItems }: SidebarProps = {}): string {
  return `
    <aside class="w-64 bg-dark-sidebar border-r border-gray-800 flex flex-col h-screen">
      <!-- Logo/Title Section -->
      <div class="p-6 border-b border-gray-800">
        <div class="flex items-center gap-3 mb-6">
          <!-- Geometric accent shape -->
          <div class="w-10 h-10 bg-gradient-to-br from-accent-yellow to-accent-coral rounded-tl-2xl rounded-br-2xl opacity-80"></div>
          <h1 class="text-xl font-bold">
            <span class="text-dark-text">HotSake</span>
            <span class="text-accent-red ml-1">Portal</span>
          </h1>
        </div>
      </div>
      
      <!-- Navigation -->
      <nav class="flex-1 px-4 py-6 overflow-y-auto custom-scrollbar">
        <div class="space-y-1">
          ${navItems.map(item => {
            const isActive = currentPath === item.path;
            return `
              <a href="${item.path}" 
                 hx-get="${item.path}" 
                 hx-target="#content" 
                 hx-push-url="true"
                 class="block px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
                        ${isActive 
                          ? 'bg-gray-800 text-dark-text' 
                          : 'text-dark-muted hover:text-dark-text hover:bg-gray-800/50'
                        }">
                ${item.label}
              </a>
            `;
          }).join('')}
        </div>
      </nav>
      
      <!-- Theme Selector -->
      <div class="p-4 border-t border-gray-800">
        <select class="w-full px-3 py-2 bg-gray-800 text-dark-text text-sm rounded-lg border border-gray-700 
                       focus:outline-none focus:ring-2 focus:ring-accent-red focus:border-transparent
                       transition-all duration-200 cursor-pointer">
          <option value="dark">Dark</option>
          <option value="light">Light</option>
        </select>
      </div>
      
      <!-- Filter Tags Section (like your blog) -->
      <div class="p-4 border-t border-gray-800">
        <h3 class="text-xs font-semibold text-dark-muted uppercase tracking-wider mb-3">Filter by tags</h3>
        <div class="flex flex-wrap gap-2">
          <button class="px-3 py-1 text-xs rounded-full bg-gray-800 text-dark-muted hover:bg-accent-red hover:text-white transition-all duration-200">
            #personal
          </button>
          <button class="px-3 py-1 text-xs rounded-full bg-gray-800 text-dark-muted hover:bg-accent-red hover:text-white transition-all duration-200">
            #tech
          </button>
          <button class="px-3 py-1 text-xs rounded-full bg-gray-800 text-dark-muted hover:bg-accent-red hover:text-white transition-all duration-200">
            #music
          </button>
        </div>
      </div>
      
      <!-- Recent Activity / Archive -->
      <div class="p-4 border-t border-gray-800 max-h-64 overflow-y-auto custom-scrollbar">
        <h3 class="text-xs font-semibold text-dark-muted uppercase tracking-wider mb-3">Recent Activity</h3>
        <div class="space-y-2">
          <div class="text-xs">
            <div class="text-dark-muted">Today - 14:30</div>
            <div class="text-dark-text hover:text-accent-red cursor-pointer transition-colors">Blog post published</div>
          </div>
          <div class="text-xs">
            <div class="text-dark-muted">Yesterday - 09:15</div>
            <div class="text-dark-text hover:text-accent-red cursor-pointer transition-colors">JamControl event created</div>
          </div>
        </div>
      </div>
      
      <!-- Footer with geometric accent -->
      <div class="relative p-4 border-t border-gray-800">
        <!-- Decorative shape -->
        <div class="absolute -top-6 right-4 w-8 h-8 bg-accent-coral opacity-20 transform rotate-45"></div>
        <div class="text-xs text-dark-muted">
          v1.0.0 • © 2024
        </div>
      </div>
    </aside>
  `;
}