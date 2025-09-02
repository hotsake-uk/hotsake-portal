# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

HotSake Portal is a centralized admin dashboard for managing multiple web applications and tools. Built with Bun, HTMX, and Tailwind CSS, it provides an elegant dark-themed interface for accessing and managing various projects including blog management, CLI tools, JamControl, and WhatsOn event guide.

## Core Philosophy

- **Grug Brain Development**: Keep it simple, no over-engineering
- **HTMX-First**: Leverage HTMX for interactivity without complex JS frameworks
- **Server-Side Rendering**: All HTML generated server-side with template literals
- **Component-Driven**: Reusable HTML components as TypeScript functions
- **Tailwind Styling**: Utility-first CSS with custom dark theme
- **Elegant Dark UI**: Professional admin dashboard with blog-inspired aesthetics

## Tech Stack

- **Runtime**: Bun (for JavaScript/TypeScript execution)
- **Server**: Bun's built-in HTTP server
- **Interactivity**: HTMX for dynamic updates without full page reloads
- **Templating**: Template literals with TypeScript functions (no JSX)
- **Styling**: Tailwind CSS with custom dark theme configuration
- **Database**: SQLite for local data storage (when needed)
- **Architecture**: Component-driven HTML fragments served over HTTP
- **Build Tools**: Tailwind CLI for CSS generation

## Project Structure

```
/components/          # HTML component functions
  layout.ts          # Main layout wrapper
  sidebar.ts         # Sidebar navigation component
  header.ts          # Top header component
  card.ts            # Reusable card components
  
/routes/             # HTTP route handlers
  index.ts           # Homepage route
  blog.ts            # Blog management routes
  cli.ts             # CLI tool routes
  jamcontrol.ts      # JamControl integration
  whatson.ts         # WhatsOn integration
  
/lib/                # Shared utilities
  template.ts        # HTML templating utilities
  auth.ts            # Authentication helpers
  db.ts              # Database connections
  
/public/             # Static assets
  styles.css         # Main stylesheet (blog-inspired)
  htmx.min.js        # HTMX library
  
server.ts            # Main server entry point
package.json         # Dependencies and scripts
bun.lockb            # Bun lock file
```

## Development Commands

```bash
# Install dependencies
bun install

# Start development server (with hot reload)
bun run dev

# Build Tailwind CSS
bunx tailwindcss -i ./public/input.css -o ./public/styles.css

# Build Tailwind CSS (watch mode)
bunx tailwindcss -i ./public/input.css -o ./public/styles.css --watch

# Build for production
bun run build

# Start production server
bun run start

# Type checking
bun run check
```

## Core Patterns

### HTML Component Pattern
```typescript
// Components return HTML strings with Tailwind classes
export function Card({ title, content, actions = [] }: CardProps): string {
  return `
    <div class="bg-dark-sidebar border border-gray-800 rounded-lg p-6">
      <h3 class="text-lg font-semibold text-dark-text mb-3">${title}</h3>
      <div class="text-dark-muted">${content}</div>
      ${actions.length > 0 ? `
        <div class="flex gap-2 mt-4">
          ${actions.map(action => `
            <button class="px-3 py-1.5 text-sm rounded-lg bg-gray-800 
                           text-dark-text hover:bg-accent-red hover:text-white 
                           transition-all duration-200"
                    hx-get="${action.url}">
              ${action.label}
            </button>
          `).join('')}
        </div>
      ` : ''}
    </div>
  `;
}
```

### Route Handler Pattern
```typescript
// Routes return HTML fragments or full pages
export async function handleBlogRoute(req: Request): Promise<Response> {
  const html = Layout({
    content: BlogDashboard({ posts: await getPosts() })
  });
  return new Response(html, {
    headers: { 'Content-Type': 'text/html' }
  });
}
```

### HTMX Integration Pattern
```typescript
// Partial updates via HTMX
<button hx-get="/api/blog/posts" 
        hx-target="#content" 
        hx-swap="innerHTML">
  Load Posts
</button>

// Server returns just the fragment
if (req.headers.get('HX-Request')) {
  return new Response(PostsList({ posts }));
}
```

### Template Utilities
```typescript
// Simple template literal helper
export function html(strings: TemplateStringsArray, ...values: any[]): string {
  return strings.reduce((result, str, i) => 
    result + str + (values[i] ?? ''), '');
}
```

## Integrated Tools

### 1. Blog Management
- Create/edit posts
- Build and deploy blog
- View analytics
- Manage themes

### 2. CLI Tools
- Configure settings
- Run commands remotely
- View command history
- Manage tool configurations

### 3. JamControl
- View active jam nights
- Manage participants
- Monitor real-time updates
- Access organization settings

### 4. WhatsOn
- Browse events
- Add/edit events (authenticated)
- Filter and search
- Manage venues

## Styling Guidelines

### Tailwind Theme Configuration
```javascript
// tailwind.config.js
colors: {
  'dark-bg': '#2a2a2a',
  'dark-sidebar': '#1a1a1a', 
  'dark-text': '#e0e0e0',
  'dark-muted': '#999999',
  'accent-red': '#ef4444',
  'accent-teal': '#4ECDC4',
  'accent-yellow': '#FFD93D',
  'accent-coral': '#FF6B6B',
}
```

### Component Styling Patterns
- **Dark Theme**: Dark backgrounds with light text for readability
- **Hover Effects**: Use `hover:bg-accent-red hover:text-white` transitions
- **Borders**: Subtle `border-gray-800` for component separation
- **Spacing**: Consistent padding with Tailwind's spacing scale
- **Typography**: `font-spectral` for body, `font-mono` for code
- **Animations**: `animate-fade-in` for smooth content transitions
- **Geometric Accents**: Use `rounded-tl-2xl rounded-br-2xl` for unique shapes

## HTMX Best Practices

### 1. Progressive Enhancement
- Pages work without JavaScript
- HTMX adds interactivity on top
- Always provide fallback behavior

### 2. Smart Targeting
```html
<!-- Use specific targets -->
<div id="post-list" hx-get="/posts" hx-trigger="load">
  <!-- Content loads here -->
</div>
```

### 3. Optimistic UI
```html
<!-- Show loading states -->
<button hx-get="/save" 
        hx-indicator="#spinner"
        hx-swap="outerHTML">
  Save
</button>
<span id="spinner" class="htmx-indicator">Saving...</span>
```

### 4. Event Handling
```html
<!-- Custom events -->
<div hx-get="/refresh" 
     hx-trigger="custom-refresh from:body">
</div>
```

## Security Considerations

- Validate all inputs server-side
- Use CSRF tokens for state-changing operations
- Implement proper authentication/authorization
- Sanitize HTML output to prevent XSS
- Use environment variables for sensitive config

## Performance Guidelines

- Minimize HTML fragment size
- Use HTTP caching headers
- Implement lazy loading for lists
- Compress responses with Bun
- Bundle and minify CSS

## Development Workflow

1. **Component First**: Build HTML components in isolation
2. **Route Integration**: Wire components to routes
3. **HTMX Enhancement**: Add dynamic behavior
4. **Style Polish**: Apply blog-inspired styling
5. **Test Everything**: Both server and client behavior

## Common Patterns

### Dashboard Layout
```typescript
export function DashboardLayout({ sidebar, header, content }) {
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
```

### API Response Pattern
```typescript
// Check if HTMX request
const isHtmx = req.headers.get('HX-Request') === 'true';

// Return fragment or full page
return new Response(
  isHtmx ? fragment : Layout({ content: fragment }),
  { headers: { 'Content-Type': 'text/html' }}
);
```

### State Management
```typescript
// Use URL params and server state
// Avoid client-side state when possible
const url = new URL(req.url);
const filter = url.searchParams.get('filter');
const posts = await getFilteredPosts(filter);
```

## Testing Strategy

- Unit test components (HTML output)
- Integration test routes
- E2E test with Playwright
- Test HTMX interactions
- Validate accessibility

## Deployment

- Containerized with Docker
- Deploy to Coolify platform
- Dockerfile optimized for Bun runtime
- Multi-stage build for smaller images
- Environment variables via Coolify configuration

## Important Notes

- **NO JSX**: Use template literals for HTML generation
- **NO Client Frameworks**: HTMX handles all interactivity
- **Server-First**: All logic lives on the server
- **Tailwind Only**: Use utility classes, avoid custom CSS
- **Dark Theme**: Maintain consistent dark aesthetic throughout
- **Simple is Better**: Avoid complexity, embrace simplicity
- **Component Reuse**: Create reusable components for consistency

## Current Implementation Status

### ✅ Completed
- Bun HTTP server with routing
- HTMX integration for SPA-like navigation
- Tailwind CSS with custom dark theme
- Component system (Layout, Sidebar, Header, Cards)
- All tool placeholder pages
- Docker setup for Coolify deployment

### 🚧 Next Steps
- Database integration for persistent data
- API endpoints for tool integrations
- Authentication system
- Real-time data updates via SSE/WebSockets
- Tool-specific functionality implementation

Remember: This is a portal for power users who appreciate clean, fast, elegant interfaces. Every decision should optimize for clarity, speed, and maintainability.