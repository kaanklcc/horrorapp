// Safari'de (iPhone) tuval çiziminin bulanıklık süzgeci yok. Aynı sonucu üç kutu ortalamasıyla üretir: g.filter = 'blur(5px)' … g.filter = 'none' arası çizilenler yumuşar.
const P = CanvasRenderingContext2D.prototype, kopya = c => { const k = document.createElement('canvas'); k.width = c.width; k.height = c.height; k.getContext('2d').drawImage(c, 0, 0); return k; };

// Tuvali yerinde yumuşatır. b: piksel
export function yumusat(c, b) {
  const g = c.getContext('2d'), w = c.width, h = c.height, I = g.getImageData(0, 0, w, h), d = I.data, r = Math.max(1, Math.round((Math.sqrt(4 * b * b + 1) - 1) / 2)); let a = new Float32Array(d.length), q = new Float32Array(d.length);
  for (let i = 0; i < d.length; i += 4) { const k = d[i + 3] / 255; a[i] = d[i] * k; a[i + 1] = d[i + 1] * k; a[i + 2] = d[i + 2] * k; a[i + 3] = d[i + 3]; }
  const gec = (s, z, L, M, dl, dm) => { for (let m = 0; m < M; m++) for (let k = 0; k < 4; k++) { const o = m * dm + k; let x = 0; for (let i = 0; i <= r && i < L; i++) x += s[o + i * dl]; for (let i = 0; i < L; i++) { z[o + i * dl] = x / (2 * r + 1); if (i + r + 1 < L) x += s[o + (i + r + 1) * dl]; if (i >= r) x -= s[o + (i - r) * dl]; } } };
  for (let p = 0; p < 3; p++) { gec(a, q, w, h, 4, w * 4); gec(q, a, h, w, w * 4, 4); }
  for (let i = 0; i < d.length; i += 4) { const k = a[i + 3]; if (k > .5) { d[i] = a[i] * 255 / k; d[i + 1] = a[i + 1] * 255 / k; d[i + 2] = a[i + 2] * 255 / k; } d[i + 3] = k; } g.putImageData(I, 0, 0);
}

if (!('filter' in P)) Object.defineProperty(P, 'filter', { configurable: true, get() { return this._fl?.v || 'none'; }, set(v) {
  const c = this.canvas, s = this._fl;
  if (s) { const son = kopya(c); yumusat(son, s.b); this.save(); this.setTransform(1, 0, 0, 1, 0, 0); this.globalAlpha = 1; this.globalCompositeOperation = 'copy'; this.drawImage(s.o, 0, 0); this.globalCompositeOperation = s.op; this.drawImage(son, 0, 0); this.restore(); this.globalCompositeOperation = s.op; this._fl = null; }
  const m = /^blur\(([\d.]+)px\)/.exec(v); if (m && (+m[1] > 1.5 || c.width < 600)) { this._fl = { v, b: +m[1], o: kopya(c), op: this.globalCompositeOperation }; this.globalCompositeOperation = 'source-over'; this.save(); this.setTransform(1, 0, 0, 1, 0, 0); this.clearRect(0, 0, c.width, c.height); this.restore(); }
} });
