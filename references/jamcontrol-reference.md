# Jam Night Tracker - AI Assistant Documentation

## CRITICAL: Tool Usage Priority for Refactoring

When performing refactoring operations (rename, move, etc.) on TypeScript code, ALWAYS use typescript MCP tools (`mcp__typescript_*`) instead of the default Edit/Write tools.

## Quick Reference

**Project**: Full-stack jam night/open mic event management system
**Stack**: React + TypeScript + Express + PostgreSQL + WebSocket
**Architecture**: Three-tier with shared types

## Critical Context

### Project Overview
- **Purpose**: Manage jam nights and open mic events with real-time participant tracking
- **Two Event Types**: 
  - Jam Nights: Complex staging workflow (waiting → staging → ready → on stage)
  - Open Mic: Simple ordered list with drag-and-drop
- **Multi-tenant**: Organization-based with role permissions

### File Structure
```
/client/src/          # Frontend (React)
  components/         # UI components
  pages/             # Route pages
  hooks/             # Custom hooks
/server/             # Backend (Express)
  routes/            # API endpoints
/shared/             # Shared types/schemas
```

### Key Files to Know
- `shared/schema.ts`: Database models and types
- `server/routes.ts`: API endpoint definitions
- `client/src/App.tsx`: Frontend routing
- `client/src/hooks/use-auth.tsx`: Authentication logic
- `server/middleware/auth.ts`: Auth middleware
- `client/src/components/participants-table.tsx`: Jam Night drag & drop
- `client/src/components/open-mic-participants-table.tsx`: Open Mic drag & drop

## Development Rules

### MUST Follow
1. **Type Safety**: Use TypeScript strictly, leverage Zod schemas
2. **Component Pattern**: Functional components with hooks only
3. **State Management**: React Query for server state, useState for local
4. **API Pattern**: RESTful endpoints with `/api/` prefix
5. **Real-time**: Broadcast WebSocket updates after mutations
6. **Error Handling**: Toast notifications for user feedback
7. **File Naming**: kebab-case for components, camelCase for routes

### NEVER Do
1. Create files unless necessary - edit existing files
2. Use class components
3. Skip type definitions
4. Forget WebSocket broadcasts after data changes
5. Use absolute imports except with aliases (@/, @shared/)

## Common Tasks

### Adding New API Endpoint
1. Create route handler in `/server/routes/{resource}.ts`
2. Add to `/server/routes.ts`
3. Include auth middleware if protected
4. Broadcast WebSocket update after mutations

### Adding New Component
1. Check existing components first
2. Use shadcn/ui components as base
3. Follow existing component patterns
4. Place in appropriate directory

### Modifying Database (Drizzle ORM)
**CRITICAL**: All database changes must use Drizzle migrations. Never modify the database directly.

1. Update schema in `/shared/schema.ts`
2. Generate migration: `npm run db:generate` (creates migration files)
3. Review generated migration in `migrations/` directory
4. Apply migration: `npm run db:migrate`
5. Update related API endpoints
6. Types are automatically inferred from schema changes

### Real-time Updates
```typescript
// After any data mutation
broadcastUpdate('participants', { 
  action: 'update', 
  jamNightId 
});
```

### Drag & Drop Implementation
**IMPORTANT**: Both participant tables use `@dnd-kit` for drag and drop reordering.

#### Key Implementation Details:
- Uses `sortOrder` field in database (increments of 1000)
- Simple renumbering strategy on each drag operation
- Optimistic UI updates with `arrayMove()` and `setSortedPerformers()`
- Mobile/touch support with activation constraints
- Sequential numbering eliminates race conditions

#### Pattern:
```typescript
const handleDragEnd = (event: DragEndEvent) => {
  if (over && active.id !== over.id) {
    // 1. Update UI immediately
    const newOrder = arrayMove(sortedPerformers, oldIndex, newIndex);
    setSortedPerformers(newOrder);
    
    // 2. Renumber all items: 1000, 2000, 3000...
    newOrder.forEach((performer, index) => {
      const newSortOrder = (index + 1) * 1000;
      updatePerformerMutation.mutate({ 
        id: performer.id, 
        updates: { sortOrder: newSortOrder } 
      });
    });
  }
};
```

## Authentication Flow
- Session-based with cookies
- Roles: god, owner, operator, member
- Check permissions in middleware
- Frontend uses AuthProvider context

## WebSocket Events
- `participants`: Participant changes
- `performers`: Stage updates
- `messages`: New messages
- `timers`: Stage timer updates

## Development Commands
```bash
# Code Quality
npm run check       # TypeScript check
npm run build       # Production build

# Database (Drizzle ORM)
npm run db:generate # Generate migration files from schema changes
npm run db:migrate  # Apply pending migrations
npm run db:studio   # Open Drizzle Studio for database inspection
npm run db:reset    # Reset database (development only)
```

## Component Conventions

### Standard Component Structure
```typescript
export function ComponentName({ prop1, prop2 }: Props) {
  // 1. Hooks first
  const { user } = useAuth();
  
  // 2. Queries/Mutations
  const { data } = useQuery({
    queryKey: [`/api/resource`]
  });
  
  // 3. Handlers
  const handleSubmit = async () => {
    // mutate then broadcast
  };
  
  // 4. Render
  return <div>...</div>;
}
```

### Query Keys Pattern
```typescript
// Always use full API path as key
queryKey: [`/api/participants?jamNightId=${id}`]
```

## Frequent Patterns

### Protected Route
```typescript
if (!user) throw new Error("Unauthorized");
if (userRole !== 'owner' && userRole !== 'operator') {
  throw new Error("Insufficient permissions");
}
```

### Optimistic Updates
```typescript
// Immediately update UI
queryClient.setQueryData(key, newData);
// Then sync with server
await mutation.mutateAsync(data);
```

### Modal Pattern
```typescript
const [open, setOpen] = useState(false);
// Use Dialog from shadcn/ui
<Dialog open={open} onOpenChange={setOpen}>
```

## Database Relationships (Drizzle Schema)
- Organization → has many → Events
- Event → has many → Participants  
- Event → has many → Performers (active)
- Organization → has many → Users (members)
- User → belongs to many → Organizations

**Note**: All relationships defined in `shared/schema.ts` using Drizzle ORM. Changes require migrations via `npm run db:generate` and `npm run db:migrate`.

## Environment Setup
```env
DATABASE_URL=postgresql://...
SESSION_SECRET=random-string
```

## Quick Debugging
1. Check browser console for errors
2. Check network tab for API failures
3. Verify WebSocket connection status
4. Check session cookie presence
5. Verify database migrations are current

## Performance Considerations
- Use React Query caching
- Implement pagination for large lists
- Optimize images and assets
- Use skeleton loaders
- Minimize re-renders with memo/callback

### CRITICAL: Avoid Infinite Render Loops
**Never use computed values directly in useEffect dependencies** - this causes infinite re-renders and 100% CPU usage.

#### ❌ WRONG - Causes Infinite Loop:
```typescript
// This creates a new array reference on every render
const filteredData = data.filter(item => condition);

// This triggers on EVERY render because filteredData is always "new"
useEffect(() => {
  setSomething(filteredData);
}, [filteredData]); // ← INFINITE LOOP!
```

#### ✅ CORRECT - Use useMemo:
```typescript
// Memoize computed values to prevent new references on every render
const filteredData = useMemo(() => 
  data.filter(item => condition), 
  [data] // Only recalculate when data actually changes
);

// Now useEffect only triggers when filteredData actually changes
useEffect(() => {
  setSomething(filteredData);
}, [filteredData]); // ← Safe!
```

#### Common Performance Anti-Patterns:
```typescript
// ❌ Array operations in render (new reference every time)
const availableItems = items.filter(...)
useEffect(() => { ... }, [availableItems])

// ❌ Object creation in render
const config = { prop: value }
useEffect(() => { ... }, [config])

// ❌ Function creation in render
const handler = () => { ... }
useEffect(() => { ... }, [handler])

// ✅ Memoize everything that goes into dependencies
const availableItems = useMemo(() => items.filter(...), [items])
const config = useMemo(() => ({ prop: value }), [value])
const handler = useCallback(() => { ... }, [dependencies])
```

**Remember**: If you see 100% CPU usage or browser tabs needing reload, check for infinite render loops caused by non-memoized dependencies in useEffect hooks.

## Liquid Glass Design System

### Overview
The application uses a comprehensive liquid glass (glassmorphism) design pattern throughout the UI for a modern, cohesive visual experience.

### Core Liquid Glass Properties
```typescript
// Base liquid glass styling pattern
const liquidGlassStyle = {
  className: "bg-white/20 backdrop-blur-xl rounded-2xl border border-white/20",
  style: {
    background: 'linear-gradient(135deg, rgba(255,255,255,0.25) 0%, rgba(255,255,255,0.1) 100%)',
    boxShadow: '0 8px 32px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.4)',
  }
};
```

### Glass Effect Components

#### 1. Background Gradients
```typescript
// Page background pattern
<div className="min-h-screen bg-gradient-to-br from-blue-100 via-purple-50 to-indigo-200 relative">
  {/* Dynamic pattern overlay */}
  <div 
    className="absolute inset-0 opacity-20"
    style={{
      backgroundImage: `radial-gradient(circle at 25% 25%, rgba(255,255,255,0.3) 0%, transparent 50%),
                       radial-gradient(circle at 75% 75%, rgba(59,130,246,0.1) 0%, transparent 50%)`,
    }}
  />
</div>
```

#### 2. Interactive Glass Cards
```typescript
// Card with hover effects and specular highlights
<Card 
  className="bg-white/20 backdrop-blur-xl rounded-2xl border border-white/20 relative group hover:bg-white/30 transition-all duration-300"
  style={{
    background: 'linear-gradient(135deg, rgba(255,255,255,0.25) 0%, rgba(255,255,255,0.1) 100%)',
    boxShadow: '0 8px 32px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.4)',
  }}
>
  {/* Specular highlight on hover */}
  <div 
    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
    style={{
      background: 'linear-gradient(135deg, rgba(255,255,255,0.4) 0%, transparent 50%, rgba(255,255,255,0.1) 100%)',
      pointerEvents: 'none',
    }}
  />
</Card>
```

#### 3. Glass Buttons
```typescript
// Primary action buttons
<Button 
  className="bg-blue-600/80 backdrop-blur-sm text-white hover:bg-blue-700/90 border border-blue-500/30 shadow-lg transition-all duration-300"
  style={{
    boxShadow: '0 4px 16px rgba(59,130,246,0.2), inset 0 1px 0 rgba(255,255,255,0.3)',
  }}
>

// Secondary/outline buttons
<Button 
  className="bg-white/40 backdrop-blur-md border-white/30 hover:bg-white/50 shadow-sm transition-all duration-300"
  style={{
    boxShadow: '0 2px 8px rgba(0,0,0,0.05), inset 0 1px 0 rgba(255,255,255,0.3)',
  }}
>
```

#### 4. Glass Tables & Data Containers
```typescript
<div className="rounded-xl border border-white/30 bg-white/20 backdrop-blur-sm overflow-hidden"
  style={{
    boxShadow: '0 4px 16px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.3)',
  }}>
  <Table>
    <TableHeader>
      <TableRow className="bg-white/20 backdrop-blur-sm border-b border-white/20">
        {/* Glass table headers */}
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableRow className="hover:bg-white/20 backdrop-blur-sm transition-all duration-200 border-b border-white/10">
        {/* Glass table rows */}
      </TableRow>
    </TableBody>
  </Table>
</div>
```

#### 5. Glass Headers & Navigation
```typescript
// Sticky glass header
<header className="sticky top-0 z-50 backdrop-blur-xl border-b border-white/20 bg-white/30"
  style={{
    boxShadow: '0 4px 16px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.3)',
  }}>
</header>

// Glass accordion triggers
<AccordionTrigger className="bg-white/30 backdrop-blur-md px-4 rounded-xl hover:bg-white/40 border border-white/20 shadow-lg"
  style={{
    boxShadow: '0 4px 16px rgba(0,0,0,0.05), inset 0 1px 0 rgba(255,255,255,0.3)',
  }}>
</AccordionTrigger>
```

### Browser-Specific Adaptations

#### Chrome vs Safari Handling
```typescript
// Use browser detection hook for transparency differences
import { useBrowserDetection } from '@/hooks/use-browser-detection';

const { isChrome } = useBrowserDetection();

// Conditional styling for Chrome (needs more opacity)
className={`dropdown-content ${
  isChrome 
    ? 'bg-white border-gray-200' 
    : 'bg-white/20 backdrop-blur-xl border-white/30'
}`}
```

#### Browser Detection Hook
```typescript
// /client/src/hooks/use-browser-detection.ts
export function useBrowserDetection() {
  const isChrome = useMemo(() => {
    if (typeof window === 'undefined') return false;
    const userAgent = window.navigator.userAgent;
    // Chrome contains both "Chrome" and "Safari", Safari only contains "Safari"
    return userAgent.includes('Chrome') && userAgent.includes('Safari');
  }, []);
  
  return { isChrome };
}
```

### Component-Specific Patterns

#### Modal/Dialog Components
- Use `dialog.tsx` and `alert-dialog.tsx` from shadcn/ui
- Both have liquid glass overlay and content styling
- Consistent rounded corners (`rounded-2xl`)
- Proper backdrop blur and transparency

#### Form Components
- Input fields with subtle glass effects
- Select dropdowns with glass styling
- Autocomplete components maintain functionality while adding glass aesthetics

#### Status Indicators
- Badges with glass backgrounds and appropriate opacity
- Priority indicators with color-coded glass effects
- Interactive elements with hover state glass transitions

### Implementation Guidelines

#### 1. Consistency Rules
- Always use `rounded-2xl` for corner radius consistency
- Standard transparency: `bg-white/20` for main elements, `bg-white/30` for interactive states
- Backdrop blur: `backdrop-blur-xl` for main elements, `backdrop-blur-md` for smaller components

#### 2. Layering System
- Background gradient: Base layer
- Pattern overlay: 20% opacity
- Glass components: Semi-transparent with backdrop blur
- Interactive highlights: Hover states with increased opacity
- Text shadows: `drop-shadow-sm` for better contrast

#### 3. Animation Guidelines
```typescript
// Standard transition
transition-all duration-300

// Hover state transitions
hover:bg-white/30 hover:scale-[1.02]

// Specular highlight transitions
transition-opacity duration-500
```

#### 4. Accessibility Considerations
- Ensure sufficient contrast ratios for text
- Use `drop-shadow-sm` on text for better readability
- Maintain focus states with visible glass effects
- Preserve keyboard navigation patterns

### Files Updated with Liquid Glass
- Core UI components: `dialog.tsx`, `alert-dialog.tsx`, `button.tsx`, `card.tsx`, etc.
- Page layouts: `home.tsx`, `organisations.tsx`, `participant-detail.tsx`
- Navigation: `app-header.tsx`
- Data displays: `participant-stats.tsx`, table components
- Form modals: All modal components with glass-themed dropdowns and buttons

### Maintenance Notes
- Browser detection logic centralized in reusable hook
- Glass effects applied to core UI components for consistency
- Hover states and animations standardized across components
- Shadow and highlight effects follow consistent patterns

Remember: This is a collaborative real-time application. Always consider how changes affect other connected users.