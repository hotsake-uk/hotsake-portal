/**
 * Header component with semantic theming
 */

export interface HeaderProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: Breadcrumb[];
  actions?: HeaderAction[];
}

export interface Breadcrumb {
  label: string;
  path?: string;
}

export interface HeaderAction {
  label: string;
  url?: string;
  onClick?: string;
  className?: string;
  icon?: string;
}

/**
 * Elegant header component with semantic colors
 */
export function Header({ title, subtitle, breadcrumbs = [], actions = [] }: HeaderProps): string {
  return `
    <header class="bg-surface border-b border-border px-6 py-4 transition-colors duration-300">
      <div class="flex items-center justify-between">
        <div>
          ${breadcrumbs.length > 0 ? `
            <nav class="flex items-center gap-2 text-xs text-text-secondary mb-1">
              ${breadcrumbs.map((crumb, i) => `
                ${i > 0 ? '<span>/</span>' : ''}
                ${crumb.path ? `
                  <a href="${crumb.path}" 
                     hx-get="${crumb.path}" 
                     hx-target="#app-container"
                     hx-swap="innerHTML" 
                     hx-push-url="true"
                     class="hover:text-text-primary transition-colors">
                    ${crumb.label}
                  </a>
                ` : `
                  <span class="text-text-primary">${crumb.label}</span>
                `}
              `).join('')}
            </nav>
          ` : ''}
          <h2 class="text-2xl font-bold text-text-primary">${title}</h2>
          ${subtitle ? `<p class="text-sm text-text-secondary mt-1">${subtitle}</p>` : ''}
        </div>
        
        ${actions.length > 0 ? `
          <div class="flex items-center gap-2">
            ${actions.map(action => `
              <button 
                class="px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200
                       ${action.className || 'bg-accent-primary text-background hover:bg-accent-primary/90'}"
                ${action.url ? `hx-get="${action.url}"` : ''}
                ${action.onClick ? `onclick="${action.onClick}"` : ''}>
                ${action.icon ? `<span class="mr-2">${action.icon}</span>` : ''}
                ${action.label}
              </button>
            `).join('')}
          </div>
        ` : ''}
      </div>
    </header>
  `;
}