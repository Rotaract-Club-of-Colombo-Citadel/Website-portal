# Backend Branch Guide (`backend`)

This branch isolates all **PostgreSQL / Supabase migrations, Row-Level Security (RLS) policies, REST API routes, authentication, cryptographic QR/HMAC engines, Zod validators, and automated tests**.

## Included in `backend`
- `supabase/migrations/0001_schema.sql` — Core PostgreSQL tables, enums, partial unique indexes, and views.
- `supabase/migrations/0002_rls_and_functions.sql` — Supabase RLS policies and transactional `induct_prospective_applicant()` procedure.
- `src/app/api/**` — REST JSON API Route Handlers (`/api/auth/*`, `/api/join/*`, `/api/rsvp`, `/api/member/pass`, `/api/attendance/*`, `/api/admin/*`).
- `src/lib/db.ts` & `src/lib/seed-data.ts` — Data repository, analytics queries, transactional induction, and citation deadline sweep engine.
- `src/lib/qr-crypto.ts` — 5-minute `jose` JWT member pass signer/verifier & constant-time 60-second `HMAC-SHA256` venue QR verifier.
- `src/lib/auth.ts` & `src/lib/supabase.ts` — Session JWT cookies, Magic Link verification, and `@supabase/ssr` client helpers.
- `src/lib/validators.ts` — Strict `zod` request validation schemas.
- `scripts/import-members.mjs` — CSV member roster importer.
- `tests/platform.test.ts` — Vitest unit suite for QR crypto, RBAC, and validation.

## Commands on `backend`
```bash
npm install
npm run typecheck
npm test
```

Open Pull Requests from `backend` into `main` to integrate API/database updates with `frontend`.
