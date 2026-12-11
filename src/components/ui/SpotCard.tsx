"use client";

/** Bordered card with a cursor-following accent spotlight (styles: .cap-card in globals.css). */
export default function SpotCard({ children, className = "", lift = false, ...rest }: React.HTMLAttributes<HTMLDivElement> & { lift?: boolean }) {
  return (
    <div
      {...rest}
      data-r="rise"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--sx", `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty("--sy", `${e.clientY - r.top}px`);
      }}
      className={`cap-card ${lift ? "" : "no-lift"} relative overflow-hidden rounded-[22px] border border-[color-mix(in_srgb,var(--ctp-text)_10%,transparent)] bg-[color-mix(in_srgb,var(--ctp-mantle)_70%,transparent)] ${className}`}
    >
      {children}
    </div>
  );
}
