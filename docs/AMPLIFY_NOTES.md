# AWS Amplify Gen 3 — Verified Notes

Sources read on 2026-12-29 (content rephrased for compliance with licensing restrictions):

- Docs index: https://docs.amplify.aws/ai/llms.txt (Gen 3 GA on November 30, 2026)
- Pricing and limits: https://docs.aws.amazon.com/amplify/latest/userguide/pricing.md
- Next.js tutorial: https://docs.aws.amazon.com/amplify/latest/userguide/getting-started-next.md
- Full-stack tutorial: https://docs.aws.amazon.com/amplify/latest/userguide/getting-started-tutorial-fullstack.md
- AI agents: https://docs.aws.amazon.com/amplify/latest/userguide/deploy-with-ai-agents.md
- The installed `aws-amplify` skill (v3), references `getting-started.md`, `backend-available.md`, `backend-auth-grants-rls.md`, `backend-auth-policies.md`, `backend-migrations-create.md`, `backend-page-with-login.md`

## CLI

- `aws amplifygen3` ships inside AWS CLI v2 **2.43.0+**. The sandbox's system CLI is 2.38.0 ("invalid choice"); we installed **2.44.10** under `.tools/` (outside the repo).
- Commands we use: `local init --type fullstack`, `local run`, `local migration create --description`, `local migration apply`, `local db lint --level error`, `deploy` (defaults to `preview`), `deploy --env production` (human approval), `var set`, `app get`, `logs get`.
- Credentials: `aws login` (browser) or `aws sso login`; check with `aws amplifygen3 app list`.

## Next.js on Gen 3

- Adapter is the build command: `npx @aws-amplifygen3/adapter-nextjs`, output `.amplify/`. Nothing to add to `next.config`.
- Supported: Next.js `>=15.5.15 <16 || >=16.2.0`. We use **16.5.3**.
- Next.js 16.4+ `create-next-app` enables Partial Prerendering (`cacheComponents`). PPR pages render on the server per request instead of serving the static shell, which spends the Basic plan's compute. We scaffolded with **`--no-cache-components`**.
- `AMPLIFY_BACKEND_URL` and `AMPLIFY_BACKEND_PUBLISHABLE_KEY` are set by `local run` and by each deployment. Expose them to browser code through `env` in `next.config.ts`. Both are safe in the browser. Nothing that bypasses RLS may be inlined.
- Call `backend()` only from browser code (effects/handlers), never during render.
- Security headers come from Next.js `headers()`; `amplify.jsonc` has no headers setting. CSP `connect-src` must allow the backend URL.

## Backend (PostgreSQL 17 + Better Auth + PostgREST Data API)

- Tables go in `public`. `amplify` and `auth` schemas are the platform's.
- Migration files: `migrations/<14-digit UTC>_<slug>.sql`. Never edit an applied one (`checksum_mismatch`). No down migrations.
- No default grants. Each migration grants its table to `anon`/`authenticated`; missing grant → `42501` (401 anon / 403 signed in).
- RLS is on by default. No policy → reads return `[]`, inserts `409 WRITE_CONFLICT`.
- **The UPDATE trap:** UPDATE only touches rows the caller can SELECT. Without a SELECT policy, an update silently affects 0 rows. Always pair UPDATE with SELECT and give UPDATE both `USING` and `WITH CHECK`.
- Use `(select auth.uid())` in policies; `auth.uid()` returns `text`, so owner columns are `text`.
- Public counts over private rows: keep base table owner-only (never `USING (true)`), expose aggregates through a `security definer` function with `set search_path = ''`, `revoke ... from public`, then grant `execute` to the roles that need it.
- Views must be `with (security_invoker = true)`.
- `local db query` runs as `amplify_admin` and bypasses RLS, so **RLS must be tested through the Data API as real users** (A, B, anon).
- Extensions are allowlisted; no `pg_cron`.

## Not available on Gen 3 (affects our design)

- **No WebSockets / managed realtime** (a WebSocket handshake gets `400`). Live histogram = HTTP polling + refetch on focus.
- No cron / scheduled jobs, no edge/serverless functions in the backend.
- No file storage commands (only the `s3` integration for an existing bucket).

## Basic plan ($0/month) — allowances and what happens at the limit

| Allowance | Basic | Pro ($20) | Pro Plus ($45) | At the limit |
|---|---|---|---|---|
| Compute (incl. builds) | 5 vCPU-hours | 100 | 150 | SSR pauses, new builds blocked until reset |
| Compute memory | 400 GB-hours | 1,000 | 1,500 | same as above |
| CDN requests | 1 million | 1 million | 10 million | **site stops serving** until reset/upgrade (no overage) |
| Data transfer | 100 GB | 1 TB | 50 TB | **site stops serving** |
| Backend compute | 100 BCU-hours per backend | 300 | 600 | backend paused until `aws amplifygen3 backend resume` |
| DB storage | 2 GB-months/account, 1 GiB per branch | 10 | 20 | backend paused when a branch hits 1 GiB |
| Environments per app | 2 | 5 | 10 | — |
| Backends | 2 | 10 | 20 | — |

- Overage is not available on Basic, so Basic never bills; it pauses or stops serving.
- Backend goes idle after 5 minutes of inactivity; idle time is not metered. **Basic pauses a backend after 7 days of inactivity** → keep a weekly touch during judging and document `backend resume`.
- Not covered by the plan: CloudWatch Logs above 5 GB/month free tier, Route 53, connected AWS resources. We use none of these by default.

## Design consequences for Nodal

1. Every catalog and lesson page is statically prerendered (`generateStaticParams`), served from the CDN. Zero SSR compute per student view.
2. The only dynamic server path is `/c/[code]`, resolved in the browser against the Data API, so it needs no SSR either.
3. Each page view is ~10–20 CDN requests (HTML, JS chunks, CSS, fonts). Budget math lives in `README.md` → "Running cost".
4. Limit cloud builds: deploy from the CLI only at milestones; CI on GitHub runs checks without triggering Amplify builds.
