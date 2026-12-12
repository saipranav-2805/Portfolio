/**
 * Small WebGL2 stable-fluids solver (advection → vorticity → pressure projection)
 * that renders coloured "ink" over a flat background colour.
 * Framework-free: the React wrapper (InkCanvas) owns the loop and the input.
 */

type RGB = [number, number, number];

const BASE_VERT = `#version 300 es
precision highp float;
in vec2 aPosition;
out vec2 vUv; out vec2 vL; out vec2 vR; out vec2 vT; out vec2 vB;
uniform vec2 texelSize;
void main(){
  vUv = aPosition * 0.5 + 0.5;
  vL = vUv - vec2(texelSize.x, 0.0);
  vR = vUv + vec2(texelSize.x, 0.0);
  vT = vUv + vec2(0.0, texelSize.y);
  vB = vUv - vec2(0.0, texelSize.y);
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const HEADER = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv; in vec2 vL; in vec2 vR; in vec2 vT; in vec2 vB;
out vec4 fragColor;
`;

const CLEAR = `${HEADER}
uniform sampler2D uTexture; uniform float value;
void main(){ fragColor = value * texture(uTexture, vUv); }`;

const SPLAT = `${HEADER}
uniform sampler2D uTarget; uniform float aspectRatio; uniform vec3 color; uniform vec2 point; uniform float radius;
void main(){
  vec2 p = vUv - point; p.x *= aspectRatio;
  vec3 s = exp(-dot(p, p) / radius) * color;
  fragColor = vec4(texture(uTarget, vUv).xyz + s, 1.0);
}`;

const ADVECT = `${HEADER}
uniform sampler2D uVelocity; uniform sampler2D uSource; uniform vec2 velTexel; uniform float dt; uniform float dissipation;
void main(){
  vec2 coord = vUv - dt * texture(uVelocity, vUv).xy * velTexel;
  fragColor = texture(uSource, coord) / (1.0 + dissipation * dt);
}`;

const DIVERGENCE = `${HEADER}
uniform sampler2D uVelocity;
void main(){
  float L = texture(uVelocity, vL).x; float R = texture(uVelocity, vR).x;
  float T = texture(uVelocity, vT).y; float B = texture(uVelocity, vB).y;
  vec2 C = texture(uVelocity, vUv).xy;
  if (vL.x < 0.0) L = -C.x; if (vR.x > 1.0) R = -C.x;
  if (vT.y > 1.0) T = -C.y; if (vB.y < 0.0) B = -C.y;
  fragColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
}`;

const CURL = `${HEADER}
uniform sampler2D uVelocity;
void main(){
  float L = texture(uVelocity, vL).y; float R = texture(uVelocity, vR).y;
  float T = texture(uVelocity, vT).x; float B = texture(uVelocity, vB).x;
  fragColor = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
}`;

const VORTICITY = `${HEADER}
uniform sampler2D uVelocity; uniform sampler2D uCurl; uniform float curl; uniform float dt;
void main(){
  float L = texture(uCurl, vL).x; float R = texture(uCurl, vR).x;
  float T = texture(uCurl, vT).x; float B = texture(uCurl, vB).x;
  float C = texture(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= curl * C; force.y *= -1.0;
  vec2 vel = texture(uVelocity, vUv).xy + force * dt;
  fragColor = vec4(clamp(vel, -1000.0, 1000.0), 0.0, 1.0);
}`;

const PRESSURE = `${HEADER}
uniform sampler2D uPressure; uniform sampler2D uDivergence;
void main(){
  float L = texture(uPressure, vL).x; float R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x; float B = texture(uPressure, vB).x;
  float div = texture(uDivergence, vUv).x;
  fragColor = vec4((L + R + B + T - div) * 0.25, 0.0, 0.0, 1.0);
}`;

const GRADIENT = `${HEADER}
uniform sampler2D uPressure; uniform sampler2D uVelocity;
void main(){
  float L = texture(uPressure, vL).x; float R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x; float B = texture(uPressure, vB).x;
  vec2 vel = texture(uVelocity, vUv).xy - vec2(R - L, T - B);
  fragColor = vec4(vel, 0.0, 1.0);
}`;

/* Display: ink is lit with a fake normal from the dye gradient, blended over the
   theme background, then dithered with film grain so gradients never band. */
const DISPLAY = `${HEADER}
uniform sampler2D uTexture; uniform vec3 uBg; uniform float uStrength; uniform float uTime; uniform float uLight;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec3 c = texture(uTexture, vUv).rgb;
  float dx = length(texture(uTexture, vR).rgb) - length(texture(uTexture, vL).rgb);
  float dy = length(texture(uTexture, vT).rgb) - length(texture(uTexture, vB).rgb);
  vec3 n = normalize(vec3(dx, dy, 0.18));
  float shade = clamp(dot(n, normalize(vec3(-0.45, 0.6, 1.0))), 0.0, 1.0);
  float m = max(c.r, max(c.g, c.b));
  float a = smoothstep(0.0, 1.2, clamp(m, 0.0, 1.0)) * uStrength;
  vec3 hue = c / max(m, 0.0001);
  vec3 ink = hue * mix(0.9, 1.05, shade);
  // light flavours: ink reads as pigment on paper, so darken toward the hue instead of glowing
  ink = mix(ink, hue * 0.82, uLight);
  vec3 col = mix(uBg, ink, a);
  col += (hash(gl_FragCoord.xy + fract(uTime) * 91.7) - 0.5) * 0.045;
  fragColor = vec4(col, 1.0);
}`;

type Program = { program: WebGLProgram; uniforms: Record<string, WebGLUniformLocation> };
type FBO = { texture: WebGLTexture; fbo: WebGLFramebuffer; width: number; height: number; texel: [number, number]; attach: (id: number) => number };
type DoubleFBO = { width: number; height: number; texel: [number, number]; read: FBO; write: FBO; swap: () => void };

export type FluidConfig = {
  simRes: number;
  dyeRes: number;
  densityDissipation: number;
  velocityDissipation: number;
  pressure: number;
  pressureIterations: number;
  curl: number;
  splatRadius: number;
};

export const DEFAULT_FLUID: FluidConfig = {
  simRes: 128,
  dyeRes: 1024,
  densityDissipation: 0.55,
  velocityDissipation: 0.6,
  pressure: 0.8,
  pressureIterations: 20,
  curl: 26,
  splatRadius: 0.2,
};

export type Fluid = {
  step: (dt: number) => void;
  render: (time: number) => void;
  splat: (x: number, y: number, dx: number, dy: number, color: RGB, radiusScale?: number) => void;
  setBackground: (bg: RGB, light: boolean) => void;
  resize: () => void;
  destroy: () => void;
};

export function createFluid(canvas: HTMLCanvasElement, cfg: FluidConfig = DEFAULT_FLUID): Fluid | null {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false });
  if (!gl) return null;
  if (!gl.getExtension("EXT_color_buffer_float")) return null;

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
    return s;
  };
  const vert = compile(gl.VERTEX_SHADER, BASE_VERT);
  const makeProgram = (frag: string): Program => {
    const program = gl.createProgram()!;
    gl.attachShader(program, vert);
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, frag));
    gl.bindAttribLocation(program, 0, "aPosition");
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "link");
    const uniforms: Record<string, WebGLUniformLocation> = {};
    const n = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
    for (let i = 0; i < n; i++) {
      const name = gl.getActiveUniform(program, i)!.name;
      uniforms[name] = gl.getUniformLocation(program, name)!;
    }
    return { program, uniforms };
  };

  let programs: Record<string, Program>;
  try {
    programs = {
      clear: makeProgram(CLEAR),
      splat: makeProgram(SPLAT),
      advect: makeProgram(ADVECT),
      divergence: makeProgram(DIVERGENCE),
      curl: makeProgram(CURL),
      vorticity: makeProgram(VORTICITY),
      pressure: makeProgram(PRESSURE),
      gradient: makeProgram(GRADIENT),
      display: makeProgram(DISPLAY),
    };
  } catch (e) {
    console.warn("[ink] shader setup failed, falling back to static background", e);
    return null;
  }

  // Fullscreen quad
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(0);

  const blit = (target: FBO | null) => {
    if (target) {
      gl.viewport(0, 0, target.width, target.height);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
    } else {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
  };

  const createFBO = (w: number, h: number, internal: number, format: number): FBO => {
    gl.activeTexture(gl.TEXTURE0);
    const texture = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, gl.HALF_FLOAT, null);
    const fbo = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return {
      texture, fbo, width: w, height: h, texel: [1 / w, 1 / h],
      attach(id) {
        gl.activeTexture(gl.TEXTURE0 + id);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        return id;
      },
    };
  };
  const createDouble = (w: number, h: number, internal: number, format: number): DoubleFBO => {
    let a = createFBO(w, h, internal, format);
    let b = createFBO(w, h, internal, format);
    return {
      width: w, height: h, texel: [1 / w, 1 / h],
      get read() { return a; },
      get write() { return b; },
      swap() { const t = a; a = b; b = t; },
    } as DoubleFBO;
  };

  const resolution = (res: number) => {
    let aspect = gl.drawingBufferWidth / gl.drawingBufferHeight;
    if (aspect < 1) aspect = 1 / aspect;
    const min = Math.round(res);
    const max = Math.round(res * aspect);
    return gl.drawingBufferWidth > gl.drawingBufferHeight ? { w: max, h: min } : { w: min, h: max };
  };

  let dye: DoubleFBO, velocity: DoubleFBO, pressure: DoubleFBO, divergence: FBO, curl: FBO;
  const allocate = () => {
    const sim = resolution(cfg.simRes);
    const dyeR = resolution(cfg.dyeRes);
    dye = createDouble(dyeR.w, dyeR.h, gl.RGBA16F, gl.RGBA);
    velocity = createDouble(sim.w, sim.h, gl.RG16F, gl.RG);
    pressure = createDouble(sim.w, sim.h, gl.R16F, gl.RED);
    divergence = createFBO(sim.w, sim.h, gl.R16F, gl.RED);
    curl = createFBO(sim.w, sim.h, gl.R16F, gl.RED);
  };

  const sizeCanvas = () => {
    const dpr = 1; // the ink is soft and blurry by nature: extra pixels cost GPU time and add nothing visible
    const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      return true;
    }
    return false;
  };
  sizeCanvas();
  allocate();

  let bg: RGB = [0.12, 0.12, 0.18];
  let light = 0;

  const bind = (p: Program) => { gl.useProgram(p.program); return p.uniforms; };

  const step = (dt: number) => {
    gl.disable(gl.BLEND);
    const texel = velocity.texel;

    let u = bind(programs.curl);
    gl.uniform2f(u.texelSize, ...texel);
    gl.uniform1i(u.uVelocity, velocity.read.attach(0));
    blit(curl);

    u = bind(programs.vorticity);
    gl.uniform2f(u.texelSize, ...texel);
    gl.uniform1i(u.uVelocity, velocity.read.attach(0));
    gl.uniform1i(u.uCurl, curl.attach(1));
    gl.uniform1f(u.curl, cfg.curl);
    gl.uniform1f(u.dt, dt);
    blit(velocity.write);
    velocity.swap();

    u = bind(programs.divergence);
    gl.uniform2f(u.texelSize, ...texel);
    gl.uniform1i(u.uVelocity, velocity.read.attach(0));
    blit(divergence);

    u = bind(programs.clear);
    gl.uniform1i(u.uTexture, pressure.read.attach(0));
    gl.uniform1f(u.value, cfg.pressure);
    blit(pressure.write);
    pressure.swap();

    u = bind(programs.pressure);
    gl.uniform2f(u.texelSize, ...texel);
    gl.uniform1i(u.uDivergence, divergence.attach(0));
    for (let i = 0; i < cfg.pressureIterations; i++) {
      gl.uniform1i(u.uPressure, pressure.read.attach(1));
      blit(pressure.write);
      pressure.swap();
    }

    u = bind(programs.gradient);
    gl.uniform2f(u.texelSize, ...texel);
    gl.uniform1i(u.uPressure, pressure.read.attach(0));
    gl.uniform1i(u.uVelocity, velocity.read.attach(1));
    blit(velocity.write);
    velocity.swap();

    u = bind(programs.advect);
    gl.uniform2f(u.texelSize, ...texel);
    gl.uniform2f(u.velTexel, ...texel);
    const vId = velocity.read.attach(0);
    gl.uniform1i(u.uVelocity, vId);
    gl.uniform1i(u.uSource, vId);
    gl.uniform1f(u.dt, dt);
    gl.uniform1f(u.dissipation, cfg.velocityDissipation);
    blit(velocity.write);
    velocity.swap();

    gl.uniform2f(u.texelSize, ...dye.texel);
    gl.uniform1i(u.uVelocity, velocity.read.attach(0));
    gl.uniform1i(u.uSource, dye.read.attach(1));
    gl.uniform1f(u.dissipation, cfg.densityDissipation);
    blit(dye.write);
    dye.swap();
  };

  const render = (time: number) => {
    const u = bind(programs.display);
    gl.uniform2f(u.texelSize, ...dye.texel);
    gl.uniform1i(u.uTexture, dye.read.attach(0));
    gl.uniform3f(u.uBg, ...bg);
    gl.uniform1f(u.uStrength, light ? 0.62 : 0.9);
    gl.uniform1f(u.uLight, light);
    gl.uniform1f(u.uTime, time);
    blit(null);
  };

  const splatInto = (target: DoubleFBO, x: number, y: number, value: RGB, radius: number) => {
    const u = bind(programs.splat);
    gl.uniform2f(u.texelSize, ...target.texel);
    gl.uniform1i(u.uTarget, target.read.attach(0));
    gl.uniform1f(u.aspectRatio, canvas.width / canvas.height);
    gl.uniform2f(u.point, x, y);
    gl.uniform3f(u.color, ...value);
    gl.uniform1f(u.radius, radius);
    blit(target.write);
    target.swap();
  };

  /** x, y in 0..1 (origin bottom-left); dx, dy in sim units; color 0..1-ish */
  const splat = (x: number, y: number, dx: number, dy: number, color: RGB, radiusScale = 1) => {
    const aspect = canvas.width / canvas.height;
    let r = (cfg.splatRadius / 100) * radiusScale;
    if (aspect > 1) r *= aspect;
    splatInto(velocity, x, y, [dx, dy, 0], r);
    splatInto(dye, x, y, color, r);
  };

  return {
    step,
    render,
    splat,
    setBackground(next, isLight) {
      bg = next;
      light = isLight ? 1 : 0;
    },
    resize() {
      if (sizeCanvas()) allocate();
    },
    destroy() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

export function hexToRgb(hex: string): RGB {
  const n = parseInt(hex.replace("#", ""), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
