// Minimal WebGL2 point-cloud renderer shared by the project page and the film. No dependencies.
// Cloud buffers hold 10 bytes per point: uint16 x, y, z (quantised over [lo, hi]), uint8 r, g, b, uint8 frame.
(function (root) {
  const V3 = {
    sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
    mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
    lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
  };
  // column-major view-projection matrix
  function viewProj(cam, aspect) {
    const f = V3.norm(V3.sub(cam.target, cam.eye)), s = V3.norm(V3.cross(f, cam.up)), u = V3.cross(s, f), e = cam.eye;
    const k = 1 / Math.tan((cam.fov || 40) * Math.PI / 360), n = cam.near || .01, q = cam.far || 50;
    const a = k / aspect, c = (q + n) / (n - q), d = 2 * q * n / (n - q), sx = cam.shiftX || 0, sy = cam.shiftY || 0;
    const te = -V3.dot(f, e), ts = -V3.dot(s, e), tu = -V3.dot(u, e);       // rows: s, u, f
    const row = (r, t) => [r[0], r[1], r[2], t], S = row(s, ts), U = row(u, tu), F = row(f, te), m = new Float32Array(16);
    for (let i = 0; i < 4; i++) {
      m[i * 4] = a * S[i] + sx * F[i]; m[i * 4 + 1] = k * U[i] + sy * F[i];
      m[i * 4 + 2] = -c * F[i] + (i === 3 ? d : 0); m[i * 4 + 3] = F[i];
    }
    return m;
  }
  // camera on a sphere around `target`; azimuth 0 looks along `front`
  function orbit(o) {
    const up = V3.norm(o.up), fr = V3.norm(V3.sub(o.front, V3.mul(up, V3.dot(o.front, up)))), rt = V3.cross(fr, up);
    const ce = Math.cos(o.el), se = Math.sin(o.el), ca = Math.cos(o.az), sa = Math.sin(o.az);
    const dir = V3.add(V3.add(V3.mul(fr, -ca * ce), V3.mul(rt, sa * ce)), V3.mul(up, se));
    return { eye: V3.add(o.target, V3.mul(dir, o.dist)), target: o.target, up, fov: o.fov, near: o.dist * .02, far: o.dist * 12 };
  }
  const VS = `#version 300 es
  in vec3 p; in vec3 c; in float f; uniform mat4 M; uniform vec3 lo, sz; uniform float ps, maxF, pxMax; uniform vec4 tint; out vec3 vc; out float va;
  void main(){ vec4 q = M * vec4(lo + p * sz, 1.); gl_Position = q; gl_PointSize = clamp(ps / q.w, 1., pxMax); vc = mix(c, tint.rgb, tint.a);
    va = 1.; if (f * 255. > maxF) { gl_Position = vec4(2., 2., 2., 1.); } }`;
  const FS = `#version 300 es
  precision mediump float; in vec3 vc; in float va; uniform float alpha, gain; out vec4 o;
  void main(){ vec2 d = gl_PointCoord - .5; if (dot(d, d) > .25) discard; o = vec4(min(vc * gain, 1.) * alpha, alpha); }`;
  const LVS = `#version 300 es
  in vec3 p; uniform mat4 M; void main(){ gl_Position = M * vec4(p, 1.); }`;
  const LFS = `#version 300 es
  precision mediump float; uniform vec4 col; out vec4 o; void main(){ o = vec4(col.rgb * col.a, col.a); }`;
  function program(gl, v, f, attrs) {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h);
      if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h);
    }
    attrs.forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p);
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k); }
    return { p, u };
  }
  class PointGL {
    constructor(canvas, o = {}) {
      this.canvas = canvas;
      const gl = this.gl = canvas.getContext('webgl2', { antialias: o.antialias ?? true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: !!o.preserve });
      if (!gl) throw new Error('WebGL2 is not available');
      this.pp = program(gl, VS, FS, ['p', 'c', 'f']); this.lp = program(gl, LVS, LFS, ['p']);
      this.clouds = {}; this.lines = gl.createBuffer(); this.lvao = gl.createVertexArray();
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    }
    add(name, buf, lo, hi) {
      const gl = this.gl, vao = gl.createVertexArray(), b = gl.createBuffer();
      gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, buf, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.UNSIGNED_SHORT, true, 10, 0);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.UNSIGNED_BYTE, true, 10, 6);
      gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 1, gl.UNSIGNED_BYTE, true, 10, 9);
      gl.bindVertexArray(null);
      this.clouds[name] = { vao, b, n: buf.byteLength / 10, lo, sz: [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]] };
    }
    drop(name) { const c = this.clouds[name]; if (c) { this.gl.deleteBuffer(c.b); this.gl.deleteVertexArray(c.vao); delete this.clouds[name]; } }
    clear() { const gl = this.gl; gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); }
    // o: cloud, cam, view [x, y, w, h] in device px (y from the top), clip [x, y, w, h], size (world units), alpha, frac, maxFrame, gain, tint
    draw(o) {
      const gl = this.gl, H = this.canvas.height, v = o.view || [0, 0, this.canvas.width, H], s = o.clip || v, c = this.clouds[o.cloud];
      const M = viewProj(o.cam, v[2] / v[3]);
      gl.viewport(v[0], H - v[1] - v[3], v[2], v[3]); gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.round(s[0]), Math.round(H - s[1] - s[3]), Math.max(0, Math.round(s[2])), Math.max(0, Math.round(s[3])));
      if (c) {
        const u = this.pp.u; gl.useProgram(this.pp.p); gl.uniformMatrix4fv(u.M, false, M); gl.uniform3fv(u.lo, c.lo); gl.uniform3fv(u.sz, c.sz);
        gl.uniform1f(u.ps, (o.size || .002) * v[3] / (2 * Math.tan((o.cam.fov || 40) * Math.PI / 360))); gl.uniform1f(u.pxMax, o.pxMax || 64);
        gl.uniform1f(u.maxF, o.maxFrame ?? 999); gl.uniform1f(u.alpha, o.alpha ?? 1); gl.uniform1f(u.gain, o.gain ?? 1); gl.uniform4fv(u.tint, o.tint || [0, 0, 0, 0]);
        gl.bindVertexArray(c.vao); gl.drawArrays(gl.POINTS, 0, Math.floor(c.n * (o.frac ?? 1)));
      }
      if (o.lines && o.lines.length) this.segments(o.lines, o.lineColor || [1, 1, 1, .8], M);
      gl.disable(gl.SCISSOR_TEST);
    }
    segments(arr, col, M) {
      const gl = this.gl; gl.useProgram(this.lp.p); gl.uniformMatrix4fv(this.lp.u.M, false, M); gl.uniform4fv(this.lp.u.col, col);
      gl.bindVertexArray(this.lvao); gl.bindBuffer(gl.ARRAY_BUFFER, this.lines); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.LINES, 0, arr.length / 3); gl.bindVertexArray(null);
    }
  }
  // line segments of a camera frustum; c = [x, y, z, R (world to camera, row-major)]
  function frustum(c, s, asp) {
    const o = [c[0], c[1], c[2]], R = [c.slice(3, 6), c.slice(6, 9), c.slice(9, 12)], w = s * .62, h = w / (asp || 1.76);
    const at = (x, y, z) => [0, 1, 2].map(i => o[i] + R[0][i] * x + R[1][i] * y + R[2][i] * z);
    const q = [at(-w, -h, s), at(w, -h, s), at(w, h, s), at(-w, h, s)], L = [];
    for (let i = 0; i < 4; i++) { L.push(...o, ...q[i], ...q[i], ...q[(i + 1) % 4]); }
    return L;
  }
  root.PointGL = PointGL; root.V3 = V3; root.orbitCam = orbit; root.viewProj = viewProj; root.frustum = frustum;
})(typeof window !== 'undefined' ? window : globalThis);
