# Test Report — MPSC & Talathi Bharti Mock Test Platform

**Date:** 2026-12-23
**Environment:** Linux container · Node `v22.22.0` · npm `11.6.2` · Wrangler `4.177.0` · Vitest `3.2.7`

## Summary

| Category | Executed | Result | Details |
| --- | --- | --- | --- |
| Question Bank Validation | Yes | **PASS** | 180 Marathi questions, 0 errors, exact 2× Subject × Format matrix |
| Local D1 Migrations (3 files) | Yes | **PASS** | `0001_initial_schema.sql`, `0002_indexes.sql`, `0003_default_settings.sql` |
| Local D1 Seed (`subjects`, `topics`, `settings`, `questions`) | Yes | **PASS** | 541 SQL statements applied cleanly |
| TypeScript Typecheck (`backend`, `frontend`, `database`) | Yes | **PASS** | 0 errors across all 3 workspaces |
| Backend Unit Tests (Vitest) | Yes | **PASS** | 15/15 tests passed (`selector`, `scoring`, `security`) |
| Frontend Unit Tests (Vitest) | Yes | **PASS** | 3/3 tests passed (`utils`) |
| End-to-End Integration Tests (Local Worker + D1) | Yes | **PASS** | Full auth, CSRF, RBAC, IDOR, 90-Q exam, refresh, shortage, pause/resume, strict mode, double-submit, blocking, CSV export |
| Vite Same-Origin `/api` Proxy Check | Yes | **PASS** | `/api/health` and `/api/public/catalog` served through `http://localhost:5173/api/*` |
| Production Frontend Build (`vite build`) | Yes | **PASS** | Clean lazy-loaded chunks built into `frontend/dist` |
| Production Backend Build (`wrangler deploy --dry-run`) | Yes | **PASS** | `344.41 KiB` (`67.29 KiB` gzip), bindings verified |
| Playwright Headless Browser UI Check | Attempted | **BLOCKED (Sandbox OS libs)** | Container lacks `libatk-1.0.so.0` shared library for Chromium headless shell |

## Unit Tests Executed

### Backend (`backend/tests/`)
- `selector.test.ts` (5/5 passed):
  - Exact 90 unique questions matching both subject and format distributions simultaneously
  - Option randomization preserving exact correct answer mapping
  - Avoiding previously attempted questions during refresh
  - Returning structured shortage details when unused pool is exhausted
  - Allowing explicit reuse when requested; rejecting mismatched totals
- `scoring.test.ts` (5/5 passed):
  - `+1`, `-0.25`, `0` marks calculation
  - Final score, percentage, accuracy, strongest/weakest subjects
  - Zero attempted questions (no division by zero)
  - Historical config snapshot scoring
  - All 5 Marathi performance level classifications
- `security.test.ts` (5/5 passed):
  - PBKDF2-SHA256 deterministic per-salt hashing & constant-time compare
  - SHA-256 session token hashing
  - Marathi question duplicate fingerprint normalization
  - CSV formula-injection neutralization
  - Quoted Marathi CSV parsing

### Frontend (`frontend/tests/`)
- `utils.test.ts` (3/3 passed):
  - Duration formatting (`0:25`, `37:30`, `0:00`)
  - Marks preview & Marathi performance classification

## End-to-End Integration Scenarios Verified (`backend/tests/integration.mjs`)

1. `/api/health` reports D1 `connected`.
2. `/api/public/catalog` returns 7 subjects, 90-Q pattern, and 180 verified published questions without answer keys.
3. Unauthenticated access to `/api/student/dashboard` and `/api/admin/dashboard` returns `401`.
4. Public registration with forged `role: "admin"` still creates `role: "student"`.
5. Duplicate email registration rejected (`409`).
6. State-changing request without `X-CSRF-Token` rejected (`403`).
7. Student accessing Admin endpoints rejected (`403`).
8. Cross-student IDOR access to another student's attempt rejected (`403`).
9. Full 90-Q Practice Mode mock test starts with `reusedCount: 0`, 90 palette entries, 4 randomized options, and no pre-answer feedback leak.
10. Practice pause hides question (`currentQuestion: null`) and rejects answers (`409`); resume restores exam.
11. Answer submission returns immediate Marathi explanation; duplicate submission rejected (`409`).
12. Finishing attempt produces finalized result and UTF-8 CSV download.
13. Refresh Questions produces a completely fresh 90-Q set (`reusedCount: 0`) in Strict Mode.
14. Strict Mode rejects pause (`403`), strips live correctness/score counters, strips answer feedback, and auto-advances.
15. Second refresh with `allowReuseAttempted: false` returns `409 INSUFFICIENT_QUESTIONS` with `canReuseAttempted: true`; explicit reuse succeeds.
16. Admin login redirects to `/admin/dashboard`, shows real D1 counts (`>=180` published questions, `>=3` completed attempts).
17. Blocking a student immediately revokes their active session (`401` on next request).
18. Logout revokes session (`401` on next request).

## Bugs Found & Fixed During Verification

1. **Zod readonly tuple type errors (`backend/src/validators/index.ts`):** Narrowed `OPTION_KEYS`, `QUESTION_FORMATS`, `DIFFICULTY_LEVELS` in `backend/src/config/constants.ts` to `as const` tuples.
2. **Untyped `refreshed` D1 query (`backend/src/routes/exams.ts`):** Added explicit generic type parameter on `.first<{ ... }>()` for strict TypeScript checking.
3. **Interactive Wrangler migration prompt:** Verified non-interactive piping works cleanly (`yes | wrangler d1 migrations apply ...`).

## Remaining Limitations & Deployment Readiness

- **Question Bank Scale:** 180 verified Marathi seed questions (2 complete 90-Q sets) are ready locally. Expanding to 500+ questions and adding latest verified 6–12 month current affairs should be completed via Admin Import before public launch.
- **Playwright OS Dependencies:** Run `npx playwright install-deps chromium && node frontend/tests/browser.mjs` on a machine with standard desktop/GTK shared libraries (`libatk-1.0.so.0`).
- **Live Cloudflare Deployment:** Not deployed to a live Cloudflare account (requires explicit authorization, real D1 UUID, and real Turnstile keys).

**Deployment Readiness:** Ready for Cloudflare staging/production deployment once a D1 database ID, `APP_ORIGIN`, `API_ORIGIN`, and real Turnstile keys are configured per `DEPLOYMENT.md`.
