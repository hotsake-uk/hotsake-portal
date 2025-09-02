/**
 * Header component for the portal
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
 * Page header component
 */
export function Header({ title, subtitle, breadcrumbs = [], actions = [] }: HeaderProps): string {
  return `
    <div class="header-content">
      <div class="header-left">
        ${breadcrumbs.length > 0 ? `
          <nav class="breadcrumbs">
            ${breadcrumbs.map((crumb, i) => `
              ${i > 0 ? '<span class="breadcrumb-separator">/</span>' : ''}
              ${crumb.path ? `
                <a href="${crumb.path}" 
                   hx-get="${crumb.path}" 
                   hx-target="#content" 
                   hx-push-url="true"
                   class="breadcrumb-link">
                  ${crumb.label}
                </a>
              ` : `
                <span class="breadcrumb-current">${crumb.label}</span>
              `}
            `).join('')}
          </nav>
        ` : ''}
        <h2 class="header-title">${title}</h2>
        ${subtitle ? `<p class="header-subtitle">${subtitle}</p>` : ''}
      </div>
      
      ${actions.length > 0 ? `
        <div class="header-actions">
          ${actions.map(action => `
            <button 
              class="${action.className || 'btn-primary'}"
              ${action.url ? `hx-get="${action.url}"` : ''}
              ${action.onClick ? `onclick="${action.onClick}"` : ''}>
              ${action.icon ? `<span class="btn-icon">${action.icon}</span>` : ''}
              ${action.label}
            </button>
          `).join('')}
        </div>
      ` : ''}
    </div>
  `;
}