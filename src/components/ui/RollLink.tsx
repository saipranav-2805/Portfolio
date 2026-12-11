/** Text that rolls up to a duplicate on hover — the site's base link micro-interaction. */
export default function RollText({ children }: { children: string }) {
  return (
    <span className="roll relative inline-flex overflow-hidden">
      <span className="roll-a block">{children}</span>
      <span aria-hidden className="roll-b absolute inset-0 block text-[var(--accent)]">
        {children}
      </span>
    </span>
  );
}
