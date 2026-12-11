/** Hours since midnight in Vadodara (IST is UTC+5:30 all year, no DST). */
export const istHours = (now = Date.now()) => (((now / 1000 + 19800) % 86400) + 86400) % 86400 / 3600;

type Key = { h: number; name: string; top: string; bottom: string; stars: number; city: number; light: string; intensity: number };

/** Sky keyframes through an IST day. The window light follows them: cool moonlight at night, warm sun by day. */
const KEYS: Key[] = [
  { h: 0, name: "Night", top: "#070a1c", bottom: "#18204a", stars: 1, city: 1, light: "#7f9cf5", intensity: 2.2 },
  { h: 5, name: "Night", top: "#0b1030", bottom: "#24285a", stars: 0.8, city: 0.9, light: "#7f9cf5", intensity: 2.4 },
  { h: 6.3, name: "Dawn", top: "#28306a", bottom: "#f29e6b", stars: 0.15, city: 0.5, light: "#ffb48a", intensity: 4 },
  { h: 8, name: "Morning", top: "#3d78c9", bottom: "#b6d8f2", stars: 0, city: 0.08, light: "#fff1dc", intensity: 7 },
  { h: 16, name: "Afternoon", top: "#3a6fc0", bottom: "#c9dcef", stars: 0, city: 0.08, light: "#fff0d6", intensity: 7 },
  { h: 18.2, name: "Dusk", top: "#2c2560", bottom: "#f2875a", stars: 0.2, city: 0.6, light: "#ff9e74", intensity: 4 },
  { h: 19.6, name: "Evening", top: "#0d1234", bottom: "#2d2a63", stars: 0.75, city: 1, light: "#8a9cf0", intensity: 2.5 },
  { h: 24, name: "Night", top: "#070a1c", bottom: "#18204a", stars: 1, city: 1, light: "#7f9cf5", intensity: 2.2 },
];

/** sRGB triple, 0–1. Kept free of three.js so the HTML panel can use the sky without pulling in WebGL code. */
export type RGB = [number, number, number];
export type SkyState = { name: string; top: RGB; bottom: RGB; light: RGB; stars: number; city: number; intensity: number };

const hex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as RGB;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (x: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a || 1)));
  return t * t * (3 - 2 * t);
};

export function skyAt(hours: number): SkyState {
  const i = Math.max(0, KEYS.findIndex((k) => k.h > hours) - 1);
  const a = KEYS[i];
  const b = KEYS[i + 1] ?? a;
  const t = smooth(hours, a.h, b.h);
  const mix = (x: string, y: string) => {
    const p = hex(x);
    const q = hex(y);
    return p.map((v, k) => lerp(v, q[k], t)) as RGB;
  };
  return {
    name: t < 0.5 ? a.name : b.name,
    top: mix(a.top, b.top),
    bottom: mix(a.bottom, b.bottom),
    light: mix(a.light, b.light),
    stars: lerp(a.stars, b.stars, t),
    city: lerp(a.city, b.city, t),
    intensity: lerp(a.intensity, b.intensity, t),
  };
}
