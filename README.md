# Internship Tracker

A personal dashboard for managing your internship — track tasks, set goals, log networking contacts, and write weekly notes, all in one place.

## Features

| Page | What it does |
|------|-------------|
| **Tasks** | Notion-style task table with inline editing. Add tasks, set priority (Low / Medium / High), status (To Do / In Progress / Done), due date, and link tasks to goals. Filter and sort by any column. |
| **Goals** | Define up to N internship goals with a title, description, color, and topic tags. Each goal card shows a live progress bar calculated from its linked tasks. |
| **Networking** | Track people you've met or plan to chat with. Organize contacts across three tabs — **Scheduled**, **Chatting**, and **Done** — and log their role, team, and up to three key takeaways. |
| **Notes** | Write free-form notes or structured weekly journals (Mon–Fri entries + a reflection). Notes are sorted by date and can be searched. |
| **Profile** | Store your internship details (name, email, role, team, manager, location, LinkedIn) and upload a profile photo. |

## Getting Started

### Prerequisites

- Node.js ≥ 16
- pnpm (or npm / yarn)
- A [Supabase](https://supabase.com) project for persistent storage

### Setup

1. **Clone the repo**
   ```bash
   git clone <repo-url>
   cd internship-tracker
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.local.example .env.local
   ```
   Open `.env.local` and fill in your Supabase project URL and anon key (found under **Settings → API** in your Supabase dashboard).

4. **Start the dev server**
   ```bash
   pnpm start
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Tech Stack

- **React 19** + **TypeScript**
- **Sass** for styling (Carbon Design System tokens)
- **Supabase** for backend / database
- Bootstrapped with [Create React App](https://github.com/facebook/create-react-app)

## Available Scripts

| Script | Description |
|--------|-------------|
| `pnpm start` | Run the app in development mode |
| `pnpm build` | Build for production |
| `pnpm test` | Run the test suite |
