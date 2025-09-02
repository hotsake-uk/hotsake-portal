/**
 * Sidebar navigation component with theme support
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
 * Elegant sidebar component with theme switcher
 */
export function Sidebar({ currentPath = '/', navItems = defaultNavItems }: SidebarProps = {}): string {
  return `
    <aside class="w-64 bg-theme-accent border-r border-theme-faded-ink/20 flex flex-col h-screen transition-colors duration-300">
      <!-- Logo/Title Section -->
      <div class="p-6 border-b border-theme-faded-ink/20">
        <div class="flex items-center gap-3 mb-6">
          <!-- Geometric accent shape -->
          <div class="w-10 h-10 bg-gradient-to-br from-theme-mustard to-theme-coral rounded-tl-2xl rounded-br-2xl opacity-80"></div>
          <h1 class="text-xl font-bold">
            <span class="text-theme-ink">HotSake</span>
            <span class="text-theme-coral ml-1">Portal</span>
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
                          ? 'bg-theme-sand text-theme-ink' 
                          : 'text-theme-faded-ink hover:text-theme-ink hover:bg-theme-sand/50'
                        }">
                ${item.label}
              </a>
            `;
          }).join('')}
        </div>
      </nav>
      
      <!-- Theme Selector -->
      <div class="p-4 border-t border-theme-faded-ink/20">
        <select class="theme-selector w-full px-3 py-2 bg-theme-sand text-theme-ink text-sm rounded-lg 
                       border border-theme-faded-ink/20 focus:outline-none focus:ring-2 
                       focus:ring-theme-coral focus:border-transparent transition-all duration-200 cursor-pointer"
                onchange="window.setTheme(this.value)">
          <option value="gruvbox-dark">Gruvbox Dark</option>
          <option value="paper">Paper</option>
        </select>
      </div>
      
      <!-- Filter Tags Section -->
      <div class="p-4 border-t border-theme-faded-ink/20">
        <h3 class="text-xs font-semibold text-theme-faded-ink uppercase tracking-wider mb-3">Filter by tags</h3>
        <div class="flex flex-wrap gap-2">
          <button class="px-3 py-1 text-xs rounded-full bg-theme-sand text-theme-faded-ink 
                         hover:bg-theme-coral hover:text-theme-paper transition-all duration-200">
            #personal
          </button>
          <button class="px-3 py-1 text-xs rounded-full bg-theme-sand text-theme-faded-ink 
                         hover:bg-theme-coral hover:text-theme-paper transition-all duration-200">
            #tech
          </button>
          <button class="px-3 py-1 text-xs rounded-full bg-theme-sand text-theme-faded-ink 
                         hover:bg-theme-coral hover:text-theme-paper transition-all duration-200">
            #music
          </button>
        </div>
      </div>
      
      <!-- Recent Activity / Archive -->
      <div class="p-4 border-t border-theme-faded-ink/20 max-h-64 overflow-y-auto custom-scrollbar">
        <h3 class="text-xs font-semibold text-theme-faded-ink uppercase tracking-wider mb-3">Recent Activity</h3>
        <div class="space-y-2">
          <div class="text-xs">
            <div class="text-theme-faded-ink">Today - 14:30</div>
            <div class="text-theme-ink hover:text-theme-coral cursor-pointer transition-colors">Blog post published</div>
          </div>
          <div class="text-xs">
            <div class="text-theme-faded-ink">Yesterday - 09:15</div>
            <div class="text-theme-ink hover:text-theme-coral cursor-pointer transition-colors">JamControl event created</div>
          </div>
        </div>
      </div>
      
      <!-- Footer with geometric accent -->
      <div class="relative p-4 border-t border-theme-faded-ink/20">
        <!-- Decorative shape -->
        <div class="absolute -top-6 right-4 w-8 h-8 bg-theme-coral opacity-20 transform rotate-45"></div>
        <div class="text-xs text-theme-faded-ink">
          v1.0.0 • © 2024
        </div>
      </div>
    </aside>
  `;
}