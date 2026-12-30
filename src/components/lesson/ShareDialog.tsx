"use client";
import { useEffect, useRef, useState } from "react";
import type { Lesson } from "@/lib/schema/lesson";
import { presetSchema } from "@/lib/schema/lesson";
import { createSharedChallenge, encodePresetFragment, hasBackend } from "@/lib/backend";
import { t } from "@/lib/i18n";
import { useLessonStoreApi } from "@/lessons/store";
import { primaryBtn, secondaryBtn } from "./steps";

export function ShareButton({ lesson }: { lesson: Lesson }) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className={`${secondaryBtn} min-h-9 px-3 text-sm`} onClick={() => ref.current?.showModal()}>
        {t("share.button")}
      </button>
      <ShareDialog lesson={lesson} dialogRef={ref} />
    </>
  );
}

function ShareDialog({ lesson, dialogRef }: { lesson: Lesson; dialogRef: React.RefObject<HTMLDialogElement | null> }) {
  const api = useLessonStoreApi();
  const [note, setNote] = useState("");
  const [url, setUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    const reset = () => {
      setUrl(null);
      setCopied(false);
      setError(false);
    };
    d.addEventListener("close", reset);
    return () => d.removeEventListener("close", reset);
  }, [dialogRef]);

  const create = async () => {
    setBusy(true);
    setError(false);
    const cleanNote = note.replace(/[<>]/g, "").trim().slice(0, 140);
    const parsed = presetSchema.safeParse({
      v: 1,
      lessonId: lesson.id,
      params: api.getState().params,
      ...(cleanNote ? { note: cleanNote } : {}),
    });
    if (!parsed.success) {
      setBusy(false);
      setError(true);
      return;
    }
    const origin = window.location.origin;
    if (hasBackend()) {
      const code = await createSharedChallenge(parsed.data);
      if (code) {
        setUrl(`${origin}/c/${code}`);
        setOffline(false);
      } else setError(true);
    } else {
      setUrl(`${origin}/c/local#${encodePresetFragment(parsed.data)}`);
      setOffline(true);
    }
    setBusy(false);
  };

  return (
    <dialog
      ref={dialogRef}
      className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-2xl border border-line bg-surface p-0 text-ink shadow-lab backdrop:bg-black/50"
      aria-labelledby="share-title"
    >
      <div className="flex flex-col gap-3 p-5">
        <h2 id="share-title" className="font-display text-xl font-extrabold">
          {t("share.title")}
        </h2>
        <p className="text-sm text-ink-2">{t("share.body")}</p>
        <label className="flex flex-col gap-1 text-sm">
          {t("share.note")}
          <input
            value={note}
            maxLength={140}
            onChange={(e) => setNote(e.target.value)}
            className="min-h-11 rounded-lg border border-line bg-bg px-3"
          />
        </label>
        {url ? (
          <div className="flex flex-col gap-2">
            <input readOnly value={url} className="min-h-11 rounded-lg border border-line bg-bg px-3 text-sm" dir="ltr" aria-label="Link" onFocus={(e) => e.currentTarget.select()} />
            {offline && <p className="text-xs text-ink-2">{t("share.offline")}</p>}
            <button
              type="button"
              className={primaryBtn}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(url);
                  setCopied(true);
                } catch {
                  setCopied(false);
                }
              }}
            >
              {copied ? t("share.copied") : t("share.copy")}
            </button>
          </div>
        ) : (
          <button type="button" className={primaryBtn} disabled={busy} onClick={create}>
            {busy ? t("share.creating") : t("share.create")}
          </button>
        )}
        {error && (
          <p role="alert" className="text-sm text-warn">
            {t("share.error")}
          </p>
        )}
        <form method="dialog">
          <button className={`${secondaryBtn} w-full`}>{t("share.close")}</button>
        </form>
      </div>
    </dialog>
  );
}
