import { ImageResponse } from "next/og";
import { profile, snapshot } from "@/data/profile";
import { PALETTES } from "@/lib/catppuccin";

/** The card link previews show (LinkedIn, WhatsApp, Slack, X). Generated once at build time. */
export const alt = `${profile.name} — ${profile.headline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const STACK = ["Java", "Python", "TypeScript", "FastAPI", "Node.js", "React", "MongoDB", "RAG", "LangGraph"];

export default function Image() {
  const c = PALETTES.mocha;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: `radial-gradient(circle at 88% 12%, ${c.peach}33 0%, transparent 42%), radial-gradient(circle at 6% 100%, ${c.mauve}2a 0%, transparent 45%), ${c.base}`,
          color: c.text,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 24, color: c.subtext0 }}>
            <div style={{ width: 14, height: 14, borderRadius: 999, background: c.green }} />
            {snapshot.status}
          </div>
          <div style={{ fontSize: 40, fontStyle: "italic", color: c.peach }}>sp.</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", fontSize: 92, fontWeight: 700, letterSpacing: -3, lineHeight: 1 }}>
            {profile.name}
            <span style={{ color: c.peach }}>.</span>
          </div>
          <div style={{ display: "flex", fontSize: 34, color: c.subtext1 }}>{profile.headline.replace(/ • /g, " · ")}</div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, maxWidth: 820 }}>
            {STACK.map((s) => (
              <div key={s} style={{ fontSize: 22, padding: "8px 18px", borderRadius: 999, border: `1.5px solid ${c.surface2}`, color: c.text }}>
                {s}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", fontSize: 22, color: c.overlay2 }}>{`${profile.location.city}, India`}</div>
        </div>
      </div>
    ),
    size
  );
}
