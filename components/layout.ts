/**
 * Layout components with semantic theming
 */

export interface LayoutProps {
  sidebar: string;
  header: string;
  content: string;
  currentPath?: string;
}

/**
 * Main dashboard layout wrapper with semantic backgrounds
 */
export function DashboardLayout({ sidebar, header, content }: LayoutProps): string {
  return `
    <div class="flex h-screen bg-surface overflow-hidden transition-colors duration-300">
      <div id="app-container" class="flex w-full h-full">
        ${sidebar}
        <div id="main-area" class="flex-1 flex flex-col overflow-hidden">
          ${header}
          <main id="content" class="flex-1 overflow-y-auto custom-scrollbar bg-surface">
            ${content}
          </main>
        </div>
      </div>
    </div>
  `;
}

/**
 * Partial content for HTMX updates (header + content together)
 */
export function MainContent({ header, content }: { header: string; content: string }): string {
  return `
    ${header}
    <main id="content" class="flex-1 overflow-y-auto custom-scrollbar bg-surface">
      ${content}
    </main>
  `;
}

/**
 * App content for HTMX updates (sidebar + main area together)
 */
export function AppContent({ sidebar, header, content }: { sidebar: string; header: string; content: string }): string {
  return `
    ${sidebar}
    <div id="main-area" class="flex-1 flex flex-col overflow-hidden">
      ${header}
      <main id="content" class="flex-1 overflow-y-auto custom-scrollbar bg-surface">
        ${content}
      </main>
    </div>
  `;
}