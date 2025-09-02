/**
 * Layout components for the portal with Tailwind styling
 */

export interface LayoutProps {
  sidebar: string;
  header: string;
  content: string;
  currentPath?: string;
}

/**
 * Main dashboard layout wrapper with dark theme
 */
export function DashboardLayout({ sidebar, header, content }: LayoutProps): string {
  return `
    <div class="flex h-screen bg-dark-bg overflow-hidden">
      ${sidebar}
      <div class="flex-1 flex flex-col overflow-hidden">
        ${header}
        <main id="content" class="flex-1 overflow-y-auto custom-scrollbar">
          ${content}
        </main>
      </div>
    </div>
  `;
}