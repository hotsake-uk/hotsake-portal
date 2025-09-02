/**
 * Sidebar navigation component with polished theming
 */

export interface NavItem {
  path: string;
  label: string;
  icon?: string;
  badge?: string | number;
}

export interface SidebarProps {
  currentPath?: string;
  navItems?: NavItem[];
}

const defaultNavItems: NavItem[] = [
  { path: '/', label: 'Dashboard', icon: '🏠' },
  { path: '/blog', label: 'Blog', icon: '✍️' },
  { path: '/cli', label: 'Hot Sake CLI', icon: '⚡' },
  { path: '/jamcontrol', label: 'JamControl', icon: '🎸' },
  { path: '/whatson', label: 'WhatsOn', icon: '📅' },
];

/**
 * Polished sidebar component with improved styling
 */
export function Sidebar({ currentPath = '/', navItems = defaultNavItems }: SidebarProps = {}): string {
  // Normalize path for comparison
  const normalizedPath = currentPath === '' ? '/' : currentPath;
  
  return `
    <aside class="w-72 bg-card border-r border-border flex flex-col h-screen transition-colors duration-300">
      <!-- Logo/Title Section with gradient accent -->
      <div class="p-6 border-b border-border bg-gradient-to-br from-card to-hover/30">
        <div class="flex items-center gap-3">
          <!-- Animated logo shape -->
          <div class="relative">
            <div class="w-12 h-12 bg-gradient-to-br from-accent-warning to-accent-primary rounded-tl-2xl rounded-br-2xl 
                        opacity-90 transform transition-transform duration-300 hover:rotate-12"></div>
            <div class="absolute inset-0 w-12 h-12 bg-gradient-to-br from-accent-primary to-accent-secondary 
                        rounded-tl-2xl rounded-br-2xl opacity-30 -rotate-6"></div>
          </div>
          <div>
            <h1 class="text-xl font-bold">
              <span class="text-text-primary">HotSake</span>
              <span class="text-accent-primary ml-1">Portal</span>
            </h1>
            <p class="text-xs text-text-secondary mt-0.5">Central Command</p>
          </div>
        </div>
      </div>
      
      <!-- Main Navigation -->
      <nav class="flex-1 p-4 overflow-y-auto custom-scrollbar">
        <div class="space-y-1">
          ${navItems.map(item => {
            const isActive = normalizedPath === item.path || 
                           (item.path !== '/' && normalizedPath.startsWith(item.path));
            return `
              <a href="${item.path}" 
                 hx-get="${item.path}" 
                 hx-target="#app-container" 
                 hx-push-url="true"
                 hx-swap="innerHTML"
                 class="group flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium 
                        transition-all duration-200 relative overflow-hidden
                        ${isActive 
                          ? 'bg-gradient-to-r from-accent-primary/10 to-accent-secondary/10 text-text-primary shadow-sm' 
                          : 'text-text-secondary hover:text-text-primary hover:bg-hover/70'
                        }">
                <!-- Active indicator bar -->
                ${isActive ? `
                  <div class="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-accent-primary to-accent-secondary"></div>
                ` : ''}
                
                <!-- Icon with subtle animation -->
                ${item.icon ? `
                  <span class="text-lg ${isActive ? 'transform scale-110' : 'group-hover:scale-110'} 
                               transition-transform duration-200">
                    ${item.icon}
                  </span>
                ` : ''}
                
                <!-- Label -->
                <span class="flex-1">${item.label}</span>
                
                <!-- Badge if present -->
                ${item.badge ? `
                  <span class="px-2 py-0.5 text-xs rounded-full 
                               ${isActive ? 'bg-accent-primary/20 text-accent-primary' : 'bg-hover text-text-secondary'}">
                    ${item.badge}
                  </span>
                ` : ''}
                
                <!-- Hover arrow indicator -->
                ${!isActive ? `
                  <span class="opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-text-secondary">
                    →
                  </span>
                ` : ''}
              </a>
            `;
          }).join('')}
        </div>
        
        <!-- Quick Actions Section -->
        <div class="mt-8 pt-4 border-t border-border">
          <h3 class="px-4 text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3">
            Quick Actions
          </h3>
          <div class="space-y-1">
            <button class="w-full flex items-center gap-3 px-4 py-2 text-sm text-text-secondary 
                          hover:text-text-primary hover:bg-hover/50 rounded-lg transition-all duration-200"
                    hx-get="/blog"
                    hx-target="#app-container"
                    hx-swap="innerHTML"
                    hx-push-url="true">
              <span>➕</span>
              <span>New Post</span>
            </button>
            <button class="w-full flex items-center gap-3 px-4 py-2 text-sm text-text-secondary 
                          hover:text-text-primary hover:bg-hover/50 rounded-lg transition-all duration-200"
                    hx-get="/jamcontrol"
                    hx-target="#app-container"
                    hx-swap="innerHTML"
                    hx-push-url="true">
              <span>🎤</span>
              <span>Start Event</span>
            </button>
          </div>
        </div>
      </nav>
      
      <!-- Theme Selector with improved styling -->
      <div class="p-4 border-t border-border bg-gradient-to-t from-hover/20 to-transparent">
        <label class="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">
          Theme
        </label>
        <select class="theme-selector w-full px-4 py-2.5 bg-card text-text-primary text-sm rounded-xl 
                       border border-border focus:outline-none focus:ring-2 focus:ring-accent-primary/50 
                       focus:border-accent-primary transition-all duration-200 cursor-pointer
                       hover:border-accent-primary/50"
                onchange="window.setTheme(this.value)">
          <option value="gruvbox-dark">🌙 Gruvbox Dark</option>
          <option value="paper">☀️ Paper Light</option>
        </select>
      </div>
      
      <!-- Status/Activity Section -->
      <div class="p-4 border-t border-border">
        <div class="flex items-center justify-between text-xs">
          <div class="flex items-center gap-2">
            <div class="w-2 h-2 bg-accent-success rounded-full animate-pulse"></div>
            <span class="text-text-secondary">All systems operational</span>
          </div>
          <button class="text-text-secondary hover:text-text-primary transition-colors duration-200">
            ⚙️
          </button>
        </div>
      </div>
      
      <!-- Footer with version -->
      <div class="relative px-4 py-3 border-t border-border bg-hover/30">
        <!-- Decorative gradient overlay -->
        <div class="absolute inset-0 bg-gradient-to-t from-accent-primary/5 to-transparent pointer-events-none"></div>
        <div class="relative flex items-center justify-between text-xs text-text-secondary">
          <span>v1.0.0</span>
          <span>© 2024 HotSake</span>
        </div>
      </div>
    </aside>
  `;
}