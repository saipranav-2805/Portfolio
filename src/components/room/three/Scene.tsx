"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { Selection } from "@react-three/postprocessing";
import * as THREE from "three";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";
import { roomAudio } from "../audio";
import { roomStore, useRoom } from "../store";
import Corner from "./Corner";
import DeskSet from "./DeskSet";
import { Ambience, CameraRig, Effects, Performance, ReadySignal } from "./Rig";
import Personality from "./Personality";
import Shelf from "./Shelf";
import Shell from "./Shell";
import WindowClock from "./WindowClock";

RectAreaLightUniformsLib.init();

/** Development only: lets automated checks render frames while the tab is backgrounded (no rAF). */
function DevFrameHandle() {
  const advance = useThree((s) => s.advance);
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    const w = window as unknown as { __roomAdvance?: (t: number) => void; __roomScene?: THREE.Scene; __roomAudio?: typeof roomAudio };
    w.__roomAdvance = (t: number) => advance(t);
    w.__roomScene = scene;
    w.__roomAudio = roomAudio;
    return () => {
      delete w.__roomAdvance;
      delete w.__roomScene;
      delete w.__roomAudio;
    };
  }, [advance, scene]);
  return null;
}

/** The WebGL room. Loaded only on desktop-class devices (see RoomExperience). */
export default function Scene() {
  const tier = useRoom((s) => s.tier);
  return (
    <Canvas
      shadows={{ type: THREE.PCFSoftShadowMap }}
      dpr={tier === "high" ? [1, 2] : [1, 1.5]} // capped: retina-sharp on high, never below 1.5× unless the screen is 1×
      flat
      camera={{ fov: 38, near: 0.05, far: 40, position: [5.2, 3.1, 5.4] }}
      gl={{ antialias: false, powerPreference: "high-performance", stencil: false }}
      onPointerMissed={() => roomStore.set({ focused: null })}
      aria-label="3D developer room. Use the station list to navigate with a keyboard."
    >
      <Performance />
      <Ambience />
      <Selection>
        <Shell />
        <DeskSet />
        <Shelf />
        <WindowClock />
        <Corner />
        <Personality />
        <Effects />
      </Selection>
      <CameraRig />
      <ReadySignal />
      <DevFrameHandle />
    </Canvas>
  );
}
