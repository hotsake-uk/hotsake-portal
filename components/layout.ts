/**
 * Layout components for the portal
 */

export interface LayoutProps {
  sidebar: string;
  header: string;
  content: string;
  currentPath?: string;
}

/**
 * Main dashboard layout wrapper
 */
export function DashboardLayout({ sidebar, header, content }: LayoutProps): string {
  return `
    <div class="layout">
      <aside class="sidebar">
        ${sidebar}
      </aside>
      <main class="main">
        <header class="header">
          ${header}
        </header>
        <div id="content" class="content">
          ${content}
        </div>
      </main>
    </div>
  `;
}