# AV MOTORS — Premium Pre-Owned Car Dealership Platform

**Tagline:** *Find Your Next Drive.*  
**Supporting Tagline:** *Quality Pre-Owned Cars. Trusted Deals.*

A full-stack pre-owned automotive showroom application built for **AV MOTORS**, featuring a refined showroom customer experience, vehicle comparison, EMI calculator, test-drive request workflow, sell-your-car submission portal with multi-photo upload, and a protected Admin Dashboard (`/admin`).

---

## Architecture & Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router, Lucide Icons
- **Database & Auth (Dual-Ready):**
  1. **Supabase Mode (Production Cloud):** PostgreSQL + Supabase Auth + Supabase Storage (`vehicle-media` bucket) + Row-Level Security (RLS) via `supabase/migrations/*.sql`.
  2. **Local Full-Stack Mode (Zero-Config Local Server):** Built-in Node.js REST API (`server/index.mjs`) backed by Node 22 SQLite (`node:sqlite` at `data/av_motors.db`), HMAC-SHA256 JWT + `scrypt` admin authentication, and local file uploads (`public/uploads/`).

---

## Quick Start (Local Full-Stack Mode)

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` (optional for local mode; defaults are pre-configured):
   ```bash
   cp .env.example .env
   ```

3. **Run development server (API + Vite Frontend):**
   ```bash
   npm run dev
   ```
   - Website: `http://localhost:5173`
   - Local API: `http://127.0.0.1:4000`
   - Admin Portal: `http://localhost:5173/admin`

4. **Default Seeded Admin Credentials (Local SQLite Mode):**
   - **Email:** `admin@avmotors.in` (configurable via `ADMIN_SEED_EMAIL`)
   - **Password:** `AvMotors@2026!` (configurable via `ADMIN_SEED_PASSWORD`)
   > Public admin registration is intentionally disabled.

---

## Connecting to Supabase (PostgreSQL + Auth + Storage)

1. Create a new project at [supabase.com](https://supabase.com).
2. Run the SQL migrations in order inside the **Supabase SQL Editor** (or via `supabase db push`):
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_and_storage.sql`
   - `supabase/migrations/003_seed_demo_data.sql` *(optional demonstration inventory)*
3. Provision your admin user in **Authentication → Users** (create user with email/password), then insert their UUID into `public.admins`:
   ```sql
   INSERT INTO public.admins (id, email, full_name, role, is_active)
   VALUES ('<AUTH_USER_UUID>', 'owner@avmotors.in', 'AV Motors Owner', 'super_admin', TRUE);
   ```
4. Update `.env`:
   ```env
   VITE_DATA_PROVIDER=supabase
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-public-anon-key
   VITE_SUPABASE_STORAGE_BUCKET=vehicle-media
   ```
   *(Never expose the Supabase `service_role` key in any `VITE_*` frontend variable.)*

---

## Build & Production Deployment

### Option A: Static Frontend + Supabase (Recommended for Vercel / Netlify / Cloudflare Pages)
1. Set `VITE_DATA_PROVIDER=supabase`, `VITE_SUPABASE_URL`, and `VITE_SUPABASE_ANON_KEY` in your hosting provider's environment settings.
2. Build command: `npm run build`
3. Output directory: `dist`
4. Configure SPA fallback rewrite (`/* -> /index.html`).

### Option B: Self-Hosted Full-Stack Node Server (VPS / Railway / Render / Fly.io)
1. Build the frontend:
   ```bash
   npm run build
   ```
2. Start the unified production server (serves API + `dist/` + uploaded media):
   ```bash
   npm run start
   ```
3. Set strong production environment variables (`PORT`, `JWT_SECRET`, `ADMIN_SEED_EMAIL`, `ADMIN_SEED_PASSWORD`, `SQLITE_DB_PATH`).

---

## Automated Verification

Run the TypeScript & Vite production build and end-to-end API/database test suite:
```bash
npm run build
npm run test:e2e
```
