# react-mvc-shadcn

Production-ready **React + TypeScript + Vite + Tailwind CSS + shadcn/ui** boilerplate pre-wired to work seamlessly with [`express-mvc-prisma`](https://www.npmjs.com/package/create-express-mvc-prisma) (`iam-techbrain/express-mvc-prisma`).

## Quick Start (npm CLI)

Scaffold a new frontend project using [`create-react-mvc-shadcn`](https://www.npmjs.com/package/create-react-mvc-shadcn) via `npx` or global `npm`:

```bash
# Recommended (prompts for project directory & installs dependencies automatically)
npx create-react-mvc-shadcn
# or pass a folder name directly:
npx create-react-mvc-shadcn my-app
# or using npm create:
npm create react-mvc-shadcn my-app

cd my-app
npm run dev
```

The CLI automatically copies the template, creates `.env` from `.env.example`, updates `package.json` with your project name, and runs `npm install`.

## Tech Stack

- **Framework**: React 19 + TypeScript + Vite
- **Styling & UI**: Tailwind CSS v4 + shadcn/ui (`Button`, `Input`, `Label`, `Card`, `Table`, `Dialog`, `Badge`, `Select`, `Sonner`)
- **Routing & HTTP**: `react-router-dom` + `axios` (Bearer token interceptor + 401 session handling)
- **Validation**: `zod`
- **Testing**: Vitest + React Testing Library

## Project Structure

```text
react-mvc-shadcn/
├── src/
│   ├── main.tsx                # React entrypoint
│   ├── App.tsx                 # App router & providers
│   ├── index.css               # Tailwind CSS v4 styles
│   ├── components/
│   │   ├── guards/             # Route & role guards (ProtectedRoute, RoleGuard)
│   │   ├── layout/             # AppLayout shell (sidebar, header)
│   │   └── ui/                 # shadcn/ui components (Button, Card, Table, Dialog, etc.)
│   ├── context/
│   │   └── AuthContext.tsx     # Auth state, login/logout & Demo Mode context
│   ├── lib/
│   │   ├── api.ts              # Axios client (Bearer token interceptor + 401 handler)
│   │   ├── demo.ts             # Offline demo data for testing UI without backend
│   │   └── utils.ts            # Utility helpers (cn)
│   ├── pages/                  # Route pages (Landing, Login, Register, Dashboard, Users, Levels, Profile)
│   ├── services/               # API service modules (auth, levels, users)
│   ├── types/
│   │   └── index.ts            # Shared TypeScript interfaces
│   └── test/                   # Vitest + React Testing Library tests
├── bin/
│   └── cli.js                  # npm CLI scaffolder (create-react-mvc-shadcn)
├── public/                     # Static assets
├── .env.example
├── .gitignore
├── components.json             # shadcn/ui configuration
├── package.json                # Dependencies, npm metadata & CLI bin
├── vite.config.ts
├── vitest.config.ts
├── LICENSE                     # MIT © 2026 Afzal Alam
└── README.md
```

## Environment Variables

Configure your backend API base URL in `.env`:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

## How to Connect Your Backend (Simple Steps)

Want to test the UI first without a backend? Use the **Demo Admin / Demo Manager / Demo User** buttons on `/login` (offline dummy data).

When your real backend (`create-express-mvc-prisma` or any matching REST API) is ready, connect it in 4 simple steps:

1. **Start your backend server** (for example on `http://localhost:5000`).
2. **Set `.env` in this React project**:
   ```env
   VITE_API_URL=http://localhost:5000/api/v1
   ```
   *(Restart `npm run dev` after editing `.env`.)*
3. **Enable CORS on your backend** to allow requests from `http://localhost:5173`.
4. **Logout of Demo Mode** (if active) and either **Register** a new user on `/register` or **Sign in** with a real email & password from your database.

## Backend API Contract

Expects standard `{ success: boolean, data: ..., message?: string }` responses and default levels (`ADMIN`, `MANAGER`, `USER`):

- **Auth (`/api/v1/auth`)**: `POST /register`, `POST /login`, `GET /me`, `PATCH /change-password`
- **Users (`/api/v1/users`)**: `GET /` (`?q=&levelId=`), `GET /:id` (`ADMIN`, `MANAGER`); `POST /`, `PATCH /:id`, `PATCH /:id/assign-level`, `DELETE /:id` (`ADMIN`)
- **Levels (`/api/v1/levels`)**: `GET /`, `GET /:id` (authenticated); `POST /`, `PATCH /:id`, `DELETE /:id` (`ADMIN`)

## Available Scripts

- `npm run dev` — Start Vite development server
- `npm run build` — Type-check and build for production
- `npm run typecheck` — Run TypeScript compiler check
- `npm run test` — Run Vitest unit/component tests

## For Developers (Publishing to npm)

```bash
npm login
npm version patch
npm publish
```

## License

MIT © 2026 Afzal Alam
