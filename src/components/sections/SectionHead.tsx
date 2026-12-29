/** Section header: one plain title that slides up into view. */
export default function SectionHead({ title }: { title: string }) {
  return (
    <h2 className="overflow-hidden pb-[0.1em] font-display text-[clamp(2.4rem,5vw,4.6rem)] leading-[0.95] tracking-[-0.03em] text-ctp-text">
      <span data-r="mask" className="block">
        {title}
      </span>
    </h2>
  );
}
