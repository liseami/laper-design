/**
 * [INPUT]: requestAnimationFrame/setTimeout · performance.now · WebGLRenderingContext (zero DOM deps)
 * [OUTPUT]: createFractalDotsEngine(canvas) -> FractalDotsEngine | null
 * [POS]: packages/laper-design/src/effects/FractalDots/engine.ts — main-thread WebGL Newton fractal renderer
 * [PROTOCOL]: Update this header on change.
 */

export type RgbTuple = [number, number, number];

export interface FractalDotsEngine {
  resize: (width: number, height: number, dpr: number) => void;
  tint: (rgb: RgbTuple) => void;
  run: (on: boolean) => void;
  dispose: () => void;
}

export const FRACTAL_DOTS_VERTEX_SHADER = `
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = position * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

export const FRACTAL_DOTS_FRAGMENT_SHADER = `
precision highp float;
varying vec2 vUv;
uniform vec2 uSize;
uniform float uTime;
uniform vec3 uTint;

const float CELL = 6.0;

vec2 cmul(vec2 a, vec2 b) { return vec2(a.x * b.x - a.y * b.y, a.x * b.y + a.y * b.x); }
vec2 cdiv(vec2 a, vec2 b) { float d = dot(b, b); return vec2(dot(a, b), a.y * b.x - a.x * b.y) / max(d, 1e-9); }

float newton(vec2 uv, float time) {
  float rot = time * 0.03;
  float cs = cos(rot), sn = sin(rot);
  vec2 p = uv * 2.6;
  vec2 z = vec2(p.x * cs - p.y * sn, p.x * sn + p.y * cs);
  vec2 r0 = vec2(1.0, 0.0);
  vec2 r1 = vec2(-0.5, 0.8660254);
  vec2 r2 = vec2(-0.5, -0.8660254);
  float basin = 0.0;
  float steps = 26.0;
  for (int i = 0; i < 26; i++) {
    vec2 z2 = cmul(z, z);
    vec2 z3 = cmul(z2, z);
    z = z - cdiv(z3 - vec2(1.0, 0.0), 3.0 * z2);
    if (distance(z, r0) < 0.001) { basin = 0.0; steps = float(i); break; }
    if (distance(z, r1) < 0.001) { basin = 1.0; steps = float(i); break; }
    if (distance(z, r2) < 0.001) { basin = 2.0; steps = float(i); break; }
  }
  float edge = clamp(steps / 13.0, 0.0, 1.0);
  return clamp((0.30 + 0.70 * edge) * (0.70 + 0.15 * basin), 0.0, 1.0);
}

void main() {
  vec2 position = vec2(vUv.x, 1.0 - vUv.y) * uSize;
  vec2 cellIndex = floor(position / CELL);
  vec2 cellCenter = (cellIndex + 0.5) * CELL;
  vec2 uv = cellCenter / uSize - 0.5;
  float v = newton(uv, uTime);
  if (v < 0.14) discard;
  float radius = CELL * 0.5 * (0.28 + 0.62 * v);
  float d = distance(position, cellCenter);
  float coverage = 1.0 - smoothstep(radius - 0.7, radius + 0.5, d);
  if (coverage <= 0.0) discard;
  float a = coverage * (0.35 + 0.6 * v);
  vec3 rgb = uTint * (0.55 + 0.45 * v);
  gl_FragColor = vec4(rgb, a);
}
`;

const FPS = 24;
const TIME_OFFSET = 8;

type FrameHandle = number | ReturnType<typeof setTimeout>;

const scheduleFrame = (cb: (now: number) => void): FrameHandle => {
  if (typeof globalThis.requestAnimationFrame === 'function') {
    return globalThis.requestAnimationFrame(cb);
  }
  return setTimeout(() => cb(performance.now()), 1000 / FPS);
};

const cancelFrame = (handle: FrameHandle): void => {
  if (typeof globalThis.cancelAnimationFrame === 'function' && typeof handle === 'number') {
    globalThis.cancelAnimationFrame(handle);
    return;
  }
  clearTimeout(handle);
};

function compile(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

export function createFractalDotsEngine(
  canvas: HTMLCanvasElement | OffscreenCanvas,
): FractalDotsEngine | null {
  let gl: WebGLRenderingContext | null = null;
  try {
    gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: false,
      premultipliedAlpha: false,
      depth: false,
      stencil: false,
    }) as WebGLRenderingContext | null;
  } catch {
    return null;
  }
  if (!gl) return null;

  const vs = compile(gl, gl.VERTEX_SHADER, FRACTAL_DOTS_VERTEX_SHADER);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRACTAL_DOTS_FRAGMENT_SHADER);
  const program = gl.createProgram();
  if (!vs || !fs || !program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  const u = {
    size: gl.getUniformLocation(program, 'uSize'),
    time: gl.getUniformLocation(program, 'uTime'),
    tint: gl.getUniformLocation(program, 'uTint'),
  };

  let time = TIME_OFFSET;
  let sized = false;
  const draw = () => {
    if (!sized || !gl) return;
    gl.uniform1f(u.time, time);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  let frame: FrameHandle | null = null;
  let last = 0;
  let t0 = 0;
  const loop = (now: number) => {
    frame = scheduleFrame(loop);
    if (now - last < 1000 / FPS) return;
    last = now;
    time = TIME_OFFSET + (now - t0) / 1000;
    draw();
  };

  return {
    resize(width, height, dpr) {
      if (!width || !height || !gl) return;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u.size, width, height);
      sized = true;
      draw();
    },
    tint(rgb) {
      if (!gl) return;
      gl.uniform3fv(u.tint, rgb);
      draw();
    },
    run(on) {
      if (on === (frame !== null)) return;
      if (!on) {
        if (frame !== null) cancelFrame(frame);
        frame = null;
        return;
      }
      t0 = performance.now() - (time - TIME_OFFSET) * 1000;
      frame = scheduleFrame(loop);
    },
    dispose() {
      if (frame !== null) cancelFrame(frame);
      frame = null;
      try {
        gl?.getExtension('WEBGL_lose_context')?.loseContext();
      } catch {
        // Ignore context loss errors
      }
    },
  };
}
