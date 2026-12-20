# Testing Checklist & Load-Testing Plan

## 1. Automated Verification Commands
Run locally once dependencies are installed (`npm install`):
```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

## 2. Functional & Security Verification Checklist

### Authentication
- [ ] Register account on `/member/register` and verify confirmation email via `/auth/callback`.
- [ ] Sign in on `/member/login` and verify redirect to `/member/dashboard`.
- [ ] Trigger password reset on `/member/forgot-password` and complete update on `/member/reset-password`.
- [ ] Confirm unauthenticated requests to `/member/dashboard` and `/admin` redirect to `/member/login`.

### Membership & Digital Card
- [ ] Submit draft & final membership application; verify new user does NOT become `ACTIVE` automatically.
- [ ] Log in as `REGISTRAR`, review application in `/admin/applications`, approve, and verify sequential Member ID (`LIM-YYYY-00001`).
- [ ] Scan Digital Membership Card QR (`/verify/[token]`) while logged out and verify zero private contact details are returned.

### Genealogy & Privacy
- [ ] Verify `/api/genealogy/subtree` loads only bounded depth (`1..3`) around `rootId`.
- [ ] Verify public unauthenticated requests never return `is_living = true` or `MEMBER/OFFICER/ADMIN` nodes.
- [ ] Submit correction request from `/genealogy` and review in `/admin/genealogy`.

### RBAC & Branch Isolation
- [ ] Assign `BRANCH_ADMIN` scoped to Branch A; verify HTTP 403 when attempting to review an application belonging to Branch B.
- [ ] Verify `SUPABASE_SERVICE_ROLE_KEY` is never present in client bundle output.

### Multilingual & Responsive UI
- [ ] Switch between `th`, `zh`, and `en` on public site, member portal, and admin console; verify cookie persistence across reload.
- [ ] Verify layout on Desktop (`1440px`), Tablet (`768px`), and Mobile (`375px`).

## 3. Load-Testing Plan (Tens of Thousands of Members)
*Do not claim specific concurrent user capacities until executing tests against your production-tier Supabase instance.*

Recommended staging load test using **k6**:
1. Seed 50,000 synthetic member rows and 100,000 ancestor/relationship rows in a staging Supabase database.
2. Benchmark:
   - `GET /api/genealogy/subtree?rootId=<uuid>&depth=2` (verify < 150ms p95 via indexed BFS queries).
   - `GET /admin/members?q=lim&page=1` (verify GIN trigram index `idx_members_name_trgm` avoids sequential scans).
   - `GET /api/verify/[token]` under burst traffic (verify rate limiter and `idx_members_verification_token` index lookup).
3. Monitor Supabase PostgreSQL connection pooling (Supavisor transaction pooler on port `6543`) and Netlify serverless function cold-start/duration metrics.
