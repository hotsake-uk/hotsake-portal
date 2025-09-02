# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

HotSake Portal is a centralized admin dashboard for managing multiple web applications and tools. Built with Bun, HTMX, and server-side HTML templating, it provides a clean, snappy interface for accessing and managing various projects including blog management, CLI tools, JamControl, and WhatsOn event guide.

## Core Philosophy

- **Grug Brain Development**: Keep it simple, no over-engineering
- **HTMX-First**: Leverage HTMX for interactivity without complex JS frameworks
- **Server-Side Rendering**: All HTML generated server-side, no JSX or client-side rendering
- **Component-Driven**: Reusable HTML components served via HTTP endpoints
- **Beautiful Simplicity**: Clean, elegant design inspired by the blog aesthetic

## Tech Stack

- **Runtime**: Bun (for JavaScript/TypeScript execution)
- **Server**: Bun's built-in HTTP server
- **Interactivity**: HTMX for dynamic updates without full page reloads
- **Templating**: Simple template literals or tagged templates (no JSX)
- **Styling**: CSS with blog-inspired aesthetic (geometric shapes, paper theme)
- **Database**: SQLite for local data storage (if needed)
- **Architecture**: Component-driven HTML fragments served over HTTP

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

# Start development server
bun run dev

# Build for production
bun run build

# Start production server
bun run start

# Run tests
bun test

# Type checking
bun run check
```

## Core Patterns

### HTML Component Pattern
```typescript
// Components return HTML strings
export function Card({ title, content, action }: CardProps): string {
  return `
    <div class="card">
      <h3>${title}</h3>
      <div class="card-content">${content}</div>
      ${action ? `<button hx-get="${action.url}">${action.label}</button>` : ''}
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

### Design Tokens (from blog)
```css
:root {
  --paper: #FBF8F3;
  --ink: #1A1A1A;
  --faded-ink: #5A5A5A;
  --accent: #E8E2D5;
  --coral: #FF6B6B;
  --mint: #4ECDC4;
  --mustard: #FFD93D;
  --navy: #2A3D66;
  --blush: #FFB4A2;
  --sage: #95B99C;
  --sand: #F4EDE4;
}
```

### Component Styling
- Use geometric shapes for decoration
- Implement hover effects with transforms
- Add subtle gradients and shadows
- Maintain consistent border-radius (4px for cards, 25px for buttons)
- Use Spectral font for headings, system fonts for body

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
    <div class="layout">
      <aside class="sidebar">${sidebar}</aside>
      <main class="main">
        <header class="header">${header}</header>
        <div class="content">${content}</div>
      </main>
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

- **NO JSX**: Use template literals or template functions
- **NO Client Frameworks**: HTMX handles all interactivity
- **Server-First**: All logic lives on the server
- **Simple is Better**: Avoid complexity, embrace simplicity
- **Blog Aesthetic**: Maintain visual consistency with the blog

Remember: This is a portal for power users who appreciate clean, fast, simple interfaces. Every decision should optimize for clarity, speed, and elegance.