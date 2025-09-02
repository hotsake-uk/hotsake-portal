/**
 * Card components for the portal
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
 * Basic card component
 */
export function Card({ title, content, className = '', actions = [] }: CardProps): string {
  const htmxAttrString = (attrs?: Record<string, string>) => {
    if (!attrs) return '';
    return Object.entries(attrs)
      .map(([key, value]) => `${key}="${value}"`)
      .join(' ');
  };

  return `
    <div class="card ${className}">
      <div class="card-header">
        <h3 class="card-title">${title}</h3>
      </div>
      <div class="card-content">
        ${content}
      </div>
      ${actions.length > 0 ? `
        <div class="card-actions">
          ${actions.map(action => `
            <button 
              class="${action.className || 'btn-primary'}"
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
  const trendClass = trend ? `trend-${trend}` : '';

  return `
    <div class="stat-card ${className}">
      <div class="stat-value">
        ${value}
        ${trendIcon ? `<span class="stat-trend ${trendClass}">${trendIcon}</span>` : ''}
      </div>
      <div class="stat-label">${label}</div>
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
  return `
    <div class="tool-card status-${status}">
      ${icon ? `<div class="tool-icon">${icon}</div>` : ''}
      <h3 class="tool-title">${title}</h3>
      <p class="tool-description">${description}</p>
      ${actions.length > 0 ? `
        <div class="tool-actions">
          ${actions.map(action => `
            <button 
              class="${action.className || 'btn-secondary'}"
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