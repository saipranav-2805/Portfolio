"use client";

import { RoundedBox } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";
import { useTheme } from "@/context/theme";
import { canvasTexture, certTexture, siteFonts } from "../textures";
import { MAT } from "./parts";
import Station from "./Station";

const X = -1.8;
const Z = -2.37;
const LOW = 1.52;
const HIGH = 2.1;
const BOARD = { w: 1.3, t: 0.03, d: 0.26 };

function Board({ y }: { y: number }) {
  return (
    <group position={[X, y, Z]}>
      <RoundedBox args={[BOARD.w, BOARD.t, BOARD.d]} radius={0.006} castShadow receiveShadow>
        <meshStandardMaterial color="#4a3324" roughness={0.6} />
      </RoundedBox>
      {/* warm LED strip under the front lip, lighting the wall and the shelf below */}
      <mesh position={[0, -BOARD.t / 2 - 0.0045, BOARD.d / 2 - 0.03]}>
        <boxGeometry args={[BOARD.w - 0.08, 0.004, 0.012]} />
        <meshBasicMaterial color={[2.2, 1.5, 0.9]} toneMapped={false} />
      </mesh>
      <rectAreaLight position={[0, -BOARD.t / 2 - 0.006, BOARD.d / 2 - 0.03]} rotation-x={-Math.PI / 2} width={BOARD.w - 0.08} height={0.03} intensity={9} color="#ffc58f" />
      {[-0.48, 0.48].map((x) => (
        <mesh key={x} position={[x, -0.05, -0.08]} castShadow>
          <boxGeometry args={[0.02, 0.1, 0.1]} />
          <meshStandardMaterial {...MAT.metalDark} />
        </mesh>
      ))}
    </group>
  );
}

function Cert({ x, title, sub, accent }: { x: number; title: string; sub: string; accent: string }) {
  const tex = useMemo(() => certTexture(title, sub, accent), [title, sub, accent]);
  return (
    <group position={[x, HIGH + BOARD.t / 2 + 0.118, Z - 0.03]} rotation-x={-0.14}>
      <RoundedBox args={[0.32, 0.24, 0.022]} radius={0.006} castShadow>
        <meshStandardMaterial color="#1a1a22" roughness={0.4} metalness={0.3} />
      </RoundedBox>
      <mesh position={[0, 0, 0.0115]}>
        <planeGeometry args={[0.28, 0.2]} />
        <meshStandardMaterial map={tex} roughness={0.35} />
      </mesh>
    </group>
  );
}

/** "250+" LeetCode trophy: a gold lathe cup on a plaque base. */
function Trophy() {
  const cup = useMemo(() => {
    const pts = [
      [0, 0],
      [0.045, 0],
      [0.045, 0.012],
      [0.012, 0.02],
      [0.009, 0.07],
      [0.02, 0.085],
      [0.05, 0.11],
      [0.058, 0.17],
      [0.053, 0.17],
      [0.045, 0.115],
      [0, 0.1],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 48);
  }, []);
  const plaque = useMemo(() => {
    const { ctx, tex } = canvasTexture(256, 96);
    const f = siteFonts();
    ctx.fillStyle = "#1b1b24";
    ctx.fillRect(0, 0, 256, 96);
    ctx.fillStyle = "#e9c46a";
    ctx.textAlign = "center";
    ctx.font = `italic 52px ${f.display}`;
    ctx.fillText("250+", 128, 56);
    ctx.font = `14px ${f.mono}`;
    ctx.fillText("LEETCODE · DSA", 128, 82);
    return tex;
  }, []);
  return (
    <group position={[X + 0.5, HIGH + BOARD.t / 2, Z]}>
      <mesh position={[0, 0.03, 0]} castShadow>
        <boxGeometry args={[0.13, 0.06, 0.1]} />
        <meshStandardMaterial color="#1b1b24" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.03, 0.0505]}>
        <planeGeometry args={[0.12, 0.045]} />
        <meshStandardMaterial map={plaque} roughness={0.4} />
      </mesh>
      <mesh geometry={cup} position={[0, 0.06, 0]} castShadow>
        <meshStandardMaterial color="#e2b25a" metalness={1} roughness={0.22} side={THREE.DoubleSide} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.062, 0.195, 0]} rotation-z={s * 0.3}>
          <torusGeometry args={[0.024, 0.004, 10, 24, Math.PI]} />
          <meshStandardMaterial color="#e2b25a" metalness={1} roughness={0.22} />
        </mesh>
      ))}
    </group>
  );
}

function Books() {
  const { palette } = useTheme();
  const books = useMemo(() => {
    const cols = [palette.mauve, palette.blue, palette.green, palette.peach, palette.red, palette.teal, palette.lavender];
    let x = -0.6;
    return cols.map((c, i) => {
      const w = 0.03 + ((i * 7) % 3) * 0.008;
      const h = 0.2 + ((i * 5) % 4) * 0.018;
      const b = { x: x + w / 2, w, h, c: new THREE.Color(c).multiplyScalar(0.55), lean: i === cols.length - 1 ? 0.28 : 0 };
      x += w + 0.004 + (b.lean ? 0.04 : 0);
      return b;
    });
  }, [palette]);
  return (
    <group position={[X, LOW + BOARD.t / 2, Z]}>
      {books.map((b, i) => (
        <mesh key={i} position={[b.x, b.h / 2, 0]} rotation-z={-b.lean} castShadow receiveShadow>
          <boxGeometry args={[b.w, b.h, 0.17]} />
          <meshStandardMaterial color={b.c} roughness={0.75} />
        </mesh>
      ))}
    </group>
  );
}

export default function Shelf() {
  const { accentHex } = useTheme();
  return (
    <Station id="shelf">
      <Board y={HIGH} />
      <Board y={LOW} />
      <Cert x={X - 0.42} title="Oracle · Java" sub="Certified Foundations Associate" accent={accentHex} />
      <Cert x={X - 0.06} title="AWS Skill Badge" sub="Cloud Architecting" accent={accentHex} />
      <Trophy />
      <Books />
    </Station>
  );
}
