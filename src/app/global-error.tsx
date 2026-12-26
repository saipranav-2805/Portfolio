"use client";

import { useEffect } from "react";

/** Last resort: the root layout itself failed, so there are no fonts, theme or styles to rely on. */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeContent: "center", gap: 16, padding: 24, background: "#1e1e2e", color: "#cdd6f4", fontFamily: "system-ui, sans-serif" }}>
        <title>Something broke — Sai Pranav Yellaram</title>
        <h1 style={{ margin: 0, fontSize: 32 }}>That didn&apos;t load.</h1>
        <p style={{ margin: 0 }}>Trying again usually fixes it.</p>
        <button type="button" onClick={retry} style={{ justifySelf: "start", padding: "10px 20px", border: 0, borderRadius: 999, background: "#fab387", color: "#11111b", font: "inherit", cursor: "pointer" }}>
          Try again
        </button>
      </body>
    </html>
  );
}
