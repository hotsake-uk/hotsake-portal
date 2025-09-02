/**
 * Sidebar navigation component
 */

export interface NavItem {
  path: string;
  label: string;
  icon?: string;
}

export interface SidebarProps {
  currentPath?: string;
  navItems?: NavItem[];
}

const defaultNavItems: NavItem[] = [
  { path: '/', label: 'Dashboard', icon: '📊' },
  { path: '/blog', label: 'Blog', icon: '✍️' },
  { path: '/cli', label: 'CLI Tools', icon: '⚡' },
  { path: '/jamcontrol', label: 'JamControl', icon: '🎸' },
  { path: '/whatson', label: 'WhatsOn', icon: '📅' },
];

/**
 * Sidebar component with navigation
 */
export function Sidebar({ currentPath = '/', navItems = defaultNavItems }: SidebarProps = {}): string {
  return `
    <div class="sidebar-content">
      <h1 class="sidebar-title">
        <span class="logo-text">HotSake</span>
        <span class="logo-accent">Portal</span>
      </h1>
      
      <nav class="sidebar-nav">
        ${navItems.map(item => `
          <a href="${item.path}" 
             hx-get="${item.path}" 
             hx-target="#content" 
             hx-push-url="true"
             class="nav-link ${currentPath === item.path ? 'active' : ''}">
            <span class="nav-icon">${item.icon || ''}</span>
            <span class="nav-label">${item.label}</span>
          </a>
        `).join('')}
      </nav>
      
      <div class="sidebar-footer">
        <div class="theme-selector-container">
          <select class="theme-selector" onchange="window.changeTheme(this.value)">
            <option value="paper">Paper Theme</option>
            <option value="dark">Dark Theme</option>
          </select>
        </div>
        <div class="sidebar-info">
          <p class="sidebar-version">v1.0.0</p>
        </div>
      </div>
    </div>
  `;
}