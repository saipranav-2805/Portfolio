import * as THREE from "three";
import type { Palette } from "@/lib/catppuccin";
import { projects, techStack } from "@/data/profile";

/* ── helpers ─────────────────────────────────────────────────────────── */

export function canvasTexture(w: number, h: number, srgb = true) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const tex = new THREE.CanvasTexture(canvas);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return { canvas, ctx: canvas.getContext("2d")!, tex };
}

/** The page's next/font families, so canvas text matches the site's type. */
export function siteFonts() {
  const cs = getComputedStyle(document.documentElement);
  const v = (name: string, fb: string) => cs.getPropertyValue(name).trim() || fb;
  return {
    display: v("--font-display-face", "Georgia, serif"),
    sans: v("--font-sans-face", "system-ui, sans-serif"),
    mono: v("--font-mono-face", "ui-monospace, monospace"),
  };
}

/** Deterministic PRNG so textures look identical on every visit. */
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function grain(ctx: CanvasRenderingContext2D, amount: number, seed = 7) {
  const { width: w, height: h } = ctx.canvas;
  const img = ctx.getImageData(0, 0, w, h);
  const r = rng(seed);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (r() - 0.5) * amount;
    img.data[i] += n;
    img.data[i + 1] += n;
    img.data[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
}

/* ── surfaces ────────────────────────────────────────────────────────── */

/** Oak planks with per-board tone, grain streaks and dark seams. */
export function woodTexture(opts: { base: string; planks: number; seed: number; vertical?: boolean }) {
  const { canvas, ctx, tex } = canvasTexture(1024, 1024);
  const r = rng(opts.seed);
  const ph = canvas.height / opts.planks;
  const base = new THREE.Color(opts.base);
  for (let p = 0; p < opts.planks; p++) {
    const c = base.clone().offsetHSL((r() - 0.5) * 0.02, (r() - 0.5) * 0.08, (r() - 0.5) * 0.07);
    ctx.fillStyle = `#${c.getHexString()}`;
    ctx.fillRect(0, p * ph, canvas.width, ph);
    // grain: long thin wavy streaks
    for (let g = 0; g < 26; g++) {
      const y0 = p * ph + r() * ph;
      const amp = 1 + r() * 3;
      const freq = 0.002 + r() * 0.01;
      const phase = r() * 10;
      ctx.strokeStyle = `rgba(${r() > 0.5 ? "0,0,0" : "255,235,210"},${0.04 + r() * 0.07})`;
      ctx.lineWidth = 0.6 + r() * 1.6;
      ctx.beginPath();
      for (let x = 0; x <= canvas.width; x += 16) ctx.lineTo(x, y0 + Math.sin(x * freq + phase) * amp);
      ctx.stroke();
    }
    // a knot now and then
    if (r() > 0.6) {
      const kx = r() * canvas.width;
      const ky = p * ph + ph * (0.3 + r() * 0.4);
      for (let k = 6; k > 0; k--) {
        ctx.strokeStyle = `rgba(40,22,10,${0.05 * k})`;
        ctx.beginPath();
        ctx.ellipse(kx, ky, k * 5, k * 2, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    // seam + staggered butt joint
    ctx.fillStyle = "rgba(10,6,4,0.55)";
    ctx.fillRect(0, p * ph, canvas.width, 2);
    ctx.fillRect(((p * 0.37 + r() * 0.3) % 1) * canvas.width, p * ph, 2, ph);
  }
  grain(ctx, 10, opts.seed);
  if (opts.vertical) {
    tex.center.set(0.5, 0.5);
    tex.rotation = Math.PI / 2;
  }
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

/** Matte plaster: soft blotches plus fine speckle. Also used as a bump map. */
export function plasterTexture(base: string, seed = 3) {
  const { canvas, ctx, tex } = canvasTexture(512, 512);
  const r = rng(seed);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i++) {
    const x = r() * 512;
    const y = r() * 512;
    const rad = 20 + r() * 80;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    const a = 0.02 + r() * 0.035;
    g.addColorStop(0, r() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  grain(ctx, 14, seed);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  void canvas;
  return tex;
}

/** Flat-woven rug with a border in the accent colour. */
export function rugTexture(accent: string, p: Palette) {
  const { ctx, tex } = canvasTexture(512, 512);
  ctx.fillStyle = p.surface0;
  ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = p.mantle;
  ctx.fillRect(28, 28, 456, 456);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(46, 46, 420, 420);
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 6; i++) {
    ctx.strokeStyle = i % 2 ? p.surface1 : accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(90, 110 + i * 58);
    for (let x = 90; x <= 422; x += 24) ctx.lineTo(x, 110 + i * 58 + ((x / 24) % 2 ? -10 : 10));
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  grain(ctx, 26, 11);
  return tex;
}

/** A certificate inside a frame. */
export function certTexture(title: string, sub: string, accent: string) {
  const { ctx, tex } = canvasTexture(512, 380);
  const f = siteFonts();
  ctx.fillStyle = "#efe9dc";
  ctx.fillRect(0, 0, 512, 380);
  ctx.strokeStyle = "#c9b98f";
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, 476, 344);
  ctx.strokeRect(26, 26, 460, 328);
  ctx.textAlign = "center";
  ctx.fillStyle = "#6e6553";
  ctx.font = `500 21px ${f.sans}`;
  ctx.fillText("Certificate of Achievement", 256, 84);
  ctx.fillStyle = "#1e1e2e";
  ctx.font = `700 56px ${f.display}`;
  ctx.fillText(title, 256, 172);
  ctx.font = `20px ${f.sans}`;
  ctx.fillStyle = "#4c4f69";
  ctx.fillText(sub, 256, 214);
  ctx.font = `600 19px ${f.sans}`;
  ctx.fillText("Sai Pranav Yellaram", 256, 296);
  ctx.strokeStyle = "#9c8f75";
  ctx.beginPath();
  ctx.moveTo(176, 272);
  ctx.lineTo(336, 272);
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(420, 300, 26, 0, Math.PI * 2);
  ctx.fill();
  grain(ctx, 12, 5);
  return tex;
}

/* ── live screens ────────────────────────────────────────────────────── */

/** Monitor: a projects "app" that cycles through the five projects. */
export function drawMonitor(ctx: CanvasRenderingContext2D, p: Palette, accent: string, active: number, t: number) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  const f = siteFonts();
  ctx.fillStyle = p.crust;
  ctx.fillRect(0, 0, W, H);

  // title bar
  ctx.fillStyle = p.mantle;
  ctx.fillRect(0, 0, W, 46);
  [p.red, p.yellow, p.green].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(26 + i * 22, 23, 6.5, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = p.overlay1;
  ctx.font = `17px ${f.mono}`;
  ctx.textAlign = "center";
  ctx.fillText("~/projects", W / 2, 29);
  ctx.textAlign = "left";

  // sidebar
  const SW = 300;
  ctx.fillStyle = p.mantle;
  ctx.fillRect(0, 46, SW, H - 46 - 34);
  ctx.font = `16px ${f.sans}`;
  ctx.fillStyle = p.overlay1;
  ctx.fillText("Projects", 24, 84);
  projects.forEach((pr, i) => {
    const y = 108 + i * 62;
    if (i === active) {
      ctx.fillStyle = p.surface0;
      ctx.fillRect(0, y, SW, 54);
      ctx.fillStyle = accent;
      ctx.fillRect(0, y, 4, 54);
    }
    ctx.fillStyle = i === active ? p.text : p.subtext0;
    ctx.font = `600 21px ${f.sans}`;
    const name = pr.title.split(" — ")[0];
    ctx.fillText(name.length > 20 ? name.slice(0, 19) + "…" : name, 24, y + 35);
  });

  // detail pane
  const pr = projects[active];
  const x0 = SW + 48;
  ctx.fillStyle = p.overlay1;
  ctx.font = `18px ${f.sans}`;
  ctx.fillText(pr.tagline.slice(0, 54), x0, 104);
  ctx.fillStyle = p.text;
  ctx.font = `800 78px ${f.display}`;
  const title = pr.title.split(" — ")[0];
  ctx.fillText(title.length > 18 ? title.slice(0, 17) + "…" : title, x0, 176);
  if (pr.metric) {
    ctx.fillStyle = accent;
    ctx.font = `800 132px ${f.display}`;
    ctx.fillText(pr.metric.value, x0, 318);
    ctx.fillStyle = p.subtext0;
    ctx.font = `19px ${f.sans}`;
    ctx.fillText(pr.metric.label, x0 + 4, 352);
  } else {
    // no measured result to show: say what it does instead
    ctx.fillStyle = p.subtext0;
    ctx.font = `23px ${f.sans}`;
    let line = "";
    let ly = 236;
    for (const word of pr.summary.split(" ")) {
      if (ctx.measureText(`${line} ${word}`).width > W - x0 - 48) {
        ctx.fillText(line, x0, ly);
        line = word;
        ly += 34;
      } else line = line ? `${line} ${word}` : word;
    }
    ctx.fillText(line, x0, ly);
  }
  let cx = x0;
  ctx.font = `15px ${f.mono}`;
  pr.stack.slice(0, 4).forEach((s) => {
    const w = ctx.measureText(s).width + 26;
    ctx.strokeStyle = p.surface2;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cx, 400, w, 34, 17);
    ctx.stroke();
    ctx.fillStyle = p.subtext1;
    ctx.fillText(s, cx + 13, 422);
    cx += w + 10;
  });
  // progress bar to the next project
  ctx.fillStyle = p.surface0;
  ctx.fillRect(x0, 470, W - x0 - 48, 3);
  ctx.fillStyle = accent;
  ctx.fillRect(x0, 470, (W - x0 - 48) * (t % 1), 3);

  // status bar
  ctx.fillStyle = accent;
  ctx.fillRect(0, H - 34, W, 34);
  ctx.fillStyle = p.crust;
  ctx.font = `14px ${f.mono}`;
  ctx.fillText(`main    ${projects.length} projects    click the monitor to open`, 20, H - 12);

  // faint scanlines
  ctx.fillStyle = "rgba(0,0,0,0.06)";
  for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);
}

const TERMINAL_SCRIPT: { cmd: string; out: string[] }[] = [
  { cmd: "whoami", out: ["pranav: AI and full-stack developer"] },
  { cmd: "cat stack.txt", out: Object.entries(techStack).map(([label, items]) => `${label.split(" ")[0].padEnd(10)} ${items.slice(0, 4).join(", ")}`) },
  { cmd: "pytest -q hirelens/", out: ["......................................  [100%]", "all tests passed"] },
];

/** Total characters typed per loop, used to drive the typing animation. */
export const TERMINAL_LENGTH = TERMINAL_SCRIPT.reduce((n, s) => n + s.cmd.length + 14, 0);

/** Laptop: a terminal that types out the stack, then runs the test suite. `chars` = how far typing has got. */
export function drawLaptop(ctx: CanvasRenderingContext2D, p: Palette, accent: string, chars: number, blink: boolean) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  const f = siteFonts();
  ctx.fillStyle = p.base;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = p.mantle;
  ctx.fillRect(0, 0, W, 34);
  ctx.fillStyle = p.overlay1;
  ctx.font = `14px ${f.mono}`;
  ctx.fillText("zsh — ~/pranav", 18, 22);

  ctx.font = `17px ${f.mono}`;
  let y = 70;
  let budget = chars;
  for (const step of TERMINAL_SCRIPT) {
    if (budget <= 0) break;
    const typed = step.cmd.slice(0, Math.max(0, budget));
    ctx.fillStyle = accent;
    ctx.fillText("❯", 18, y);
    ctx.fillStyle = p.text;
    ctx.fillText(typed, 42, y);
    const doneTyping = budget >= step.cmd.length;
    if (!doneTyping && blink) ctx.fillRect(42 + ctx.measureText(typed).width + 2, y - 15, 9, 19);
    budget -= step.cmd.length;
    y += 28;
    if (doneTyping) {
      budget -= 4; // a beat before the output appears
      if (budget > 0) {
        step.out.forEach((line) => {
          ctx.fillStyle = line.includes("passed") ? p.green : p.subtext0;
          ctx.fillText(line, 42, y);
          y += 26;
        });
        y += 10;
      }
      budget -= 10;
    }
  }
  if (budget > 0 && blink) {
    ctx.fillStyle = accent;
    ctx.fillText("❯", 18, y);
    ctx.fillStyle = p.text;
    ctx.fillRect(42, y - 15, 9, 19);
  }
}
