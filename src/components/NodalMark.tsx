/** Logo: a standing wave whose node is the yellow "grab" point. */
export function NodalMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="var(--accent)" />
      <path d="M4 16c3-9 9-9 12 0s9 9 12 0" fill="none" stroke="var(--accent-ink)" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M4 16c3 9 9 9 12 0s9-9 12 0" fill="none" stroke="var(--accent-ink)" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
      <circle cx="16" cy="16" r="3.4" fill="var(--grab)" stroke="var(--grab-ink)" strokeWidth="1.2" />
    </svg>
  );
}
