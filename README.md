# Wedding Memories

Premium, cinematic digital wedding album for **Juvenal Nandza & Amina Cassela**, wedding date: **12 December 2026**. The public experience is written in Portuguese (Mozambique/European Portuguese).

**Existing repository:** https://github.com/krokkamz-arch/Wedding-memories.git

## Current status — Phase 1

- Responsive public homepage with hero, editable-looking story copy, five gallery categories, featured-memory placeholders and footer.
- Neutral, clearly labelled visual placeholders; no invented wedding photography.
- Public gallery structure at `/galeria` and a reserved, non-functional future area at `/admin`.
- No database, authentication, storage, uploads, ZIP downloads, analytics or working admin features.
- Not published or deployed.

## Stack

- TanStack Start + TanStack Router
- React 19 + TypeScript
- Tailwind CSS v4
- Playfair Display and DM Sans (Google Fonts)
- Vitest + Testing Library

## Local setup

Requirements: Bun and a modern browser.

```sh
bun install
bun run dev
```

Useful checks:

```sh
bun run lint
bun run test
bun run build
```

## Environment variables

Phase 1 requires **no environment variables**. No secrets or credential values belong in source code.

Planned Phase 2 names, documented here without values and **not configured**:

- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`

Any future values must be configured through the project's approved secret-management flow.

## Routes

- `/` — public editorial homepage
- `/galeria` — gallery category structure with neutral placeholders
- `/admin` — reserved future area; no authentication or admin functionality

## Phase roadmap

1. **Phase 1 — Foundation:** application shell, design tokens, reusable components, public homepage and route structure.
2. **Phase 2 — Content infrastructure:** approved backend configuration, persistence, storage and protected administration.
3. **Phase 3 — Album experience:** real photographs, gallery interactions and approved visitor features.

## Validation

The repository includes scripts for linting, unit tests and a production build. GitHub Actions runs all three checks on pushes and pull requests targeting `main` or `phase-1/**`. A green workflow is required before considering this phase validated.

Run locally with Bun:

```sh
bun install
bun run lint
bun run test
bun run build
```

## GitHub synchronization

This project uses the existing repository above as its source of truth. Work should be done on short-lived feature branches and merged into `main` only after review and successful checks. Do not create a duplicate repository or rewrite published history. The Lovable project remains connected to this repository; changes pushed here may sync back to Lovable.
