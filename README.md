# StudyPlanner — Authentication & User Management Foundation

A student productivity application foundation built with **React**, **Vite**, **JavaScript (ES6+)**, **Tailwind CSS**, **React Router**, and **Supabase** (PostgreSQL, Supabase Auth, Row Level Security, and Supabase CLI).

This repository currently implements the complete **authentication, session management, email verification, password recovery, and user profile management** foundation. Study-planning features will be built on top of this foundation.

---

## Technology Stack

- **Frontend:** React, Vite, JavaScript (ES6+), Tailwind CSS v4, React Router v7, React Context API
- **Backend:** Supabase (PostgreSQL, Supabase Auth, Row Level Security)
- **Tooling:** npm, Git, oxlint, Prettier
- **Testing:** Vitest, React Testing Library, Playwright
- **Deployment Target:** Vercel (frontend) + Supabase Cloud (backend)

---

## Prerequisites

- **Node.js** (v20+ recommended) and **npm**
- **Docker Desktop** (required for running local Supabase via `npx supabase start`)
- **Git**

---

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and fill in your Supabase project credentials:

```bash
cp .env.example .env
```

| Variable | Purpose |
|---|---|
| `VITE_SUPABASE_URL` | Your Supabase project URL (e.g. `http://127.0.0.1:54321` for local dev or `https://<ref>.supabase.co` for cloud). |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Your Supabase publishable (`anon`) key. Safe for browser use when RLS is enabled. |

> **Security:** Never commit `.env` or `.env.local`. Never use `service_role` or secret keys in frontend code.

### 3. Start the development server

```bash
npm run dev
```

---

## Supabase CLI & Database Migrations

All database schema changes are managed through SQL migrations in `supabase/migrations/`.

### Local Supabase Development (requires Docker)

```bash
npx supabase start
npx supabase migration list
npx supabase db reset
```

### Creating and Applying Migrations

```bash
npx supabase migration new <migration_name>
npx supabase db push
```

### Linking to Supabase Cloud

```bash
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push
```

### Rollback Considerations

Migrations are designed to be additive and deterministic. To revert a migration in local development, use `npx supabase db reset` after adjusting the migration history, or create a new compensating migration for shared/production environments.

---

## Manual Supabase Dashboard Configuration

Before using authentication in production (or with a cloud Supabase project), configure the following in the **Supabase Dashboard**:

1. **Authentication → URL Configuration**:
   - **Site URL:** Your frontend URL (e.g., `http://localhost:5173` locally, `https://your-app.vercel.app` in production).
   - **Redirect URLs:** Add:
     - `http://localhost:5173/auth/callback`
     - `http://localhost:5173/reset-password`
     - Your production equivalents (`https://your-app.vercel.app/auth/callback`, `https://your-app.vercel.app/reset-password`).
2. **Authentication → Providers → Email**:
   - Enable **Confirm email** if email verification is required.
3. **Authentication → SMTP Settings**:
   - Supabase's built-in email service is rate-limited and intended for development only. Configure a custom SMTP provider (e.g., Resend, Postmark, SendGrid) for production email delivery.

---

## Testing & Code Quality

```bash
# Lint
npm run lint

# Format check
npm run format:check

# Unit tests (Vitest)
npm test

# End-to-end tests (Playwright)
npx playwright install
npm run test:e2e

# Production build
npm run build
```

---

## Production Deployment

1. **Supabase Cloud:** Link your project and push migrations (`npx supabase db push`).
2. **Vercel:** Connect your Git repository, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in Vercel Environment Variables, and deploy.
