/**
 * Card components with inverted theme colors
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
 * Elegant card component with paper background
 */
export function Card({ title, content, className = '', actions = [] }: CardProps): string {
  const htmxAttrString = (attrs?: Record<string, string>) => {
    if (!attrs) return '';
    return Object.entries(attrs)
      .map(([key, value]) => `${key}="${value}"`)
      .join(' ');
  };

  return `
    <div class="bg-theme-paper border border-theme-faded-ink/20 rounded-lg p-6 transition-colors duration-300 ${className}">
      <h3 class="text-lg font-semibold text-theme-ink mb-3">${title}</h3>
      <div class="text-theme-faded-ink">
        ${content}
      </div>
      ${actions.length > 0 ? `
        <div class="flex gap-2 mt-4">
          ${actions.map(action => `
            <button 
              class="px-3 py-1.5 text-sm rounded-lg transition-all duration-200
                     ${action.className || 'bg-theme-accent text-theme-ink hover:bg-theme-coral hover:text-theme-paper'}"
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
 * Statistics card component with paper background
 */
export interface StatCardProps {
  value: string | number;
  label: string;
  trend?: 'up' | 'down' | 'neutral';
  className?: string;
}

export function StatCard({ value, label, trend, className = '' }: StatCardProps): string {
  const trendIcon = trend === 'up' ? '↑' : trend === 'down' ? '↓' : '';
  const trendColor = trend === 'up' ? 'text-theme-mint' : trend === 'down' ? 'text-theme-coral' : '';

  return `
    <div class="bg-theme-paper border border-theme-faded-ink/20 rounded-lg p-4 transition-colors duration-300 ${className}">
      <div class="flex items-baseline gap-2">
        <span class="text-3xl font-bold text-theme-ink">${value}</span>
        ${trendIcon ? `<span class="${trendColor} text-lg">${trendIcon}</span>` : ''}
      </div>
      <div class="text-sm text-theme-faded-ink mt-1">${label}</div>
    </div>
  `;
}

/**
 * Tool card component with paper background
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
    active: 'border-theme-faded-ink/20',
    inactive: 'border-theme-faded-ink/20 opacity-60',
    warning: 'border-theme-mustard'
  };

  return `
    <div class="bg-theme-paper border ${statusColors[status]} rounded-lg p-6 hover:border-theme-coral 
                transition-all duration-300">
      ${icon ? `<div class="text-2xl mb-3">${icon}</div>` : ''}
      <h3 class="text-lg font-semibold text-theme-ink mb-2">${title}</h3>
      <p class="text-sm text-theme-faded-ink mb-4">${description}</p>
      ${actions.length > 0 ? `
        <div class="flex gap-2">
          ${actions.map(action => `
            <button 
              class="px-3 py-1.5 text-sm rounded-lg transition-all duration-200
                     ${action.className || 'bg-theme-accent text-theme-ink hover:bg-theme-coral hover:text-theme-paper'}"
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