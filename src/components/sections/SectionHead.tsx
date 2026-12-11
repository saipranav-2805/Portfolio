import AskAI from "@/components/chat/AskAI";

/** Section header: (index) label, hairline, one-line masked title (second part italic accent), optional aside. */
export default function SectionHead({
  index,
  label,
  lines,
  aside,
  ask,
}: {
  index: string;
  label: string;
  lines: string[];
  aside?: React.ReactNode;
  ask?: string;
}) {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.28em] text-ctp-overlay1">
        <span className="overflow-hidden">
          <span data-r="mask" className="block">
            ({index}) {label}
          </span>
        </span>
        {aside && (
          <span className="overflow-hidden text-right">
            <span data-r="mask" className="block">
              {aside}
            </span>
          </span>
        )}
      </div>
      <span
        data-r="line"
        className="block h-px w-full bg-[color-mix(in_srgb,var(--ctp-text)_14%,transparent)]"
      />
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <h2 className="overflow-hidden pb-[0.08em] font-display text-[clamp(2.2rem,4.6vw,4.6rem)] leading-[0.95] tracking-[-0.03em] text-ctp-text">
          <span data-r="mask" className="block">
            {lines.map((l, i) => (
              <span key={i} className={i % 2 ? "italic text-accent" : ""}>
                {i > 0 && " "}
                {l}
              </span>
            ))}
          </span>
        </h2>
        {ask && (
          <span className="overflow-hidden pb-2">
            <span data-r="mask" className="block">
              <AskAI q={ask} />
            </span>
          </span>
        )}
      </div>
    </div>
  );
}
