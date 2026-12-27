# Database Layer (Cloudflare D1)

This directory holds all Cloudflare D1 schema definitions, versioned SQL migrations, seed files, JSON question banks, and TypeScript database utilities. It does **not** run a separate database server.

## Contents

- `migrations/` — Versioned SQLite-compatible migrations referenced by `backend/wrangler.jsonc` (`../database/migrations`).
  - `0001_initial_schema.sql` — Core tables (users, sessions, rate_limits, subjects, topics, questions, question_versions, exams, exam_questions, test_attempts, attempt_questions, attempt_answers, results, bookmarks, settings, audit_logs).
  - `0002_indexes.sql` — Query performance indexes.
  - `0003_default_settings.sql` — Default 90-question / 25-second exam pattern and default mock test record.
- `schema.sql` — Consolidated reference copy of the complete schema.
- `seeds/` — SQL seed scripts (`subjects.sql`, `topics.sql`, `settings.sql`, `questions.sql`).
- `question-bank/` — Subject-wise JSON question bank files (180 original Marathi questions forming 2 complete balanced 90-question sets).
- `scripts/`
  - `validate-questions.ts` — Validates JSON schema, duplicates, Subject × Format matrix coverage, and verifies arithmetic answers.
  - `import-questions.ts` — Generates idempotent SQL from `question-bank/*.json` and executes it against local or remote D1.
  - `export-questions.ts` — Exports questions from D1 to JSON for backup.
  - `initialize-admin.ts` — Securely creates an Admin account with CSPRNG password and PBKDF2-SHA256 hash.

## Common Commands (from repository root)

```bash
npm run db:migrate:local
npm run db:validate
npm run db:seed:local
npm run db:import
npm run admin:init -- --local --name "Admin" --email admin@example.com
```
