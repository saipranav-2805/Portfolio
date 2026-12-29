/** Section header: one plain title that slides up into view. */
export default function SectionHead({ title }: { title: string }) {
  return (
    <h2 className="overflow-hidden font-display text-[clamp(3.4rem,8vw,8rem)] leading-[0.95] text-ctp-text">
      <span data-r="mask" className="block">
        {title}
      </span>
    </h2>
  );
}
