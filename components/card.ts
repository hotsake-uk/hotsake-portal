/**
 * Card components with semantic theming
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
 * Elegant card component with semantic colors
 */
export function Card({ title, content, className = '', actions = [] }: CardProps): string {
  const htmxAttrString = (attrs?: Record<string, string>) => {
    if (!attrs) return '';
    return Object.entries(attrs)
      .map(([key, value]) => `${key}="${value}"`)
      .join(' ');
  };

  return `
    <div class="bg-card border border-border rounded-lg p-6 transition-colors duration-300 ${className}">
      <h3 class="text-lg font-semibold text-text-primary mb-3">${title}</h3>
      <div class="text-text-secondary">
        ${content}
      </div>
      ${actions.length > 0 ? `
        <div class="flex gap-2 mt-4">
          ${actions.map(action => `
            <button 
              class="px-3 py-1.5 text-sm rounded-lg transition-all duration-200
                     ${action.className || 'bg-surface text-text-primary hover:bg-accent-primary hover:text-background'}"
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
 * Statistics card component with semantic colors
 */
export interface StatCardProps {
  value: string | number;
  label: string;
  trend?: 'up' | 'down' | 'neutral';
  className?: string;
}

export function StatCard({ value, label, trend, className = '' }: StatCardProps): string {
  const trendIcon = trend === 'up' ? '↑' : trend === 'down' ? '↓' : '';
  const trendColor = trend === 'up' ? 'text-accent-secondary' : trend === 'down' ? 'text-accent-primary' : '';

  return `
    <div class="bg-card border border-border rounded-lg p-4 transition-colors duration-300 ${className}">
      <div class="flex items-baseline gap-2">
        <span class="text-3xl font-bold text-text-primary">${value}</span>
        ${trendIcon ? `<span class="${trendColor} text-lg">${trendIcon}</span>` : ''}
      </div>
      <div class="text-sm text-text-secondary mt-1">${label}</div>
    </div>
  `;
}

/**
 * Tool card component with semantic colors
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
    active: 'border-border',
    inactive: 'border-border opacity-60',
    warning: 'border-accent-warning'
  };

  return `
    <div class="bg-card border ${statusColors[status]} rounded-lg p-6 hover:border-accent-primary 
                transition-all duration-300">
      ${icon ? `<div class="text-2xl mb-3">${icon}</div>` : ''}
      <h3 class="text-lg font-semibold text-text-primary mb-2">${title}</h3>
      <p class="text-sm text-text-secondary mb-4">${description}</p>
      ${actions.length > 0 ? `
        <div class="flex gap-2">
          ${actions.map(action => `
            <button 
              class="px-3 py-1.5 text-sm rounded-lg transition-all duration-200
                     ${action.className || 'bg-surface text-text-primary hover:bg-accent-primary hover:text-background'}"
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