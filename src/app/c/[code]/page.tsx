import type { Metadata } from "next";
import { SharedChallenge } from "@/components/lesson/SharedChallenge";
import { defaultParams, LESSONS } from "@/lessons/registry";

export const metadata: Metadata = { title: "Shared challenge", robots: { index: false } };

// The shell is identical for every code (the code is resolved in the browser
// through the Data API), so each path renders once and is then served static.
export const dynamic = "force-static";
export const dynamicParams = true;

export function generateStaticParams() {
  return [{ code: "local" }];
}

export default function SharedChallengePage() {
  const defaults = Object.fromEntries(LESSONS.map((l) => [l.id, defaultParams(l)]));
  return <SharedChallenge lessons={LESSONS} defaults={defaults} />;
}
