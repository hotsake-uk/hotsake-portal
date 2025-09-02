/**
 * HTML Template utilities for server-side rendering
 */

export interface PageOptions {
  title?: string;
  content: string;
  scripts?: string;
  styles?: string;
}

/**
 * Base HTML document template
 */
export function htmlDocument({ title = 'HotSake Portal', content, scripts = '', styles = '' }: PageOptions): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <link rel="stylesheet" href="/styles.css">
    <script src="/htmx.min.js"></script>
    ${styles}
</head>
<body>
    ${content}
    ${scripts}
</body>
</html>`;
}

/**
 * HTML fragment helper - for HTMX partial responses
 */
export function fragment(html: string): string {
  return html.trim();
}

/**
 * Escape HTML to prevent XSS
 */
export function escapeHtml(unsafe: string): string {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * Template literal tag for HTML with auto-escaping
 */
export function html(strings: TemplateStringsArray, ...values: any[]): string {
  return strings.reduce((result, str, i) => {
    const value = values[i - 1];
    const escapedValue = typeof value === 'string' ? escapeHtml(value) : value;
    return result + escapedValue + str;
  });
}

/**
 * Raw HTML helper (no escaping) - use with caution
 */
export function raw(html: string): { __html: string } {
  return { __html: html };
}

/**
 * Render raw HTML in templates
 */
export function renderRaw(value: any): string {
  if (value && typeof value === 'object' && '__html' in value) {
    return value.__html;
  }
  return typeof value === 'string' ? escapeHtml(value) : String(value);
}