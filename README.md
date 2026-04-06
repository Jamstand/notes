# Notes

A full-stack notes application with rich text editing, notebooks, tags, and search.

## Tech Stack

**Backend:** Node.js · TypeScript · Express · Prisma · PostgreSQL · JWT auth  
**Frontend:** React 18 · TypeScript · Vite · Tailwind CSS · TipTap · Zustand · React Query

## Features

- 📝 Rich text editing (bold, italic, headings, lists, code blocks, task lists)
- 📚 Organize notes into notebooks
- 🏷️ Tag notes and filter by tag
- 🔍 Full-text search
- 📌 Pin important notes
- 🗑️ Trash and restore notes
- 🌙 Dark mode
- ⌨️ Keyboard shortcut: `Ctrl+N` to create a new note
- 💾 Auto-save with debounce

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm 8+
- Docker (for PostgreSQL)

### Setup

```bash
# Install dependencies
pnpm install

# Start PostgreSQL
docker-compose up -d

# Set up environment variables
cp packages/api/.env.example packages/api/.env

# Run database migrations
pnpm --filter api db:migrate

# Start development servers (API on :3001, web on :5173)
pnpm dev
```

### Running Tests

```bash
# All tests
pnpm test

# API unit tests only
pnpm --filter api test

# Web tests only
pnpm --filter web test
```

## Project Structure

```
notes/
├── packages/
│   ├── api/              # Express + Prisma backend
│   │   ├── src/
│   │   │   ├── routes/   # Auth, notes, notebooks, tags, search
│   │   │   ├── middleware/# JWT auth guard
│   │   │   └── lib/      # Prisma client, JWT helpers
│   │   └── prisma/       # Schema and migrations
│   ├── web/              # React + Vite frontend
│   │   └── src/
│   │       ├── pages/    # Login, Register, Notes, Trash
│   │       ├── components/# Sidebar, NoteList, NoteEditor, SearchBar
│   │       ├── hooks/    # React Query hooks
│   │       ├── store/    # Zustand stores (auth, ui)
│   │       └── api/      # Axios client + typed API functions
│   └── shared/           # Shared TypeScript types
└── docker-compose.yml
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | /auth/register | Register |
| POST | /auth/login | Login |
| POST | /auth/refresh | Refresh tokens |
| POST | /auth/logout | Logout |
| GET | /notes | List notes (supports filters) |
| POST | /notes | Create note |
| GET | /notes/:id | Get note |
| PUT | /notes/:id | Update note |
| DELETE | /notes/:id | Trash note |
| PUT | /notes/:id/restore | Restore from trash |
| DELETE | /notes/:id/permanent | Permanently delete |
| PUT | /notes/:id/tags | Replace note tags |
| GET | /notebooks | List notebooks |
| POST | /notebooks | Create notebook |
| PUT | /notebooks/:id | Update notebook |
| DELETE | /notebooks/:id | Delete notebook |
| GET | /tags | List tags |
| POST | /tags | Create tag |
| DELETE | /tags/:id | Delete tag |
| GET | /search?q= | Search notes |