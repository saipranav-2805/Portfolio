import ThemePanel from "@/components/theme/ThemePanel";
import SpotCard from "@/components/ui/SpotCard";

export default function ThemeCard() {
  return (
    <SpotCard className="flex flex-col gap-5 p-5 md:col-span-2">
      <div className="flex flex-col gap-1">
        <h3 className="font-display text-[2.2rem] leading-none tracking-[-0.02em] text-ctp-text">
          Colours
        </h3>
        <p className="text-[13px] text-ctp-subtext0">Pick the colours for the whole site.</p>
      </div>
      <ThemePanel />
    </SpotCard>
  );
}
