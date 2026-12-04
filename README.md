# Rotaract Club of Colombo Citadel — Unified Platform

Full-stack web platform for the **Rotaract Club of Colombo Citadel (RI District 3220)** styled in the club's signature `#1B1537`, `#28125D`, and `#551323` palette.

## Modules Included
- **Module A — Public Club Portal (`/`, `/about`, `/work`, `/events`, `/partner`):** Storytelling homepage, live impact stats, Executive Committee & Avenue Directors directory, Past Presidents archive, filterable flagship project portfolio, public calendar with guest RSVPs, and sponsorship/Twin-Club inquiry desk.
- **Module B — Prospective Membership Portal (`/join`, `/join/status`):** Low-friction `<2 min` initial application generating a unique `RACC-XXXX` reference code, live onboarding stage tracker, Orientation Eligibility Score, and Stage 2 District registration form (DOB, NIC/Passport, headshot, CV).
- **Module C — Executive Admin Panel (`/admin`):** Role-Based Access Control (RBAC), Member Engagement Analytics, Prospective Kanban CRM with transactional **One-Click Member Induction**, Member roster & CSV export, and Governance settings (with applicant data-retention policy strictly locked to **President, Secretary, and Membership Director**).
- **Module D — Dual-Mode QR Attendance (`/my-pass`, `/admin/scan`, `/admin/events/[id]/display`):**
  - **Mode 1:** 5-minute auto-rotating `jose` JWT Member Digital Pass + mobile-first Sergeant-at-Arms camera scanner with audio confirmation beep, duplicate detection, manual fallback, and **IndexedDB offline queue**.
  - **Mode 2:** 60-second rotating `HMAC-SHA256` Venue Projector QR for instant member self-check-in.
- **Module E — District 3220 Citations Tracker (`/admin/citations`):** RI Year criteria matrix by quarter and avenue, automated event attendance linking, Evidence Vault uploads, 14d/7d/48h deadline alert sweeps, and branded **PDF & CSV dossier exports**.

## Quick Start (Local Development)

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Use the **Preview Role** dropdown in the top header bar (or `/login`) to switch instantly between **Public Visitor, President, Secretary, Membership Director, Sergeant-at-Arms, Avenue Director, and General Member**.

## Database & Hosting Ready
- Local development persists automatically to `.data/raccc-db.json` (zero cloud setup needed to build and test).
- Production PostgreSQL schema, enums, RLS policies, and transactional `induct_prospective_applicant()` procedure are ready in `supabase/migrations/`.
