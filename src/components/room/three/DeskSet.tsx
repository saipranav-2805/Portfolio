"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useTheme } from "@/context/theme";
import { projects } from "@/data/profile";
import { roomAudio } from "../audio";
import { useRoom } from "../store";
import { TERMINAL_LENGTH, canvasTexture, drawLaptop, drawMonitor, siteFonts, woodTexture } from "../textures";
import { MAT, Rod, pointDown } from "./parts";
import Station from "./Station";

const DESK_Y = 0.757;
type V3 = [number, number, number];

/* ── desk ────────────────────────────────────────────────────────────── */

function Desk() {
  const top = useMemo(() => {
    const t = woodTexture({ base: "#7d5636", planks: 3, seed: 44 });
    t.repeat.set(1, 1);
    return t;
  }, []);
  return (
    <group position={[0.3, 0, -2.08]}>
      <RoundedBox args={[2.1, 0.045, 0.8]} radius={0.012} smoothness={4} position={[0, DESK_Y - 0.0225, 0]} castShadow receiveShadow>
        <meshStandardMaterial map={top} roughness={0.5} envMapIntensity={0.8} />
      </RoundedBox>
      {/* steel frame: two trapezoid legs and a back rail */}
      {[-0.98, 0.98].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <Rod from={[0, 0.01, -0.33]} to={[0, DESK_Y - 0.045, -0.3]} radius={0.016} color={MAT.metalDark.color} />
          <Rod from={[0, 0.01, 0.33]} to={[0, DESK_Y - 0.045, 0.3]} radius={0.016} color={MAT.metalDark.color} />
          <Rod from={[0, 0.02, -0.36]} to={[0, 0.02, 0.36]} radius={0.014} color={MAT.metalDark.color} />
        </group>
      ))}
      <Rod from={[-0.98, DESK_Y - 0.08, -0.3]} to={[0.98, DESK_Y - 0.08, -0.3]} radius={0.012} color={MAT.metalDark.color} />
      {/* felt desk mat */}
      <RoundedBox args={[1.0, 0.004, 0.38]} radius={0.002} position={[0.12, DESK_Y + 0.002, 0.2]} receiveShadow>
        <meshStandardMaterial color="#1d1c2b" roughness={1} />
      </RoundedBox>
    </group>
  );
}

/* ── live screens ────────────────────────────────────────────────────── */

function useScreen(w: number, h: number) {
  return useMemo(() => canvasTexture(w, h), [w, h]);
}

function Monitor() {
  const { palette, accentHex } = useTheme();
  const screen = useScreen(1024, 600);
  const rect = useRef<THREE.RectAreaLight>(null);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  const last = useRef(-1);

  useLayoutEffect(() => {
    rect.current?.lookAt(0.3, 0.9, -0.6);
  }, []);
  useEffect(() => {
    last.current = -1; // repaint on theme change
  }, [palette, accentHex]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime / 3.4;
    const frame = Math.floor(clock.elapsedTime * 12);
    if (frame === last.current) return;
    last.current = frame;
    drawMonitor(screen.ctx, palette, accentHex, Math.floor(t) % projects.length, t);
    if (mat.current?.map) mat.current.map.needsUpdate = true;
  });

  return (
    <Station id="monitor" position={[0.3, DESK_Y, -2.27]}>
      <RoundedBox args={[0.3, 0.012, 0.19]} radius={0.005} position={[0, 0.006, 0]} castShadow receiveShadow>
        <meshStandardMaterial {...MAT.metalDark} />
      </RoundedBox>
      <mesh position={[0, 0.18, -0.055]} castShadow>
        <boxGeometry args={[0.05, 0.34, 0.02]} />
        <meshStandardMaterial {...MAT.metalDark} />
      </mesh>
      <RoundedBox args={[1.0, 0.6, 0.032]} radius={0.012} smoothness={4} position={[0, 0.425, -0.03]} castShadow>
        <meshStandardMaterial {...MAT.plastic} />
      </RoundedBox>
      <mesh position={[0, 0.425, -0.013]}>
        <planeGeometry args={[0.965, 0.565]} />
        <meshBasicMaterial ref={mat} map={screen.tex} toneMapped={false} />
      </mesh>
      <rectAreaLight ref={rect} position={[0, 0.425, 0.02]} width={0.96} height={0.56} intensity={2.6} color={palette.lavender} />
    </Station>
  );
}

function Laptop() {
  const { palette, accentHex } = useTheme();
  const screen = useScreen(800, 520);
  const sound = useRoom((s) => s.sound);
  const state = useRef({ chars: -1, blink: false });
  const mat = useRef<THREE.MeshBasicMaterial>(null);

  useEffect(() => {
    state.current.chars = -1;
  }, [palette, accentHex]);

  useFrame(({ clock }) => {
    const loop = TERMINAL_LENGTH + 60;
    const chars = Math.floor((clock.elapsedTime * 18) % loop);
    const blink = Math.floor(clock.elapsedTime * 2.2) % 2 === 0;
    if (chars === state.current.chars && blink === state.current.blink) return;
    if (sound && chars > state.current.chars && chars < TERMINAL_LENGTH) roomAudio.key();
    state.current = { chars, blink };
    drawLaptop(screen.ctx, palette, accentHex, chars, blink);
    if (mat.current?.map) mat.current.map.needsUpdate = true;
  });

  return (
    <Station id="laptop" position={[1.12, DESK_Y, -1.98]} rotation={[0, -0.45, 0]}>
      <RoundedBox args={[0.34, 0.014, 0.235]} radius={0.006} position={[0, 0.007, 0]} castShadow receiveShadow>
        <meshStandardMaterial {...MAT.aluminium} />
      </RoundedBox>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.0145, 0.012]}>
        <planeGeometry args={[0.3, 0.14]} />
        <meshStandardMaterial color="#20202b" roughness={0.6} />
      </mesh>
      <group position={[0, 0.014, -0.117]} rotation-x={-0.3}>
        <RoundedBox args={[0.34, 0.235, 0.008]} radius={0.005} position={[0, 0.1175, -0.004]} castShadow>
          <meshStandardMaterial {...MAT.aluminium} />
        </RoundedBox>
        <mesh position={[0, 0.1175, 0.0005]}>
          <planeGeometry args={[0.315, 0.205]} />
          <meshBasicMaterial ref={mat} map={screen.tex} toneMapped={false} />
        </mesh>
      </group>
    </Station>
  );
}

/* ── peripherals ─────────────────────────────────────────────────────── */

function Keyboard() {
  const { accentHex } = useTheme();
  const keys = useRef<THREE.InstancedMesh>(null);
  const COLS = 15;
  const ROWS = 5;
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    let i = 0;
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++) {
        m.makeTranslation(-0.196 + c * 0.028, 0.019, -0.054 + r * 0.027);
        keys.current!.setMatrixAt(i++, m);
      }
    keys.current!.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <group position={[0.28, DESK_Y + 0.004, -1.86]}>
      <RoundedBox args={[0.44, 0.016, 0.145]} radius={0.006} position={[0, 0.008, 0]} castShadow receiveShadow>
        <meshStandardMaterial {...MAT.plastic} />
      </RoundedBox>
      <instancedMesh ref={keys} args={[undefined, undefined, COLS * ROWS]} castShadow>
        <boxGeometry args={[0.024, 0.008, 0.023]} />
        <meshStandardMaterial color="#24243a" roughness={0.5} />
      </instancedMesh>
      {/* under-glow */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.0005, 0]}>
        <planeGeometry args={[0.47, 0.17]} />
        <meshBasicMaterial color={accentHex} transparent opacity={0.22} toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      {/* mouse */}
      <mesh position={[0.38, 0.017, 0.01]} scale={[0.032, 0.017, 0.052]} castShadow>
        <sphereGeometry args={[1, 24, 16]} />
        <meshStandardMaterial {...MAT.plastic} />
      </mesh>
    </group>
  );
}

function Folder() {
  const paper = useMemo(() => {
    const { ctx, tex } = canvasTexture(440, 600);
    const f = siteFonts();
    ctx.fillStyle = "#f4f1ea";
    ctx.fillRect(0, 0, 440, 600);
    ctx.fillStyle = "#1e1e2e";
    ctx.font = `38px ${f.display}`;
    ctx.fillText("Sai Pranav Yellaram", 34, 70);
    ctx.fillStyle = "#6c6f85";
    ctx.font = `13px ${f.mono}`;
    ctx.fillText("BACKEND · APPLIED AI · VADODARA", 36, 96);
    const sections = ["EXPERIENCE", "PROJECTS", "SKILLS", "EDUCATION"];
    sections.forEach((s, i) => {
      const y = 140 + i * 112;
      ctx.fillStyle = "#df8e1d";
      ctx.font = `600 13px ${f.mono}`;
      ctx.fillText(s, 36, y);
      ctx.fillStyle = "#bcc0cc";
      for (let l = 0; l < 4; l++) ctx.fillRect(36, y + 16 + l * 19, 250 + ((i * 7 + l * 13) % 5) * 26, 6);
    });
    return tex;
  }, []);
  return (
    <Station id="folder" position={[-0.4, DESK_Y, -1.86]} rotation={[0, 0.3, 0]}>
      <mesh position={[0, 0.002, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.25, 0.004, 0.33]} />
        <meshStandardMaterial color="#d2ad6e" roughness={0.85} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0.008, 0.0045, 0.004]} receiveShadow>
        <planeGeometry args={[0.215, 0.295]} />
        <meshStandardMaterial map={paper} roughness={0.9} />
      </mesh>
      {/* front cover, lifted on its spine */}
      <group position={[-0.125, 0.006, 0]} rotation-z={0.2}>
        <mesh position={[0.06, 0, 0]} castShadow>
          <boxGeometry args={[0.12, 0.003, 0.33]} />
          <meshStandardMaterial color="#c99f5e" roughness={0.85} />
        </mesh>
      </group>
      {/* pen */}
      <group position={[0.1, 0.012, 0.05]} rotation={[0, 0.5, Math.PI / 2]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.0045, 0.0045, 0.14, 12]} />
          <meshStandardMaterial color="#1b1b25" metalness={0.5} roughness={0.3} />
        </mesh>
      </group>
    </Station>
  );
}

const LAMP: Record<"base" | "elbow" | "head" | "aim", V3> = {
  base: [-0.8, DESK_Y, -2.28],
  elbow: [-0.76, DESK_Y + 0.46, -2.36],
  head: [-0.52, DESK_Y + 0.56, -2.02],
  aim: [-0.25, DESK_Y, -1.9],
};

/** Articulated desk lamp: the warm key light of the whole room. */
function Lamp() {
  const tier = useRoom((s) => s.tier);
  const light = useRef<THREE.SpotLight>(null);
  const q = useMemo(() => pointDown(LAMP.head, LAMP.aim), []);
  const target = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(...LAMP.aim);
    return o;
  }, []);
  const { base, elbow, head } = LAMP;

  return (
    <group>
      <mesh position={[base[0], base[1] + 0.01, base[2]]} castShadow receiveShadow>
        <cylinderGeometry args={[0.075, 0.085, 0.02, 32]} />
        <meshStandardMaterial {...MAT.metalDark} />
      </mesh>
      <Rod from={[base[0], base[1] + 0.02, base[2]]} to={elbow} radius={0.008} color="#3a3948" />
      <mesh position={elbow}>
        <sphereGeometry args={[0.014, 16, 12]} />
        <meshStandardMaterial {...MAT.metalDark} />
      </mesh>
      <Rod from={elbow} to={head} radius={0.007} color="#3a3948" />
      <group position={head} quaternion={q}>
        <mesh position={[0, -0.04, 0]} castShadow>
          <cylinderGeometry args={[0.03, 0.075, 0.11, 32, 1, true]} />
          <meshStandardMaterial {...MAT.metalDark} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, -0.055, 0]}>
          <sphereGeometry args={[0.026, 16, 12]} />
          <meshBasicMaterial color={[4, 2.9, 1.8]} toneMapped={false} />
        </mesh>
      </group>
      <primitive object={target} />
      <spotLight
        ref={light}
        position={head}
        target={target}
        color="#ffc488"
        intensity={7}
        angle={0.78}
        penumbra={0.75}
        distance={6}
        decay={2}
        castShadow={tier === "high"}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />
      {/* soft spill so the wall behind the lamp isn't pitch black */}
      <pointLight position={[head[0], head[1] + 0.05, head[2] - 0.1]} color="#ffb070" intensity={0.35} distance={2.4} decay={2} />
    </group>
  );
}

function Mug() {
  const { accentHex } = useTheme();
  const lathe = useMemo(() => {
    const pts = [
      [0, 0],
      [0.036, 0],
      [0.039, 0.004],
      [0.039, 0.098],
      [0.035, 0.098],
      [0.035, 0.01],
      [0, 0.01],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 40);
  }, []);
  return (
    <group position={[-0.12, DESK_Y, -2.34]} rotation-y={0.6}>
      <mesh geometry={lathe} castShadow receiveShadow>
        <meshPhysicalMaterial color={accentHex} roughness={0.25} clearcoat={0.6} />
      </mesh>
      <mesh position={[0, 0.082, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.035, 32]} />
        <meshStandardMaterial color="#2a1a10" roughness={0.2} />
      </mesh>
      <mesh position={[0.042, 0.052, 0]} rotation-z={Math.PI / 2}>
        <torusGeometry args={[0.024, 0.006, 12, 24, Math.PI]} />
        <meshPhysicalMaterial color={accentHex} roughness={0.25} clearcoat={0.6} />
      </mesh>
    </group>
  );
}

function Plant() {
  const leaves = useMemo(
    () =>
      Array.from({ length: 11 }, (_, i) => {
        const a = (i / 11) * Math.PI * 2 + (i % 2) * 0.3;
        const tilt = 0.35 + (i % 3) * 0.18;
        return { a, tilt, s: 0.85 + ((i * 7) % 5) * 0.06 };
      }),
    []
  );
  return (
    <group position={[1.22, DESK_Y, -2.37]}>
      <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.065, 0.05, 0.12, 28]} />
        <meshStandardMaterial color="#b4643f" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.118, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.06, 24]} />
        <meshStandardMaterial color="#2a1d15" roughness={1} />
      </mesh>
      {leaves.map(({ a, tilt, s }, i) => (
        <group key={i} position={[0, 0.12, 0]} rotation={[0, a, 0]}>
          <mesh rotation={[tilt, 0, 0]} position={[0, 0.09 * s, 0.035 * s]} scale={[0.026 * s, 0.11 * s, 0.009]} castShadow>
            <sphereGeometry args={[1, 16, 12]} />
            <meshStandardMaterial color={i % 3 ? "#4f7d46" : "#679b55"} roughness={0.7} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Chair() {
  const legs = Array.from({ length: 5 }, (_, i) => (i / 5) * Math.PI * 2);
  return (
    <group position={[0.62, 0, -0.66]} rotation-y={0.62}>
      {legs.map((a) => (
        <group key={a} rotation-y={a}>
          <Rod from={[0, 0.07, 0]} to={[0, 0.05, 0.3]} radius={0.016} color={MAT.metalDark.color} />
          <mesh position={[0, 0.025, 0.3]} castShadow>
            <sphereGeometry args={[0.025, 12, 10]} />
            <meshStandardMaterial {...MAT.plastic} />
          </mesh>
        </group>
      ))}
      <Rod from={[0, 0.07, 0]} to={[0, 0.44, 0]} radius={0.024} color="#3b3a4a" />
      <RoundedBox args={[0.5, 0.08, 0.48]} radius={0.035} smoothness={4} position={[0, 0.48, 0]} castShadow receiveShadow>
        <meshStandardMaterial {...MAT.fabric} />
      </RoundedBox>
      <Rod from={[0, 0.48, 0.2]} to={[0, 0.66, 0.25]} radius={0.016} color={MAT.metalDark.color} />
      <RoundedBox args={[0.46, 0.56, 0.07]} radius={0.04} smoothness={4} position={[0, 0.94, 0.27]} rotation-x={-0.12} castShadow>
        <meshStandardMaterial {...MAT.fabric} />
      </RoundedBox>
      {[-0.27, 0.27].map((x) => (
        <group key={x}>
          <Rod from={[x, 0.5, 0]} to={[x, 0.66, 0.02]} radius={0.012} color={MAT.metalDark.color} />
          <RoundedBox args={[0.05, 0.025, 0.26]} radius={0.01} position={[x, 0.67, 0.02]} castShadow>
            <meshStandardMaterial {...MAT.plastic} />
          </RoundedBox>
        </group>
      ))}
    </group>
  );
}

export default function DeskSet() {
  return (
    <group>
      <Desk />
      <Monitor />
      <Laptop />
      <Keyboard />
      <Folder />
      <Lamp />
      <Mug />
      <Plant />
      <Chair />
    </group>
  );
}
