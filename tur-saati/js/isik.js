// Işık yardımcıları: adamın fenerindeki huzme ve parlama, kapı altından sızan ışık ile ayak gölgesi, yakına tutulunca kısılan el feneri.
import * as THREE from 'three';

export function buildLight(W, man, people, camera) {
  const scene = W.scene, { tex } = W.kit, G = (x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g); return g; };
  const glowT = tex(128, (g, s) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.18, 'rgba(255,255,255,.55)'); r.addColorStop(.5, 'rgba(255,255,255,.12)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, s, s); });

  // ---------- Adamın feneri: havada görünen huzme, sana dönünce göz alan parlama
  const rayM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(0xb9d0ff) }, a: { value: .3 }, t: { value: 0 } },
    vertexShader: 'varying vec3 n, v, w; varying vec2 q; void main(){ vec4 e = modelViewMatrix * vec4(position, 1.); n = normalMatrix * normal; v = -e.xyz; q = uv; w = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * e; }',
    fragmentShader: 'varying vec3 n, v, w; varying vec2 q; uniform vec3 c; uniform float a, t; void main(){ float d = abs(dot(normalize(n), normalize(v))), s = .85 + .15 * sin(w.x * 9. + w.y * 7. + t) * sin(w.z * 8. - t * .7); gl_FragColor = vec4(c * a * pow(d, 1.4) * pow(1. - q.y, 1.6) * smoothstep(0., .04, q.y) * s, 1.); }' });
  const CL = 3.8, beam = G(0, 0, 0); for (const [r, e, n] of [[.4, .02, 30], [.22, .016, 24]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(CL * r, e, CL, n, 1, true), rayM); c.rotation.x = Math.PI / 2; c.position.z = CL / 2; beam.add(c); } beam.visible = false;
  const flareM = new THREE.SpriteMaterial({ map: glowT, color: 0xdce8ff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 }), flare = new THREE.Sprite(flareM); flare.visible = false; scene.add(flare);
  const p = new THREE.Vector3(), q = new THREE.Vector3(), r = new THREE.Vector3();

  // ---------- Kapıların altı: koridor lambası ya da onun feneri içeri sızar, ayakları ışığı böler. W.foot: { k: kapı, x: yana kayma }
  const uni = () => ({ on: { value: 0 }, f: { value: new THREE.Vector2(.5, 0) }, c: { value: new THREE.Color(1, .95, .7) } }), sillM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: uni(),
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 q; uniform float on; uniform vec2 f; uniform vec3 c;
float ft(float x){ float w = mix(.075, .15, q.y); return 1. - f.y * (1. - smoothstep(w * .62, w, abs(q.x - x))); }
void main(){ float s = mix(.0, .16, q.y); float e = smoothstep(0., .04 + s, q.x) * smoothstep(1., .96 - s, q.x); gl_FragColor = vec4(c * on * pow(1. - q.y, 1.7) * e * ft(f.x - .15) * ft(f.x + .15), 1.); }` });
  const fG = new THREE.PlaneGeometry(.88, 1.15), lG = new THREE.PlaneGeometry(.86, .022); { const u = fG.attributes.uv, v = lG.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, 1 - u.getY(i)); for (let i = 0; i < v.count; i++) v.setY(i, 0); }
  const sills = Object.keys(W.idoor).map(k => { const [a, b, z0, z1] = W.idoor[k].shut, x = (a + b) / 2, s = Math.sign(x), z = (z0 + z1) / 2, u = uni(), m = sillM.clone(), g = G(x, 0, z), f = new THREE.Mesh(fG, m), l = new THREE.Mesh(lG, m); m.uniforms = u; g.rotation.y = s * Math.PI / 2; f.rotation.x = -Math.PI / 2; f.position.set(0, .0262, .03 + .575); l.position.set(0, .012, .027); g.add(f, l); g.visible = false; return { k, x, z, s, u, g, on: 0, b: 0, y: 0, L: z < 7.2 ? 'h0' : z < 14.2 ? 'h1' : 'h2' }; });
  const COLD = new THREE.Color(.8, .92, 1.15), WARM = new THREE.Color(1, .95, .66);

  // ---------- El fenerinin baktığı yere uzaklık: duvar, kapı, eşya ve kişiler kaba kutularla
  const o = { d: 3, k: 1 }, hit = (O, D, x0, x1, y1, z0, z1, m) => { let a = 0, b = m; for (const [s, d, l, h] of [[O.x, D.x, x0, x1], [O.y, D.y, 0, y1], [O.z, D.z, z0, z1]]) { if (Math.abs(d) < 1e-6) { if (s < l || s > h) return m; continue; } let t0 = (l - s) / d, t1 = (h - s) / d; if (t0 > t1) [t0, t1] = [t1, t0]; a = Math.max(a, t0); b = Math.min(b, t1); if (a > b) return m; } return a > .02 ? a : m; };
  function reach(O, D) { let m = 6; if (D.y < -.02) m = Math.min(m, -O.y / D.y); for (const [a, b, c, d] of W.solids) m = hit(O, D, a, b, Math.min(b - a, d - c) < .16 ? 2.9 : .8, c, d, m); for (const k in W.idoor) { const d = W.idoor[k]; if (d.a < .5) m = hit(O, D, d.shut[0], d.shut[1], 2.1, d.shut[2], d.shut[3], m); } for (const w of people) if (w.g.visible) { const g = w.g.position; m = hit(O, D, g.x - .22, g.x + .22, 1.95 + w.dy, g.z - .22, g.z + .22, m); } return m; }

  // Biri koridorda, biri odadayken aradaki kapı kapalıysa fener ışını görünmez
  const ayri = (a, b) => { const A = Math.abs(a.x) > 1.2, B = Math.abs(b.x) > 1.2; if (W.below || A === B && (!A || Math.sign(a.x) === Math.sign(b.x))) return false; for (const p of [a, b]) if (Math.abs(p.x) > 1.2 && !sills.some(w => w.s === Math.sign(p.x) && Math.abs(w.z - p.z) < 5 && W.idoor[w.k].a > .06)) return true; return false; };
  o.update = (dt, t, cam) => {
    r.set(0, 0, -1).applyQuaternion(camera.quaternion); o.d = reach(cam.pos, r); o.k += (Math.min(1, Math.max(.27, (o.d / 2) ** .92)) - o.k) * Math.min(1, dt * 5);
    beam.visible = man.torchOn && man.g.visible && !ayri(cam.pos, man.g.position); flare.visible = false; if (beam.visible) { man.torch.getWorldPosition(p); man.torch.target.getWorldPosition(q); beam.position.copy(p); beam.lookAt(q); rayM.uniforms.t.value = t; q.sub(p).normalize(); r.copy(cam.pos).sub(p); const d = r.length(), c = q.dot(r.divideScalar(d || 1)), v = Math.max(0, (c - .72) / .28); if (v > 0) { flare.visible = true; flare.position.copy(p).addScaledVector(r, .05); flareM.opacity = Math.min(1, v * v * 1.1) * (.92 + .08 * Math.sin(t * 23)); flare.scale.setScalar((.35 + .5 * v) * (.6 + .16 * d)); } }
    for (const w of sills) { const d = W.idoor[w.k], g = man.g.position, dz = g.z - w.z, ft = W.foot?.k === w.k ? W.foot : null, hall = man.g.visible && man.torchOn && Math.abs(g.x) < 1.2, shut = d.a < .06, lamp = W.below ? 0 : W.power * W.flick * W.lamp[w.L] * .5, want = !shut ? 0 : ft ? Math.max(lamp, ft.v ?? .75) : hall ? Math.max(lamp, .1, Math.min(1, 1.3 - Math.abs(dz) / 3.4)) : lamp; w.on += (want - w.on) * Math.min(1, dt * 6); w.b += ((shut && (ft || (man.g.visible && Math.abs(g.x) < 1.2 && Math.abs(dz) < .85)) ? 1 : 0) - w.b) * Math.min(1, dt * 7); w.y += ((ft ? ft.x || 0 : dz) - w.y) * Math.min(1, dt * 5); w.u.on.value = w.on * (.94 + .06 * Math.sin(t * 6.1)); w.u.f.value.set(.5 - w.s * w.y / .88, w.b * .97); w.u.c.value.lerp(hall || ft?.cold ? COLD : WARM, Math.min(1, dt * 8)); w.g.visible = w.on > .012 && !W.below && Math.abs(cam.pos.x) > 1.1 && Math.sign(cam.pos.x) === w.s && Math.abs(cam.pos.z - w.z) < 5; }
  };
  return o;
}
