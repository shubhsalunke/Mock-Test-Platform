# Cloudflare Deployment Guide

> **Important:** Do **not** deploy to a live Cloudflare account without explicit authorization. Replace all placeholder values below before deploying.

## 1. Prerequisites & Authentication

1. Cloudflare account (Free tier works for initial launch; see Section 8 for scale limits).
2. Authenticate Wrangler locally:
   ```bash
   npx wrangler login
   npx wrangler whoami
   ```
3. Enable a `workers.dev` subdomain in the Cloudflare Dashboard if not already enabled.

## 2. Create Production Resources

```bash
# Create the single D1 database
npx wrangler d1 create mpsc-talathi-db

# Create the single Cloudflare Pages project
npx wrangler pages project create mpsc-talathi-mock-test --production-branch main
```

Copy the returned D1 `database_id` UUID.

## 3. Configure Bindings & Environment Variables

### Backend (`backend/wrangler.jsonc`)
- Replace `database_id: "00000000-0000-4000-8000-000000000000"` with your real D1 UUID.
- Set `APP_ORIGIN` to your exact Cloudflare Pages HTTPS origin (no trailing slash), e.g. `https://mpsc-talathi-mock-test.pages.dev` or your custom domain `https://mocktest.yourdomain.in`.
- Keep `migrations_dir: "../database/migrations"` and binding name `DB`.

### Turnstile Widget
1. In Cloudflare Dashboard → **Turnstile** → create a **Managed** widget restricted to your production hostname.
2. Copy the public **Site Key** and private **Secret Key**.

### Frontend (`frontend/.env.production` and `frontend/wrangler.jsonc`)
1. Copy `frontend/.env.example` to `frontend/.env.production`.
2. Set `VITE_TURNSTILE_SITE_KEY=<your-real-public-site-key>`.
3. Keep `VITE_API_BASE_URL=/api` (recommended same-origin proxy via `frontend/functions/api/[[path]].ts`).
4. In Cloudflare Pages project settings (or `frontend/wrangler.jsonc`), set environment variable:
   - `API_ORIGIN=https://mpsc-talathi-mock-test-api.<YOUR-SUBDOMAIN>.workers.dev`

## 4. Apply Remote Database Migrations & Seed Data

```bash
# Apply versioned migrations to remote D1
npm run db:migrate:remote

# Seed subjects, topics, default settings, and initial questions
npm run db:seed:remote

# Initialize first Admin securely (save printed password immediately!)
npm run admin:init -- --remote --name "Your Admin Name" --email admin@yourdomain.in
```

## 5. Set Worker Secrets & Deploy Backend

```bash
# Set real Turnstile secret (never use 1x000... test keys in production)
npx wrangler secret put TURNSTILE_SECRET --config backend/wrangler.jsonc

# Deploy backend Worker
npm run deploy:backend
```

## 6. Deploy Frontend (Cloudflare Pages)

```bash
npm run deploy:frontend
```

Cloudflare Pages builds `frontend/dist`, deploys `_redirects` (SPA fallback), `_headers` (CSP & security headers), and automatically activates `frontend/functions/api/[[path]].ts` to proxy `/api/*` same-origin to your Worker.

### Optional Custom Domain Routing
- Attach your custom domain in **Cloudflare Pages → Custom Domains** (SSL/TLS is automatic).
- Alternatively, attach a **Worker Route** (`yourdomain.in/api/*` → `mpsc-talathi-mock-test-api`) for zero-hop direct Worker routing without the Pages proxy function.
- Update `APP_ORIGIN` in `backend/wrangler.jsonc` and Turnstile allowed hostnames to match.

## 7. Production Verification Checklist

1. `GET https://<domain>/api/health` returns `{ ok: true, data: { database: "connected" } }`.
2. Landing page renders Marathi text, 7 subjects, and 90-question pattern.
3. Register a test student account using the real Turnstile widget.
4. Start a 90-question Practice Mode test, pause/resume, submit an answer, finish, review answers, download CSV.
5. Sign in as Admin at `/login` → redirected to `/admin/dashboard`.
6. Review live D1 dashboard counts, question bank pagination, audit logs, and test blocking/unblocking the test student.
7. Delete any temporary test student records via Admin or D1 SQL.

## 8. Backup, Recovery & Free-Tier Considerations

### Backup & Recovery
```bash
# Export full D1 database backup
npx wrangler d1 export DB --remote --config backend/wrangler.jsonc --output backup-$(date +%Y%m%d).sql

# Export questions JSON backup
npx tsx database/scripts/export-questions.ts --remote --out questions-backup.json
```

### Cloudflare Free-Tier Notes
- **Worker CPU limit (10 ms free plan):** PBKDF2-SHA256 with 100,000 iterations should be measured on live Cloudflare Workers after deploy. If free-tier CPU limits are hit under login bursts, upgrade to Workers Paid ($5/month).
- **D1 limits:** Our app avoids per-second timer API calls, paginates all admin/history lists, uses composite indexes, and batches inserts inside chunks of 45 statements to stay well within D1 read/write quotas.
- **No paid external APIs:** Refresh Questions works entirely from D1 without external AI APIs.

## 9. Known Browser-Based Exam Integrity Limitations

Strict Exam Mode enforces server-side deadlines, hides answers/explanations/live scores, prevents pause, prevents changing locked answers, and warns on tab reload. However, as with any browser-based web app without native proctoring software, a student cannot be technically prevented from taking screenshots, reading notes off-screen, or using a second device.
