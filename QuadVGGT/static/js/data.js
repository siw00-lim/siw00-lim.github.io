/* Loads the page data. Over http it fetches static/data/. When index.html is opened straight from disk (file://), where browsers
   block fetch, it reads the same data from the script copies in static/data/offline/ (written by prep/offline.py). */
const QD = (() => {
  const local = location.protocol === 'file:', wait = {};
  const script = n => new Promise((ok, no) => { wait[n] = ok; const s = document.createElement('script'); s.src = `static/data/offline/${n}.js`; s.onerror = () => no(new Error(n)); document.head.append(s); });
  const b64 = async n => (await script(n.replace(/\W/g, '_')));
  const bytes = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
  async function bin(name, progress = () => {}) {
    if (local) { const a = bytes(await b64(name)); progress(1); return a.buffer; }
    const r = await fetch('static/data/' + name + '?v=6'); if (!r.ok) throw new Error(name);
    const total = +r.headers.get('content-length') || 2.6e6, rd = r.body.getReader(), parts = []; let k = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); k += value.length; progress(Math.min(1, k / total)); }
    const out = new Uint8Array(k); let p = 0; for (const c of parts) { out.set(c, p); p += c.length; } return out.buffer;
  }
  const json = async name => JSON.parse(new TextDecoder().decode(await bin(name)));
  return { local, bin, json, put: (n, s) => wait[n](s), dataURL: async (n, type) => `data:${type};base64,` + await b64(n) };
})();
