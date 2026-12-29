import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { LESSONS } from "../registry";

const dir = join(process.cwd(), "migrations");
const files = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
const sql = files.map((f) => readFileSync(join(dir, f), "utf8")).join("\n");

describe("migrations", () => {
  it("use the Amplify naming rule <14-digit UTC>_<slug>.sql", () => {
    for (const f of files) expect(f).toMatch(/^\d{14}_[a-z0-9_]+\.sql$/);
  });

  it("seed every lesson's predict options in the vote allowlist", () => {
    const pairs = new Set([...sql.matchAll(/\('([a-z0-9-]+)', '([a-z0-9-]+)'\)/g)].map((m) => `${m[1]}/${m[2]}`));
    for (const l of LESSONS) for (const o of l.predict.options) expect(pairs.has(`${l.id}/${o.id}`), `${l.id}/${o.id}`).toBe(true);
  });

  it("enable RLS on every table they create", () => {
    const tables = [...sql.matchAll(/create table public\.([a-z_]+)/g)].map((m) => m[1]);
    for (const t of tables) expect(sql).toContain(`alter table public.${t} enable row level security`);
  });

  it("pair every UPDATE policy with a SELECT policy and WITH CHECK", () => {
    for (const m of sql.matchAll(/create policy "[^"]+" on public\.([a-z_]+) for update[^;]*;/g)) {
      expect(m[0]).toMatch(/with check/);
      expect(sql).toMatch(new RegExp(`on public\\.${m[1]} for select`));
    }
  });

  it("pin search_path on every security definer function", () => {
    for (const m of sql.matchAll(/create function[^$]*?security definer[^$]*?as \$\$/g)) expect(m[0]).toContain("set search_path = ''");
  });
});
