"use client";

import { m as motion } from "framer-motion";
import { type ComponentType, useEffect, useState } from "react";
import { usePortal } from "@/components/portal/PortalProvider";
import { MinimalSwitch } from "./RoomHUD";
import RoomHUD from "./RoomHUD";
import StationPanel from "./StationPanel";
import { roomAudio } from "./audio";
import { STATIONS } from "./stations";
import { roomStore, useRoom } from "./store";

/** Phones never get the room (the 2D site is the mobile experience). */
export const PHONE_QUERY = "(max-width: 767px), (pointer: coarse) and (max-height: 520px)";

type Gate = "checking" | "phone" | "weak" | "go";

/** Software renderers, no WebGL2, or very little memory/CPU: offer the 2D site first. */
function looksWeak() {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    if (!gl) return true;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    if (/swiftshader|llvmpipe|software|basic render/i.test(renderer)) return true;
  } catch {
    return true;
  }
  const nav = navigator as Navigator & { deviceMemory?: number };
  return (nav.deviceMemory !== undefined && nav.deviceMemory < 4) || navigator.hardwareConcurrency <= 2;
}

function GateCard({ kicker, title, body, children }: { kicker: string; title: React.ReactNode; body: string; children: React.ReactNode }) {
  return (
    <main className="relative flex min-h-[100svh] flex-col justify-end gap-6 overflow-hidden bg-ctp-crust p-[var(--gutter)] pb-[12vh]">
      <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-accent">{kicker}</span>
      <h1 className="max-w-[14ch] font-display text-[clamp(2.8rem,9vw,7rem)] leading-[0.9] tracking-[-0.03em] text-ctp-text">{title}</h1>
      <p className="max-w-[44ch] text-[15px] leading-relaxed text-ctp-subtext0">{body}</p>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </main>
  );
}

export default function RoomExperience() {
  const { arrive } = usePortal();
  const [gate, setGate] = useState<Gate>("checking");
  const ready = useRoom((s) => s.ready);
  const hovered = useRoom((s) => s.hovered);
  // Plain import() rather than next/dynamic: dynamic() emits preload links for the chunk, so phones
  // would download three.js even though they never render the room.
  const [Scene, setScene] = useState<ComponentType | null>(null);
  const [failure, setFailure] = useState<Error | null>(null);
  if (failure) throw failure; // the error page offers a retry; otherwise the screen would stay dark
  useEffect(() => {
    if (gate !== "go") return;
    let live = true;
    import("./three/Scene").then(
      (m) => live && setScene(() => m.default),
      (e) => live && setFailure(e),
    );
    return () => {
      live = false;
    };
  }, [gate]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- device checks only exist in the browser
    setGate(window.matchMedia(PHONE_QUERY).matches ? "phone" : looksWeak() ? "weak" : "go");
    return () => {
      roomAudio.disable();
      roomStore.reset();
      document.body.style.cursor = "";
    };
  }, []);

  // open the portal iris once there's something to see
  useEffect(() => {
    if (gate === "phone" || gate === "weak" || ready) arrive();
  }, [gate, ready, arrive]);

  if (gate === "checking") return <main className="min-h-[100svh] bg-[#07070c]" />;

  if (gate === "phone")
    return (
      <GateCard
        kicker="/room · desktop only"
        title={
          <>
            The room is built for <em className="text-accent">bigger screens.</em>
          </>
        }
        body="On a phone, the 2D site has everything: projects, stack, contact and the AI chat. Open this page on a laptop or desktop to walk around the 3D studio."
      >
        <MinimalSwitch />
      </GateCard>
    );

  if (gate === "weak")
    return (
      <GateCard
        kicker="/room · heads up"
        title={
          <>
            This device may <em className="text-accent">struggle.</em>
          </>
        }
        body="The 3D room uses real-time lighting and post-processing, and your browser reports limited graphics support. The 2D site has all the same content and is much lighter."
      >
        <MinimalSwitch />
        <button type="button" onClick={() => setGate("go")} className="rounded-full px-4 py-2 text-sm text-ctp-subtext0 underline underline-offset-4 hover:text-accent">
          Load the room anyway
        </button>
      </GateCard>
    );

  const hint = hovered ? STATIONS.find((s) => s.id === hovered)?.hint : undefined;

  return (
    <main className="relative h-[100svh] overflow-hidden bg-[#07070c]">
      <motion.div
        className="absolute inset-0"
        data-cursor={hint}
        initial={{ opacity: 0 }}
        animate={{ opacity: ready ? 1 : 0 }}
        transition={{ duration: 1.2 }}
      >
        {Scene && <Scene />}
      </motion.div>
      <RoomHUD />
      <StationPanel />
      <h1 className="sr-only">Sai Pranav&apos;s 3D developer room</h1>
    </main>
  );
}
