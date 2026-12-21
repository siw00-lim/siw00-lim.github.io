/* QuadVGGT project page. Plain JavaScript, no dependencies besides points.js. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dpr = () => Math.min(2, window.devicePixelRatio || 1);
  const press = (list, on) => list.forEach(b => b.setAttribute('aria-pressed', b === on));

  /* ---------- wordmark: letters cut into patches of one drone frame ---------- */
  (() => {
    const cv = $('#wordmark'), im = new Image(); let tiles = [], t0 = 0, hover = 0, want = 0, raf = 0, W = 0, H = 0;
    function build() {
      const r = cv.getBoundingClientRect(); if (!r.width) return; W = r.width; H = r.height; const d = dpr(); cv.width = W * d; cv.height = H * d;
      const s = Math.max(3.1, W / 150), m = document.createElement('canvas'); m.width = Math.ceil(W); m.height = Math.ceil(H); const k = m.getContext('2d', { willReadFrequently: true });
      let fs = H * .98; k.font = `800 ${fs}px Hanken, sans-serif`; fs *= Math.min(1, W * .985 / k.measureText('QuadVGGT').width); k.font = `800 ${fs}px Hanken, sans-serif`; k.textAlign = 'center'; k.textBaseline = 'alphabetic'; k.fillText('QuadVGGT', W / 2, H * .77);
      const a = k.getImageData(0, 0, m.width, m.height).data; k.clearRect(0, 0, m.width, m.height); k.drawImage(im, 0, im.height * .42, im.width, im.height * .5, 0, 0, m.width, m.height); const c = k.getImageData(0, 0, m.width, m.height).data;
      tiles = []; for (let y = 0; y + s <= H; y += s) for (let x = 0; x + s <= W; x += s) {
        let n = 0; for (const u of [.2, .5, .8]) for (const v of [.2, .5, .8]) if (a[4 * (Math.floor(y + v * s) * m.width + Math.floor(x + u * s)) + 3] > 120) n++;
        if (n < 4) continue; const q = 4 * (Math.floor(y + s / 2) * m.width + Math.floor(x + s / 2)), i = Math.round(x / s), j = Math.round(y / s);
        tiles.push({ x, y, s, c: `rgb(${c[q] * .82 | 0},${c[q + 1] * .82 | 0},${c[q + 2] * .86 | 0})`, rep: (i % 3 === 1 && j % 3 === 1), d: x / W * .9 + ((i * 7 + j * 13) % 17) / 17 * .35 });
      }
    }
    function draw(now) {
      raf = 0; const g = cv.getContext('2d'), t = calm ? 9 : (now - t0) / 1000; hover += (want - hover) * .14; const d = dpr(); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
      for (const q of tiles) { const p = clamp((t - q.d) / .4, 0, 1), e = 1 - (1 - p) ** 3; if (!e) continue; const keep = q.rep ? 1 : 1 - .78 * hover, z = q.s * (.9 + (q.rep ? .1 : 0)) * e; g.globalAlpha = e * keep; g.fillStyle = q.rep && hover > .02 ? `color-mix(in srgb, #5a45d6 ${Math.round(hover * 100)}%, ${q.c})` : q.c; g.fillRect(q.x + (q.s - z) / 2, q.y + (q.s - z) / 2, z, z); }
      g.globalAlpha = 1; if (t < 1.8 || Math.abs(want - hover) > .004) raf = requestAnimationFrame(draw);
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };
    im.onload = () => document.fonts.load('800 100px Hanken').finally(() => { build(); t0 = performance.now(); kick(); });
    if (QD.local) QD.dataURL('wordmark', 'image/jpeg').then(u => { im.src = u; }); else im.src = 'static/img/wordmark_src.jpg'; cv.addEventListener('pointerenter', () => { want = 1; kick(); }); cv.addEventListener('pointerleave', () => { want = 0; kick(); });
    let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { build(); kick(); }, 120); });
  })();

  /* ---------- muted loops play only while visible ---------- */
  const vio = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; if (calm) v.controls = true; else v.play().catch(() => { v.controls = true; }); } else v.pause(); }), { rootMargin: '120px' });
  const AR = { race: ['1880 / 1000', '1200 / 1612'], races: ['1880 / 1000', '1200 / 884'], close: ['1880 / 930', '1200 / 1560'], idea: ['1920 / 1040', '1240 / 736'], share: ['1920 / 1050', '1240 / 890'], island: ['1920 / 1040', '1440 / 980'], kitti: ['1920 / 1010', '1200 / 1010'], hfo: ['1840 / 960', '1300 / 1220'], depth: ['1570 / 294', '518 / 894'], models: ['1760 / 700', '580 / 2100'] }, small = matchMedia('(max-width: 640px)');
  $$('video.loop').forEach(v => { const n = v.dataset.loop, s = small.matches ? '_sm' : ''; v.style.setProperty('--ar', AR[n][s ? 1 : 0]); v.poster = `static/img/${n}${s}_poster.jpg?v=7`; v.dataset.src = `static/video/${n}${s}.mp4?v=7`; vio.observe(v); });

  /* ---------- time / memory chart (paper Table 3) ---------- */
  const T3 = { time: { v: [9.43, 182.27, 678.27], q: [4.01, 21.93, 45.80], max: 700, ticks: [0, 200, 400, 600], unit: 's', dg: 1 }, mem: { v: [11.80, 39.20, 72.40], q: [11.69, 31.23, 55.90], max: 80, ticks: [0, 20, 40, 60, 80], unit: 'GB', dg: 1 } };
  function chart(m) {
    const d = T3[m], n = [100, 500, 1000], W = small.matches ? 400 : 600, XR = W - 100, X = i => 54 + n[i] / 1000 * (W - 170), Y = v => 254 - v / d.max * 222, path = a => a.map((v, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(v)}`).join(''), lab = (a, i) => a[i].toFixed(d.dg) + ' ' + d.unit;
    $('#chart').innerHTML = `<svg viewBox="0 0 ${W} 300" role="img" aria-label="${m === 'time' ? 'Inference time' : 'Peak GPU memory'} at 100, 500 and 1,000 images. VGGT: ${d.v.join(', ')} ${d.unit}. QuadVGGT: ${d.q.join(', ')} ${d.unit}.">
      ${d.ticks.map(t => `<line x1="54" x2="${XR}" y1="${Y(t)}" y2="${Y(t)}" stroke="#e4e3ec"/><text x="44" y="${Y(t) + 4.5}" text-anchor="end" font-size="13" fill="#5b5a6b">${t}</text>`).join('')}
      ${n.map((v, i) => `<text x="${X(i)}" y="277" text-anchor="middle" font-size="13" fill="#5b5a6b">${v.toLocaleString('en-US')}</text>`).join('')}<text x="${(54 + XR) / 2}" y="297" text-anchor="middle" font-size="13" fill="#5b5a6b">input images</text>
      <path d="${path(d.v)}" fill="none" stroke="#8c90a0" stroke-width="3" stroke-linejoin="round"/><path d="${path(d.q)}" fill="none" stroke="#5a45d6" stroke-width="3" stroke-linejoin="round"/>
      ${[0, 1, 2].map(i => `<circle cx="${X(i)}" cy="${Y(d.v[i])}" r="5" fill="#8c90a0"/><circle cx="${X(i)}" cy="${Y(d.q[i])}" r="5" fill="#5a45d6"/>`).join('')}
      <text x="${X(1) - 10}" y="${Y(d.v[1]) - 10}" text-anchor="end" font-size="14" fill="#5b5a6b">${lab(d.v, 1)}</text><text x="${X(1)}" y="${Y(d.q[1]) + (m === 'mem' ? 25 : -11)}" text-anchor="middle" font-size="14" fill="#5a45d6" font-weight="600">${lab(d.q, 1)}</text>
      <text x="${X(2) + 13}" y="${Y(d.v[2]) - 2}" font-size="15" font-weight="600" fill="#5b5a6b">VGGT</text><text x="${X(2) + 13}" y="${Y(d.v[2]) + 17}" font-size="15" fill="#5b5a6b">${lab(d.v, 2)}</text>
      <text x="${X(2) + 13}" y="${Y(d.q[2]) - 2}" font-size="15" font-weight="600" fill="#5a45d6">QuadVGGT</text><text x="${X(2) + 13}" y="${Y(d.q[2]) + 17}" font-size="15" fill="#5a45d6">${lab(d.q, 2)}</text></svg>`;
  }
  const mb = $$('[data-metric]'); mb.forEach(b => b.onclick = () => { press(mb, b); chart(b.dataset.metric); }); chart('time');

  /* ---------- Delta-Walking on the real frame descriptors ---------- */
  (async () => {
    const cv = $('#walk'), sl = $('#delta'), g = cv.getContext('2d'), gram = {}, bt = $$('[data-walk]'); let meta, sc = 'yosemite', hoverF = -1;
    const toDelta = v => .0005 * Math.pow(16, v / 100);                       // 0.0005 to 0.008, 0.002 in the middle
    try { meta = await QD.json('walk.json'); } catch (e) { $('.walk').innerHTML = '<p>The anchor data could not be loaded. Reload the page to try again.</p>'; return; }
    const atlas = { yosemite: 'static/img/yos_atlas500.jpg', bridge: 'static/img/bridge_atlas500.jpg' };
    async function load(s) { if (!gram[s]) gram[s] = new Uint16Array(await QD.bin(s + '_gram.bin')); return gram[s]; }
    function walk(D, S, mx, delta) { const a = [0, 1], d = [0, 0]; for (let f = 2; f < S; f++) { const v = D[f * S + a[a.length - 1]] / 65535 * mx; d.push(v); if (v > delta) a.push(f); } return { a, d }; }
    async function draw() {
      const D = await load(sc), m = meta[sc], S = m.S, delta = toDelta(+sl.value), r = walk(D, S, m.gramMax, delta), q = dpr(), w = cv.clientWidth, h = cv.clientHeight; $('#deltaOut').textContent = delta.toFixed(4);
      cv.width = w * q; cv.height = h * q; g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, w, h); const L = 6, R = w - 6, B = h - 26, T = 26, top = Math.max(delta * 1.28, .0012), X = f => L + (R - L) * f / (S - 1), Y = v => B - (B - T) * Math.min(v, top) / top;
      g.font = '500 13px SplineMono, monospace'; g.fillStyle = '#5b5a6b'; g.textAlign = 'left'; g.fillText('distance to the latest anchor', L, 14); g.strokeStyle = '#d5d4e0'; g.lineWidth = 1; g.beginPath(); g.moveTo(L, B + .5); g.lineTo(R, B + .5); g.stroke();
      g.strokeStyle = 'rgba(90,69,214,.35)'; g.lineWidth = 1.5; for (const a of r.a) { g.beginPath(); g.moveTo(X(a), B); g.lineTo(X(a), T - 4); g.stroke(); }
      g.strokeStyle = '#b26a00'; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(L, Y(delta)); g.lineTo(R, Y(delta)); g.stroke(); g.setLineDash([]); g.fillStyle = '#b26a00'; g.textAlign = 'right'; g.fillText('Δ*', R, Y(delta) - 7);
      g.strokeStyle = '#1b1a26'; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath(); r.d.forEach((v, f) => { if (!f) g.moveTo(X(f), Y(v)); else g.lineTo(X(f), Y(v)); if (r.a.includes(f)) g.lineTo(X(f), B); }); g.stroke();
      g.fillStyle = '#5a45d6'; for (const a of r.a) { g.beginPath(); g.arc(X(a), B, 4.5, 0, 7); g.fill(); }
      g.fillStyle = '#5b5a6b'; g.textAlign = 'left'; g.fillText('frame 0', L, h - 5); g.textAlign = 'right'; g.fillText('frame ' + (S - 1), R, h - 5);
      const HW = m.wp * m.hp, keep = (r.a.length * HW + S * m.psi) / m.N; $('#sS').textContent = S; $('#sA').textContent = r.a.length; $('#sR').textContent = (keep * 100).toFixed(1) + '%';
      const src = atlas[sc], rows = Math.ceil(S / 20), cap = w < 600 ? 8 : 20, sh = r.a.slice(0, cap); $('#anchorRow').innerHTML = sh.map(a => `<div><i style="background-image:url(${src});background-size:2000% ${rows * 100}%;background-position:${(a % 20) / 19 * 100}% ${Math.floor(a / 20) / (rows - 1) * 100}%"></i>${a}</div>`).join('') + (r.a.length > cap ? `<div class="more">+${r.a.length - cap} more</div>` : '');
    }
    sl.oninput = draw; $('#deltaReset').onclick = () => { sl.value = 50; draw(); }; bt.forEach(b => b.onclick = () => { press(bt, b); sc = b.dataset.walk; draw(); }); addEventListener('resize', draw); draw();
  })();

  /* ---------- wipe viewer ---------- */
  (async () => {
    const cv = $('#view'), stage = $('#stage'), msg = $('#vmsg'), wipe = $('#wipe'), bt = $$('[data-scene]'); let G, meta;
    const V = { colosseum: { t: [0, .075, .70], dist: 1.0, el: .5, az: -.2, size: .0030, gain: 1.12 }, island: { t: [.02, .08, .90], dist: 1.16, el: .36, az: -.35, size: .0037, gain: 1.08 }, yosemite: { up: [0, -.96, -.28], t: [.13, .14, .80], dist: 1.36, el: .42, az: .45, size: .0046, gain: 1.3 } };
    Object.assign(V, { '7s_chess': { t: [.05, .17, 1.0], dist: 1.3, el: .5, az: 0, size: .0032, gain: 1.1 }, kitti05: { t: [.44, -.02, .5], dist: 1.25, el: .95, az: .3, size: .0034, gain: 1.15 }, sn0000: { t: [-.4, .17, .4], dist: 2.7, el: .95, az: 0, size: .0036, gain: 1.1 }, nr_complete_kitchen: { t: [.16, .09, .75], dist: 1.85, el: .5, az: 0, size: .0034, gain: 1.1 }, nr_breakfast_room: { t: [.015, -.06, .9], dist: 1.7, el: .6, az: 0, size: .0034, gain: 1.1 } });   // benchmark runs (prep/bench1000.py); the others get autoV
    // benchmark scenes without a hand-set view: look at the point median from above, at a distance set by the scene extent
    const autoV = s => { const m = meta[s], road = s.startsWith('kitti'), top = road || s.startsWith('sn'); return { t: m.med, dist: (road ? 1.4 : 1.75) * m.ext, el: top ? .95 : .7, az: 0, size: .0034, gain: 1.1 }; };
    let sc = 'colosseum', st = { ...V.colosseum }, x = .5, auto = !calm, vis = false, raf = 0, last = 0, ready = {};
    try { G = new PointGL(cv); } catch (e) { msg.textContent = 'This browser does not support WebGL 2, which the 3D view needs.'; return; }
    try { meta = await QD.json('scenes.json'); } catch (e) { msg.textContent = 'The point clouds could not be loaded. Reload the page to try again.'; return; }
    async function show(s) {
      if (!V[s]) V[s] = autoV(s); sc = s; st = { ...V[s] }; auto = !calm; press(bt, bt.find(b => b.dataset.scene === s)); if (!ready[s]) { const p = [0, 0], up = () => { if (sc === s) msg.textContent = `Loading the point clouds… ${Math.round((p[0] + p[1]) * 50)}%`; }; up();
        try { const [a, b] = await Promise.all(['vggt', 'quad'].map((v, i) => QD.bin(`${s}_${v}.bin`, f => { p[i] = f; up(); }))); G.add(s + '_vggt', a, meta[s].lo, meta[s].hi); G.add(s + '_quad', b, meta[s].lo, meta[s].hi); ready[s] = 1; } catch (e) { if (sc === s) msg.textContent = 'The point clouds could not be loaded. Check the connection and pick the scene again.'; return; } }
      if (sc === s) { msg.textContent = ''; kick(); }
    }
    function draw(now) {
      raf = 0; const d = dpr(), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      const dt = Math.min(.05, (now - last) / 1000); last = now; if (auto) st.az += dt * .09 * Math.cos(now / 9000); G.clear(); if (!ready[sc]) return; const v = V[sc], asp = w / h;
      const cam = orbitCam({ target: st.t, up: v.up || meta[sc].up, front: [0, 0, 1], az: st.az, el: st.el, dist: st.dist * Math.max(1, 1.5 / asp), fov: 38 }), X = Math.round(w * x), o = { cam, view: [0, 0, w, h], size: v.size, gain: v.gain, pxMax: 18 * d };
      G.draw({ ...o, cloud: sc + '_vggt', clip: [0, 0, X, h], }); G.draw({ ...o, cloud: sc + '_quad', clip: [X, 0, w - X, h], });
      if (auto && vis) kick();
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(t => { if (t - last > 200) last = t; draw(t); }); };
    function setX(v) { x = clamp(v, 0, 1); wipe.style.left = x * 100 + '%'; wipe.setAttribute('aria-valuenow', Math.round(x * 100)); $('#tagL').style.opacity = x < .08 ? 0 : 1; $('#tagR').style.opacity = x > .92 ? 0 : 1; kick(); }
    wipe.addEventListener('pointerdown', e => { wipe.setPointerCapture(e.pointerId); e.preventDefault(); wipe.focus(); }); wipe.addEventListener('pointermove', e => { if (wipe.hasPointerCapture(e.pointerId)) { const r = stage.getBoundingClientRect(); setX((e.clientX - r.left) / r.width); } });
    wipe.addEventListener('keydown', e => { const k = { ArrowLeft: -.02, ArrowRight: .02 }[e.key]; if (k) { setX(x + k); e.preventDefault(); } });
    const pt = new Map(); let pinch = 0, active = false; const turn = (dx, dy) => { auto = false; st.az = clamp(st.az - dx * .005, -2.4, 2.4); st.el = clamp(st.el + dy * .005, .06, 1.45); kick(); }, zoom = f => { auto = false; st.dist = clamp(st.dist * f, V[sc].dist * .3, V[sc].dist * 2); kick(); };
    cv.addEventListener('pointerdown', e => { pt.set(e.pointerId, [e.clientX, e.clientY]); cv.setPointerCapture(e.pointerId); active = true; }); cv.addEventListener('pointermove', e => { const p = pt.get(e.pointerId); if (!p) return; if (pt.size === 1) turn(e.clientX - p[0], e.clientY - p[1]); pt.set(e.pointerId, [e.clientX, e.clientY]); if (pt.size === 2) { const [a, b] = [...pt.values()], q = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom(pinch / q); pinch = q; } });
    const up = e => { pt.delete(e.pointerId); pinch = 0; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); stage.addEventListener('pointerleave', () => { active = false; });
    cv.addEventListener('wheel', e => { if (!active) return; e.preventDefault(); zoom(Math.exp(e.deltaY * .0011)); }, { passive: false }); cv.addEventListener('keydown', e => { const k = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, 12], ArrowDown: [0, -12] }[e.key]; if (k) { turn(...k); e.preventDefault(); } else if (e.key === '+' || e.key === '=') zoom(.9); else if (e.key === '-') zoom(1.1); });
    $('#tReset').onclick = () => { st = { ...V[sc] }; setX(.5); }; if (!stage.requestFullscreen) $('#tFull').remove(); else $('#tFull').onclick = () => document.fullscreenElement ? document.exitFullscreen() : stage.requestFullscreen(); bt.forEach(b => b.onclick = () => show(b.dataset.scene)); new ResizeObserver(kick).observe(stage);
    // scene tabs, one per benchmark: opening a tab shows its last-picked scene, else its first
    const tabs = $$('.stabs [role=tab]'), lastPick = {}, pick = t => { tabs.forEach(u => { const on = u === t; u.setAttribute('aria-selected', on); u.tabIndex = on ? 0 : -1; $('#' + u.getAttribute('aria-controls')).hidden = !on; }); const p = $('#' + t.getAttribute('aria-controls')), b = p.querySelector(`[data-scene="${lastPick[p.id]}"]`) || p.querySelector('[data-scene]'); if (b) show(b.dataset.scene); };
    bt.forEach(b => b.addEventListener('click', () => { lastPick[b.closest('[role=tabpanel]').id] = b.dataset.scene; }));
    tabs.forEach((t, i) => { t.onclick = () => pick(t); t.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); pick(n); e.preventDefault(); } }; });
    let begun = false; new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) { if (!begun) { begun = true; show('colosseum'); } kick(); } }, { rootMargin: '300px' }).observe(stage); window.__view = { set: (s, o) => show(s).then(() => { auto = false; Object.assign(st, o || {}); kick(); }), setX };
  })();

  /* ---------- tables (numbers from the paper) ---------- */
  const H12 = ['Abs Rel↓', 'δ&lt;1.25↑', 'Acc↓', 'Comp↓', 'CD↓', 'NC↑', 'APE↓', 'ARE↓', 'RPE-T↓', 'RPE-R↓', 'Time (s)↓', 'Mem (GB)↓'];
  const L3 = [['100', 'VGGT', '.0226 .9659 .0078 .0094 .0084 .7179 .0130 .0230 .0026 .0036 9.43 11.80'], ['100', 'QuadVGGT', '.0240 .9663 .0077 .0093 .0087 .7080 .0140 .0240 .0033 .0040 4.01 11.69'], ['500', 'VGGT', '.0283 .9677 .0087 .0083 .0087 .7100 .0360 .0540 .0053 .0087 182.27 39.20'], ['500', 'QuadVGGT', '.0277 .9673 .0080 .0087 .0087 .7167 .0320 .0520 .0053 .0060 21.93 31.23'], ['1,000', 'VGGT', '.0313 .9670 .0119 .0088 .0104 .6979 .0548 .0985 .0083 .0143 678.27 72.40'], ['1,000', 'QuadVGGT', '.0274 .9670 .0087 .0083 .0085 .7229 .0362 .0577 .0058 .0075 45.80 55.90']];
  const tb = (head, rows) => `<div class="tscroll"><table><thead>${head}</thead><tbody>${rows}</tbody></table></div>`, cells = s => s.split(' ').map(v => `<td>${v[0] === '.' ? '0' + v : v}</td>`).join('');
  const TAB = {
    long: () => tb(`<tr><th>Images</th><th></th><th colspan="2">Depth</th><th colspan="4">Points</th><th colspan="4">Camera</th><th colspan="2">Cost</th></tr><tr><th></th><th></th>${H12.map(h => `<th>${h}</th>`).join('')}</tr>`, L3.map((r, i) => `<tr class="${i % 2 ? 'ours' : i ? 'sep' : ''}"><td>${i % 2 ? '' : r[0]}</td><td style="text-align:left">${r[1]}</td>${cells(r[2])}</tr>`).join('')) + '<p class="cap">Dense reconstruction, mean over N-RGBD, 7-Scenes and ScanNet (paper Table 3).</p>',
    pose: () => tb('<tr><th></th><th colspan="3">RealEstate10K</th><th colspan="3">CO3Dv2</th></tr><tr><th></th>' + ['RRA@30↑', 'RTA@30↑', 'AUC@30↑', 'RRA@30↑', 'RTA@30↑', 'AUC@30↑'].map(h => `<th>${h}</th>`).join('') + '</tr>', '<tr><td>VGGT</td>' + cells('99.97 95.68 86.73 98.84 97.11 87.98') + '</tr><tr class="ours"><td>QuadVGGT</td>' + cells('99.96 95.65 86.59 98.79 96.91 87.42') + '</tr>') + '<p class="cap">Short sequences (paper Table 1).</p>',
    mono: () => tb('<tr><th></th><th colspan="2">Sintel</th><th colspan="2">Bonn</th><th colspan="2">NYU-v2</th></tr><tr><th></th>' + ['Abs Rel↓', 'δ&lt;1.25↑', 'Abs Rel↓', 'δ&lt;1.25↑', 'Abs Rel↓', 'δ&lt;1.25↑'].map(h => `<th>${h}</th>`).join('') + '</tr>', '<tr><td>VGGT</td>' + cells('.246 .721 .053 .969 .057 .951') + '</tr><tr class="ours"><td>QuadVGGT</td>' + cells('.247 .720 .051 .968 .057 .951') + '</tr>') + '<p class="cap">Monocular depth estimation (paper Table 2).</p>',
    delta: () => tb('<tr><th>Δ*</th><th>Keys kept</th>' + H12.slice(0, 10).map(h => `<th>${h}</th>`).join('') + '</tr>', [['VGGT', '100% .0433 .9233 .0119 .0107 .0113 .6300 .0450 .0680 .0064 .0097'], ['0.001', '14.4% .0429 .9235 .0107 .0105 .0106 .6411 .0423 .0660 .0054 .0072'], ['0.002', '6.9% .0431 .9234 .0108 .0107 .0107 .6404 .0420 .0664 .0054 .0071'], ['0.004', '3.7% .0442 .9239 .0107 .0104 .0105 .6376 .0430 .0675 .0055 .0072'], ['0.008', '2.0% .0419 .9224 .0106 .0097 .0102 .6308 .0428 .0671 .0061 .0077'], ['0.016', '1.0% .0475 .9198 .0103 .0080 .0091 .6171 .0594 .0813 .0097 .0095']].map((r, i) => `<tr class="${i === 2 ? 'ours' : i === 1 ? 'sep' : ''}"><td>${r[0]}</td>${cells(r[1])}</tr>`).join('')) + '<p class="cap">7-Scenes, 1,000 images. The default is 0.002 (paper Table 8).</p>',
    parts: () => tb('<tr><th>Configuration</th><th>Abs Rel↓</th><th>Acc↓</th><th>Comp↓</th><th>APE↓</th><th>Time (s)↓</th><th>Mem (GB)↓</th></tr>', [['VGGT', '.0185 .0087 .0038 .0544 664.0 72.4'], ['+ Feature offloading', '.0185 .0087 .0038 .0544 648.6 55.9'], ['+ Key-value quotient', '.0102 .0043 .0037 .0132 55.5 72.7'], ['+ Query quotient', '.0098 .0042 .0036 .0138 232.4 72.7'], ['All three', '.0096 .0038 .0034 .0127 42.2 55.9']].map((r, i) => `<tr class="${i === 4 ? 'ours sep' : ''}"><td>${r[0]}</td>${cells(r[1])}</tr>`).join('')) + '<p class="cap">N-RGBD, 1,000 images. Each component is added to VGGT alone, then all are combined (paper Table 5).</p>',
    kitti: () => tb('<tr><th></th><th></th><th></th><th colspan="3">Time (s)↓</th><th colspan="2">Memory (GB)↓</th><th colspan="2">ATE (m)↓</th></tr><tr><th>Sequence</th><th>Images</th><th>Route (km)</th><th>VGGT</th><th>QuadVGGT</th><th>Speedup</th><th>VGGT</th><th>QuadVGGT</th><th>VGGT</th><th>QuadVGGT</th></tr>', [["02", "2,500", "5.1", "730.5", "57.0", "12.8×", "71.7", "52.2", "298.5", "299.1"], ["00", "2,500", "3.7", "731.9", "61.1", "12.0×", "71.7", "52.2", "190.6", "190.7"], ["08", "2,500", "3.2", "732.1", "59.3", "12.3×", "71.7", "52.2", "250.4", "247.9"], ["05", "2,500", "2.2", "730.1", "48.7", "15.0×", "71.7", "52.1", "142.3", "134.6"], ["09", "1,591", "1.7", "293.5", "28.3", "10.4×", "47.8", "35.8", "205.5", "196.2"], ["10", "1,201", "0.9", "167.2", "20.7", "8.1×", "37.5", "29.4", "192.7", "196.0"], ["01", "1,101", "2.5", "144.5", "16.4", "8.8×", "34.9", "27.5", "669.9", "531.6"], ["06", "1,101", "1.2", "141.2", "17.7", "8.0×", "34.9", "28.6", "40.7", "70.7"], ["07", "1,101", "0.7", "141.5", "18.6", "7.6×", "34.9", "27.8", "50.9", "52.9"], ["03", "801", "0.6", "76.1", "12.3", "6.2×", "27.0", "22.9", "25.5", "36.2"], ["04", "271", "0.4", "10.8", "3.9", "2.7×", "13.1", "11.9", "6.9", "11.6"], ["All 11", "17,167", "22.2", "3,899.6", "344.1", "11.3×", "71.7", "52.2", "188.5", "178.9"]].map(r => `<tr>${r.map((c, i) => `<td${i === 4 || i === 5 || i === 7 || i === 9 ? ' class="o"' : ''}>${c}</td>`).join('')}</tr>`).join('')) + '<p class="cap">KITTI odometry, one forward pass per sequence on one A100, at most 2,500 images spread evenly over the route. Neither model closes loops, and both drift over kilometres. ATE is measured after Sim(3) alignment. The last row adds up the times and images, and gives the highest memory and the mean ATE.</p>',
    other: () => tb('<tr><th>Model</th><th>Abs Rel↓</th><th>Acc↓</th><th>APE↓</th><th>Time (s)↓</th><th>Mem (GB)↓</th></tr>', [['Depth Anything 3', '.0369 .0091 .0336 92.3 39.7'], ['+ Quotient Attention', '.0372 .0093 .0339 27.3 32.6'], ['π³', '.0303 .0078 .0314 134.57 25.5'], ['+ Quotient Attention', '.0306 .0076 .0323 27.13 23.3'], ['VGGT-Ω', '.0261 .0066 .0137 82.62 34.2'], ['+ Quotient Attention', '.0258 .0069 .0140 26.07 23.5']].map((r, i) => `<tr class="${i % 2 ? 'ours' : i ? 'sep' : ''}"><td>${r[0]}</td>${cells(r[1])}</tr>`).join('')) + '<p class="cap">ScanNet, 500 images (paper Table 6).</p>'
  };
  const tabs = $$('[data-tab]'); tabs.forEach(b => b.onclick = () => { tabs.forEach(c => c.setAttribute('aria-selected', c === b)); $('#tables').innerHTML = TAB[b.dataset.tab](); }); $('#tables').innerHTML = TAB.long();
  if ($('#copy')) $('#copy').onclick = async e => { try { await navigator.clipboard.writeText($('#bib').textContent); e.target.textContent = 'Copied'; } catch (_) { getSelection().selectAllChildren($('#bib')); e.target.textContent = 'Selected, press Ctrl+C'; } setTimeout(() => { e.target.textContent = 'Copy'; }, 1800); };
})();
