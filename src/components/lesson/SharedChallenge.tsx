"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { Lesson, Params, Preset } from "@/lib/schema/lesson";
import { presetFitsLesson } from "@/lib/schema/lesson";
import { decodePresetFragment, getSharedChallenge } from "@/lib/backend";
import { t } from "@/lib/i18n";
import { LessonPlayer } from "./LessonPlayer";

export function SharedChallenge({ lessons, defaults }: { lessons: Lesson[]; defaults: Record<string, Params> }) {
  const { code } = useParams<{ code: string }>();
  const [state, setState] = useState<{ preset: Preset; lesson: Lesson } | "loading" | "invalid">("loading");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const preset = code === "local" ? decodePresetFragment(window.location.hash.slice(1)) : await getSharedChallenge(code);
      const lesson = preset && lessons.find((l) => l.id === preset.lessonId);
      if (cancelled) return;
      setState(preset && lesson && presetFitsLesson(preset, lesson) ? { preset, lesson } : "invalid");
    })();
    return () => {
      cancelled = true;
    };
  }, [code, lessons]);

  if (state === "loading") return <main id="main" className="grid min-h-[60dvh] place-items-center text-ink-2" role="status">{t("shared.loading")}</main>;
  if (state === "invalid")
    return (
      <main id="main" className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-extrabold">{t("shared.invalid")}</h1>
        <Link href="/explore" className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-accent px-5 font-semibold text-accent-ink">{t("done.explore")}</Link>
      </main>
    );
  return <LessonPlayer lesson={state.lesson} defaults={defaults[state.lesson.id]} nextHref={null} shared={state.preset} />;
}
