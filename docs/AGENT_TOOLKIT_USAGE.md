# AWS Agent Toolkit — Amplify Skill Usage Log

Proof-of-use for the hackathon requirement "the Amplify skill was installed in the AWS Agent Toolkit, and used to build your app".

- Agent: Kiro (Kiro Web session), model Claude.
- Skill: `aws-amplify` **v3**, installed with the AWS CLI 2.44.10 Agent Toolkit.
- Times are UTC. "Commit" is the SHA where the skill's output landed in the repo (filled in after each commit).

## Install

```text
$ aws agent-toolkit get-skill-metadata --skill-name aws-amplify
{ "name": "aws-amplify", "skillVersion": "v3", ... 70+ reference files ... }

$ aws agent-toolkit add-skill --skill-name aws-amplify --agent kiro
  Installed aws-amplify (v3) to Kiro — ~/.kiro/skills.

$ aws agent-toolkit list-installed-skills
{ "skills": [ { "agent": "Kiro", "name": "aws-amplify", "path": "/projects/.kiro/skills/aws-amplify/SKILL.md" } ] }
```

First attempt failed with `No supported AI coding agents found.` because the sandbox `HOME` (`/root`) has no `.kiro` folder; re-running with `HOME=/projects` (where Kiro's config lives) succeeded.

## Log

| # | Time (UTC) | Task given to the skill | What the skill told us / produced | Applied in | Commit |
|---|---|---|---|---|---|
| 1 | 2026-12-29 22:31 | "Set up Gen 3 for a new Next.js app; why does `aws amplifygen3` say invalid choice?" (`SKILL.md`, `references/getting-started.md`) | `invalid choice` means the CLI predates the command → update CLI (we went 2.38.0 → 2.44.10). Node ≥ 22.12 for the backend SDK. Next.js adapter range `>=15.5.15 <16 \|\| >=16.2.0`. Scaffold with `--no-cache-components` so pages stay prerendered. | `docs/AMPLIFY_NOTES.md`, `DECISIONS.md` D-02/D-03 | `dc15edc`, `c17feba` |
| 2 | 2026-12-29 22:33 | "Scaffold a full-stack app with Postgres and sign-in." | Ran `aws amplifygen3 local init --type fullstack --app nodal`: wrote `amplify.jsonc` (deploy block with the Next.js adapter, `backend.auth.emailAndPassword`), `migrations/`, `.secrets/`, `amplify.local.json`, installed `@aws-amplifygen3/backend-client-js`, `auth-js`, `postgrest-js`, `db-js`, `adapter-nextjs`, and added `/.amplify/` to `.gitignore`. | `amplify.jsonc`, `package.json` | `dc15edc`, `c17feba` |
| 3 | 2026-12-29 22:34 | "What can the Gen 3 backend do and not do?" (`references/backend-available.md`) | No WebSockets/realtime (handshake → 400), no cron, no edge functions, no storage commands; offer client polling. | `DECISIONS.md` D-06, `AMPLIFY_NOTES.md` | `dc15edc`, `c17feba` |
| 4 | 2026-12-29 22:34 | "How do I write tables, grants and RLS for anonymous votes, public share links and private per-user progress?" (`backend-migrations-create.md`, `backend-auth-grants-rls.md`, `backend-auth-policies.md`) | Migration naming `<14-digit UTC>_<slug>.sql`; grants are explicit; `(select auth.uid())`; UPDATE needs a SELECT policy and `WITH CHECK`; public counts over private rows via `security definer` function with `set search_path = ''`; test as users A, B and anon through the Data API, never `db query`. | `migrations/*.sql`, `scripts/test-rls.mts` | `b197cdc` |
| 5 | 2026-12-29 22:34 | "How does a Next.js page call the backend?" (`backend-page-with-login.md`) | Inline `AMPLIFY_BACKEND_URL`/`AMPLIFY_BACKEND_PUBLISHABLE_KEY` through `next.config.ts` `env`; call `backend()` only in browser code; non-null `!` for `next build` type check. | `next.config.ts`, `src/lib/backend.ts` | `dc15edc`, `a1421f5` |
| 6 | 2026-12-29 23:24 | "How do I test RLS as real users?" (`backend-auth-policies.md`, Testing policies) | Test as owner, second user and signed out through the Data API, one SDK client per user (`createClientFromEnv`); delete test rows by key and test users by email afterwards; never use `db query` (it bypasses RLS). | `scripts/test-rls.mts` | `b197cdc` |
| 7 | 2026-12-29 23:25 | "Which Gen 3 limits shape CI and deploys?" (`SKILL.md` Critical Rules 2–3) | Builds share the 5 vCPU-hour Basic allowance: build in CI, deploy to `preview` only at milestones; `production` waits for the user's explicit yes. | `.github/workflows/ci.yml` (GitHub-only CI) | `44dd201` |
