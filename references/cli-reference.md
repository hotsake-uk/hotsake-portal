# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

HotSake CLI is a Bun-based command-line tool for managing blog workflows. It provides streamlined commands for building, publishing, and managing blog content with configurable settings stored in `settings.json`.

## Key Commands

### Development
```bash
bun install              # Install dependencies
bun run cli.js          # Run CLI (shows help)
bun run cli.js --help   # Show available commands
```

### CLI Commands
- `settings` - Configure tools and settings interactively
- `settings setblogsource` - Set blog source to current directory
- `blog` - Interactive blog management menu
- `publish` - Build and deploy in one command (respects deploy setting)
- `publish -d` - Force deploy even if disabled in settings
- `post` - Create new blog post with name and optional date (YYMMDD format)
- `blogbuild` - Run build command only

## Architecture

### Command Structure
The CLI uses Commander.js with a modular command architecture:
- `cli.js` - Main entry point, registers all commands
- `commands/` - Each command in its own file, exports a function
  - All commands read settings via `getSettings()` from `settings.js`
  - Commands execute in the configured `filepath` directory using zsh shell

### Settings System
Configuration is stored in `settings.json` with this structure:
- Tools array containing configuration objects
- Each tool has an id, name, description, and settings object
- Settings support types: input, confirm, list, password
- Settings are immediately saved on change (no confirmation prompt)

### Blog Workflow Integration
Commands work with the blog repository specified in settings:
- `filepath` - Blog repository location
- `deploy` - Whether to auto-push to git
- `postcmd` - Command to create posts (receives name and optional date as args)
- `buildcmd` - Build command (used by both `blogbuild` and `publish`)

### Command Behaviors
- **publish**: Builds → commits changes → pushes (if deploy enabled or -d flag used). Handles "already up-to-date" gracefully. Tries both main and master branches.
- **post**: Validates post names (alphanumeric + hyphens/underscores), date format is YYMMDD
- **settings**: Interactive multi-select with immediate save on each change

## Important Implementation Details

- All shell commands execute with `/bin/zsh` shell
- File paths automatically clean trailing backslashes
- Git push attempts both `main` and `master` branches
- "Everything up-to-date" is not treated as an error
- Settings changes save immediately without confirmation
- The `-d` flag on publish ensures push happens even with no new commits