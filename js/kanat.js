// Oda kapıları: holden avuçla itilir, odadan kolundan çekilir. Kanat oyuncunun içinden geçmez. Kurye ve Tur Saati'nde aynı dosya
import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = THREE.MathUtils.clamp, UP = V(0, 1, 0), BOY = .88, KOL = .42, GOVDE = .235;

// u: odaya doğru, w: menteşeden kola doğru. Açı 0 kapalı, ACIK duvara dayalı
export function kapilar({ W, cam, F, snd, el, vel, aim, near, kilit, tekEl, surukle, kol, ACIK }) {
  const eg = V(), en = V(); let tut = null;
  const kur = k => { const d = W.idoor[k], x0 = (d.shut[0] + d.shut[1]) / 2, hz = d.g.position.z; return { k, d, x0, hz, s: Math.sign(x0), y: Math.abs(d.shut[2] - hz) > Math.abs(d.shut[3] - hz) ? -1 : 1 }; };
  const cevir = (d, a) => { if (d.a < .02 && d.lv !== undefined) d.lv = .6; if ((d.ses = (d.ses || 0) + Math.abs(a - d.a)) > .15) { d.ses = 0; snd.creak(.1, .06 + .08 * snd.tension, 4); } d.a = d.t = a; d.g.rotation.y = d.dir * a; W.refresh(); };

  // İterken avuç kanatta, çekerken el kolda. Sağ el doluysa yalnız sol el
  const bosalt = sp => { for (const [a, f] of tut?.L || []) if (a.fn === f) { a.want = 0; a.sp = sp; a.drive = null; } tut = null; };
  function eller(K, dt, cek, m = .5) {
    if (!K) { if (tut && (tut.bos += dt) > .16) bosalt(7); return; }
    if (tut && tut.k === K.k && tut.cek === cek) { tut.bos = 0; tut.m += (clamp(m, .3, .68) - tut.m) * Math.min(1, dt * 5); return; }
    bosalt(9); const E = tut = { k: K.k, cek, bos: 0, m: clamp(m, .3, .68), L: [] }, yan = cek ? K.s : -K.s, g = K.d.g;
    const ekle = (a, yer, pose) => { const f = q => { g.updateWorldMatrix(true, false); g.localToWorld(eg.set(...yer())); el.to(q, eg, en.set(yan, 0, 0).transformDirection(g.matrixWorld), UP, pose); }; el.on(a, f, 13); E.L.push([a, f]); };
    if (cek) ekle(tekEl() || K.s * K.y < 0 ? el.L : el.R, () => [yan * kol[0], kol[1], K.y * kol[2]], 'tut');
    else { ekle(el.L, () => [yan * .034, 1.31, K.y * E.m - K.s * .085], 'duz'); if (!tekEl()) ekle(el.R, () => [yan * .034, 1.35, K.y * E.m + K.s * .085], 'duz'); }
  }

  // Yürürken: hızla yaklaşan gövde kanadı önünden iter; ters yüzden gelirse kola uzanır
  function yuru(dt, ox, oz, x, y) {
    if (F.cek) return cekis(dt, x, y); let iten = null, im = 0; const p = cam.pos;
    for (const k in W.idoor) {
      const K = kur(k), { d, x0, s, hz } = K; let u = (p.x - x0) * s, w = (p.z - hz) * K.y; if (Math.abs(u) > 1.5 || w < -.5 || w > 1.5) continue; const u0 = (ox - x0) * s, w0 = (oz - hz) * K.y, serbest = !kilit(k) && Math.abs(d.t - d.a) < .02;
      const uzak = (a, u, w) => w * Math.sin(a) - u * Math.cos(a), e0 = uzak(d.a, u0, w0), e1 = uzak(d.a, u, w), m = u * Math.sin(d.a) + w * Math.cos(d.a), hiz = (Math.abs(e0) - Math.abs(e1)) / dt; // e > 0: hol tarafı
      if (serbest && m > .04 && m < BOY + .12 && hiz > .12) {
        if (e0 > 0 && e1 < KOL && d.a < 1.44) {
          const r = Math.hypot(u, w), son = Math.min(ACIK, Math.atan2(u, w) + Math.asin(Math.min(1, KOL / r))), guc = (F.run ? 5 : d.a < .2 ? .7 : 1.6) * clamp(hiz / 1.1, .35, 1); iten = K; im = m;
          if (son > d.a) cevir(d, Math.min(son, d.a + guc * dt)); const sinir = Math.min(KOL, e0), n0 = uzak(d.a, u0, w0), n1 = uzak(d.a, u, w); if (n1 < sinir && n0 > n1) { const f = Math.min(1, (sinir - n1) / (n0 - n1)); u += (u0 - u) * f; w += (w0 - w) * f; } if (d.a > 1.2) { d.t = ACIK; d.sp = 1.4; }
        } else if (e0 < 0 && e1 > -.5 && d.a < 1) { p.x = ox; p.z = oz; cek(k); return; }
      }
      // Gövde hiçbir açıda kanadın içine giremez
      const sa = Math.sin(d.a), ca = Math.cos(d.a), q = clamp(u * sa + w * ca, 0, BOY), dx = u - q * sa, dy = w - q * ca, r = Math.hypot(dx, dy); if (r < GOVDE && r > 1e-4) { u += dx / r * (GOVDE - r); w += dy / r * (GOVDE - r); } p.x = x0 + s * u; p.z = hz + K.y * w;
    }
    eller(iten, dt, false, im);
  }
  // Çekme: el kolda, kanat açıldıkça gövde geri ve yana kayar, sonra yol açılır
  function cek(k, oto) { const { d, x0, s, hz, y } = kur(k); F.cek = { k, oto, u: (cam.pos.x - x0) * s, w: (cam.pos.z - hz) * y, a: d.a, bos: 0 }; vel.set(0, 0, 0); }
  function cekis(dt, x, y) {
    const C = F.cek, K = kur(C.k), { d, x0, s, hz } = K, guc = C.oto || Math.hypot(x, y) > .2 ? 1.35 * (d.a < .18 ? .5 : 1) * (F.run ? 2.4 : 1) : 0; C.bos = guc ? 0 : C.bos + dt; vel.set(0, 0, 0);
    const birak = () => { F.cek = null; eller(null, 1); }; if (kilit(C.k) || C.bos > 1.2) return birak(); if (guc) cevir(d, d.a + guc * dt); eller(K, dt, true);
    const q = C.a > .72 ? 1 : clamp((d.a - C.a) / (.78 - C.a), 0, 1), e = q * q * (3 - 2 * q), n = Math.min(1, dt * 9); cam.pos.x += (x0 + s * (C.u + (.82 - C.u) * e) - cam.pos.x) * n; cam.pos.z += (hz + K.y * (C.w + (1.02 - C.w) * e) - cam.pos.z) * n;
    if (guc && !surukle()) { const b = clamp((d.a - .42) / .4, 0, 1), sa = Math.sin(d.a), ca = Math.cos(d.a), [yy, pp] = aim(cam.pos, V(x0 + s * (.74 * sa * (1 - b) - .2 * b), cam.pos.y - .4 + .32 * b, hz + K.y * (.74 * ca * (1 - b) + .55 * b))), r = Math.min(1, dt * (b ? 3.6 : 5)); cam.yaw += (near(yy, cam.yaw) - cam.yaw) * r; cam.pitch += (pp - cam.pitch) * r; } if (d.a > 1.1) { d.t = ACIK; d.sp = 1.6; birak(); }
  }
  return { yuru, birak(dt) { F.cek = null; eller(null, dt); }, ac(k) { const { d, x0, s } = kur(k); if (d.t > .5 || (cam.pos.x - x0) * s < 0) return false; cek(k, true); return true; } };
}
