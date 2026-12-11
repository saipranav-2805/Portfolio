"use client";

import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { Bloom, DepthOfField, EffectComposer, Noise, Outline, ToneMapping, Vignette } from "@react-three/postprocessing";
import { BlendFunction, type DepthOfFieldEffect, ToneMappingMode } from "postprocessing";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useTheme } from "@/context/theme";
import { OVERVIEW, stationById } from "../stations";
import { roomStore, useRoom } from "../store";

/** Where the camera is looking; shared with depth of field so focus follows the framed object. */
export const focusTarget = new THREE.Vector3(...OVERVIEW.target);

const damp = THREE.MathUtils.damp;
function damp3(v: THREE.Vector3, to: THREE.Vector3, lambda: number, dt: number) {
  v.set(damp(v.x, to.x, lambda, dt), damp(v.y, to.y, lambda, dt), damp(v.z, to.z, lambda, dt));
}

/** Panel width in px on wide screens; the camera's view is shifted so the object sits left of it. */
export const panelWidth = (w: number) => (w >= 900 ? Math.min(460, w * 0.36) : 0);

/**
 * Guided camera: an establishing shot that drifts in from further back, gentle pointer parallax,
 * and damped glides between stations. Never free-orbit, so visitors can't get lost.
 */
export function CameraRig() {
  const { camera, size } = useThree();
  const focused = useRoom((s) => s.focused);
  const desired = useRef(new THREE.Vector3());
  const look = useRef(new THREE.Vector3());
  const offset = useRef(0);

  useEffect(() => {
    camera.position.set(5.2, 3.1, 5.4); // start wide and high, then glide in
  }, [camera]);

  useFrame((state, dt) => {
    dt = Math.min(dt, 1 / 20);
    const shot = focused ? stationById(focused) : OVERVIEW;
    const parallax = focused ? 0.05 : 0.28;
    desired.current.set(shot.camera[0] + state.pointer.x * parallax, shot.camera[1] + state.pointer.y * parallax * 0.45, shot.camera[2]);
    look.current.set(...shot.target);
    damp3(camera.position, desired.current, focused ? 2.6 : 1.6, dt);
    damp3(focusTarget, look.current, 3, dt);
    camera.lookAt(focusTarget);

    const want = focused ? panelWidth(size.width) / 2 : 0;
    offset.current = damp(offset.current, want, 3.2, dt);
    const cam = camera as THREE.PerspectiveCamera;
    if (Math.abs(offset.current) > 0.5) cam.setViewOffset(size.width, size.height, offset.current, 0, size.width, size.height);
    else if (cam.view) cam.clearViewOffset();
  });
  return null;
}

/** Very low fill light plus a tiny studio environment built from light cards (no HDRI download). */
export function Ambience() {
  const { accentHex } = useTheme();
  return (
    <>
      <color attach="background" args={["#07070c"]} />
      <fog attach="fog" args={["#07070c", 7, 15]} />
      <ambientLight intensity={0.07} color="#8a90c0" />
      <hemisphereLight args={["#2b3160", "#140e0a", 0.34]} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={1.4} color="#ffc488" position={[-0.5, 1.6, -1.8]} scale={[0.7, 0.7, 1]} />
        <Lightformer form="rect" intensity={0.7} color="#8aa4f5" position={[-3, 1.7, -0.45]} rotation-y={Math.PI / 2} scale={[1.3, 1.25, 1]} />
        <Lightformer form="rect" intensity={0.5} color={accentHex} position={[0.3, 1.2, -2.2]} scale={[1, 0.6, 1]} />
      </Environment>
    </>
  );
}

/** Bloom, depth of field, hover outline, film grain, vignette and AgX tone mapping. Low tier drops the costly ones. */
export function Effects() {
  const tier = useRoom((s) => s.tier);
  const { accentHex } = useTheme();
  const dof = useRef<DepthOfFieldEffect>(null);

  useEffect(() => {
    if (dof.current) dof.current.target = focusTarget;
  }, [tier]);

  const accent = new THREE.Color(accentHex).getHex();
  const high = tier === "high";

  const effects = [
    <Bloom key="bloom" mipmapBlur intensity={0.85} luminanceThreshold={0.9} luminanceSmoothing={0.25} radius={0.72} />,
    high ? <DepthOfField key="dof" ref={dof} worldFocusRange={2.4} bokehScale={2.2} resolutionScale={0.5} /> : null,
    high ? <Outline key="outline" blur edgeStrength={4} width={1200} visibleEdgeColor={accent} hiddenEdgeColor={accent} pulseSpeed={0.35} xRay={false} /> : null,
    // tone map first: grain and vignette are display-space effects and misbehave on HDR values
    <ToneMapping key="tone" mode={ToneMappingMode.AGX} />,
    <Noise key="noise" opacity={0.2} blendFunction={BlendFunction.SOFT_LIGHT} />,
    <Vignette key="vignette" offset={0.28} darkness={0.72} />,
  ].filter((e): e is React.JSX.Element => e !== null);

  return (
    <EffectComposer multisampling={high ? 4 : 0} enableNormalPass={false}>
      {effects}
    </EffectComposer>
  );
}

/** Drops to the low tier when the frame rate dips; if even that struggles, suggest the 2D site. */
export function Performance() {
  return (
    <PerformanceMonitor
      flipflops={3}
      onDecline={() => {
        if (roomStore.get().tier === "high") roomStore.set({ tier: "low" });
        else roomStore.set({ slow: true });
      }}
      onFallback={() => roomStore.set({ tier: "low", slow: true })}
    />
  );
}

/** Marks the room ready after two rendered frames (shaders compiled, first image on screen). */
export function ReadySignal() {
  const frames = useRef(0);
  useFrame(() => {
    if (frames.current > 2) return;
    frames.current++;
    if (frames.current === 2) roomStore.set({ ready: true });
  });
  return null;
}
