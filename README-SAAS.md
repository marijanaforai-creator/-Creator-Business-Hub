# Creator Business Hub — SaaS foundation

## Current direction
- Next.js App Router + TypeScript
- Supabase Auth for identity
- Supabase PostgreSQL with Row Level Security for tenant isolation
- Vercel for the SaaS deployment
- Existing GitHub Pages demo remains a separate, untouched public demo

## Environment
Copy `.env.example` to `.env.local` and fill in the Supabase project URL and anon/publishable key. Keep service-role secrets server-side only. Never commit real credentials.

## Data isolation
Every customer workspace is a tenant. Membership checks and database Row Level Security are mandatory; hiding data in the UI is not a security boundary.

## Rollout sequence
1. Create Supabase project and apply SQL migrations.
2. Implement signup, login, logout and email confirmation.
3. Create a private workspace for each new account.
4. Move the existing browser data model into workspace-scoped database records.
5. Add subscription entitlements and a verified payment activation workflow.
6. Add import/restore, PWA support and production monitoring.

## Existing demo
The original root `index.html` is deliberately retained on this feature branch. Do not replace or remove it as part of the initial SaaS foundation. The GitHub Pages deployment remains based on `main`.
