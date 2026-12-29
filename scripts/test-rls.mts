/**
 * Two-account RLS isolation test through the Data API (never SQL, which runs
 * as amplify_admin and bypasses RLS). Run against the local stack or preview,
 * NEVER production:
 *
 *   AMPLIFY_BACKEND_URL=<local endpoint> AMPLIFY_BACKEND_PUBLISHABLE_KEY=hpk_v1.local \
 *   RLS_TEST_PASSWORD="$(openssl rand -base64 18)" npm run test:rls
 *
 * It creates two throwaway users and prints their emails; delete them after
 * with `aws amplifygen3 local backend user delete --email <email> --yes`.
 */
import { createClientFromEnv } from "@aws-amplifygen3/backend-client-js";

type Client = ReturnType<typeof createClientFromEnv>;
const password = process.env.RLS_TEST_PASSWORD;
if (!process.env.AMPLIFY_BACKEND_URL || !password) {
  console.error("Set AMPLIFY_BACKEND_URL, AMPLIFY_BACKEND_PUBLISHABLE_KEY and RLS_TEST_PASSWORD.");
  process.exit(2);
}

const results: { name: string; ok: boolean; detail?: string }[] = [];
function check(name: string, ok: boolean, detail?: unknown) {
  results.push({ name, ok, detail: ok ? undefined : JSON.stringify(detail) });
}

async function user(tag: string): Promise<{ c: Client; email: string }> {
  const c = createClientFromEnv();
  const email = `rls-${tag}-${Date.now()}@example.com`;
  console.log("test user:", email);
  const up = await c.auth.signUp.email({ email, password: password!, name: `rls ${tag}` });
  if (up.error) throw new Error(`sign-up ${tag}: ${up.error.message}`);
  const inn = await c.auth.signIn.email({ email, password: password! });
  if (inn.error) throw new Error(`sign-in ${tag}: ${inn.error.message}`);
  return { c, email };
}

const a = await user("a");
const b = await user("b");
const anon = createClientFromEnv();
const cleanup: (() => PromiseLike<unknown>)[] = [];

try {
  // --- user_progress -------------------------------------------------------
  const ins = await a.c.from("user_progress").insert({ lesson_id: "limits-dt", data: { predicted: "tenth" } }).select("id, owner_id");
  check("A inserts own progress", !ins.error && ins.data?.length === 1, ins.error);
  const pid = ins.data?.[0]?.id as number | undefined;
  if (pid) cleanup.push(() => a.c.from("user_progress").delete().eq("id", pid));

  const aRead = await a.c.from("user_progress").select("id");
  check("A reads own progress", aRead.data?.length === 1, aRead);
  const aUpd = await a.c.from("user_progress").update({ data: { predicted: "half" } }).eq("id", pid!).select("id");
  check("A updates own progress (UPDATE has a matching SELECT policy)", aUpd.data?.length === 1, aUpd);

  const bRead = await b.c.from("user_progress").select("id");
  check("B cannot read A's progress", !bRead.error && bRead.data?.length === 0, bRead);
  const bUpd = await b.c.from("user_progress").update({ data: { hacked: true } }).eq("id", pid!).select("id");
  check("B cannot update A's progress", (bUpd.data?.length ?? 0) === 0, bUpd);
  const bDel = await b.c.from("user_progress").delete().eq("id", pid!).select("id");
  check("B cannot delete A's progress", (bDel.data?.length ?? 0) === 0, bDel);
  const aOwner = ins.data?.[0]?.owner_id as string | undefined;
  const bSpoof = await b.c.from("user_progress").insert({ lesson_id: "projectile-motion", data: {}, owner_id: aOwner } as never);
  check("B cannot insert a row owned by A", !!bSpoof.error, bSpoof);

  const anonRead = await anon.from("user_progress").select("id, owner_id");
  check("anon cannot read any progress", !!anonRead.error || anonRead.data?.length === 0, anonRead);
  const anonIns = await anon.from("user_progress").insert({ lesson_id: "limits-dt", data: {} });
  check("anon cannot write progress", !!anonIns.error, anonIns);

  // --- challenge_packs -----------------------------------------------------
  const pack = await a.c.from("challenge_packs").insert({ class_code: `t${Date.now().toString(36).slice(-5)}`.replace(/[01lo]/g, "x").slice(0, 6), title: "RLS test pack", challenge_codes: ["abcdef", "ghijkm"] }).select("id, class_code");
  check("A creates a pack", !pack.error && pack.data?.length === 1, pack.error);
  const packId = pack.data?.[0]?.id as number | undefined;
  if (packId) cleanup.push(() => a.c.from("challenge_packs").delete().eq("id", packId));
  const bPack = await b.c.from("challenge_packs").select("id");
  check("B cannot list A's packs", (bPack.data?.length ?? 0) === 0, bPack);
  const bPackUpd = await b.c.from("challenge_packs").update({ title: "hacked" }).eq("id", packId!).select("id");
  check("B cannot rename A's pack", (bPackUpd.data?.length ?? 0) === 0, bPackUpd);
  const viaCode = await anon.rpc("get_challenge_pack", { p_class_code: pack.data?.[0]?.class_code });
  const row = Array.isArray(viaCode.data) ? viaCode.data[0] : undefined;
  check("anon opens a pack by class code without seeing its owner", !!row && !("owner_id" in row), viaCode);

  // --- public features -----------------------------------------------------
  const nonce = Array.from(crypto.getRandomValues(new Uint8Array(12)), (x) => x.toString(16).padStart(2, "0")).join("");
  const vote = await anon.rpc("cast_prediction", { p_lesson_id: "limits-dt", p_option_id: "tenth", p_nonce: nonce });
  check("anon casts a vote and gets counts", !vote.error && Array.isArray(vote.data), vote.error);
  const again = await anon.rpc("cast_prediction", { p_lesson_id: "limits-dt", p_option_id: "tenth", p_nonce: nonce });
  const count = (d: unknown) => (Array.isArray(d) ? (d.find((r) => r.option_id === "tenth")?.votes ?? 0) : -1);
  check("same nonce does not count twice", count(again.data) === count(vote.data), again);
  const badVote = await anon.rpc("cast_prediction", { p_lesson_id: "limits-dt", p_option_id: "nope", p_nonce: nonce.replace(/./, "f") });
  check("unknown option is rejected", !!badVote.error, badVote);
  const rawVotes = await anon.from("prediction_votes").select("*");
  check("anon cannot read individual votes", !!rawVotes.error || rawVotes.data?.length === 0, rawVotes);

  const code = await anon.rpc("create_shared_challenge", { p_lesson_id: "break-it-sandbox", p_params: { dt: 0.08, method: 0, c: -0.1 }, p_note: "fix me" });
  check("anon creates a share code", typeof code.data === "string" && /^[a-z2-9]{6}$/.test(code.data), code);
  const open = await anon.from("shared_challenges").select("lesson_id, params, note").eq("code", code.data as string).maybeSingle();
  check("anon opens a share code", open.data?.lesson_id === "break-it-sandbox", open);
  const badShare = await anon.rpc("create_shared_challenge", { p_lesson_id: "break-it-sandbox", p_params: { x: "<script>" } });
  check("non-numeric params are rejected", !!badShare.error, badShare);
  const tamper = await anon.from("shared_challenges").update({ note: "hacked" }).eq("code", code.data as string).select("code");
  check("anon cannot edit a share code", !!tamper.error || (tamper.data?.length ?? 0) === 0, tamper);
  const direct = await anon.from("shared_challenges").insert({ code: "zzzzzz", lesson_id: "limits-dt", params: {} });
  check("anon cannot insert share rows directly", !!direct.error, direct);
} finally {
  for (const f of cleanup) await Promise.resolve(f()).catch(() => {});
}

for (const r of results) console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.name}${r.detail ? `\n      ${r.detail}` : ""}`);
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} RLS checks passed. Delete the two test users printed above.`);
process.exit(failed ? 1 : 0);
