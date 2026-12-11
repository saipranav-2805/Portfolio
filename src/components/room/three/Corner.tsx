"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { roomAudio } from "../audio";
import { roomStore, useRoom } from "../store";
import { canvasTexture } from "../textures";
import { Rod } from "./parts";
import Station from "./Station";

/* ── guitar ──────────────────────────────────────────────────────────── */

const BODY_H = 0.56;
const DEPTH = 0.09;

function bodyShape() {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(0.14, 0, 0.205, 0.08, 0.195, 0.18);
  s.bezierCurveTo(0.188, 0.25, 0.118, 0.262, 0.118, 0.3);
  s.bezierCurveTo(0.118, 0.34, 0.158, 0.36, 0.15, 0.43);
  s.bezierCurveTo(0.142, 0.52, 0.062, BODY_H, 0, BODY_H);
  s.bezierCurveTo(-0.062, BODY_H, -0.142, 0.52, -0.15, 0.43);
  s.bezierCurveTo(-0.158, 0.36, -0.118, 0.34, -0.118, 0.3);
  s.bezierCurveTo(-0.118, 0.262, -0.188, 0.25, -0.195, 0.18);
  s.bezierCurveTo(-0.205, 0.08, -0.14, 0, 0, 0);
  const hole = new THREE.Path();
  hole.absarc(0, 0.34, 0.046, 0, Math.PI * 2, false);
  return { s, hole };
}

function Guitar() {
  const strum = useRoom((s) => s.strum);
  const strings = useRef<THREE.Group>(null);
  const strumAt = useRef(-10);

  const { body, top, topTex } = useMemo(() => {
    const { s, hole } = bodyShape();
    const body = new THREE.ExtrudeGeometry(s, { depth: DEPTH, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 3, curveSegments: 40 });
    const topShape = s.clone();
    topShape.holes.push(hole);
    const top = new THREE.ShapeGeometry(topShape, 40);
    // remap UVs from shape space (metres) into 0..1 so the sunburst texture fits the body
    const uv = top.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + 0.2) / 0.4, uv.getY(i) / BODY_H);
    const { ctx, tex } = canvasTexture(256, 360);
    const g = ctx.createRadialGradient(128, 200, 10, 128, 200, 210);
    g.addColorStop(0, "#f0b765");
    g.addColorStop(0.45, "#c9782f");
    g.addColorStop(0.78, "#6b2e12");
    g.addColorStop(1, "#1d0c06");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 360);
    ctx.globalAlpha = 0.08;
    for (let x = 0; x < 256; x += 3) {
      ctx.fillStyle = x % 2 ? "#000" : "#fff";
      ctx.fillRect(x, 0, 1, 360);
    }
    return { body, top, topTex: tex };
  }, []);

  useEffect(() => {
    if (!strum) return;
    strumAt.current = performance.now() / 1000;
    roomAudio.strum();
  }, [strum]);

  useFrame(({ clock }) => {
    const age = performance.now() / 1000 - strumAt.current;
    const amp = age < 3 ? Math.exp(-age * 2.2) * 0.0028 : 0;
    strings.current?.children.forEach((c, i) => {
      c.position.x = c.userData.x + Math.sin(clock.elapsedTime * (70 + i * 9)) * amp;
    });
  });

  const neckLen = 0.45;
  const frontZ = DEPTH + 0.006;
  const stringXs = [-0.0165, -0.01, -0.0033, 0.0033, 0.01, 0.0165];

  return (
    <group
      onClick={() => {
        if (roomStore.get().focused === "corner") roomStore.set((s) => ({ strum: s.strum + 1 }));
      }}
    >
      <mesh geometry={body} castShadow receiveShadow>
        <meshStandardMaterial color="#3a1a0c" roughness={0.38} metalness={0.05} />
      </mesh>
      <mesh geometry={top} position-z={frontZ + 0.0008}>
        <meshPhysicalMaterial map={topTex} roughness={0.25} clearcoat={1} clearcoatRoughness={0.15} />
      </mesh>
      {/* sound-hole interior + rosette */}
      <mesh position={[0, 0.34, frontZ - 0.02]}>
        <circleGeometry args={[0.046, 32]} />
        <meshBasicMaterial color="#050302" />
      </mesh>
      <mesh position={[0, 0.34, frontZ + 0.0012]}>
        <ringGeometry args={[0.05, 0.058, 48]} />
        <meshStandardMaterial color="#e8dcc0" roughness={0.4} />
      </mesh>
      {/* bridge */}
      <mesh position={[0, 0.13, frontZ + 0.004]} castShadow>
        <boxGeometry args={[0.1, 0.018, 0.008]} />
        <meshStandardMaterial color="#160b06" roughness={0.4} />
      </mesh>
      {/* neck, fretboard, frets */}
      <mesh position={[0, BODY_H + neckLen / 2 - 0.02, DEPTH * 0.62]} castShadow>
        <boxGeometry args={[0.048, neckLen, 0.026]} />
        <meshStandardMaterial color="#5a2f16" roughness={0.45} />
      </mesh>
      <mesh position={[0, BODY_H + neckLen / 2 - 0.05, DEPTH * 0.62 + 0.0145]}>
        <boxGeometry args={[0.05, neckLen + 0.06, 0.004]} />
        <meshStandardMaterial color="#1b0f0a" roughness={0.55} />
      </mesh>
      {Array.from({ length: 12 }, (_, i) => (
        <mesh key={i} position={[0, BODY_H + 0.4 - Math.pow(i / 12, 0.8) * 0.42, DEPTH * 0.62 + 0.017]}>
          <boxGeometry args={[0.05, 0.0018, 0.0016]} />
          <meshStandardMaterial color="#c9c9d6" metalness={1} roughness={0.25} />
        </mesh>
      ))}
      {/* headstock + tuners */}
      <group position={[0, BODY_H + neckLen + 0.06, DEPTH * 0.62 - 0.01]} rotation-x={-0.22}>
        <mesh castShadow>
          <boxGeometry args={[0.072, 0.16, 0.02]} />
          <meshStandardMaterial color="#2b130a" roughness={0.4} />
        </mesh>
        {[-1, 1].flatMap((side) =>
          [0, 1, 2].map((k) => (
            <mesh key={`${side}${k}`} position={[side * 0.05, -0.045 + k * 0.045, 0]} rotation-z={Math.PI / 2}>
              <cylinderGeometry args={[0.006, 0.006, 0.03, 10]} />
              <meshStandardMaterial color="#d6d6e2" metalness={1} roughness={0.2} />
            </mesh>
          ))
        )}
      </group>
      {/* strings: bridge → nut, nudged sideways when strummed */}
      <group ref={strings}>
        {stringXs.map((x, i) => (
          <mesh key={i} position={[x, 0.13 + (BODY_H + neckLen - 0.13) / 2, frontZ + 0.009]} userData={{ x }}>
            <boxGeometry args={[0.0011 + i * 0.00018, BODY_H + neckLen - 0.13, 0.0011]} />
            <meshStandardMaterial color="#e6e2d6" metalness={1} roughness={0.25} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function Stand() {
  const c = "#1b1b24";
  return (
    <group>
      <Rod from={[-0.16, 0.01, 0.1]} to={[0, 0.48, -0.08]} radius={0.008} color={c} />
      <Rod from={[0.16, 0.01, 0.1]} to={[0, 0.48, -0.08]} radius={0.008} color={c} />
      <Rod from={[0, 0.01, -0.25]} to={[0, 0.48, -0.08]} radius={0.008} color={c} />
      <Rod from={[-0.13, 0.1, 0.08]} to={[0.13, 0.1, 0.08]} radius={0.012} color={c} />
    </group>
  );
}

function CornerLight() {
  const target = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(0, 0.45, 0);
    return o;
  }, []);
  return (
    <>
      <primitive object={target} />
      <spotLight position={[0.15, 2.3, 0.75]} target={target} angle={0.5} penumbra={0.9} intensity={9} distance={4} decay={2} color="#ffbe86" />
    </>
  );
}

/* ── football: icosphere whose 12 original vertices become black pentagons ── */

function Football() {
  const bounce = useRoom((s) => s.bounce);
  const ball = useRef<THREE.Group>(null);
  const kickAt = useRef(-10);
  const R = 0.11;

  const geo = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, 1).toNonIndexed();
    const corners = new THREE.IcosahedronGeometry(1, 0);
    const cp = corners.attributes.position as THREE.BufferAttribute;
    const dirs = Array.from({ length: cp.count }, (_, i) => new THREE.Vector3().fromBufferAttribute(cp, i).normalize());
    const pos = g.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const v = new THREE.Vector3();
    for (let f = 0; f < pos.count; f += 3) {
      let black = false;
      for (let k = 0; k < 3; k++) {
        v.fromBufferAttribute(pos, f + k).normalize();
        if (dirs.some((d) => d.dot(v) > 0.999)) black = true;
      }
      const c = black ? 0.05 : 0.92;
      for (let k = 0; k < 3; k++) colors.set([c, c, c * 0.98], (f + k) * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, []);

  useEffect(() => {
    if (!bounce) return;
    kickAt.current = performance.now() / 1000;
    roomAudio.bounce();
  }, [bounce]);

  useFrame((_, dt) => {
    if (!ball.current) return;
    const age = performance.now() / 1000 - kickAt.current;
    const hop = age < 2 ? Math.abs(Math.sin(age * 7.5)) * 0.32 * Math.exp(-age * 2.6) : 0;
    ball.current.position.y = R + hop;
    if (age < 2) ball.current.rotation.z -= dt * 6 * Math.exp(-age * 1.5);
  });

  return (
    <group
      ref={ball}
      position={[-0.42, R, 0.42]}
      onClick={() => {
        if (roomStore.get().focused === "corner") roomStore.set((s) => ({ bounce: s.bounce + 1 }));
      }}
    >
      <mesh geometry={geo} scale={R} castShadow receiveShadow>
        <meshStandardMaterial vertexColors flatShading roughness={0.45} />
      </mesh>
    </group>
  );
}

export default function Corner() {
  return (
    <Station id="corner" position={[1.98, 0, -1.95]} rotation={[0, -0.4, 0]}>
      {/* a warm picture light from above so the guitar reads in the dark corner */}
      <CornerLight />
      <Stand />
      <group position={[0, 0.1, 0.02]} rotation-x={-0.17} scale={0.9}>
        <Guitar />
      </group>
      <Football />
    </Station>
  );
}
