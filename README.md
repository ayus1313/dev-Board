# Dev Board - Kanban Task Manager

A sleek, full-featured Kanban board built with Next.js 16, React 19, and Tailwind CSS 4. Drag-and-drop tasks between columns, manage labels, filter by priority, search instantly, and switch between light and dark modes.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-61dafb?logo=react)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwindcss)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript)
![Prisma](https://img.shields.io/badge/Prisma-6-2d3748?logo=prisma)
![License](https://img.shields.io/badge/License-MIT-green)

---

## Features

- **Drag & Drop** - Smooth task movement between columns with @dnd-kit
- **Full CRUD** - Create, edit, and delete columns and tasks
- **Label System** - Color-coded labels with multi-select on tasks
- **Priority Filtering** - Filter tasks by Low / Medium / High / Urgent
- **Instant Search** - Real-time search across all tasks
- **Dark Mode** - Toggle between light and dark themes
- **Smooth Animations** - Framer Motion powered transitions
- **Due Date Tracking** - Visual highlights for overdue and due-today tasks
- **Responsive Design** - Works on desktop and tablet screens
- **SQLite + Prisma** - Lightweight persistent storage

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| UI Library | React 19 |
| Styling | Tailwind CSS 4 + shadcn/ui |
| Drag & Drop | @dnd-kit/core + @dnd-kit/sortable |
| State Management | Zustand |
| Database | SQLite via Prisma ORM |
| Animations | Framer Motion |
| Theme | next-themes |
| Date Utils | date-fns |

## Getting Started

### Prerequisites

- Node.js 18+ or Bun
- npm, yarn, or bun

### Installation

```bash
# Clone the repo
git clone https://github.com/<your-username>/dev-board.git
cd dev-board

# Install dependencies
npm install
# or: bun install

# Set up database
npx prisma db push
npx prisma generate

# Seed sample data (optional)
curl -X POST http://localhost:3000/api/seed

# Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

Create a `.env` file in the root:

```env
DATABASE_URL="file:./dev.db"
```

## Project Structure

```
├── prisma/
│   └── schema.prisma          # Database models
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── columns/       # Column CRUD endpoints
│   │   │   ├── tasks/         # Task CRUD + reorder endpoints
│   │   │   ├── labels/        # Label CRUD endpoints
│   │   │   └── seed/          # Seed data endpoint
│   │   ├── globals.css        # Global styles
│   │   ├── layout.tsx         # Root layout with ThemeProvider
│   │   └── page.tsx           # Entry page
│   ├── components/
│   │   ├── board.tsx          # Main Kanban board
│   │   ├── column.tsx         # Column component
│   │   ├── card.tsx           # Task card component
│   │   ├── dialogs.tsx        # Task & Column dialogs
│   │   ├── providers.tsx      # Client providers
│   │   └── ui/                # shadcn/ui components
│   ├── store.ts               # Zustand state store
│   ├── seed.ts                # Seed data script
│   └── lib/
│       ├── db.ts              # Prisma client singleton
│       └── utils.ts           # Utility functions
├── tailwind.config.ts
├── next.config.ts
├── package.json
└── .gitignore
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/columns` | List all columns |
| POST | `/api/columns` | Create a column |
| PUT | `/api/columns/:id` | Update a column |
| DELETE | `/api/columns/:id` | Delete a column |
| GET | `/api/tasks` | List all tasks |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |
| POST | `/api/tasks/reorder` | Reorder tasks after drag |
| GET | `/api/labels` | List all labels |
| POST | `/api/labels` | Create a label |
| PUT | `/api/labels/:id` | Update a label |
| DELETE | `/api/labels/:id` | Delete a label |
| POST | `/api/seed` | Seed sample data |

## Scripts

```bash
npm run dev          # Start development server on port 3000
npm run build        # Production build
npm run start        # Start production server
npm run lint         # Run ESLint
npm run db:push      # Push schema to database
npm run db:generate  # Generate Prisma client
npm run db:migrate   # Run migrations
npm run db:reset     # Reset database
```

## Deploy

### Vercel (Recommended)

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and import your repo
3. Add environment variable: `DATABASE_URL`
4. For SQLite, use a file-based database or switch to PostgreSQL/MySQL for production
5. Click **Deploy**

> **Note:** For production deployment with persistence, consider switching to PostgreSQL or MySQL by changing the `provider` in `prisma/schema.prisma` and updating `DATABASE_URL`.

### Docker

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx prisma generate && npx prisma db push
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## License

MIT
