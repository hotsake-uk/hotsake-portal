# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a SvelteKit application for the Blackpool Social Club event guide. It displays a chronological list of events happening in Blackpool, with filtering, search, and authentication capabilities.

## Tech Stack

- **Framework**: SvelteKit with Svelte 5
- **Database**: SQLite with Drizzle ORM
- **Styling**: Tailwind CSS
- **Deployment**: Node adapter configured for standard deployment environments (Coolify)
- **Build Tool**: Vite

## Common Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Start production server
npm start

# Type checking
npm run check

# Linting and formatting
npm run lint
npm run format

# Database operations
npm run db:push     # Push schema changes to database
npm run db:migrate  # Run migrations
npm run db:studio   # Open Drizzle Studio for database management

# Run tests
npm run test        # Run all tests once
npm run test:unit   # Run tests in watch mode
```

## Architecture

### Frontend State Management
- **Global State**: Uses Svelte 5's `$state` rune in `src/lib/state.svelte.ts`
- **API Integration**: Event fetching logic in `src/lib/tools.svelte.ts` with authentication support
- **Authentication**: JWT-based auth with localStorage persistence

### Backend Structure
- **Database**: SQLite database configured via `DATABASE_URL` environment variable
- **ORM**: Drizzle ORM with schema defined in `src/lib/server/db/schema.ts`
- **API**: External API at `PUBLIC_API_URL` for fetching events

### Key Components
- **EventCard**: Main component for displaying individual events
- **Filters**: Complex filtering system supporting tags, venues, dates, and price
- **Search**: Full-text search across event names, descriptions, and tags
- **EditorControls**: Admin controls for authenticated users

### Environment Variables
Required environment variables:
- `DATABASE_URL`: Path to SQLite database file
- `PUBLIC_API_URL`: Base URL for the events API
- `PUBLIC_EDITOR`: Editor mode configuration

### Authentication Flow
1. User logs in via `/login` route
2. JWT token stored in localStorage
3. Authenticated requests include `Authorization: Bearer` header
4. Token expiry handled with automatic fallback to unauthenticated requests

## Development Guidelines

### API Integration
- All API calls go through `fetchEvents()` in `tools.svelte.ts`
- Query parameters are dynamically built based on filter state
- Authentication failures (401/403) trigger automatic token removal

### State Management Patterns
- Global state in `appState` object
- Effects (`$effect`) handle reactive updates and API calls
- Filter changes trigger automatic re-fetching of events

### Component Communication
- Props for parent-to-child data flow
- Custom events for child-to-parent communication
- Global state for cross-component sharing