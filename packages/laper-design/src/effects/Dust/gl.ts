/**
 * [INPUT]: ../../motion (DUST) · browser WebGL2 transform feedback & requestAnimationFrame
 * [OUTPUT]: DUST_MAX_ITEMS · DustPiece · DustBatch · dustBatch · DustStage · dustSupported · dustMaxTexture
 * [POS]: packages/laper-design/src/effects/Dust/gl.ts — singleton WebGL2 transform-feedback particle engine
 * [PROTOCOL]: Update this header on change.
 */

import { DUST } from '../../motion';

export const DUST_MAX_ITEMS = 16;

export interface DustPiece {
  rect: { x: number; y: number; w: number; h: number };
  atlas: { x: number; y: number; w: number; h: number };
}

export interface DustBatch {
  atlas: HTMLCanvasElement | OffscreenCanvas | null;
  atlasW: number;
  atlasH: number;
  scale: number;
  rects: Float32Array;
  texes: Float32Array;
  grids: Float32Array;
  items: number;
  count: number;
  tile: number;
  sign: number;
  sink: { x: number; y: number; radius: number } | null;
  end: number;
  seed: number;
  phase: number;
  reset: boolean;
  current: number;
  gl?: {
    texture: WebGLTexture;
    buffers: [WebGLBuffer, WebGLBuffer];
    arrays: [WebGLVertexArrayObject, WebGLVertexArrayObject];
  };
}

function lowTier(): boolean {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & { deviceMemory?: number };
  return (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4;
}

const END = DUST.sweepSeconds + DUST.lifetimeMax / DUST.timeScale;
const SINK_END = DUST.sweepSeconds + DUST.sinkSeconds;

export function dustBatch(
  atlas: HTMLCanvasElement | OffscreenCanvas,
  scale: number,
  pieces: DustPiece[],
  sign: number,
  sink: DustBatch['sink'] = null,
): DustBatch {
  const cap = lowTier() ? DUST.maxParticlesLow : DUST.maxParticles;
  const area = pieces.reduce((s, p) => s + p.rect.w * p.rect.h, 0);
  const pitch = Math.max(DUST.pitch, Math.sqrt(area / cap));
  const rects = new Float32Array(DUST_MAX_ITEMS * 4);
  const texes = new Float32Array(DUST_MAX_ITEMS * 4);
  const grids = new Float32Array(DUST_MAX_ITEMS * 4);
  let first = 0;
  let tile = 0;
  pieces.slice(0, DUST_MAX_ITEMS).forEach(({ rect, atlas: a }, i) => {
    const cols = Math.max(1, Math.floor(rect.w / pitch));
    const rows = Math.max(1, Math.floor(rect.h / pitch));
    tile = Math.max(tile, rect.w / cols, rect.h / rows);
    rects.set([rect.x, rect.y, rect.w, rect.h], i * 4);
    texes.set(
      [a.x / atlas.width, a.y / atlas.height, a.w / atlas.width, a.h / atlas.height],
      i * 4,
    );
    grids.set([cols, rows, first, 0], i * 4);
    first += cols * rows;
  });
  return {
    atlas,
    atlasW: atlas.width,
    atlasH: atlas.height,
    scale,
    rects,
    texes,
    grids,
    items: Math.min(pieces.length, DUST_MAX_ITEMS),
    count: first,
    tile,
    sign,
    sink,
    end: sink ? SINK_END : END,
    seed: (Math.random() * 0x7fffffff) | 0,
    phase: 0,
    reset: true,
    current: 0,
  };
}

const VERTEX = `#version 300 es
precision highp float;
precision highp int;
layout(location = 0) in vec2 aUV;
layout(location = 1) in vec2 aPos;
layout(location = 2) in vec2 aVel;
layout(location = 3) in vec2 aMeta;
out vec2 vUV;
out vec2 vPos;
out vec2 vVel;
out vec2 vMeta;
out vec2 fUV;
out float fAlpha;
uniform float uReset;
uniform float uStep;
uniform float uFraction;
uniform vec2 uViewport;
uniform vec4 uMotion;
uniform vec4 uLife;
uniform vec4 uSprite;
uniform vec2 uHalf;
uniform vec4 uRect[${DUST_MAX_ITEMS}];
uniform vec4 uTex[${DUST_MAX_ITEMS}];
uniform vec4 uGrid[${DUST_MAX_ITEMS}];
uniform int uItems;
uniform uint uSeed;
uniform vec4 uSink;
uniform vec2 uOmega;

uint hash(uint v) {
  uint state = v * 747796405u + 2891336453u;
  uint word = ((state >> ((state >> 28u) + 4u)) ^ state) * 277803737u;
  return (word >> 22u) ^ word;
}
float unit(inout uint s) {
  s = hash(s);
  return float(s) * (1.0 / 4294967296.0);
}

void main() {
  vec2 uv = aUV;
  vec2 pos = aPos;
  vec2 vel = aVel;
  vec2 meta = aMeta;
  if (uReset > 0.5) {
    float id = float(gl_VertexID);
    int item = 0;
    for (int i = 1; i < ${DUST_MAX_ITEMS}; i++) {
      if (i < uItems && id >= uGrid[i].z) item = i;
    }
    vec4 g = uGrid[item];
    float local = id - g.z;
    vec2 cell = vec2(mod(local, g.x), floor(local / g.x));
    uv = uTex[item].xy + cell / g.xy * uTex[item].zw;
    pos = uRect[item].xy + cell / g.xy * uRect[item].zw;
    uint s = hash(uint(gl_VertexID) ^ uSeed);
    float direction = unit(s) * 6.28318530718;
    float speed = mix(uMotion.x, uMotion.y, unit(s)) * uMotion.z;
    vel = vec2(cos(direction), sin(direction)) * speed;
    meta = vec2(mix(uLife.x, uLife.y, unit(s)), cell.x / g.x);
  }
  float w = uLife.w;
  float lift = 1.0 - clamp(meta.y - mix(-w, 1.0, uFraction), 0.0, w) / w;
  if (uSink.w > 0.5) {
    uint so = hash(uint(gl_VertexID) ^ uSeed ^ 2654435769u);
    float omega = mix(uOmega.x, uOmega.y, float(hash(so)) * (1.0 / 4294967296.0));
    float dt = uStep * lift;
    vel += ((uSink.xy - pos) * (omega * omega) - vel * (2.0 * omega)) * dt;
    pos += vel * dt;
    if (length(uSink.xy - pos) < uSink.z) meta.x = max(0.0, min(meta.x, uLife.z) - dt * 4.0);
    else meta.x = max(meta.x, uLife.z);
  } else {
    pos += vel * (uStep * lift);
    vel.y -= uMotion.w * uStep * lift;
    meta.x = max(0.0, meta.x - uStep * lift);
  }
  vUV = uv;
  vPos = pos;
  vVel = vel;
  vMeta = meta;

  fAlpha = min(meta.x, uLife.z) / uLife.z;
  fUV = uv - uHalf;
  if (fAlpha <= 0.0) {
    gl_Position = vec4(2.0, 2.0, 0.0, 1.0);
    gl_PointSize = 1.0;
    return;
  }
  vec2 center = pos + vec2(uSprite.x * 0.5);
  gl_Position = vec4(center.x / uViewport.x * 2.0 - 1.0, 1.0 - center.y / uViewport.y * 2.0, 0.0, 1.0);
  gl_PointSize = uSprite.y;
}
`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 fUV;
in float fAlpha;
uniform sampler2D uTexture;
uniform vec4 uSprite;
out vec4 color;
void main() {
  if (fAlpha <= 0.0) discard;
  color = texture(uTexture, fUV + gl_PointCoord * uSprite.zw) * fAlpha;
}
`;

const UNIFORMS = [
  'uReset',
  'uStep',
  'uFraction',
  'uViewport',
  'uMotion',
  'uLife',
  'uSprite',
  'uHalf',
  'uRect',
  'uTex',
  'uGrid',
  'uItems',
  'uSeed',
  'uSink',
  'uOmega',
  'uTexture',
] as const;
type Uniform = (typeof UNIFORMS)[number];

const STRIDE = 32;

interface Engine {
  canvas: HTMLCanvasElement;
  gl: WebGL2RenderingContext;
  u: Record<Uniform, WebGLUniformLocation | null>;
  maxTexture: number;
  maxPoint: number;
}

let engine: Engine | null | undefined;

function compile(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

function boot(): Engine | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  let gl: WebGL2RenderingContext | null = null;
  try {
    gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: false,
    });
  } catch {
    return null;
  }
  if (!gl) return null;
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.transformFeedbackVaryings(program, ['vUV', 'vPos', 'vVel', 'vMeta'], gl.INTERLEAVED_ATTRIBS);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const u = Object.fromEntries(
    UNIFORMS.map((n) => [n, gl.getUniformLocation(program, n)]),
  ) as Engine['u'];
  gl.uniform1i(u.uTexture, 0);
  gl.uniform4f(u.uLife, DUST.lifetimeMin, DUST.lifetimeMax, DUST.fade, DUST.sweepWindow);
  gl.uniform2f(u.uOmega, DUST.sinkOmegaMin, DUST.sinkOmegaMax);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const point = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE) as Float32Array;
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'absolute',
    inset: '0',
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
  });
  const built: Engine = {
    canvas,
    gl,
    u,
    maxTexture: gl.getParameter(gl.MAX_TEXTURE_SIZE) as number,
    maxPoint: point?.[1] ?? 64,
  };
  canvas.addEventListener('webglcontextlost', () => lost(built), { once: true });
  return built;
}

function lost(dead: Engine): void {
  if (engine === dead) engine = undefined;
  DustStage.release(dead);
}

function theEngine(): Engine | null {
  if (engine === undefined) engine = boot();
  return engine;
}

export function dustSupported(): boolean {
  return theEngine() !== null;
}

export function dustMaxTexture(): number {
  return theEngine()?.maxTexture ?? 4096;
}

let holder: DustStage | null = null;

export class DustStage {
  private batches: DustBatch[] = [];
  private undrawn: DustBatch[] = [];
  private last = -1;
  private raf = 0;
  private frames = 0;
  private worst = 0;
  private began = 0;
  onFrame: ((drawn: DustBatch[]) => void) | null = null;
  onFinished: ((undrawn: DustBatch[]) => void) | null = null;

  private constructor(
    private readonly e: Engine,
    private readonly layer: HTMLElement,
  ) {}

  static claim(layer: HTMLElement): DustStage | null {
    const e = theEngine();
    if (!e) return null;
    if (holder && !holder.layer.isConnected) holder.stop();
    if (holder) return holder.layer === layer ? holder : null;
    holder = new DustStage(e, layer);
    layer.prepend(e.canvas);
    return holder;
  }

  static release(e: Engine): void {
    if (holder?.e === e) holder.stop();
  }

  enqueue(batch: DustBatch): void {
    this.batches.push(batch);
    if (!this.raf) this.raf = requestAnimationFrame(this.frame);
  }

  private frame = (now: number): void => {
    this.raf = 0;
    let dt = this.last < 0 ? 0 : (now - this.last) / 1000;
    if (this.last >= 0) this.worst = Math.max(this.worst, dt);
    else this.began = performance.now();
    if (this.last >= 0 && (dt <= 0.001 || dt >= 0.2)) dt = 1 / 60;
    this.last = now;
    this.frames++;
    for (const b of this.batches) b.phase += dt;
    for (const b of this.batches.filter((b) => b.phase >= b.end)) {
      if (b.reset) this.undrawn.push(b);
      this.free(b);
    }
    this.batches = this.batches.filter((b) => b.phase < b.end);
    const drawn = this.draw(dt * DUST.timeScale);
    this.onFrame?.(drawn);
    if (this.batches.length) this.raf = requestAnimationFrame(this.frame);
    else this.finish();
  };

  private draw(step: number): DustBatch[] {
    const { gl, u, canvas } = this.e;
    const dpr = window.devicePixelRatio || 1;
    const cssW = this.layer.clientWidth;
    const cssH = this.layer.clientHeight;
    const w = Math.max(1, Math.round(cssW * dpr));
    const h = Math.max(1, Math.round(cssH * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(u.uViewport, Math.max(1, cssW), Math.max(1, cssH));
    const drawn: DustBatch[] = [];
    for (const b of this.batches) {
      if (b.reset) this.upload(b);
      if (!b.gl) continue;
      const point = Math.min(this.e.maxPoint, b.tile * dpr + 1);
      const atlasPerDevice = b.scale / dpr;
      gl.uniform1f(u.uReset, b.reset ? 1 : 0);
      gl.uniform1f(u.uStep, step);
      gl.uniform1f(u.uFraction, Math.min(b.phase, DUST.sweepSeconds) / DUST.sweepSeconds);
      gl.uniform4f(u.uMotion, DUST.speedMin, DUST.speedMax, DUST.speedScale, DUST.gravity * b.sign);
      gl.uniform4f(u.uSink, b.sink?.x ?? 0, b.sink?.y ?? 0, b.sink?.radius ?? 0, b.sink ? 1 : 0);
      gl.uniform4f(
        u.uSprite,
        b.tile,
        point,
        (point * atlasPerDevice) / b.atlasW,
        (point * atlasPerDevice) / b.atlasH,
      );
      gl.uniform2f(u.uHalf, (0.5 * atlasPerDevice) / b.atlasW, (0.5 * atlasPerDevice) / b.atlasH);
      if (b.reset) {
        gl.uniform4fv(u.uRect, b.rects);
        gl.uniform4fv(u.uTex, b.texes);
        gl.uniform4fv(u.uGrid, b.grids);
        gl.uniform1i(u.uItems, b.items);
        gl.uniform1ui(u.uSeed, b.seed >>> 0);
      }
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, b.gl.texture);
      gl.bindVertexArray(b.gl.arrays[b.current]!);
      gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, b.gl.buffers[1 - b.current]!);
      gl.beginTransformFeedback(gl.POINTS);
      gl.drawArrays(gl.POINTS, 0, b.count);
      gl.endTransformFeedback();
      gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, null);
      b.current = 1 - b.current;
      b.reset = false;
      drawn.push(b);
    }
    gl.bindVertexArray(null);
    return drawn;
  }

  private upload(b: DustBatch): void {
    const { gl } = this.e;
    if (!b.atlas) return;
    const texture = gl.createTexture();
    const buf0 = gl.createBuffer();
    const buf1 = gl.createBuffer();
    const vao0 = gl.createVertexArray();
    const vao1 = gl.createVertexArray();
    if (!texture || !buf0 || !buf1 || !vao0 || !vao1) return;
    const buffers: [WebGLBuffer, WebGLBuffer] = [buf0, buf1];
    const arrays: [WebGLVertexArrayObject, WebGLVertexArrayObject] = [vao0, vao1];
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const atlas = b.atlas;
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
    b.atlas = null;
    if (
      atlas instanceof HTMLCanvasElement &&
      !this.batches.some((other) => other.atlas === atlas)
    ) {
      atlas.width = 0;
      atlas.height = 0;
    }
    for (const k of [0, 1] as const) {
      gl.bindVertexArray(arrays[k]);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers[k]);
      gl.bufferData(gl.ARRAY_BUFFER, b.count * STRIDE, gl.DYNAMIC_COPY);
      for (let a = 0; a < 4; a++) {
        gl.enableVertexAttribArray(a);
        gl.vertexAttribPointer(a, 2, gl.FLOAT, false, STRIDE, a * 8);
      }
    }
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
    b.gl = { texture, buffers, arrays };
  }

  private free(b: DustBatch): void {
    const { gl } = this.e;
    if (!b.gl) return;
    gl.deleteTexture(b.gl.texture);
    b.gl.buffers.forEach((x) => gl.deleteBuffer(x));
    b.gl.arrays.forEach((x) => gl.deleteVertexArray(x));
    b.gl = undefined;
  }

  private stop(): void {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.finish();
  }

  private finish(): void {
    const undrawn = [...this.undrawn, ...this.batches.filter((b) => b.reset)];
    this.batches.forEach((b) => this.free(b));
    this.batches = [];
    this.undrawn = [];
    this.last = -1;
    try {
      performance.measure('laper-dust:play', {
        start: this.began,
        detail: { frames: this.frames, worstGapMs: Math.round(this.worst * 1000 * 10) / 10 },
      });
    } catch {
      // Ignore performance.measure failures in restricted environments
    }
    this.frames = 0;
    this.worst = 0;
    this.e.canvas.remove();
    this.e.canvas.width = 1;
    this.e.canvas.height = 1;
    if (holder === this) holder = null;
    this.onFinished?.(undrawn);
  }
}
