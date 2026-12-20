# Security Architecture, RBAC Matrix & PDPA Compliance

## 1. Role-Based Access Control (RBAC) Matrix

Authorization is enforced on **three independent layers**:
1. **Middleware** (`src/middleware.ts`) — session refresh & unauthenticated route guard.
2. **Server Components, Server Actions & API Route Handlers** (`requirePermission(perm, branchId)`).
3. **PostgreSQL Row Level Security** (`public.has_permission(auth.uid(), perm, branch_id)`).

| Role Code | Scope | Key Permissions |
|---|---|---|
| `SUPER_ADMIN` | Global | All 19 permissions across all branches |
| `PRESIDENT` | Global | `dashboard:view`, `members:read`, `applications:read/review`, `committee:manage`, `content:manage`, `events:manage`, `scholarships:manage`, `audit:read`, `settings:manage` |
| `VICE_PRESIDENT` | Global | `dashboard:view`, `members:read`, `applications:read`, `genealogy:read`, `content:manage`, `events:manage`, `archive:read` |
| `SECRETARY` | Global | `dashboard:view`, `members:read`, `applications:read`, `committee:manage`, `content:manage`, `events:manage`, `archive:read/manage`, `settings:manage` |
| `TREASURER` | Global | `dashboard:view`, `members:read`, `scholarships:manage`, `events:manage`, `audit:read` |
| `REGISTRAR` | Global | `dashboard:view`, `members:read/manage`, `applications:read/review` |
| `GENEALOGY_OFFICER` | Global | `dashboard:view`, `genealogy:read/manage`, `archive:read` |
| `SCHOLARSHIP_OFFICER` | Global | `dashboard:view`, `scholarships:manage` |
| `BRANCH_ADMIN` | **Branch-Scoped (`user_roles.branch_id`)** | `dashboard:view`, `members:read/manage`, `applications:read/review`, `branches:manage`, `committee:manage`, `content:manage`, `events:manage` (restricted to assigned branch) |
| `EDITOR` | Global | `dashboard:view`, `content:manage`, `archive:read/manage`, `settings:manage` |
| `AUDITOR` | Global | `dashboard:view`, `members:read`, `applications:read`, `audit:read`, `users:read` |
| `MEMBER` | Self | Authenticated Member Portal, own profile/card, event & scholarship application, `MEMBER`-tier genealogy & archive |

## 2. Thailand PDPA Procedures
- **Consent Ledger**: Every application records explicit consent in `pdpa_consents` with timestamp and policy version.
- **Data Minimization**: Digital card QR codes encode only an HMAC-signed opaque UUID (`/verify/[token]`) — never national IDs, phone numbers, addresses, or DOBs.
- **Living Member & Minor Protection**: Public genealogy routes strictly block `is_living = true` and non-`PUBLIC` nodes.
- **Right to Access & Portability**: Members export their personal data via `GET /api/member/export`.
- **Right to Rectification**: Members submit restricted-field correction requests via `/member/dashboard`.
- **Incident Response**: Review `audit_logs` for anomalous activity, revoke compromised sessions via Supabase Auth Admin, rotate `QR_VERIFICATION_SECRET` & `SUPABASE_SERVICE_ROLE_KEY` in Netlify, and notify affected individuals per PDPA 72-hour guidance.
