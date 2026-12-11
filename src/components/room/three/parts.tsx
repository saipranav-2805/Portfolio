"use client";

import { useMemo } from "react";
import * as THREE from "three";

type V3 = [number, number, number];

/** A cylinder spanning two points: lamp arms, guitar strings, chair legs. */
export function Rod({ from, to, radius, color, metalness = 0.6, roughness = 0.35, cast = true }: { from: V3; to: V3; radius: number; color: string; metalness?: number; roughness?: number; cast?: boolean }) {
  const { position, quaternion, length } = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const dir = b.clone().sub(a);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    return { position: a.add(b).multiplyScalar(0.5), quaternion: q, length: dir.length() };
  }, [from, to]);
  return (
    <mesh position={position} quaternion={quaternion} castShadow={cast}>
      <cylinderGeometry args={[radius, radius, length, 12]} />
      <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
    </mesh>
  );
}

/** Quaternion that turns local -Y toward `dir` (for lamp shades and spot cones). */
export function pointDown(from: V3, to: V3) {
  const d = new THREE.Vector3(...to).sub(new THREE.Vector3(...from)).normalize();
  return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), d);
}

export const MAT = {
  metalDark: { color: "#2b2a36", metalness: 0.7, roughness: 0.32 },
  plastic: { color: "#16161f", metalness: 0.1, roughness: 0.45 },
  aluminium: { color: "#a3a5b8", metalness: 0.85, roughness: 0.28 },
  fabric: { color: "#2c2b3d", metalness: 0, roughness: 0.95 },
} as const;
