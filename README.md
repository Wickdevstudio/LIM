# The Lim Family Association of Thailand — Netlify Digital Platform
**สมาคมตระกูลลิ้มแห่งประเทศไทย | 泰國林氏宗親總會**

A full-stack, **Netlify-only** digital association management platform built with Next.js App Router, TypeScript, Tailwind CSS, and Supabase (PostgreSQL, Auth, Storage, Row Level Security).

## Deployment Target

- **Hosting Platform:** Netlify (`*.netlify.app`) via `@netlify/plugin-nextjs` and [netlify.toml](./netlify.toml)
- **Database, Auth & Storage:** Supabase
- **Source Control:** GitHub connected directly to Netlify CI/CD

## Implemented Modules

1. **Public Heritage Website** (`/`, `/about`, `/committee`, `/branches`, `/branches/[slug]`, `/news`, `/news/[slug]`, `/announcements`, `/events`, `/events/[slug]`, `/scholarships`, `/archive`, `/contact`, `/privacy`)
2. **Multilingual System (`th` | `zh` | `en`)**: Cookie-persisted locale switcher, localized dictionaries, database-backed localized fields with fallback, and Admin Multilingual Content Manager.
3. **Member Authentication** (`/member/login`, `/member/register`, `/member/forgot-password`, `/member/reset-password`, `/auth/callback`) powered by Supabase Auth.
4. **Membership Application Workflow**: `DRAFT → SUBMITTED → UNDER_REVIEW → NEEDS_CORRECTION / APPROVED / REJECTED → ACTIVE` with PDPA consent logging and sequential Member ID generation (`LIM-2569-00001`).
5. **Member Portal & Digital Membership Card** (`/member/dashboard`, `/verify/[token]`): Printable digital ID card with HMAC-signed opaque QR verification token (zero private PII exposed on verification URLs), profile/contact updates, correction requests, and PDPA JSON export (`/api/member/export`).
6. **Genealogy System** (`/genealogy`, `/admin/genealogy`, `/api/genealogy/*`): Progressive subtree loading via React Flow (`@xyflow/react`), search, unknown ancestor placeholders, conflicting record flags, source citations, privacy tiers (`PUBLIC`, `MEMBER`, `OFFICER`, `ADMIN`), and correction requests.
7. **Admin Console** (`/admin/*`): 17 integrated modules with server-side pagination, TanStack Table, Recharts analytics, branch-scoped RBAC (12 roles), configurable Permission Matrix, immutable Audit Logs, and Website Settings.
8. **Netlify Health Check**: `GET /api/health` reports Netlify context, configuration status, and database reachability without exposing secrets.

## Documentation

- [Netlify Deployment Guide](./docs/DEPLOYMENT.md)
- [Security, RBAC Matrix & PDPA Compliance](./docs/SECURITY_RBAC_MATRIX.md)
- [Testing & Load-Testing Plan](./docs/TESTING_AND_LOAD_PLAN.md)
