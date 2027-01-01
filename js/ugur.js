// Kapının üstündeki uğur, oyunun diline göre değişir. Türkçede nazar boncuğu sahnede ayrıca çizilir.
// Almanca: Üç Kral gecesi kapıya tebeşirle yazılan harfler. Öbürleri: uçları yukarı bakan at nalı. +z yönüne bakar, yaklaşık 16 cm
export function ugur(THREE, dil) {
  const g = new THREE.Group();
  if (dil === 'de') {
    const c = document.createElement('canvas'); c.width = 768; c.height = 128; const q = c.getContext('2d'); q.font = '600 84px "Segoe Print","Bradley Hand","Chalkboard SE",cursive'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.translate(384, 66); q.rotate(-.012);
    for (const [a, w] of [[.28, 9], [.8, 3.4]]) { q.strokeStyle = `rgba(236,232,220,${a})`; q.lineWidth = w; q.strokeText('20 ✶ C + M + B ✶ 26', 0, 0, 720); } q.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 900; i++) { q.fillStyle = `rgba(0,0,0,${Math.random() * .8})`; q.fillRect(Math.random() * 768 - 384, Math.random() * 128 - 64, 1 + Math.random() * 3, 1.5); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(.54, .09), new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 })); g.add(m); return g;
  }
  const m = new THREE.MeshStandardMaterial({ color: 0x6b6460, roughness: .5, metalness: .55 }), k = new THREE.MeshStandardMaterial({ color: 0x0c0b0a, roughness: .7 }), A = 4.75, a0 = Math.PI / 2 + (Math.PI * 2 - A) / 2, n = new THREE.Mesh(new THREE.TorusGeometry(.062, .0125, 8, 34, A), m);
  n.rotation.z = a0; n.scale.z = .5; const s = new THREE.Group(); s.scale.y = 1.16; s.add(n); g.add(s);
  for (const e of [0, A]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.03, .016, .015), m); b.position.set(Math.cos(a0 + e) * .062, Math.sin(a0 + e) * .062, .002); s.add(b); }
  for (let i = 0; i < 7; i++) { const a = a0 + A * (.14 + i * .12), b = new THREE.Mesh(new THREE.CylinderGeometry(.0034, .0034, .006, 6), k); b.rotation.x = Math.PI / 2; b.position.set(Math.cos(a) * .062, Math.sin(a) * .062, .0065); s.add(b); } return g;
}
