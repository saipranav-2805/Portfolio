"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useTheme } from "@/context/theme";
import { roomAudio } from "../audio";
import { roomStore } from "../store";
import { canvasTexture, siteFonts } from "../textures";
import { MAT } from "./parts";

/**
 * Small things that say who lives here: a Madrid home jersey over the guitar, a space-time poster for the
 * Nolan / sci-fi side, a glowing reactor for the superhero side, a controller and a lo-fi speaker.
 * Everything is generic and drawn in code: no real crests, sponsor or maker logos, or film art.
 */

const DESK_Y = 0.757;
const WALL_Z = -2.487;

/* ── Real Madrid home jersey on a hanger, over the guitar ─────────────── */

// Outline of a long-sleeved shirt hanging on a hanger (metres, origin at the collar, y up).
function shirtShape() {
  const s = new THREE.Shape();
  s.moveTo(-0.075, 0.012); // left side of the neck
  s.quadraticCurveTo(-0.17, -0.005, -0.235, -0.035); // shoulder seam
  s.quadraticCurveTo(-0.3, -0.06, -0.325, -0.13); // shoulder drop into the sleeve
  s.lineTo(-0.36, -0.6); // outer sleeve
  s.quadraticCurveTo(-0.355, -0.64, -0.315, -0.645); // cuff
  s.lineTo(-0.275, -0.64);
  s.lineTo(-0.252, -0.21); // inner sleeve up to the armpit
  s.lineTo(-0.248, -0.7); // body side
  s.quadraticCurveTo(0, -0.725, 0.248, -0.7); // hem
  s.lineTo(0.252, -0.21);
  s.lineTo(0.275, -0.64);
  s.lineTo(0.315, -0.645);
  s.quadraticCurveTo(0.355, -0.64, 0.36, -0.6);
  s.lineTo(0.325, -0.13);
  s.quadraticCurveTo(0.3, -0.06, 0.235, -0.035);
  s.quadraticCurveTo(0.17, -0.005, 0.075, 0.012);
  s.quadraticCurveTo(0.04, -0.07, 0, -0.085); // V-neck
  s.quadraticCurveTo(-0.04, -0.07, -0.075, 0.012);
  return s;
}
const SHIRT = { minX: -0.37, maxX: 0.37, minY: -0.735, maxY: 0.02 };

function drawJersey(ctx: CanvasRenderingContext2D, W: number, H: number) {
  const f = siteFonts();
  const X = (x: number) => ((x - SHIRT.minX) / (SHIRT.maxX - SHIRT.minX)) * W;
  const Y = (y: number) => ((SHIRT.maxY - y) / (SHIRT.maxY - SHIRT.minY)) * H;
  const navy = "#1b2a5e";
  const teal = "#1f9fae";
  const gold = "#d4af4a";

  ctx.fillStyle = "#f6f6f2";
  ctx.fillRect(0, 0, W, H);
  // the fabric's subtle diagonal weave
  ctx.save();
  ctx.globalAlpha = 0.05;
  ctx.strokeStyle = "#9aa4b4";
  ctx.lineWidth = 6;
  for (let i = -H; i < W; i += 22) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + H, H);
    ctx.stroke();
  }
  ctx.restore();

  // shoulder trim: teal band with a navy pinline, running from the collar down the outer sleeve
  const trim = (side: 1 | -1) => {
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const path = () => {
      ctx.beginPath();
      ctx.moveTo(X(side * 0.09), Y(0.0));
      ctx.quadraticCurveTo(X(side * 0.2), Y(-0.02), X(side * 0.27), Y(-0.06));
      ctx.quadraticCurveTo(X(side * 0.31), Y(-0.1), X(side * 0.322), Y(-0.17));
    };
    path();
    ctx.strokeStyle = teal;
    ctx.lineWidth = W * 0.03;
    ctx.stroke();
    path();
    ctx.strokeStyle = navy;
    ctx.lineWidth = W * 0.006;
    ctx.stroke();
    // cuff
    ctx.fillStyle = teal;
    ctx.beginPath();
    ctx.moveTo(X(side * 0.358), Y(-0.575));
    ctx.lineTo(X(side * 0.272), Y(-0.585));
    ctx.lineTo(X(side * 0.276), Y(-0.65));
    ctx.lineTo(X(side * 0.362), Y(-0.65));
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = navy;
    ctx.fillRect(Math.min(X(side * 0.272), X(side * 0.36)), Y(-0.588), Math.abs(X(0.36) - X(0.272)), W * 0.004);
    ctx.restore();
  };
  trim(1);
  trim(-1);

  // V-neck collar: navy with a teal inner edge
  ctx.save();
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(X(-0.082), Y(0.012));
  ctx.quadraticCurveTo(X(-0.042), Y(-0.072), X(0), Y(-0.09));
  ctx.quadraticCurveTo(X(0.042), Y(-0.072), X(0.082), Y(0.012));
  ctx.strokeStyle = navy;
  ctx.lineWidth = W * 0.026;
  ctx.stroke();
  ctx.strokeStyle = teal;
  ctx.lineWidth = W * 0.008;
  ctx.stroke();
  ctx.restore();

  // generic gold crest (crown over a ring): a nod to the club, not its badge
  const cx = X(0.115);
  const cy = Y(-0.2);
  const r = W * 0.04;
  ctx.save();
  ctx.fillStyle = gold;
  ctx.strokeStyle = gold;
  ctx.lineWidth = W * 0.007;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.8, cy - r * 1.05);
  ctx.lineTo(cx - r * 0.8, cy - r * 1.7);
  ctx.lineTo(cx - r * 0.4, cy - r * 1.35);
  ctx.lineTo(cx, cy - r * 1.85);
  ctx.lineTo(cx + r * 0.4, cy - r * 1.35);
  ctx.lineTo(cx + r * 0.8, cy - r * 1.7);
  ctx.lineTo(cx + r * 0.8, cy - r * 1.05);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = navy;
  ctx.font = `700 ${Math.round(r * 1.05)}px ${f.display}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("M", cx, cy + r * 0.05);
  ctx.restore();

  // chest text where a sponsor would sit
  ctx.save();
  ctx.fillStyle = navy;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `italic 600 ${Math.round(W * 0.058)}px ${f.display}`;
  ctx.fillText("Hala", X(0), Y(-0.315));
  ctx.font = `800 ${Math.round(W * 0.075)}px ${f.sans}`;
  ctx.fillText("MADRID", X(0), Y(-0.385));
  ctx.restore();

  // soft vertical folds from hanging
  const folds = [-0.17, -0.06, 0.05, 0.16];
  folds.forEach((fx, i) => {
    const g = ctx.createLinearGradient(X(fx - 0.03), 0, X(fx + 0.03), 0);
    g.addColorStop(0, "rgba(30,40,70,0)");
    g.addColorStop(0.5, `rgba(30,40,70,${0.05 + (i % 2) * 0.03})`);
    g.addColorStop(1, "rgba(30,40,70,0)");
    ctx.fillStyle = g;
    ctx.fillRect(X(fx - 0.03), Y(-0.24), X(fx + 0.03) - X(fx - 0.03), H);
  });
  // a little shade under the arms and at the hem
  const hem = ctx.createLinearGradient(0, Y(-0.62), 0, H);
  hem.addColorStop(0, "rgba(20,25,45,0)");
  hem.addColorStop(1, "rgba(20,25,45,0.12)");
  ctx.fillStyle = hem;
  ctx.fillRect(0, Y(-0.62), W, H);
}

function Jersey() {
  const { geo, tex } = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(shirtShape(), {
      depth: 0.008,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.005,
      bevelSegments: 3,
      curveSegments: 18,
    });
    // map every vertex's x/y onto the canvas, so the print lines up with the outline
    const pos = g.attributes.position as THREE.BufferAttribute;
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      uv.setXY(
        i,
        (pos.getX(i) - SHIRT.minX) / (SHIRT.maxX - SHIRT.minX),
        (pos.getY(i) - SHIRT.minY) / (SHIRT.maxY - SHIRT.minY),
      );
    }
    uv.needsUpdate = true;
    g.computeVertexNormals();
    const W = 1024;
    const H = Math.round((W * (SHIRT.maxY - SHIRT.minY)) / (SHIRT.maxX - SHIRT.minX));
    const { ctx, tex } = canvasTexture(W, H);
    drawJersey(ctx, W, H);
    return { geo: g, tex };
  }, []);

  const swing = useRef<THREE.Group>(null);
  const push = useRef(0);
  useFrame(({ clock }, dt) => {
    if (!swing.current) return;
    push.current = THREE.MathUtils.damp(push.current, 0, 1.6, dt);
    const t = clock.elapsedTime;
    swing.current.rotation.z = Math.sin(t * 0.7) * 0.006 + Math.sin(t * 3.1) * push.current * 0.05;
  });

  const hookY = 0.09;
  return (
    <group position={[1.98, 1.74, WALL_Z + 0.006]} scale={0.8}>
      {/* wall peg */}
      <mesh position={[0, hookY + 0.012, 0.012]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.008, 0.01, 0.028, 16]} />
        <meshStandardMaterial color="#b8b2a6" metalness={0.85} roughness={0.3} />
      </mesh>
      <group
        ref={swing}
        position={[0, hookY, 0.03]}
        onClick={(e) => {
          e.stopPropagation();
          push.current = 1;
          roomAudio.blip(true);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => (document.body.style.cursor = "")}
      >
        {/* hook */}
        <mesh position={[0, -0.012, 0]} rotation-z={Math.PI * 0.1}>
          <torusGeometry args={[0.018, 0.0022, 8, 24, Math.PI * 1.4]} />
          <meshStandardMaterial color="#c9c4b8" metalness={0.9} roughness={0.25} />
        </mesh>
        <mesh position={[0, -0.05, 0]}>
          <cylinderGeometry args={[0.0022, 0.0022, 0.04, 8]} />
          <meshStandardMaterial color="#c9c4b8" metalness={0.9} roughness={0.25} />
        </mesh>
        {/* wooden hanger arms, sitting just inside the shoulders */}
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.11, -0.095, -0.004]} rotation-z={side * -0.26}>
            <boxGeometry args={[0.235, 0.016, 0.02]} />
            <meshStandardMaterial color="#8a5a32" roughness={0.55} />
          </mesh>
        ))}
        <mesh geometry={geo} position={[0, -hookY, -0.012]} rotation-x={-0.035} castShadow receiveShadow>
          {/* a faint self-light from its own print keeps the white reading white under the room's warm lamps */}
          <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={0.14} roughness={0.82} />
        </mesh>
      </group>
    </group>
  );
}

/* ── space-time poster: a lensed black hole drawn by a shader ───────────── */

const holeFrag = /* glsl */ `
  uniform float uTime;
  uniform vec3 uTint;
  varying vec2 vUv;
  float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  void main() {
    vec2 p = (vUv - vec2(0.5, 0.56)) * vec2(1.0, 1.4) * 2.0;
    vec3 col = vec3(0.012, 0.012, 0.02);
    // stars
    vec2 g = floor(vUv * 160.0);
    float s = step(0.99, hash(g)) * hash(g + 3.1);
    col += s * 0.7;
    float r = length(p);
    float ang = atan(p.y, p.x);
    // lensed image of the far side of the disk, arching over and under the shadow
    float hr = (r - 0.43) / 0.035; // squared by hand: pow() of a negative base is undefined (NaN)
    float halo = exp(-hr * hr) * (0.9 + 0.3 * sin(ang * 3.0 - uTime * 0.6));
    halo *= mix(0.45, 1.0, smoothstep(-0.3, 0.4, p.y));
    // thin, tilted accretion disk in front
    vec2 dp = vec2(p.x, p.y / 0.17);
    float dr = length(dp);
    float da = atan(dp.y, dp.x);
    float streak = 0.65 + 0.35 * sin(da * 14.0 + dr * 22.0 - uTime * 1.4);
    float disk = smoothstep(0.38, 0.55, dr) * (1.0 - smoothstep(0.75, 1.55, dr)) * streak;
    disk *= 1.0 + 0.6 * (-p.x); // the approaching side is brighter
    float shadow = 1.0 - smoothstep(0.31, 0.34, r);
    vec3 hot = mix(vec3(1.0, 0.5, 0.18), vec3(1.0, 0.93, 0.8), smoothstep(0.0, 1.2, disk + halo));
    hot = mix(hot, uTint, 0.18);
    col += hot * halo * 1.3;
    col *= 1.0 - shadow;
    float front = step(p.y, 0.0) + step(0.32, r);
    col += hot * disk * clamp(front, 0.0, 1.0) * 1.1;
    col += hot * 0.05 * exp(-r * 2.2);
    gl_FragColor = vec4(col, 1.0);
  }
`;
const holeVert = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

function SpacetimePoster() {
  const { accentHex } = useTheme();
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uTint: { value: new THREE.Color() } }), []);
  const caption = useMemo(() => {
    const { ctx, tex } = canvasTexture(512, 96);
    const f = siteFonts();
    ctx.fillStyle = "#08080d";
    ctx.fillRect(0, 0, 512, 96);
    ctx.fillStyle = "#efe6d8";
    ctx.textAlign = "center";
    ctx.font = `600 34px ${f.mono}`;
    ctx.fillText("E V E N T   H O R I Z O N", 256, 46);
    ctx.globalAlpha = 0.55;
    ctx.font = `20px ${f.mono}`;
    ctx.fillText("time runs differently here", 256, 78);
    return tex;
  }, []);

  useFrame((_, dt) => {
    if (!mat.current) return;
    mat.current.uniforms.uTime.value += dt;
    (mat.current.uniforms.uTint.value as THREE.Color).set(accentHex);
  });

  const W = 0.46;
  const H = 0.62;
  return (
    <group position={[-0.72, 1.82, WALL_Z + 0.012]}>
      <mesh position-z={-0.006} castShadow>
        <boxGeometry args={[W + 0.04, H + 0.12, 0.012]} />
        <meshStandardMaterial color="#111118" roughness={0.5} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.04, 0.002]}>
        <planeGeometry args={[W, H - 0.04]} />
        <shaderMaterial ref={mat} uniforms={uniforms} vertexShader={holeVert} fragmentShader={holeFrag} toneMapped={false} />
      </mesh>
      <mesh position={[0, -H / 2 + 0.005, 0.002]}>
        <planeGeometry args={[W, 0.086]} />
        <meshBasicMaterial map={caption} toneMapped={false} />
      </mesh>
    </group>
  );
}

/* ── glowing reactor on the shelf, for the superhero films ─────────────── */

function Reactor() {
  const { palette } = useTheme();
  const core = useRef<THREE.MeshBasicMaterial>(null);
  const ring = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    core.current?.color.set("#bfefff").multiplyScalar(1.6 + Math.sin(t * 2.2) * 0.25);
    if (ring.current) ring.current.rotation.z = t * 0.25;
  });
  return (
    <group position={[-1.28, 1.535 + 0.07, -2.33]}>
      {/* stand */}
      <mesh position={[0, -0.05, 0]} castShadow>
        <cylinderGeometry args={[0.035, 0.045, 0.03, 24]} />
        <meshStandardMaterial {...MAT.metalDark} />
      </mesh>
      <mesh position={[0, -0.025, -0.01]} rotation-x={0.2}>
        <boxGeometry args={[0.012, 0.05, 0.012]} />
        <meshStandardMaterial {...MAT.metalDark} />
      </mesh>
      <group position={[0, 0.03, 0]} rotation-x={-0.12}>
        <mesh>
          <cylinderGeometry args={[0.058, 0.058, 0.02, 40]} />
          <meshStandardMaterial color="#9aa0b4" metalness={0.9} roughness={0.25} />
        </mesh>
        <group rotation-x={Math.PI / 2} position-y={0}>
          <group ref={ring} position-z={-0.011}>
            {Array.from({ length: 10 }, (_, i) => {
              const a = (i / 10) * Math.PI * 2;
              return (
                <mesh key={i} position={[Math.cos(a) * 0.04, Math.sin(a) * 0.04, 0]} rotation-z={a}>
                  <boxGeometry args={[0.014, 0.008, 0.004]} />
                  <meshBasicMaterial color={palette.sky} toneMapped={false} />
                </mesh>
              );
            })}
          </group>
          <mesh position-z={-0.0115}>
            <ringGeometry args={[0.046, 0.052, 48]} />
            <meshBasicMaterial color={palette.sky} toneMapped={false} />
          </mesh>
          <mesh position-z={-0.012}>
            <circleGeometry args={[0.022, 32]} />
            <meshBasicMaterial ref={core} color="#bfefff" toneMapped={false} />
          </mesh>
        </group>
        <pointLight position={[0, 0, 0.08]} color={palette.sky} intensity={0.25} distance={0.7} decay={2} />
      </group>
    </group>
  );
}

/* ── controller on the desk: buzzes when tapped ────────────────────────── */

function Controller() {
  const { palette, accentHex } = useTheme();
  const g = useRef<THREE.Group>(null);
  const buzzAt = useRef(-10);
  useFrame(() => {
    if (!g.current) return;
    const age = performance.now() / 1000 - buzzAt.current;
    const a = age < 0.45 ? (1 - age / 0.45) * 0.004 : 0;
    g.current.position.x = Math.sin(age * 140) * a;
    g.current.rotation.y = Math.sin(age * 120) * a * 6;
  });
  const shell = "#1c1c26";
  return (
    <group position={[-0.08, DESK_Y, -1.74]} rotation-y={0.28}>
      <group
        ref={g}
        onClick={(e) => {
          e.stopPropagation();
          buzzAt.current = performance.now() / 1000;
          roomAudio.blip(true);
        }}
      >
        <RoundedBox args={[0.13, 0.026, 0.07]} radius={0.012} smoothness={4} position={[0, 0.02, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={shell} roughness={0.55} />
        </RoundedBox>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.055, 0.016, 0.03]} rotation={[0.35, 0, s * 0.35]} castShadow>
            <capsuleGeometry args={[0.019, 0.04, 6, 14]} />
            <meshStandardMaterial color={shell} roughness={0.55} />
          </mesh>
        ))}
        {/* thumbsticks */}
        {[
          [-0.035, -0.01],
          [0.022, 0.016],
        ].map(([x, z], i) => (
          <group key={i} position={[x, 0.035, z]}>
            <mesh>
              <cylinderGeometry args={[0.009, 0.011, 0.01, 18]} />
              <meshStandardMaterial color="#0d0d13" roughness={0.8} />
            </mesh>
            <mesh position-y={0.006}>
              <cylinderGeometry args={[0.012, 0.012, 0.003, 18]} />
              <meshStandardMaterial color="#2a2a36" roughness={0.9} />
            </mesh>
          </group>
        ))}
        {/* d-pad */}
        <group position={[-0.022, 0.034, 0.016]}>
          <mesh>
            <boxGeometry args={[0.018, 0.004, 0.006]} />
            <meshStandardMaterial color="#0d0d13" />
          </mesh>
          <mesh>
            <boxGeometry args={[0.006, 0.004, 0.018]} />
            <meshStandardMaterial color="#0d0d13" />
          </mesh>
        </group>
        {/* face buttons */}
        {[
          [0.04, -0.018, palette.green],
          [0.05, -0.008, palette.red],
          [0.03, -0.008, palette.blue],
          [0.04, 0.002, palette.yellow],
        ].map(([x, z, c], i) => (
          <mesh key={i} position={[x as number, 0.034, z as number]}>
            <cylinderGeometry args={[0.0045, 0.0045, 0.004, 12]} />
            <meshStandardMaterial color={c as string} emissive={c as string} emissiveIntensity={0.25} roughness={0.4} />
          </mesh>
        ))}
        {/* light bar */}
        <mesh position={[0, 0.0335, -0.03]}>
          <boxGeometry args={[0.04, 0.002, 0.004]} />
          <meshBasicMaterial color={accentHex} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

/* ── desk speaker: click to play lo-fi; the cone and light follow the music ── */

function Speaker() {
  const { palette, accentHex } = useTheme();
  const cone = useRef<THREE.Mesh>(null);
  const led = useRef<THREE.MeshBasicMaterial>(null);
  const smooth = useRef(0);
  useFrame(() => {
    const lv = roomAudio.level();
    smooth.current += (lv - smooth.current) * 0.35;
    if (cone.current) cone.current.position.z = 0.051 + smooth.current * 0.004;
    if (led.current) {
      led.current.color.set(roomStore.get().sound ? accentHex : palette.overlay0);
      led.current.color.multiplyScalar(roomStore.get().sound ? 1 + smooth.current * 2 : 0.6);
    }
  });
  return (
    <group
      position={[0.93, DESK_Y, -2.34]}
      rotation-y={-0.25}
      onClick={(e) => {
        e.stopPropagation();
        roomStore.set((s) => ({ sound: !s.sound }));
      }}
    >
      <RoundedBox args={[0.11, 0.17, 0.1]} radius={0.01} smoothness={4} position={[0, 0.085, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#2a2232" roughness={0.6} />
      </RoundedBox>
      {/* woofer */}
      <mesh position={[0, 0.07, 0.0505]}>
        <ringGeometry args={[0.032, 0.04, 36]} />
        <meshStandardMaterial color="#14141c" roughness={0.7} />
      </mesh>
      <mesh ref={cone} position={[0, 0.07, 0.051]}>
        <circleGeometry args={[0.032, 36]} />
        <meshStandardMaterial color="#1e1e28" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.07, 0.0525]}>
        <circleGeometry args={[0.01, 20]} />
        <meshStandardMaterial {...MAT.aluminium} />
      </mesh>
      {/* tweeter */}
      <mesh position={[0, 0.137, 0.0505]}>
        <circleGeometry args={[0.014, 24]} />
        <meshStandardMaterial color="#14141c" roughness={0.5} />
      </mesh>
      <mesh position={[0.04, 0.016, 0.0505]}>
        <circleGeometry args={[0.0035, 12]} />
        <meshBasicMaterial ref={led} color={palette.overlay0} toneMapped={false} />
      </mesh>
    </group>
  );
}

export default function Personality() {
  return (
    <>
      <Jersey />
      <SpacetimePoster />
      <Reactor />
      <Controller />
      <Speaker />
    </>
  );
}
