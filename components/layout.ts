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
      ${sidebar}
      <div class="flex-1 flex flex-col overflow-hidden">
        ${header}
        <main id="content" class="flex-1 overflow-y-auto custom-scrollbar bg-surface">
          ${content}
        </main>
      </div>
    </div>
  `;
}