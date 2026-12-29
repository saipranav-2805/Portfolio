import type { NextRequest } from "next/server";
import { projects } from "@/data/profile";

export const maxDuration = 60;

/**
 * Checks one project's demo server from our own server. The browser asks for this only when its direct check fails:
 * some of the demo servers refuse requests from other sites, which looks the same as being down.
 */
export async function GET(req: NextRequest) {
  const url = projects.find((p) => p.index === req.nextUrl.searchParams.get("project"))?.wake;
  if (!url) return Response.json({ ok: false }, { status: 404 });
  try {
    const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(50_000) });
    return Response.json({ ok: res.status < 500 }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ ok: false }, { headers: { "Cache-Control": "no-store" } });
  }
}
