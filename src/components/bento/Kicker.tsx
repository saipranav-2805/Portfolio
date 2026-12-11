export default function Kicker({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.26em] text-ctp-overlay1">
      <span>{children}</span>
      {right && <span className="text-ctp-overlay0">{right}</span>}
    </div>
  );
}
