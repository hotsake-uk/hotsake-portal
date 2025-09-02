/**
 * Card components with Tailwind styling
 */

export interface CardProps {
  title: string;
  content: string;
  className?: string;
  actions?: CardAction[];
}

export interface CardAction {
  label: string;
  url?: string;
  onClick?: string;
  className?: string;
  htmxAttrs?: Record<string, string>;
}

/**
 * Elegant dark card component
 */
export function Card({ title, content, className = '', actions = [] }: CardProps): string {
  const htmxAttrString = (attrs?: Record<string, string>) => {
    if (!attrs) return '';
    return Object.entries(attrs)
      .map(([key, value]) => `${key}="${value}"`)
      .join(' ');
  };

  return `
    <div class="bg-dark-sidebar border border-gray-800 rounded-lg p-6 ${className}">
      <h3 class="text-lg font-semibold text-dark-text mb-3">${title}</h3>
      <div class="text-dark-muted">
        ${content}
      </div>
      ${actions.length > 0 ? `
        <div class="flex gap-2 mt-4">
          ${actions.map(action => `
            <button 
              class="px-3 py-1.5 text-sm rounded-lg transition-all duration-200
                     ${action.className || 'bg-gray-800 text-dark-text hover:bg-accent-red hover:text-white'}"
              ${action.url ? `hx-get="${action.url}"` : ''}
              ${action.onClick ? `onclick="${action.onClick}"` : ''}
              ${htmxAttrString(action.htmxAttrs)}>
              ${action.label}
            </button>
          `).join('')}
        </div>
      ` : ''}
    </div>
  `;
}

/**
 * Statistics card component
 */
export interface StatCardProps {
  value: string | number;
  label: string;
  trend?: 'up' | 'down' | 'neutral';
  className?: string;
}

export function StatCard({ value, label, trend, className = '' }: StatCardProps): string {
  const trendIcon = trend === 'up' ? '↑' : trend === 'down' ? '↓' : '';
  const trendColor = trend === 'up' ? 'text-accent-teal' : trend === 'down' ? 'text-accent-red' : '';

  return `
    <div class="bg-dark-sidebar border border-gray-800 rounded-lg p-4 ${className}">
      <div class="flex items-baseline gap-2">
        <span class="text-3xl font-bold text-dark-text">${value}</span>
        ${trendIcon ? `<span class="${trendColor} text-lg">${trendIcon}</span>` : ''}
      </div>
      <div class="text-sm text-dark-muted mt-1">${label}</div>
    </div>
  `;
}

/**
 * Tool card component for dashboard
 */
export interface ToolCardProps {
  title: string;
  description: string;
  icon?: string;
  actions?: CardAction[];
  status?: 'active' | 'inactive' | 'warning';
}

export function ToolCard({ title, description, icon, actions = [], status = 'active' }: ToolCardProps): string {
  const statusColors = {
    active: 'border-gray-800',
    inactive: 'border-gray-800 opacity-60',
    warning: 'border-accent-yellow'
  };

  return `
    <div class="bg-dark-sidebar border ${statusColors[status]} rounded-lg p-6 hover:border-accent-red transition-all duration-200">
      ${icon ? `<div class="text-2xl mb-3">${icon}</div>` : ''}
      <h3 class="text-lg font-semibold text-dark-text mb-2">${title}</h3>
      <p class="text-sm text-dark-muted mb-4">${description}</p>
      ${actions.length > 0 ? `
        <div class="flex gap-2">
          ${actions.map(action => `
            <button 
              class="px-3 py-1.5 text-sm rounded-lg transition-all duration-200
                     ${action.className || 'bg-gray-800 text-dark-text hover:bg-accent-red hover:text-white'}"
              ${action.url ? `hx-get="${action.url}"` : ''}
              ${action.onClick ? `onclick="${action.onClick}"` : ''}>
              ${action.label}
            </button>
          `).join('')}
        </div>
      ` : ''}
    </div>
  `;
}