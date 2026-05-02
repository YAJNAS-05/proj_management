# PMS Frontend

React + TypeScript + Vite frontend for the PMS Enterprise Platform.

## Setup

```bash
npm install
npm run dev
```

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start dev server on http://localhost:5173 |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |

## Environment

The frontend proxies `/api` requests to `http://localhost:8080` via Vite's dev proxy configured in `vite.config.ts`. No `.env` file needed for local development.

## Folder Structure

```
src/
├── components/        # Reusable UI components
├── pages/             # Route-level page components
├── hooks/             # Custom React hooks
├── store/             # Zustand state stores
├── api/               # Axios API clients
├── types/             # TypeScript types
├── lib/               # Utilities and helpers
└── main.tsx           # Entry point
```
