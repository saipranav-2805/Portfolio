import type { ReactNode } from "react";

/** Full-screen message in the site's style, shared by the 404 and error pages. */
export default function MessagePage({ kicker, title, body, children }: { kicker: string; title: ReactNode; body: string; children: ReactNode }) {
  return (
    <main className="relative flex min-h-[100svh] flex-col justify-end gap-6 bg-ctp-crust p-[var(--gutter)] pb-[12vh]">
      <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-accent">{kicker}</span>
      <h1 className="max-w-[14ch] font-display text-[clamp(2.8rem,9vw,7rem)] leading-[0.9] tracking-[-0.03em] text-ctp-text">{title}</h1>
      <p className="max-w-[44ch] text-[15px] leading-relaxed text-ctp-subtext0">{body}</p>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </main>
  );
}

export const primaryButton = "rounded-full bg-accent px-5 py-2.5 text-[14px] font-medium text-on-accent";
export const quietButton = "rounded-full px-4 py-2 text-sm text-ctp-subtext0 underline underline-offset-4 hover:text-accent";
