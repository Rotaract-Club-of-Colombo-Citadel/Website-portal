# Frontend Branch Guide (`frontend`)

This branch isolates all **UI pages, client components, styling, and browser-side IndexedDB utilities** so frontend contributors can iterate cleanly without touching SQL migrations or server API handlers.

## Included in `frontend`
- `src/app/globals.css` — Citadel `#1B1537`, `#28125D`, `#551323` design tokens, responsive container-query tables, accessible focus states, and native `<dialog>` styles.
- `src/app/layout.tsx` & `src/app/page.tsx` — Root shell and storytelling homepage.
- `src/app/{about,work,events,partner,login,join,my-pass}/**` — Public & member-facing pages.
- `src/app/admin/**` — Executive Admin UI pages (`/admin`, `/admin/pipeline`, `/admin/scan`, `/admin/events`, `/admin/citations`, `/admin/members`, `/admin/settings`).
- `src/components/**` — Interactive React client components (Navigation, Modals, Kanban, QR Pass, SAA Camera Scanner, Citations Matrix).
- `src/lib/offline-queue.ts` — Browser `IndexedDB` queue for offline check-in resilience.
- `src/lib/{types,rbac}.ts` — Shared TypeScript data contracts and RBAC helpers.

## Workflow
1. Work on UI changes in `frontend`.
2. Open a Pull Request into `main` (which merges `frontend` + `backend` with zero path overlap).
3. To run the full integrated server locally while developing on `frontend`, either run from `main` or merge `backend` locally (`git merge origin/backend`).
