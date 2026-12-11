"use client";

import { Sparkles } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useTheme } from "@/context/theme";
import { istHours, skyAt } from "../sky";
import { useRoom } from "../store";
import { canvasTexture } from "../textures";
import { WINDOW } from "./Shell";
import Station from "./Station";

const HASH = /* glsl */ `
  float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
`;

/* ── sky outside: time-of-day gradient, stars, and a two-layer skyline with lit windows ── */
const skyShader = {
  vertex: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragment: /* glsl */ `
    varying vec2 vUv;
    uniform vec3 uTop; uniform vec3 uBottom; uniform float uStars; uniform float uCity; uniform float uTime;
    ${HASH}
    float skyline(float x, float seed, float base, float amp, float width) {
      float id = floor(x * width);
      return base + h21(vec2(id, seed)) * amp;
    }
    void main() {
      vec2 uv = vUv;
      vec3 col = mix(uBottom, uTop, smoothstep(0.05, 0.95, uv.y));
      // stars
      vec2 sv = uv * vec2(90.0, 60.0);
      vec2 id = floor(sv);
      float r = h21(id);
      float star = step(0.986, r) * smoothstep(0.45, 0.0, length(fract(sv) - 0.5)) * (0.55 + 0.45 * sin(uTime * 1.7 + r * 50.0));
      col += star * uStars * smoothstep(0.38, 0.7, uv.y);
      // moon
      float moon = smoothstep(0.035, 0.03, length((uv - vec2(0.7, 0.8)) * vec2(1.6, 1.0)));
      col = mix(col, vec3(0.93, 0.93, 0.86), moon * uStars);
      // far skyline (hazy)
      float far = skyline(uv.x, 3.0, 0.16, 0.12, 34.0);
      col = mix(col, mix(uBottom, uTop, 0.4) * 0.55, step(uv.y, far) * 0.85);
      // near skyline with windows
      float near = skyline(uv.x, 7.0, 0.07, 0.17, 16.0);
      if (uv.y < near) {
        vec3 b = uBottom * 0.12 + vec3(0.012, 0.012, 0.02);
        vec2 w = vec2(uv.x * 16.0 * 7.0, uv.y * 110.0);
        vec2 wid = floor(w);
        float lit = step(0.7, h21(wid + 3.1)) * step(0.3, fract(w.x)) * step(0.35, fract(w.y));
        float flick = 0.75 + 0.25 * sin(uTime * 0.5 + h21(wid) * 20.0);
        col = b + lit * flick * vec3(1.0, 0.78, 0.48) * uCity * 0.9;
      }
      gl_FragColor = vec4(col, 1.0);
      #include <colorspace_fragment>
    }
  `,
};

/* ── rain on the glass: sliding drops with trails plus static beads ── */
const rainShader = {
  vertex: skyShader.vertex,
  fragment: /* glsl */ `
    varying vec2 vUv;
    uniform float uTime; uniform vec3 uTint;
    ${HASH}
    float layer(vec2 uv, float t, float scale) {
      vec2 g = uv * vec2(scale, scale * 0.55);
      vec2 id = floor(g);
      vec2 f = fract(g) - 0.5;
      float n = h21(id);
      float y = fract(-t * (0.12 + n * 0.3) + n) - 0.5;
      float x = (n - 0.5) * 0.6 + sin(y * 12.0 + n * 6.0) * 0.04;
      vec2 d = (f - vec2(x, y)) * vec2(1.0, 0.75);
      float drop = smoothstep(0.075, 0.035, length(d));
      float trail = smoothstep(0.03, 0.0, abs(f.x - x)) * step(y, f.y) * smoothstep(0.5, 0.0, f.y - y) * 0.45;
      return drop + trail * step(0.35, n);
    }
    void main() {
      float t = uTime;
      float r = layer(vUv, t, 9.0) + layer(vUv + 0.37, t * 1.2, 15.0) * 0.7;
      vec2 bead = vUv * vec2(70.0, 60.0);
      r += step(0.95, h21(floor(bead))) * smoothstep(0.3, 0.1, length(fract(bead) - 0.5)) * 0.3;
      // drops darken and cool what's behind them, with a faint rim of light
      float alpha = clamp(r, 0.0, 1.0) * 0.32 + 0.03;
      gl_FragColor = vec4(uTint * (0.38 + r * 0.32), alpha);
      #include <colorspace_fragment>
    }
  `,
};

/* ── volumetric-looking shaft of window light ── */
const shaftShader = {
  vertex: skyShader.vertex,
  fragment: /* glsl */ `
    varying vec2 vUv;
    uniform vec3 uColor; uniform float uStrength;
    void main() {
      float f = fract(vUv.x * 4.0);
      float edge = smoothstep(0.0, 0.5, f) * smoothstep(1.0, 0.5, f);
      float along = smoothstep(0.0, 0.85, vUv.y);
      gl_FragColor = vec4(uColor * edge * along * uStrength, 1.0);
    }
  `,
};

const OUT_X = -3.1;

function Frame() {
  const { z, y, w, h } = WINDOW;
  const wood = { color: "#1c1b26", roughness: 0.55, metalness: 0.2 };
  const d = 0.12;
  const bars: [number, number, number, number, number, number][] = [
    [-3.04, y + h / 2 - 0.025, z, d, 0.05, w],
    [-3.04, y - h / 2 + 0.025, z, d, 0.05, w],
    [-3.04, y, z - w / 2 + 0.025, d, h, 0.05],
    [-3.04, y, z + w / 2 - 0.025, d, h, 0.05],
    [-3.04, y, z, 0.05, h, 0.03],
    [-3.04, y + 0.05, z, 0.05, 0.03, w],
  ];
  return (
    <group>
      {bars.map(([px, py, pz, sx, sy, sz], i) => (
        <mesh key={i} position={[px, py, pz]} castShadow>
          <boxGeometry args={[sx, sy, sz]} />
          <meshStandardMaterial {...wood} />
        </mesh>
      ))}
      {/* sill */}
      <mesh position={[-2.94, y - h / 2 - 0.02, z]} castShadow receiveShadow>
        <boxGeometry args={[0.2, 0.04, w + 0.16]} />
        <meshStandardMaterial color="#d9d4e6" roughness={0.4} />
      </mesh>
    </group>
  );
}

/** Wall clock showing the real time in Vadodara. */
function Clock() {
  const { accentHex } = useTheme();
  const hour = useRef<THREE.Group>(null);
  const minute = useRef<THREE.Group>(null);
  const second = useRef<THREE.Group>(null);
  const face = useMemo(() => {
    const { ctx, tex } = canvasTexture(512, 512);
    ctx.fillStyle = "#f2efe8";
    ctx.beginPath();
    ctx.arc(256, 256, 256, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const major = i % 5 === 0;
      ctx.strokeStyle = major ? "#1e1e2e" : "#9ca0b0";
      ctx.lineWidth = major ? 10 : 3;
      ctx.beginPath();
      ctx.moveTo(256 + Math.sin(a) * (major ? 190 : 214), 256 - Math.cos(a) * (major ? 190 : 214));
      ctx.lineTo(256 + Math.sin(a) * 232, 256 - Math.cos(a) * 232);
      ctx.stroke();
    }
    ctx.fillStyle = "#6c6f85";
    ctx.textAlign = "center";
    ctx.font = "600 26px ui-monospace, monospace";
    ctx.fillText("IST", 256, 350);
    return tex;
  }, []);

  useFrame(() => {
    const h = istHours();
    const s = (h * 3600) % 60;
    const m = (h * 60) % 60;
    if (hour.current) hour.current.rotation.z = -((h % 12) / 12) * Math.PI * 2;
    if (minute.current) minute.current.rotation.z = -(m / 60) * Math.PI * 2;
    if (second.current) second.current.rotation.z = -(Math.floor(s) / 60) * Math.PI * 2;
  });

  const hand = (len: number, width: number, color: string) => (
    <mesh position={[0, len / 2 - 0.015, 0]}>
      <boxGeometry args={[width, len, 0.004]} />
      <meshStandardMaterial color={color} roughness={0.4} metalness={0.3} />
    </mesh>
  );

  return (
    <group position={[-2.985, 2.1, 0.62]} rotation-y={Math.PI / 2}>
      <mesh rotation-x={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.19, 0.19, 0.035, 64]} />
        <meshStandardMaterial color="#1c1b26" roughness={0.35} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.018]}>
        <circleGeometry args={[0.172, 64]} />
        <meshStandardMaterial map={face} roughness={0.5} />
      </mesh>
      <group position={[0, 0, 0.022]}>
        <group ref={hour}>{hand(0.1, 0.012, "#1e1e2e")}</group>
        <group ref={minute} position-z={0.003}>
          {hand(0.145, 0.008, "#1e1e2e")}
        </group>
        <group ref={second} position-z={0.006}>
          {hand(0.155, 0.003, accentHex)}
        </group>
        <mesh position-z={0.009}>
          <circleGeometry args={[0.009, 20]} />
          <meshStandardMaterial color={accentHex} />
        </mesh>
      </group>
    </group>
  );
}

export default function WindowClock() {
  const tier = useRoom((s) => s.tier);
  const sky = useRef<THREE.ShaderMaterial>(null);
  const rain = useRef<THREE.ShaderMaterial>(null);
  const shaft = useRef<THREE.ShaderMaterial>(null);
  const light = useRef<THREE.SpotLight>(null);
  const { z, y, w, h } = WINDOW;

  const uniforms = useMemo(
    () => ({
      sky: { uTop: { value: new THREE.Color() }, uBottom: { value: new THREE.Color() }, uStars: { value: 0 }, uCity: { value: 0 }, uTime: { value: 0 } },
      rain: { uTime: { value: 0 }, uTint: { value: new THREE.Color("#b9c6ee") } },
      shaft: { uColor: { value: new THREE.Color() }, uStrength: { value: 0.06 } },
    }),
    []
  );

  const target = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(-1.2, 0, -0.15);
    return o;
  }, []);

  // light shaft: a 4-sided frustum from the window to the floor patch it lights
  const shaftGeo = useMemo(() => {
    const top = new THREE.Vector3(-3.0, y, z);
    const bottom = new THREE.Vector3(-1.35, 0.02, -0.2);
    const len = top.distanceTo(bottom);
    const g = new THREE.CylinderGeometry(0.85, 1.25, len, 4, 1, true, Math.PI / 4);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), top.clone().sub(bottom).normalize()));
    g.translate(...bottom.clone().add(top).multiplyScalar(0.5).toArray());
    return g;
  }, [y, z]);

  const lastSky = useRef(-1);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const su = sky.current?.uniforms;
    const ru = rain.current?.uniforms;
    const hu = shaft.current?.uniforms;
    if (!su || !ru || !hu) return;
    su.uTime.value = t;
    ru.uTime.value = t;
    if (Math.floor(t) !== lastSky.current) {
      lastSky.current = Math.floor(t);
      const s = skyAt(istHours());
      su.uTop.value.setRGB(...s.top, THREE.SRGBColorSpace);
      su.uBottom.value.setRGB(...s.bottom, THREE.SRGBColorSpace);
      su.uStars.value = s.stars;
      su.uCity.value = s.city;
      hu.uColor.value.setRGB(...s.light, THREE.SRGBColorSpace);
      hu.uStrength.value = 0.018 + s.intensity * 0.0035;
      if (light.current) {
        light.current.color.setRGB(...s.light, THREE.SRGBColorSpace);
        light.current.intensity = s.intensity * 2.2;
      }
    }
  });

  return (
    <group>
      {/* outside: the sky sits well behind the glass for real parallax */}
      <mesh position={[OUT_X - 1.4, y + 0.2, z]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[4.6, 2.3]} />
        <shaderMaterial ref={sky} uniforms={uniforms.sky} vertexShader={skyShader.vertex} fragmentShader={skyShader.fragment} />
      </mesh>

      <Station id="window">
        <Frame />
        <mesh position={[-3.03, y, z]} rotation-y={Math.PI / 2}>
          <planeGeometry args={[w - 0.04, h - 0.04]} />
          <shaderMaterial ref={rain} uniforms={uniforms.rain} vertexShader={rainShader.vertex} fragmentShader={rainShader.fragment} transparent depthWrite={false} />
        </mesh>
        <Clock />
      </Station>

      <primitive object={target} />
      <spotLight
        ref={light}
        position={[OUT_X - 1.1, y + 1.0, z + 0.1]}
        target={target}
        angle={0.5}
        penumbra={0.55}
        distance={9}
        decay={2}
        castShadow={tier === "high"}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0003}
        shadow-normalBias={0.02}
      />
      <mesh geometry={shaftGeo} renderOrder={2}>
        <shaderMaterial
          ref={shaft}
          uniforms={uniforms.shaft}
          vertexShader={shaftShader.vertex}
          fragmentShader={shaftShader.fragment}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>
      <Sparkles count={tier === "high" ? 45 : 20} scale={[1.6, 1.5, 1.2]} position={[-2.1, 1.1, -0.35]} size={0.8} speed={0.15} opacity={0.28} color="#d7defc" noise={0.4} />
    </group>
  );
}
