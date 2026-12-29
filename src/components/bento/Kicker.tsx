export default function Kicker({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between text-[12.5px] text-ctp-subtext0">
      <span>{children}</span>
      {right && <span className="text-ctp-overlay0">{right}</span>}
    </div>
  );
}
