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
| 8 | 2026-12-30 10:00 | "Production deploy 3vkdanatzo failed: `OUTPUT_DIRECTORY_NOT_FOUND`, 'Routing rules contain 1 rule(s) the edge would not serve: routingRules.routes[40].path'." (`SKILL.md` Critical Rules 2 and 7, `troubleshooting.md`, `getting-started.md` on adapter output) | Debug from evidence, the deployment's log first; without AWS credentials here the log couldn't be read, so the build was reproduced locally exactly as the build service runs `deploy.build`. The adapter writes the routes it derives into `.amplify/deployment-manifest.json`, which showed rule 40: one 1,904-character regex with `\$`. | `scripts/split-artifact-routes.mjs`, `amplify.jsonc` `deploy.build`, `DECISIONS.md` D-13 | `0f8feb9` |
| 9 | 2026-12-30 10:20 | "Which settings for a manual deploy in the Amplify console? Can the app go live without the backend and sign-in?" (`core-git.md`, `backend-add.md`) | Connect the repository with `main` as the production branch and keep the default build; leaving the backend unticked deploys the site alone (votes and share links then use on-device mode); a backend can be added later with `aws amplifygen3 app edit --app <name> --backend add`. | Advice to the owner; no code change | – |
| 10 | 2026-12-30 16:00 | "Deploy the redesign to preview through a pull request, check it, and ask before production." (`SKILL.md` Critical Rules 3 and 5, `pull-request-deployments.md`, `core-routes.md`, `troubleshooting-runtime.md` Deployment Limits) | A same-repository pull request from a branch `preview` tracks deploys there and reports the check "Amplify Gen 3: nodal (preview)" with the preview URL: take the URL from that output, never from a template. With a backend, the pull request runs on its source branch's own backend branch, created empty with `migrations/` applied. Merging deploys production, so it waits for the owner's yes. Next.js `redirects()` become edge redirects, so `amplify.jsonc` needs no `routes`. | [PR #3](https://github.com/muhmdusman/aws-amplify-hackathon/pull/3); preview checked with the full Playwright suite (`E2E_BASE_URL`, 106 of 108 passing; the 2 failures were a test for a commit not yet deployed) and the redirects with `curl`. The owner merged the pull request at 16:07 UTC, which deploys production | `edb22ea`, PR #3 |
| 11 | 2026-12-30 17:30 | "Lessons saved for offline with a service worker: will a stale saved page break after a new deploy, which headers reach `/sw.js`, and is there a route limit for the new files?" (`core-env.md` skew protection, `core-routes.md`, `troubleshooting-runtime.md` Deployment Limits, `SKILL.md` Security Considerations) | Skew protection keeps a visitor on the deployment their page loaded from, through a cookie, so requests the service worker passes on still reach a matching deployment. Security headers come from Next.js `headers()` (amplify.jsonc has none), so `/sw.js` gets `Cache-Control: no-cache` and its own CSP there; the existing CSP already allows `worker-src 'self'`. The 100-route limit is for `amplify.jsonc` routes; the adapter's manifest went from 102 to 119 rules, checked locally with the same build command the service runs. | `public/sw.js`, `next.config.ts`, `src/lib/offline.ts`; each saved page is stored with files from its own build, and older builds' files are deleted only after a complete save | this PR |
