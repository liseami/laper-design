/**
 * [INPUT]: ./engine shader constants
 * [OUTPUT]: FRACTAL_DOTS_WORKER_SOURCE — self-contained Blob Worker script string (zero asset URL coupling)
 * [POS]: packages/laper-design/src/effects/FractalDots/workerSource.ts — bundler-agnostic OffscreenCanvas worker payload
 * [PROTOCOL]: Update this header on change.
 */

import { FRACTAL_DOTS_FRAGMENT_SHADER, FRACTAL_DOTS_VERTEX_SHADER } from './engine';

export const FRACTAL_DOTS_WORKER_SOURCE = `
(function () {
  var VERTEX = ${JSON.stringify(FRACTAL_DOTS_VERTEX_SHADER)};
  var FRAGMENT = ${JSON.stringify(FRACTAL_DOTS_FRAGMENT_SHADER)};
  var FPS = 24;
  var TIME_OFFSET = 8;

  var raf = typeof self.requestAnimationFrame === 'function'
    ? self.requestAnimationFrame.bind(self)
    : function (cb) { return setTimeout(function () { cb(performance.now()); }, 1000 / FPS); };
  var caf = typeof self.cancelAnimationFrame === 'function'
    ? self.cancelAnimationFrame.bind(self)
    : clearTimeout;

  function compile(gl, type, source) {
    var shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
    gl.deleteShader(shader);
    return null;
  }

  function createEngine(canvas) {
    var gl = null;
    try {
      gl = canvas.getContext('webgl', {
        alpha: true,
        antialias: false,
        premultipliedAlpha: false,
        depth: false,
        stencil: false
      });
    } catch (e) {
      return null;
    }
    if (!gl) return null;
    var vs = compile(gl, gl.VERTEX_SHADER, VERTEX);
    var fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    var program = gl.createProgram();
    if (!vs || !fs || !program) return null;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    var uSize = gl.getUniformLocation(program, 'uSize');
    var uTime = gl.getUniformLocation(program, 'uTime');
    var uTint = gl.getUniformLocation(program, 'uTint');

    var time = TIME_OFFSET;
    var sized = false;
    function draw() {
      if (!sized) return;
      gl.uniform1f(uTime, time);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    var frame = 0;
    var last = 0;
    var t0 = 0;
    function loop(now) {
      frame = raf(loop);
      if (now - last < 1000 / FPS) return;
      last = now;
      time = TIME_OFFSET + (now - t0) / 1000;
      draw();
    }

    return {
      resize: function (width, height, dpr) {
        if (!width || !height) return;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(uSize, width, height);
        sized = true;
        draw();
      },
      tint: function (rgb) {
        gl.uniform3fv(uTint, rgb);
        draw();
      },
      run: function (on) {
        if (on === !!frame) return;
        if (!on) {
          caf(frame);
          frame = 0;
          return;
        }
        t0 = performance.now() - (time - TIME_OFFSET) * 1000;
        frame = raf(loop);
      },
      dispose: function () {
        caf(frame);
        frame = 0;
        var ext = gl.getExtension('WEBGL_lose_context');
        if (ext) ext.loseContext();
      }
    };
  }

  var engine = null;
  self.onmessage = function (ev) {
    var data = ev.data;
    if (!data) return;
    if (data.type === 'init') {
      engine = createEngine(data.canvas);
      if (!engine) self.postMessage({ type: 'unsupported' });
      return;
    }
    if (data.type === 'dispose') {
      if (engine) engine.dispose();
      engine = null;
      self.close();
      return;
    }
    if (!engine) return;
    if (data.type === 'resize') engine.resize(data.width, data.height, data.dpr);
    else if (data.type === 'tint') engine.tint(data.rgb);
    else if (data.type === 'run') engine.run(data.on);
  };
})();
`;
