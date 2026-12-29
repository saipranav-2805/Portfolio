/**
 * Catppuccin palette: the single source of truth for every color on the site.
 * CSS variables are generated from this file (see buildThemeCss) and the 3D room
 * reads the same hex values, so a theme/accent change updates everything at once.
 */

export const FLAVORS = ["latte", "frappe", "macchiato", "mocha"] as const;
export type Flavor = (typeof FLAVORS)[number];

export const ACCENTS = [
  "rosewater",
  "flamingo",
  "pink",
  "mauve",
  "red",
  "maroon",
  "peach",
  "yellow",
  "green",
  "teal",
  "sky",
  "sapphire",
  "blue",
  "lavender",
] as const;
export type Accent = (typeof ACCENTS)[number];

export const NEUTRALS = [
  "text",
  "subtext1",
  "subtext0",
  "overlay2",
  "overlay1",
  "overlay0",
  "surface2",
  "surface1",
  "surface0",
  "base",
  "mantle",
  "crust",
] as const;
export type Neutral = (typeof NEUTRALS)[number];

export type Palette = Record<Accent | Neutral, string>;

export const PALETTES: Record<Flavor, Palette> = {
  latte: {
    rosewater: "#dc8a78", flamingo: "#dd7878", pink: "#ea76cb", mauve: "#8839ef",
    red: "#d20f39", maroon: "#e64553", peach: "#fe640b", yellow: "#df8e1d",
    green: "#40a02b", teal: "#179299", sky: "#04a5e5", sapphire: "#209fb5",
    blue: "#1e66f5", lavender: "#7287fd",
    text: "#4c4f69", subtext1: "#5c5f77", subtext0: "#6c6f85", overlay2: "#7c7f93",
    overlay1: "#8c8fa1", overlay0: "#9ca0b0", surface2: "#acb0be", surface1: "#bcc0cc",
    surface0: "#ccd0da", base: "#eff1f5", mantle: "#e6e9ef", crust: "#dce0e8",
  },
  frappe: {
    rosewater: "#f2d5cf", flamingo: "#eebebe", pink: "#f4b8e4", mauve: "#ca9ee6",
    red: "#e78284", maroon: "#ea999c", peach: "#ef9f76", yellow: "#e5c890",
    green: "#a6d189", teal: "#81c8be", sky: "#99d1db", sapphire: "#85c1dc",
    blue: "#8caaee", lavender: "#babbf1",
    text: "#c6d0f5", subtext1: "#b5bfe2", subtext0: "#a5adce", overlay2: "#949cbb",
    overlay1: "#838ba7", overlay0: "#737994", surface2: "#626880", surface1: "#51576d",
    surface0: "#414559", base: "#303446", mantle: "#292c3c", crust: "#232634",
  },
  macchiato: {
    rosewater: "#f4dbd6", flamingo: "#f0c6c6", pink: "#f5bde6", mauve: "#c6a0f6",
    red: "#ed8796", maroon: "#ee99a0", peach: "#f5a97f", yellow: "#eed49f",
    green: "#a6da95", teal: "#8bd5ca", sky: "#91d7e3", sapphire: "#7dc4e4",
    blue: "#8aadf4", lavender: "#b7bdf8",
    text: "#cad3f5", subtext1: "#b8c0e0", subtext0: "#a5adcb", overlay2: "#939ab7",
    overlay1: "#8087a2", overlay0: "#6e738d", surface2: "#5b6078", surface1: "#494d64",
    surface0: "#363a4f", base: "#24273a", mantle: "#1e2030", crust: "#181926",
  },
  mocha: {
    rosewater: "#f5e0dc", flamingo: "#f2cdcd", pink: "#f5c2e7", mauve: "#cba6f7",
    red: "#f38ba8", maroon: "#eba0ac", peach: "#fab387", yellow: "#f9e2af",
    green: "#a6e3a1", teal: "#94e2d5", sky: "#89dceb", sapphire: "#74c7ec",
    blue: "#89b4fa", lavender: "#b4befe",
    text: "#cdd6f4", subtext1: "#bac2de", subtext0: "#a6adc8", overlay2: "#9399b2",
    overlay1: "#7f849c", overlay0: "#6c7086", surface2: "#585b70", surface1: "#45475a",
    surface0: "#313244", base: "#1e1e2e", mantle: "#181825", crust: "#11111b",
  },
};

export const FLAVOR_LABELS: Record<Flavor, string> = {
  latte: "Latte",
  frappe: "Frappé",
  macchiato: "Macchiato",
  mocha: "Mocha",
};

export const DEFAULT_FLAVOR: Flavor = "mocha";
export const DEFAULT_ACCENT: Accent = "peach";
export const STORAGE_KEY = "pranav-theme-v2";

export const isFlavor = (v: unknown): v is Flavor =>
  typeof v === "string" && (FLAVORS as readonly string[]).includes(v);
export const isAccent = (v: unknown): v is Accent =>
  typeof v === "string" && (ACCENTS as readonly string[]).includes(v);

/** WCAG relative-luminance contrast ratio between two #rrggbb colours. */
function contrast(a: string, b: string) {
  const lum = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const v = parseInt(hex.slice(i, i + 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [lum(a), lum(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** The accent as actually painted: unchanged in dark flavours, deepened in Latte until it reads at AA contrast. */
export function accentFor(f: Flavor, a: Accent) {
  const p = PALETTES[f];
  if (f !== "latte") return p[a];
  const mix = (t: number) =>
    "#" +
    [1, 3, 5]
      .map((i) => Math.round(parseInt(p[a].slice(i, i + 2), 16) * (1 - t))) // toward black: keeps the hue vivid
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("");
  for (let t = 0; t <= 1; t += 0.02) {
    const c = mix(t);
    if (contrast(c, p.base) >= 4.7 && contrast(c, p.mantle) >= 4.7) return c;
  }
  return p.text;
}

/** Generates the [data-flavor] / [data-accent] CSS blocks from the palette above. */
export function buildThemeCss(): string {
  const flavorBlocks = FLAVORS.map((f) => {
    const p = PALETTES[f];
    const vars = (Object.keys(p) as (keyof Palette)[])
      .map((k) => `--ctp-${k}:${p[k]};`)
      .join("");
    const scheme = f === "latte" ? "light" : "dark";
    return `html[data-flavor="${f}"]{${vars}color-scheme:${scheme};}`;
  }).join("\n");
  const accentBlocks = ACCENTS.map(
    (a) => `html[data-accent="${a}"]{--accent:var(--ctp-${a});}`
  ).join("\n");
  // Latte's accents are too light to read as text on its pale base: deepen each one just until it
  // reaches AA contrast. The dark flavours already pass untouched.
  const latteBlocks = ACCENTS.map((a) => `html[data-flavor="latte"][data-accent="${a}"]{--accent:${accentFor("latte", a)};}`).join("\n");
  // text drawn on an accent fill: whichever of crust / near-black / white reads best (WCAG contrast)
  const onAccent = FLAVORS.flatMap((f) =>
    ACCENTS.map((a) => {
      const bg = accentFor(f, a);
      const best = [PALETTES[f].crust, "#11111b", "#ffffff"].reduce((x, y) => (contrast(y, bg) > contrast(x, bg) ? y : x));
      return `html[data-flavor="${f}"][data-accent="${a}"]{--on-accent:${best};}`;
    })
  ).join("\n");
  // The first screen sits on a night-time picture of the room, so it keeps the dark palette in the light theme too.
  const m = PALETTES.mocha;
  const heroVars = (Object.keys(m) as (keyof Palette)[]).map((k) => `--ctp-${k}:${m[k]};`).join("");
  const heroBlocks = [
    `html[data-flavor="latte"] #top{${heroVars}--legible-overlay0:23%;--legible-overlay1:8%;--legible-overlay2:0%;--legible-subtext0:0%;color-scheme:dark;background:var(--ctp-base);}`,
    ...ACCENTS.map((a) => `html[data-flavor="latte"][data-accent="${a}"] #top{--accent:${m[a]};--on-accent:#11111b;}`),
  ].join("\n");
  return `${flavorBlocks}\n${accentBlocks}\n${latteBlocks}\n${onAccent}\n${heroBlocks}`;
}

/** Inline script run before paint: applies the saved theme so there is no flash. */
export const THEME_INIT_SCRIPT = `(function(){try{var d=document.documentElement;var s=JSON.parse(localStorage.getItem(${JSON.stringify(
  STORAGE_KEY
)})||"{}");var F=${JSON.stringify(FLAVORS)},A=${JSON.stringify(
  ACCENTS
)};d.dataset.flavor=F.indexOf(s.flavor)>-1?s.flavor:${JSON.stringify(
  DEFAULT_FLAVOR
)};d.dataset.accent=A.indexOf(s.accent)>-1?s.accent:${JSON.stringify(
  DEFAULT_ACCENT
)};d.dataset.bg=s.bgEffect===false?"off":"on";}catch(e){}})();`;
