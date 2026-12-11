"use client";

import { Moon, Sun, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { profile } from "@/data/profile";
import { useTheme } from "@/context/theme";
import { useClock } from "@/hooks/useClock";
import { getCount, hit, NAMESPACE } from "@/lib/abacus";
import SpotCard from "@/components/ui/SpotCard";
import Kicker from "./Kicker";

const IST_OFFSET_MIN = 330;

/** "You're 4h 30m behind" relative to IST, computed in the visitor's own time zone. */
function useVisitorOffset() {
  const [label, setLabel] = useState<string | null>(null);
  useEffect(() => {
    const visitor = -new Date().getTimezoneOffset();
    const diff = IST_OFFSET_MIN - visitor;
    const h = Math.floor(Math.abs(diff) / 60);
    const m = Math.abs(diff) % 60;
    const span = `${h}h${m ? ` ${m}m` : ""}`;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- time zone is only knowable in the browser
    setLabel(diff === 0 ? "Same time zone as you" : diff > 0 ? `${span} ahead of you` : `${span} behind you`);
  }, []);
  return label;
}

const ZOOM = 12;
/** Web-Mercator tile coordinates (fractional) for a lat/lng at a zoom level. */
function tileAt(lat: number, lng: number, z: number) {
  const n = 2 ** z;
  const r = (lat * Math.PI) / 180;
  return { x: ((lng + 180) / 360) * n, y: ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n };
}

/**
 * A real map of the city: OpenStreetMap's standard tiles (free with attribution, no key). Dark themes
 * invert them into a night map; both get pulled toward the accent. The marker sits on the city, not an address.
 */
function TileMap() {
  const { isLight } = useTheme();
  const c = tileAt(profile.location.lat, profile.location.lng, ZOOM);
  const cx = Math.floor(c.x);
  const cy = Math.floor(c.y);
  const tiles: { x: number; y: number }[] = [];
  for (let dy = -1; dy <= 1; dy++) for (let dx = -3; dx <= 3; dx++) tiles.push({ x: cx + dx, y: cy + dy });

  return (
    <div aria-hidden className="map-tiles absolute inset-0 overflow-hidden">
      <div
        className="map-layer absolute inset-0"
        style={{
          transformOrigin: "62% 50%",
          filter: isLight ? "grayscale(0.85) contrast(0.95) brightness(1.02)" : "invert(1) hue-rotate(180deg) grayscale(0.7) brightness(0.78) contrast(1.15)",
        }}
      >
        {tiles.map((t) => (
          // eslint-disable-next-line @next/next/no-img-element -- external map tiles, already optimised; no need to proxy
          <img
            key={`${t.x}-${t.y}`}
            src={`https://tile.openstreetmap.org/${ZOOM}/${t.x}/${t.y}.png`}
            alt=""
            width={256}
            height={256}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="absolute max-w-none select-none"
            style={{ width: 256, height: 256, left: `calc(62% + ${(t.x - c.x) * 256}px)`, top: `calc(50% + ${(t.y - c.y) * 256}px)` }}
          />
        ))}
      </div>
      {/* pull the tiles into the palette */}
      <div className="absolute inset-0 bg-[var(--accent)] opacity-[0.16] mix-blend-color" />
      <span className="absolute left-[62%] top-1/2 -translate-x-1/2 -translate-y-1/2">
        <span className="absolute -inset-3 animate-ping rounded-full bg-[var(--accent)] opacity-30" />
        <span className="relative block h-3.5 w-3.5 rounded-full border-2 border-[var(--ctp-base)] bg-[var(--accent)] shadow-[0_0_18px_var(--accent)]" />
      </span>
    </div>
  );
}

/** Counts this visitor once per browser session on Abacus, and returns the running total. */
function useVisitors() {
  const [n, setN] = useState<number | null>(null);
  useEffect(() => {
    const KEY = `sp-visit-counted:${NAMESPACE}`;
    let counted: boolean;
    try {
      counted = sessionStorage.getItem(KEY) === "1";
      sessionStorage.setItem(KEY, "1");
    } catch {
      counted = true; // private mode: just read the count
    }
    (counted ? getCount("visits") : hit("visits")).then(setN).catch(() => {});
  }, []);
  return n;
}

export default function MapCard() {
  const { time, date, ready } = useClock(profile.location.timeZone);
  const offset = useVisitorOffset();
  const visitors = useVisitors();
  const hour = ready ? parseInt(time.slice(0, 2), 10) : 12;
  const day = hour >= 6 && hour < 18;

  return (
    <SpotCard className="min-h-[320px] md:col-span-2">
      <TileMap />
      <div
        aria-hidden
        className="absolute inset-0"
        style={{ background: "linear-gradient(100deg, var(--ctp-mantle) 14%, color-mix(in srgb, var(--ctp-mantle) 50%, transparent) 40%, transparent 62%)" }}
      />
      <div className="relative flex h-full flex-col justify-between gap-8 p-5">
        <div className="flex items-start justify-between gap-4">
          <Kicker>Currently based in</Kicker>
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noreferrer"
            className="relative shrink-0 font-mono text-[9px] text-ctp-overlay1 hover:text-accent"
          >
            © OpenStreetMap<span className="hidden sm:inline"> contributors</span>
          </a>
        </div>
        <div className="flex flex-col gap-4">
          <h3 className="font-display text-[clamp(2.4rem,4vw,3.4rem)] leading-[0.9] tracking-[-0.02em] text-ctp-text">
            {profile.location.city},
            <br />
            <span className="italic text-accent">{profile.location.region.split(",")[0]}.</span>
          </h3>
          <div className="flex flex-col gap-1">
            <span className="flex items-center gap-2 font-mono text-[clamp(1.3rem,2vw,1.6rem)] tabular-nums text-ctp-text">
              {day ? <Sun size={18} className="text-ctp-yellow" /> : <Moon size={18} className="text-ctp-blue" />}
              {time}
              <span className="text-[0.55em] text-accent">{profile.location.tzLabel}</span>
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ctp-overlay1">
              {date}
              {offset && ` · ${offset}`}
            </span>
            <span className="mt-2 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-ctp-subtext0">
              <Users size={13} className="text-accent" />
              {visitors === null ? "counting visitors…" : `${visitors.toLocaleString("en-IN")} ${visitors === 1 ? "visitor" : "visitors"} so far`}
            </span>
          </div>
        </div>
      </div>
    </SpotCard>
  );
}
