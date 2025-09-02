# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a static blog generator that converts Markdown posts into HTML pages with a custom theme, sidebar navigation, and tag filtering system. The blog is entirely static HTML/CSS/JS with no backend or framework dependencies.

## Common Commands

```bash
# Create a new blog post (today's date)
npm run post "Post Title"

# Create a backdated post (YYMMDD format)
npm run post "Post Title" 240915

# Build the entire site (generates HTML from Markdown)
npm run build

# Run local development server
npm run serve
# Opens at http://localhost:8080
```

## Architecture

### Build System
The core of the blog is `build.js` which:
1. Scans `/posts/YYYY/MM/DD/slug/post.md` for all posts
2. Generates individual HTML pages for each post
3. Creates `index.html` from `home.md`
4. Creates `loving.html` from `loving.md`
5. Creates `posts.html` showing all posts in a scrollable view
6. Auto-generates `sidebar.js` with post data and filtering logic

### File Structure Pattern
Posts follow a strict directory structure:
```
posts/YYYY/MM/DD/post-slug/
  └── post.md      # Markdown content with optional [tags] on first line
  └── *.html       # Generated HTML (do not edit)
  └── images/      # Any post-specific images
```

### Key Generated Files
- `sidebar.js` - Auto-generated, contains all post data and navigation logic
- `*.html` files - All generated from markdown or build script
- `/posts.html` - Aggregated view of all posts with real-time filtering

### Styling & Themes
- Two themes only: `paper` (light) and `gruvbox-dark`
- Theme definitions in both `build.js` and `sidebar.js`
- Custom geometric shapes and decorations in CSS
- Prism.js for syntax highlighting (loaded via CDN)

### Tag System
Available tags defined in build.js:
- personal
- tech
- food & drink
- music
- films & tv
- review

Tags are specified in post.md files on the first line: `[personal, tech]`

### Mobile Considerations
- Hamburger menu for mobile navigation
- Different layout for mobile vs desktop
- `mobile-menu.js` handles mobile menu interactions
- Back to top button is desktop-only

## Important Implementation Details

### Template System
The `createHTMLTemplate()` function in build.js generates all HTML pages using a common template structure to avoid duplication.

### Real-time Filtering
The Posts page (`/posts.html`) implements real-time tag filtering that:
- Intercepts tag toggle functions from sidebar
- Filters posts without page reload
- Shows/hides posts based on selected tags
- Syncs across browser tabs via localStorage

### Sidebar Scrolling
On desktop, the sidebar scrolls independently from content with a "Back to top" button appearing when navigation is scrolled out of view.

### Post Truncation
Long posts on `/posts.html` are automatically truncated at 500 characters or 3 paragraphs with a "Read full post" link.

## Development Notes

- When modifying the build script, always run `npm run build` to regenerate all files
- The sidebar.js file is completely regenerated on each build - do not edit it manually
- All HTML files except the template are generated - edit the source .md files or build.js instead
- Posts are sorted newest first based on their directory date structure