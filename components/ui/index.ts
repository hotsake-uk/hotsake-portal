/**
 * Central export for all UI components
 */

export * from './button';

// Form elements
export interface InputProps {
  type?: string;
  name: string;
  label?: string;
  placeholder?: string;
  value?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

export function Input({
  type = 'text',
  name,
  label,
  placeholder,
  value = '',
  required = false,
  disabled = false,
  className = ''
}: InputProps): string {
  const id = `input-${name}`;
  return `
    <div class="space-y-1 ${className}">
      ${label ? `
        <label for="${id}" class="block text-sm font-medium text-text-primary">
          ${label}${required ? ' <span class="text-accent-primary">*</span>' : ''}
        </label>
      ` : ''}
      <input
        type="${type}"
        id="${id}"
        name="${name}"
        value="${value}"
        placeholder="${placeholder || ''}"
        ${required ? 'required' : ''}
        ${disabled ? 'disabled' : ''}
        class="w-full px-4 py-2 bg-card text-text-primary border border-border rounded-lg
               focus:outline-none focus:ring-2 focus:ring-accent-primary/50 focus:border-accent-primary
               disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200
               placeholder:text-text-secondary/50"
      />
    </div>
  `;
}

// Badge component
export interface BadgeProps {
  label: string;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger';
  size?: 'sm' | 'md';
}

export function Badge({ 
  label, 
  variant = 'default',
  size = 'sm' 
}: BadgeProps): string {
  const variantStyles = {
    default: 'bg-surface text-text-secondary',
    primary: 'bg-accent-primary/20 text-accent-primary',
    success: 'bg-accent-success/20 text-accent-success',
    warning: 'bg-accent-warning/20 text-accent-warning',
    danger: 'bg-red-500/20 text-red-500'
  };

  const sizeStyles = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm'
  };

  return `
    <span class="inline-flex items-center font-medium rounded-full
                 ${variantStyles[variant]} ${sizeStyles[size]}">
      ${label}
    </span>
  `;
}

// Empty state component
export interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  action?: {
    label: string;
    href?: string;
    onClick?: string;
  };
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps): string {
  return `
    <div class="flex flex-col items-center justify-center py-12 px-4 text-center">
      ${icon ? `<div class="text-4xl mb-4 opacity-50">${icon}</div>` : ''}
      <h3 class="text-lg font-semibold text-text-primary mb-2">${title}</h3>
      ${description ? `<p class="text-sm text-text-secondary mb-6 max-w-md">${description}</p>` : ''}
      ${action ? `
        <a href="${action.href || '#'}" 
           ${action.onClick ? `onclick="${action.onClick}"` : ''}
           class="px-4 py-2 bg-accent-primary text-background rounded-lg hover:bg-accent-primary/90 
                  transition-all duration-200 text-sm font-medium">
          ${action.label}
        </a>
      ` : ''}
    </div>
  `;
}

// List component
export interface ListItem {
  id: string;
  title: string;
  subtitle?: string;
  icon?: string;
  badge?: BadgeProps;
  actions?: Array<{
    label: string;
    onClick?: string;
    href?: string;
  }>;
}

export interface ListProps {
  items: ListItem[];
  emptyState?: EmptyStateProps;
  className?: string;
}

export function List({ items, emptyState, className = '' }: ListProps): string {
  if (items.length === 0 && emptyState) {
    return EmptyState(emptyState);
  }

  return `
    <div class="divide-y divide-border ${className}">
      ${items.map(item => `
        <div class="flex items-center gap-4 px-4 py-3 hover:bg-hover/50 transition-colors duration-200">
          ${item.icon ? `<div class="text-xl">${item.icon}</div>` : ''}
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2">
              <h4 class="text-sm font-medium text-text-primary truncate">${item.title}</h4>
              ${item.badge ? Badge(item.badge) : ''}
            </div>
            ${item.subtitle ? `<p class="text-xs text-text-secondary mt-0.5">${item.subtitle}</p>` : ''}
          </div>
          ${item.actions ? `
            <div class="flex items-center gap-1">
              ${item.actions.map(action => `
                <button class="p-1.5 text-text-secondary hover:text-text-primary 
                              hover:bg-hover rounded-lg transition-all duration-200"
                        ${action.onClick ? `onclick="${action.onClick}"` : ''}
                        ${action.href ? `hx-get="${action.href}" hx-target="#main-area"` : ''}>
                  ${action.label}
                </button>
              `).join('')}
            </div>
          ` : ''}
        </div>
      `).join('')}
    </div>
  `;
}