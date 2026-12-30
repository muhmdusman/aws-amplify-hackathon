"use client";
/**
 * Amplify Gen 3 backend client (PostgreSQL + Better Auth + PostgREST).
 * Browser-only. When the build has no backend URL (local dev without the
 * Amplify stack), every call resolves to { ok: false } and the UI falls back
 * to on-device behaviour.
 */
import { createClient } from "@aws-amplifygen3/backend-client-js";
import { presetSchema, type Preset } from "@/lib/schema/lesson";

type Client = ReturnType<typeof createClient>;
let client: Client | null | undefined;

export function backend(): Client | null {
  if (client !== undefined) return client;
  const url = process.env.AMPLIFY_BACKEND_URL;
  const key = process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY;
  client = url && key && typeof window !== "undefined" ? createClient(url, key) : null;
  return client;
}

export function hasBackend(): boolean {
  return !!process.env.AMPLIFY_BACKEND_URL && !!process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY;
}

export type VoteCounts = Record<string, number>;

function toCounts(rows: unknown): VoteCounts {
  const out: VoteCounts = {};
  if (!Array.isArray(rows)) return out;
  for (const r of rows) {
    const row = r as { option_id?: unknown; votes?: unknown };
    if (typeof row.option_id === "string" && typeof row.votes === "number") out[row.option_id] = row.votes;
  }
  return out;
}

/** Cast an anonymous vote and get the updated counts back. */
export async function castPrediction(lessonId: string, optionId: string, nonce: string): Promise<VoteCounts | null> {
  const b = backend();
  if (!b) return null;
  const { data, error } = await b.rpc("cast_prediction", { p_lesson_id: lessonId, p_option_id: optionId, p_nonce: nonce });
  return error ? null : toCounts(data);
}

export async function predictionCounts(lessonId: string): Promise<VoteCounts | null> {
  const b = backend();
  if (!b) return null;
  const { data, error } = await b.rpc("prediction_counts", { p_lesson_id: lessonId });
  return error ? null : toCounts(data);
}

/** Persist a validated preset; returns its 6-character code. */
export async function createSharedChallenge(p: Preset): Promise<string | null> {
  const b = backend();
  if (!b) return null;
  const { data, error } = await b.rpc("create_shared_challenge", {
    p_lesson_id: p.lessonId,
    p_params: p.params,
    p_note: p.note ?? null,
  });
  return !error && typeof data === "string" && /^[a-z2-9]{6}$/.test(data) ? data : null;
}

export async function getSharedChallenge(code: string): Promise<Preset | null> {
  const b = backend();
  if (!b || !/^[a-z2-9]{6}$/.test(code)) return null;
  const { data, error } = await b
    .from("shared_challenges")
    .select("lesson_id, params, note")
    .eq("code", code)
    .maybeSingle();
  if (error || !data) return null;
  const row = data as { lesson_id: string; params: Record<string, number>; note: string | null };
  const parsed = presetSchema.safeParse({ v: 1, lessonId: row.lesson_id, params: row.params, ...(row.note ? { note: row.note } : {}) });
  return parsed.success ? parsed.data : null;
}

/** Offline share: the preset travels inside the URL fragment (never sent to a server). */
export function encodePresetFragment(p: Preset): string {
  const json = JSON.stringify(p);
  const b64 = btoa(unescape(encodeURIComponent(json)));
  return b64.replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

export function decodePresetFragment(s: string): Preset | null {
  try {
    if (s.length > 1200) return null;
    const b64 = s.replaceAll("-", "+").replaceAll("_", "/");
    const json = decodeURIComponent(escape(atob(b64)));
    const r = presetSchema.safeParse(JSON.parse(json));
    return r.success ? r.data : null;
  } catch {
    return null;
  }
}
