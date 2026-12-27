# MPSC & Maharashtra Talathi Bharti Mock Test Platform

A production-ready, Cloudflare-native mock test platform designed for **MPSC** and **Maharashtra Talathi Bharti** competitive exam preparation.

- **Two roles strictly:** `admin` and `student`
- **Student UI language:** Primarily Marathi (`mr`) with English terminology where helpful
- **Admin UI language:** English with Marathi question content
- **100% Cloudflare production stack:** Cloudflare Pages + Cloudflare Workers (Hono) + Cloudflare D1 + Cloudflare Turnstile

## Architecture (Exactly 3 Application Folders)

```text
mpsc-mock-test/
├── frontend/     # React 19, Vite 7, TypeScript, Tailwind CSS v4, React Router, Recharts, Pages Functions proxy
├── backend/      # Cloudflare Workers, Hono, TypeScript, Zod, Web Crypto APIs, Wrangler (D1 binding: DB)
├── database/     # D1 migrations, consolidated schema.sql, SQL seeds, JSON question-bank, CLI scripts
├── package.json  # Root npm workspace scripts
├── PLAN.md
├── API.md
├── DEPLOYMENT.md
├── TEST_REPORT.md
└── README.md
```

> Original starter files (`aster-campus`) were preserved in `aster-campus.zip` before restructuring.

## Default Examination Pattern

- **Total questions:** 90 (90 maximum marks)
- **Scoring:** `+1` correct · `-0.25` incorrect · `0` unanswered/skipped
- **Timer:** 25 seconds per question (37 minutes 30 seconds total active answering time)
- **Modes:** Practice Mode (pause/resume + immediate Marathi feedback) & Strict Exam Mode (no pause, zero answer leak, auto-advance)
- **Subject distribution:** History (10), Geography (10), Economics (10), General Science (14), Indian Constitution (14), Current Affairs (16), Arithmetic & Reasoning (16)
- **Format distribution:** Statement-Based (26), Match the Following (13), Odd One Out / Negative (13), Application-Based (19), Direct MCQs (19)
- **Selection Engine:** Edmonds-Karp Max-Flow constrained algorithm guarantees exact simultaneous satisfaction of both subject and format quotas (never silently violates either).

## Question Bank Honesty Note

No pre-existing MPSC question bank was supplied with the repository. This project includes **180 original, carefully written Marathi seed questions** in `database/question-bank/` forming **2 complete, balanced 90-question sets** (every Subject × Format cell has 2× the default quota so Refresh Questions works out of the box with zero overlap on the first refresh, and shortage handling triggers cleanly on the second refresh).

- Time-sensitive current affairs from the last 6–12 months are **not fabricated**. Only enduring government schemes, constitutional facts, and accurately dated milestones (e.g., Chandrayaan-3, Aditya-L1, G20 2023, Paris 2024 Olympics, Classical Marathi status Oct 2024) are included.
- Before public launch, expand to 500–5,000+ questions and add officially verified current affairs using the Admin Question Bank or JSON/CSV Import (`/admin/import`).

## Prerequisites

- Node.js `>= 22.22.0`
- npm `>= 10`
- No external database server required (uses Wrangler local D1 SQLite emulator)

## Local Development Setup

```bash
# 1. Install dependencies across all 3 workspaces
npm install

# 2. Prepare local Worker secrets file (uses official Cloudflare test Turnstile secret)
cp backend/.dev.vars.example backend/.dev.vars

# 3. Validate question bank JSON files
npm run db:validate

# 4. Apply D1 migrations locally
npm run db:migrate:local

# 5. Seed subjects, topics, settings, and 180 questions locally
npm run db:seed:local

# 6. Create your first local Admin account securely
npm run admin:init -- --local --name "Platform Admin" --email admin@example.com

# 7. Start backend Worker (port 8787) and frontend Vite server (port 5173)
npm run dev:backend   # Terminal 1
npm run dev:frontend  # Terminal 2
```

Open `http://localhost:5173`. Vite proxies `/api/*` same-origin to `http://localhost:8787` so `HttpOnly; SameSite=Lax` cookies and CSRF tokens work identically to production.

## Root-Level Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Run backend and frontend dev servers |
| `npm run dev:frontend` | Start Vite dev server on `http://localhost:5173` |
| `npm run dev:backend` | Start Wrangler Worker dev server on `http://localhost:8787` |
| `npm run db:migrate:local` | Apply migrations from `database/migrations/` to local D1 |
| `npm run db:seed:local` | Seed local D1 (`subjects`, `topics`, `settings`, `questions`) |
| `npm run db:validate` | Validate JSON question banks & exact quota coverage |
| `npm run db:import` | Import `database/question-bank/*.json` idempotently into local D1 |
| `npm run db:export` | Export questions from local D1 to JSON |
| `npm run admin:init` | Initialize an Admin user securely (`--local` or `--remote`) |
| `npm run typecheck` | Run TypeScript checks across `backend`, `frontend`, `database` |
| `npm run lint` | Run type & static checks |
| `npm test` | Run Vitest unit tests across `backend` and `frontend` |
| `npm run build` | Build frontend (`frontend/dist`) and dry-run bundle backend Worker |
| `npm run db:migrate:remote` | Apply migrations to production D1 |
| `npm run deploy:backend` | Deploy backend Worker |
| `npm run deploy:frontend` | Build & deploy frontend to Cloudflare Pages |

## Security Highlights

- PBKDF2-SHA256 password hashing (100,000 iterations, 32-byte per-user salt, constant-time comparison)
- SHA-256 hashed 256-bit CSPRNG session tokens stored in D1 (`HttpOnly`, `Secure` in prod, `SameSite=Lax` cookies)
- Double-submit + server-stored CSRF token verification (`X-CSRF-Token`) on all state-changing routes
- D1-backed rate limiting on login, registration, and password changes
- Immediate session revocation when an Admin blocks a student or a user changes password
- Cloudflare Turnstile verification with hostname checks in production
- Server-authoritative deadlines, atomic conditional answer locking, and strict-mode zero-leak responses
- Zero hardcoded production IDs, secrets, or admin credentials
