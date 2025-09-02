/**
 * Reusable button components with various styles
 */

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps {
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: string;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  disabled?: boolean;
  className?: string;
  href?: string;
  onClick?: string;
  htmxAttrs?: Record<string, string>;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: 'bg-accent-primary text-background hover:bg-accent-primary/90 shadow-sm',
  secondary: 'bg-surface text-text-primary hover:bg-hover border border-border',
  ghost: 'text-text-secondary hover:text-text-primary hover:bg-hover/50',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  success: 'bg-accent-success text-background hover:bg-accent-success/90'
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-6 py-3 text-base'
};

export function Button({
  label,
  variant = 'secondary',
  size = 'md',
  icon,
  iconPosition = 'left',
  fullWidth = false,
  disabled = false,
  className = '',
  href,
  onClick,
  htmxAttrs = {}
}: ButtonProps): string {
  const baseStyles = `
    inline-flex items-center justify-center gap-2 font-medium rounded-lg
    transition-all duration-200 focus:outline-none focus:ring-2 
    focus:ring-accent-primary/50 focus:ring-offset-2 focus:ring-offset-background
    ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
    ${fullWidth ? 'w-full' : ''}
    ${variantStyles[variant]}
    ${sizeStyles[size]}
    ${className}
  `.trim().replace(/\s+/g, ' ');

  const htmxAttrString = Object.entries(htmxAttrs)
    .map(([key, value]) => `${key}="${value}"`)
    .join(' ');

  const content = `
    ${icon && iconPosition === 'left' ? `<span>${icon}</span>` : ''}
    <span>${label}</span>
    ${icon && iconPosition === 'right' ? `<span>${icon}</span>` : ''}
  `;

  if (href) {
    return `
      <a href="${href}" 
         class="${baseStyles}"
         ${htmxAttrString}
         ${disabled ? 'aria-disabled="true" tabindex="-1"' : ''}>
        ${content}
      </a>
    `;
  }

  return `
    <button class="${baseStyles}"
            ${onClick ? `onclick="${onClick}"` : ''}
            ${htmxAttrString}
            ${disabled ? 'disabled' : ''}>
      ${content}
    </button>
  `;
}

export interface ButtonGroupProps {
  buttons: ButtonProps[];
  className?: string;
}

export function ButtonGroup({ buttons, className = '' }: ButtonGroupProps): string {
  return `
    <div class="flex items-center gap-2 ${className}">
      ${buttons.map(button => Button(button)).join('')}
    </div>
  `;
}