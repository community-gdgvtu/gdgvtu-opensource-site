# Campus Summer of Code (CSoC) 2026

A campus-level Google Summer of Code replica for GDG On Campus communities. Students apply to open-source projects, contribute PRs, earn points, and climb the leaderboard. Mentors review applications and contributions. Admins manage the whole program.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at `/api`)
- `pnpm --filter @workspace/campus-gsoc run dev` — run the frontend (Vite, proxied at `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)

## Required Environment Variables

### Frontend (Vite — must be prefixed VITE_)
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

### Backend (Express)
- `DATABASE_URL` — Postgres connection string (auto-provisioned by Replit)
- `FIREBASE_ADMIN_PROJECT_ID`
- `FIREBASE_ADMIN_CLIENT_EMAIL`
- `FIREBASE_ADMIN_PRIVATE_KEY` — full PEM key, newlines as `\n`
- `GITHUB_TOKEN` — optional, increases GitHub API rate limits

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 19, Vite 7, Tailwind CSS v4, Wouter, TanStack Query, shadcn/ui
- Auth: Firebase Auth (Google Sign-In) + Firebase Admin SDK for token verification
- API: Express 5, contract-first (OpenAPI → Orval codegen)
- DB: PostgreSQL + Drizzle ORM (7 tables)
- Validation: Zod v4, drizzle-zod
- Build: esbuild (API), Vite (frontend)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for all endpoints)
- `lib/db/src/schema/` — Drizzle schema: users, organizations, projects, applications, contributions, point_transactions, program_config
- `lib/db/src/index.ts` — DB client (drizzle + pg pool)
- `lib/api-zod/src/` — Generated Zod schemas (from codegen)
- `lib/api-client-react/src/` — Generated React Query hooks (from codegen)
- `artifacts/api-server/src/routes/` — All Express route files
- `artifacts/api-server/src/middlewares/auth.ts` — Firebase token verification middleware
- `artifacts/api-server/src/lib/firebase-admin.ts` — Firebase Admin SDK init
- `artifacts/campus-gsoc/src/pages/` — All frontend pages
- `artifacts/campus-gsoc/src/lib/auth-context.tsx` — Firebase auth + DB user sync
- `artifacts/campus-gsoc/src/components/layout/navbar.tsx` — Top nav

## Architecture decisions

- Firebase UID (text) is the primary key for the `users` table — no serial IDs needed
- All other tables use `randomUUID()` for text PKs
- API is contract-first: edit `openapi.yaml` → run codegen → implement routes
- Firebase Admin SDK verifies ID tokens on every authenticated request; user record is also checked for ban status
- `skipLibCheck: true` in api-server's tsconfig to avoid drizzle-orm version split caused by firebase-admin's opentelemetry peer dep
- `@opentelemetry/api` installed at root and in `lib/db` to help deduplicate drizzle-orm resolutions

## Product

- **Home**: Hero, stats, featured projects, how-it-works, footer
- **Projects**: Browse/filter open-source projects by difficulty, org, tech stack
- **Project Detail**: Full project info, apply form (students), PR/slots info
- **Organizations**: Browse approved orgs, link to their projects
- **Leaderboard**: Top students ranked by points with rank icons for top 3
- **Dashboard** (role-based):
  - Student: stats (points, rank, merged PRs), my applications, my contributions, points history
  - Mentor: review pending applications, review/award points on contributions
  - Admin: platform stats, approve/reject orgs, manage user roles and bans
- **Profile**: Edit bio, GitHub username, university, year of study, skills
- **Contribute**: Students submit PRs linked to accepted projects (with GitHub PR verification)
- **Login**: Google Sign-In via Firebase

## Program Timeline

- Applications open: now → May 25, 2026
- Coding period: June 1 – September 30, 2026

## User Preferences

_Populate as you build._

## Gotchas

- After editing any route, restart the `api-server` workflow (esbuild bundles at startup)
- Firebase Admin private key must have literal `\n` for newlines in the env var — the code handles `.replace(/\\n/g, "\n")`
- DB seeded with: 3 orgs (2 approved, 1 pending), 4 projects, 1 program config row
- `pnpm run typecheck` must pass before deploying
- Do NOT run `pnpm dev` at workspace root — use workflows

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- Codegen: `pnpm --filter @workspace/api-spec run codegen` after any OpenAPI changes
