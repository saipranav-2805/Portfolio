"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useTheme } from "@/context/theme";
import { plasterTexture, rugTexture, woodTexture } from "../textures";
import { useRoom } from "../store";

export const WALL = "#26243a";
export const WINDOW = { z: -0.45, y: 1.72, w: 1.3, h: 1.25 };
const H = 3.2;

/** One wall slab with plaster texture repeated to its size (so texel density matches everywhere). */
function Slab({ size, position, map }: { size: [number, number, number]; position: [number, number, number]; map: THREE.Texture }) {
  const tex = useMemo(() => {
    const t = map.clone();
    const [w, h, d] = size;
    t.repeat.set(Math.max(w, d) / 1.6, h / 1.6);
    t.needsUpdate = true;
    return t;
  }, [map, size]);
  return (
    <mesh position={position} receiveShadow castShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={WALL} map={tex} bumpMap={tex} bumpScale={0.6} roughness={0.92} />
    </mesh>
  );
}

/** "</>" neon on the back wall: accent tubes that flicker on when the room loads. */
function Neon({ color }: { color: string }) {
  const light = useRef<THREE.PointLight>(null);
  const ready = useRoom((s) => s.ready);
  const born = useRef<number | null>(null);
  const geos = useMemo(() => {
    const path = (pts: [number, number][]) =>
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, "catmullrom", 0.02), 48, 0.0115, 10, false);
    return [
      path([[-0.17, 0.11], [-0.2, 0.08], [-0.3, 0.0], [-0.2, -0.08], [-0.17, -0.11]]),
      path([[-0.06, -0.13], [0, 0], [0.06, 0.13]]),
      path([[0.17, 0.11], [0.2, 0.08], [0.3, 0.0], [0.2, -0.08], [0.17, -0.11]]),
    ];
  }, []);
  const base = useMemo(() => new THREE.Color(color).multiplyScalar(2.4), [color]);
  // One material shared by all three tubes, so the flicker stays in sync.
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: 0x000000, toneMapped: false }), []);

  useFrame(({ clock }) => {
    if (!light.current) return;
    if (ready && born.current === null) born.current = clock.elapsedTime;
    const t = born.current === null ? -1 : clock.elapsedTime - born.current;
    // off → stutter → on, then a faint hum
    const on = t < 0 ? 0 : t < 0.9 ? (Math.sin(t * 60) > 0.2 || t > 0.7 ? 1 : 0.1) : 0.96 + Math.sin(clock.elapsedTime * 9) * 0.02;
    mat.color.copy(base).multiplyScalar(on);
    light.current.intensity = 2.2 * on;
  });

  return (
    <group position={[0.3, 2.42, -2.44]}>
      <mesh position={[0, 0, -0.025]}>
        <boxGeometry args={[0.78, 0.42, 0.012]} />
        <meshPhysicalMaterial color="#0f0f18" roughness={0.18} clearcoat={1} />
      </mesh>
      {geos.map((g, i) => (
        <mesh key={i} geometry={g} material={mat} />
      ))}
      <pointLight ref={light} color={color} position={[0, 0, 0.25]} distance={3} decay={2} intensity={0} />
    </group>
  );
}

/** Floor, two walls with a window cut-out, skirting, rug and the neon sign. */
export default function Shell() {
  const { accentHex, palette } = useTheme();
  const plaster = useMemo(() => plasterTexture("#8a87a6"), []);
  const floor = useMemo(() => {
    const t = woodTexture({ base: "#5a3d2b", planks: 8, seed: 21 });
    t.repeat.set(2.2, 2.2);
    return t;
  }, []);
  const rug = useMemo(() => rugTexture(accentHex, palette), [accentHex, palette]);

  const { z, y, w, h } = WINDOW;
  const wx = -3.05;
  const t = 0.1;

  return (
    <group>
      {/* floor */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[6.2, 5.2]} />
        <meshStandardMaterial map={floor} roughness={0.55} metalness={0} envMapIntensity={0.6} />
      </mesh>

      {/* back wall */}
      <Slab size={[6.2, H, t]} position={[0.05, H / 2, -2.55]} map={plaster} />
      {/* left wall, built around the window opening */}
      <Slab size={[t, y - h / 2, 5.2]} position={[wx, (y - h / 2) / 2, 0]} map={plaster} />
      <Slab size={[t, H - (y + h / 2), 5.2]} position={[wx, (H + y + h / 2) / 2, 0]} map={plaster} />
      <Slab size={[t, h, z - w / 2 + 2.6]} position={[wx, y, (-2.6 + z - w / 2) / 2]} map={plaster} />
      <Slab size={[t, h, 2.6 - (z + w / 2)]} position={[wx, y, (2.6 + z + w / 2) / 2]} map={plaster} />

      {/* short right wall closing the corner, so close-ups never look into the void */}
      <Slab size={[t, H, 3.4]} position={[3.2, H / 2, -0.85]} map={plaster} />

      {/* skirting boards */}
      <mesh position={[0.05, 0.05, -2.49]} receiveShadow>
        <boxGeometry args={[6.2, 0.1, 0.02]} />
        <meshStandardMaterial color="#1a1928" roughness={0.6} />
      </mesh>
      <mesh position={[-2.99, 0.05, 0]} receiveShadow>
        <boxGeometry args={[0.02, 0.1, 5.2]} />
        <meshStandardMaterial color="#1a1928" roughness={0.6} />
      </mesh>

      {/* rug under the chair */}
      <mesh rotation-x={-Math.PI / 2} position={[0.25, 0.004, -0.95]} receiveShadow>
        <planeGeometry args={[2.3, 1.6]} />
        <meshStandardMaterial map={rug} roughness={1} />
      </mesh>

      <Neon color={accentHex} />
    </group>
  );
}
