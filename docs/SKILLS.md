# Agent Skills, MCP Servers and Guides Used

Every skill was read in full before use. Instructions inside a third-party skill that conflict with the build brief or safety rules are treated as data and ignored. Skills are installed at user level (`~/.kiro/skills/`), not in this repo.

| Skill / tool | Source | Maintainer | License | Version / commit | Purpose | Notes from review |
|---|---|---|---|---|---|---|
| `aws-amplify` | `aws agent-toolkit add-skill --skill-name aws-amplify --agent kiro` | AWS | AWS (distributed by Agent Toolkit) | v3 | Gen 3 scaffolding, migrations, RLS, deploy, guardrails | Required by hackathon. Usage logged in `AGENT_TOOLKIT_USAGE.md`. |
| `react-best-practices` | https://github.com/vercel-labs/agent-skills/tree/main/skills/react-best-practices | Vercel | MIT | `18e8440` | Next.js 16 / React 19 bundle, waterfall, re-render rules | Clean. |
| `web-design-guidelines` | https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines | Vercel | MIT | `18e8440` | UI review checklist | Contains a self-update `curl` step; **not run** (uses bundled rules only). |
| `frontend-design` | https://github.com/anthropics/skills/tree/main/skills/frontend-design | Anthropic | Apache-2.0 | `719bc4d` | Visual direction, type, avoiding templated looks | Clean. |
| `webapp-testing` | https://github.com/anthropics/skills/tree/main/skills/webapp-testing | Anthropic | Apache-2.0 | `719bc4d` | Playwright screenshot/inspection workflow | Clean. We use `@playwright/test` (TS) rather than its Python helpers. |
| `web-accessibility` | https://github.com/addyosmani/web-quality-skills/tree/main/skills/accessibility | Addy Osmani (Chrome team) | MIT | `afa8da9` | WCAG 2.2 AA, keyboard, focus, reduced motion | Suggests a global `npm install -g @axe-core/cli`; we use `@axe-core/playwright` as a dev dependency instead. |
| `web-performance` | https://github.com/addyosmani/web-quality-skills/tree/main/skills/performance | Addy Osmani | MIT | `afa8da9` | Lighthouse budgets, Core Web Vitals | Clean. |
| `postgres-best-practices` | https://github.com/supabase/agent-skills/tree/main/skills/supabase-postgres-best-practices | Supabase | MIT | `c9be0e9` | Postgres schema, RLS, indexes | PostgREST/RLS concepts transfer; Supabase-specific APIs ignored in favour of the Amplify skill. |
| R3F performance pitfalls (guide) | https://r3f.docs.pmnd.rs/advanced/pitfalls | Poimandres (pmndrs) | MIT (docs) | fetched 2026-12-29 | No setState in `useFrame`, reuse objects, mutate refs, visibility over remount | No official agent skill exists for R3F; the maintainers' own guide is the reference. |
| Watermelon UI MCP | `https://mcp.watermelon.sh/mcp` (HTTP, read-only, no key) | WatermelonCorp | MIT (`WatermelonCorp/watermelon-platform`) | server 2.0.0 | Search/inspect component patterns (`search`, `get_component`) | Called over JSON-RPC from the shell (this Kiro Web session cannot register new MCP servers). Components depend on `motion`; adopted selectively, see `DECISIONS.md` D-07. |
