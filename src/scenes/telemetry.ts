"use client";
import { useCallback, useRef } from "react";

/**
 * Transient bridge from the render loop to the DOM: values pushed at 60 Hz
 * are written into one text node at most ~12 times a second. No React state.
 */
export function useTelemetry<T>(format: (v: T) => string, hz = 12) {
  const ref = useRef<HTMLParagraphElement>(null);
  const last = useRef(0);
  const push = useCallback(
    (v: T) => {
      const now = performance.now();
      if (now - last.current < 1000 / hz) return;
      last.current = now;
      if (ref.current) ref.current.textContent = format(v);
    },
    [format, hz],
  );
  return { ref, push };
}
