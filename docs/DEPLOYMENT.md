# Netlify-Only Production Deployment Guide (Supabase + GitHub + Netlify)

This platform is configured exclusively for **Netlify hosting** (`https://<your-site>.netlify.app`) with **Supabase** for PostgreSQL, Auth, and Storage.

## 1. Create a Supabase Project
1. Sign in to [Supabase](https://supabase.com/) and create a project in Singapore (`ap-southeast-1`).
2. Copy **Project URL**, **Anon Public Key**, and **Service Role Secret Key** from **Project Settings → API**.

## 2. Run Database Migrations
Execute the SQL files in **Supabase SQL Editor** in exact order:
1. `supabase/migrations/0001_initial_schema.sql`
2. `supabase/migrations/0002_rls_policies.sql`
3. `supabase/migrations/0003_storage_buckets.sql`
4. `supabase/migrations/0004_rbac_seed.sql`

## 3. Connect GitHub Repository to Netlify
1. Push this repository to GitHub (never commit `.env` or secret files).
2. In **Netlify Dashboard**, select **Add new site → Import an existing project → GitHub**.
3. Netlify reads `netlify.toml` automatically (`npm run build`, `.next` publish directory, `@netlify/plugin-nextjs`, Node 20).

## 4. Set Netlify Environment Variables
In **Netlify → Site configuration → Environment variables**, set:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` *(Sensitive — server-only)*
- `QR_VERIFICATION_SECRET` *(64-character random hex string)*

> Note: Netlify automatically injects `URL` and `DEPLOY_PRIME_URL` for your `.netlify.app` production and deploy-preview URLs.

## 5. Configure Supabase Auth for Your Netlify Site URL
1. In **Supabase → Authentication → Providers → Email**, enable **Confirm email**.
2. In **Supabase → Authentication → URL Configuration**:
   - **Site URL**: `https://<your-site>.netlify.app`
   - **Redirect URLs**:
     - `https://<your-site>.netlify.app/auth/callback`
     - `https://*--<your-site>.netlify.app/auth/callback` *(for Netlify Deploy Previews)*

## 6. Deploy & Bootstrap `SUPER_ADMIN`
1. Trigger **Deploy site** in Netlify.
2. Register your first admin user on `https://<your-site>.netlify.app/member/register` and confirm the email.
3. Grant `SUPER_ADMIN` in Supabase SQL Editor:
```sql
INSERT INTO public.user_roles (user_id, role_id, branch_id)
SELECT '<USER_UUID>', id, NULL
FROM public.roles
WHERE code = 'SUPER_ADMIN';
```

## 7. Verify Netlify Deployment
Visit `https://<your-site>.netlify.app/api/health` and confirm:
- `platform`: `"netlify"`
- `checks.supabasePublicConfig`: `true`
- `checks.supabaseServiceRoleConfig`: `true`
- `checks.databaseReachable`: `true`
