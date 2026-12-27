# REST API Contract

All endpoints are served under `/api` and return a structured JSON envelope:

Success:
```json
{ "ok": true, "data": { ... } }
```

Error:
```json
{
  "ok": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "details": {}
  }
}
```

## Authentication & Security Conventions

- **Session Cookie:** `mpsc_session` (`HttpOnly`, `SameSite=Lax`, `Secure` in HTTPS/production)
- **CSRF Header:** State-changing authenticated requests (`POST`, `PUT`, `PATCH`, `DELETE`) require `X-CSRF-Token` matching the session's `csrf_token` (also mirrored in `mpsc_csrf` cookie).
- **Origin Validation:** Explicit cross-origin requests must match `APP_ORIGIN`.
- **Caching:** All API responses return `Cache-Control: no-store, no-cache, must-revalidate, private`.

---

## System & Public Endpoints

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Worker and D1 connectivity status |
| `GET` | `/api/public/catalog` | Public | Subjects, default 90-Q exam pattern, non-sensitive counts (no answer keys) |

## Authentication APIs (`/api/auth`)

| Method | Path | Auth | Request Body | Notes |
| --- | --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | `{ name, email, password, turnstileToken, preferred_language? }` | Always assigns `role: "student"`. Rate-limited. Returns `201`. |
| `POST` | `/api/auth/login` | Public | `{ email, password, turnstileToken }` | Rate-limited. Rejects blocked accounts (`403`). |
| `POST` | `/api/auth/logout` | Any auth + CSRF | — | Revokes current session in D1 and clears cookies. |
| `GET` | `/api/auth/me` | Any auth | — | Returns current user profile and `csrfToken`. |
| `POST` | `/api/auth/change-password` | Any auth + CSRF | `{ currentPassword, newPassword }` | Revokes prior sessions and issues fresh session. |

## Student APIs (`/api/student`) — Requires `role = "student"`

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/student/dashboard` | Stats, active resumable attempt, available exams, recent results, subject progress |
| `GET` | `/api/student/profile` | Current student profile |
| `PATCH` | `/api/student/profile` | Update `name` or `preferred_language` |
| `GET` | `/api/student/exams` | List published exams |
| `GET` | `/api/student/history?page=1&limit=15` | Paginated completed attempts |
| `GET` | `/api/student/performance` | Historical score trend, subject & format breakdowns |
| `GET` | `/api/student/bookmarks` | List student bookmarks |
| `POST` | `/api/student/bookmarks` | `{ questionId, note? }` Add/update bookmark |
| `DELETE` | `/api/student/bookmarks/:id` | Remove student-owned bookmark |
| `GET` | `/api/student/incorrect-questions` | Distinct questions answered incorrectly |

## Examination & Result APIs (`/api/tests`)

| Method | Path | Role | Description |
| --- | --- | --- | --- |
| `POST` | `/api/tests/start` | Student | Start `full_mock`, `subject_practice`, `incorrect_practice`, or `bookmarked_practice`. Returns `409 ACTIVE_ATTEMPT_EXISTS` or `409 INSUFFICIENT_QUESTIONS` with shortages. |
| `POST` | `/api/tests/refresh` | Student | Start fresh 90-Q exam avoiding previously attempted questions via Max-Flow algorithm. |
| `GET` | `/api/tests/:id` | Owner / Admin | Full attempt snapshot, palette, live counters (masked in strict mode), current question with server deadline. Hides question while paused. |
| `GET` | `/api/tests/:id/question` | Owner / Admin | Active question & server timestamp only. |
| `POST` | `/api/tests/:id/answer` | Student owner | `{ attemptQuestionId, selectedOption }`. Atomic conditional lock prevents double submission and enforces server deadline. Returns immediate feedback in practice mode; auto-advances with no answer leak in strict mode. |
| `POST` | `/api/tests/:id/pause` | Student owner | Practice mode only (`403` in strict mode). Freezes remaining time server-side. |
| `POST` | `/api/tests/:id/resume` | Student owner | Practice mode only. Restores frozen remaining time into fresh server deadline. |
| `POST` | `/api/tests/:id/next` | Student owner | Advances to next question (marks active unanswered as skipped). Finalizes if last question. |
| `POST` | `/api/tests/:id/finish` | Student owner | Marks remaining questions skipped and atomically finalizes result snapshot. |
| `GET` | `/api/tests/:id/result` | Owner / Admin | Finalized score, percentage, accuracy, performance level, subject/format breakdowns. |
| `GET` | `/api/tests/:id/review?filter=all` | Owner / Admin | Post-exam answer review (`all`, `correct`, `incorrect`, `skipped`) with explanations & sources. |
| `GET` | `/api/tests/:id/download?format=csv` | Owner / Admin | Download UTF-8 BOM CSV or JSON result report. |

## Admin APIs (`/api/admin`) — Requires `role = "admin"`

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/admin/dashboard` | Live D1 aggregates, subject performance, recent audit activity |
| `GET` | `/api/admin/questions` | Paginated search & filter (`subject_id`, `topic_id`, `difficulty`, `question_format`, `verification_status`, `publication_status`, `search`) |
| `POST` | `/api/admin/questions` | Create question + version 1 (with duplicate fingerprint check) |
| `GET` | `/api/admin/questions/:id` | Question details + version history |
| `PATCH` | `/api/admin/questions/:id` | Update status or content (creates new immutable `question_versions` row when content changes) |
| `DELETE` | `/api/admin/questions/:id` | Soft-archives question to preserve historical attempts |
| `POST` | `/api/admin/questions/bulk` | `{ ids, action: verify|reject|publish|unpublish|archive }` |
| `POST` | `/api/admin/questions/import` | Bulk import JSON or CSV (max 500 items). Always saved as `draft` until verified. |
| `GET` | `/api/admin/questions/export?format=json|csv` | Export question bank |
| `GET` | `/api/admin/subjects` | List subjects with counts |
| `POST` | `/api/admin/subjects` | Create subject |
| `PATCH` | `/api/admin/subjects/:id` | Update or archive/restore subject |
| `GET` | `/api/admin/topics` | List topics (optional `subject_id` filter) |
| `POST` | `/api/admin/topics` | Create topic |
| `PATCH` | `/api/admin/topics/:id` | Update or archive/restore topic |
| `GET` | `/api/admin/students` | Paginated search & status filter |
| `GET` | `/api/admin/students/:id` | Student profile and examination history |
| `PATCH` | `/api/admin/students/:id/status` | Block or unblock student (`blocked` immediately revokes all active sessions) |
| `GET` | `/api/admin/exams` | List mock tests with participation metrics |
| `POST` | `/api/admin/exams` | Create mock test (validates subject & format totals equal `total_questions`) |
| `PATCH` | `/api/admin/exams/:id` | Update exam config (does not modify historical attempts) |
| `GET` | `/api/admin/results` | Paginated list of finalized student results |
| `GET` | `/api/admin/analytics` | Subject accuracy, format/difficulty counts, score bands, daily trend |
| `GET` | `/api/admin/settings` | Read global exam settings |
| `PATCH` | `/api/admin/settings` | Update global exam settings with distribution validation |
| `GET` | `/api/admin/audit-logs` | Paginated audit trail (never logs passwords/tokens) |
