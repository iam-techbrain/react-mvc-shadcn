# react-mvc-shadcn

Production-ready **React + TypeScript + Vite + Tailwind CSS + shadcn/ui** boilerplate pre-wired to work seamlessly with [`express-mvc-prisma`](https://www.npmjs.com/package/create-express-mvc-prisma) (`iam-techbrain/express-mvc-prisma`).

## Quick Start

Scaffold a new frontend project using `npx`:

```bash
npx create-react-mvc-shadcn my-app
cd my-app
npm install
npm run dev
```

The CLI automatically copies the template, creates `.env` from `.env.example`, and updates `package.json` with your project name.

## Tech Stack

- **Framework**: React 19 + TypeScript + Vite
- **Styling & UI**: Tailwind CSS v4 + shadcn/ui (`Button`, `Input`, `Label`, `Card`, `Table`, `Dialog`, `Badge`, `Select`, `Sonner`)
- **Routing & HTTP**: `react-router-dom` + `axios` (Bearer token interceptor + 401 session handling)
- **Validation**: `zod`
- **Testing**: Vitest + React Testing Library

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

## License

MIT © 2026 Afzal Alam
