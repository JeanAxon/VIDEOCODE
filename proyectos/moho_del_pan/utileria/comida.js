import * as T from 'three';

/** familia: pan */
function mat(color, rough = 0.85) { return new T.MeshStandardMaterial({ color, roughness: rough }); }
function sphere(r, color, x, y, z, sx = 1, sy = 1, sz = 1, rough = 0.8) {
  const m = new T.Mesh(new T.SphereGeometry(r, 10, 8), mat(color, rough));
  m.position.set(x, y, z); m.scale.set(sx, sy, sz); return m;
}
function tubo(a, b, r, color) {
  const va = new T.Vector3(...a), vb = new T.Vector3(...b);
  const len = va.distanceTo(vb);
  const m = new T.Mesh(new T.CylinderGeometry(r, r, len, 6), mat(color, 0.9));
  m.position.copy(va).add(vb).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  return m;
}

/** Rebanada gigante en corte: miga, corteza, mancha verde, raíces blancas, bacterias y toxinas. */
export function crearRebanadaGigante({ ancho = 1, alto = 1.2, grosor = 0.14, moho = true, raices = true } = {}) {
  const g = new T.Group(); g.name = 'rebanada';
  const s = new T.Shape();
  s.moveTo(-ancho / 2, 0); s.lineTo(ancho / 2, 0); s.lineTo(ancho / 2, alto * 0.72);
  s.quadraticCurveTo(ancho * 0.42, alto, 0, alto);
  s.quadraticCurveTo(-ancho * 0.42, alto, -ancho / 2, alto * 0.72);
  s.lineTo(-ancho / 2, 0);
  const ext = new T.ExtrudeGeometry(s, { depth: grosor, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 12 });
  const corteza = new T.Mesh(ext, mat('#b6763a', 0.95));
  corteza.position.z = -grosor / 2; g.add(corteza);
  const inner = new T.Shape();
  const k = 0.92;
  inner.moveTo(-ancho * k / 2, 0.03); inner.lineTo(ancho * k / 2, 0.03); inner.lineTo(ancho * k / 2, alto * 0.72);
  inner.quadraticCurveTo(ancho * 0.4, alto * 0.94, 0, alto * 0.94);
  inner.quadraticCurveTo(-ancho * 0.4, alto * 0.94, -ancho * k / 2, alto * 0.72);
  inner.lineTo(-ancho * k / 2, 0.03);
  const miga = new T.Mesh(new T.ExtrudeGeometry(inner, { depth: 0.03, bevelEnabled: false, curveSegments: 12 }), mat('#f3e2c0', 1));
  miga.position.z = grosor / 2 - 0.005; g.add(miga);

  // poros de la miga
  const poros = new T.Group(); poros.name = 'poros';
  const pm = mat('#d9bf92', 1);
  for (let i = 0; i < 38; i++) {
    const a = Math.sin(i * 12.7) * 0.5, b = Math.cos(i * 7.3) * 0.5;
    const m = new T.Mesh(new T.CircleGeometry(0.02 + Math.abs(a) * 0.025, 8), pm);
    m.position.set(a * ancho * 0.75, 0.12 + Math.abs(b) * alto * 0.76, grosor / 2 + 0.026); g.add(m);
  }
  g.add(poros);

  if (moho) {
    const mg = new T.Group(); mg.name = 'moho';
    const colores = ['#3f7a34', '#5d9a45', '#2d5a28', '#7ab355', '#8fbf6a'];
    for (let i = 0; i < 22; i++) {
      const x = ancho * 0.22 + Math.sin(i * 2.1) * 0.13 + (i % 3) * 0.03;
      const y = alto * 0.72 + Math.cos(i * 1.7) * 0.08;
      const r = 0.045 + (i % 4) * 0.018;
      mg.add(sphere(r, colores[i % colores.length], x, y, grosor / 2 + 0.03, 1, 0.9, 0.55));
    }
    // pelusa verde que se eriza en la corteza
    for (let i = 0; i < 16; i++) {
      const c = new T.Mesh(new T.ConeGeometry(0.008, 0.07 + (i % 4) * 0.02, 5), mat('#7fb35a', 1));
      c.position.set(ancho * 0.2 + Math.sin(i * 3.1) * 0.16, alto * 0.73 + (i % 3) * 0.05, grosor / 2 + 0.05);
      c.rotation.z = Math.sin(i) * 0.6; c.rotation.x = 0.4; mg.add(c);
    }
    g.add(mg);
  }
  if (raices) {
    const rg = new T.Group(); rg.name = 'raices';
    rg.position.set(ancho * 0.3, alto * 0.72, grosor / 2 + 0.035);
    const blanco = '#fbf7ec';
    const ramas = [
      [[0, 0, 0], [-0.04, -0.22, 0], [-0.1, -0.45, 0], [-0.08, -0.7, 0]],
      [[0, 0, 0], [0.05, -0.25, 0], [0.16, -0.5, 0], [0.12, -0.78, 0]],
      [[0, 0, 0], [-0.14, -0.18, 0], [-0.3, -0.36, 0], [-0.34, -0.62, 0]],
      [[0, 0, 0], [0.02, -0.3, 0], [-0.03, -0.55, 0], [0.03, -0.82, 0]],
      [[0, 0, 0], [0.18, -0.2, 0], [0.3, -0.4, 0], [0.38, -0.6, 0]],
    ];
    for (const pts of ramas) {
      for (let i = 0; i < pts.length - 1; i++) rg.add(tubo(pts[i], pts[i + 1], 0.011 - i * 0.002, blanco));
      // ramitas laterales
      for (let i = 1; i < pts.length - 1; i++) {
        const p = pts[i], d = i % 2 ? 0.08 : -0.09;
        rg.add(tubo(p, [p[0] + d, p[1] - 0.12, 0], 0.006, blanco));
      }
    }
    g.add(rg);
  }
  const bg = new T.Group(); bg.name = 'bacterias';
  for (let i = 0; i < 30; i++) {
    const x = (Math.sin(i * 5.3) * 0.36) - 0.05, y = 0.16 + Math.abs(Math.cos(i * 3.9)) * alto * 0.62;
    bg.add(sphere(0.018, i % 2 ? '#5bc0de' : '#7f5bd6', x, y, grosor / 2 + 0.035));
  }
  g.add(bg);
  const tg = new T.Group(); tg.name = 'toxinas';
  for (let i = 0; i < 18; i++) {
    const x = Math.sin(i * 4.7) * 0.36, y = 0.2 + Math.abs(Math.cos(i * 2.3)) * alto * 0.58;
    tg.add(sphere(0.03, '#f2c230', x, y, grosor / 2 + 0.045, 1, 1, 0.45, 0.35));
  }
  g.add(tg);
  return g;
}

/** familia: queso */
export function crearQueso({ moho = true } = {}) {
  const g = new T.Group(); g.name = 'queso';
  const s = new T.Shape(); s.moveTo(-0.3, 0); s.lineTo(0.3, 0); s.lineTo(0.22, 0.24); s.lineTo(-0.26, 0.2); s.closePath();
  const ext = new T.ExtrudeGeometry(s, { depth: 0.26, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 });
  ext.translate(0, 0.02, -0.13);
  const q = new T.Mesh(ext, mat('#f1cc55', 0.8)); g.add(q);
  for (let i = 0; i < 6; i++) {
    g.add(sphere(0.032 - (i % 2) * 0.01, '#c99a2e', -0.18 + (i % 3) * 0.16, 0.07 + Math.floor(i / 3) * 0.09, 0.14, 1, 1, 0.25));
  }
  if (moho) {
    const m = new T.Group(); m.name = 'moho';
    for (let i = 0; i < 8; i++) m.add(sphere(0.028, i % 2 ? '#4e8a3c' : '#76aa52', 0.14 + Math.sin(i) * 0.03, 0.16 + Math.cos(i) * 0.03, 0.15, 1, 0.9, 0.5));
    g.add(m);
  }
  return g;
}

/** familia: zanahoria */
export function crearZanahoria() {
  const g = new T.Group(); g.name = 'zanahoria';
  const z = new T.Mesh(new T.ConeGeometry(0.06, 0.34, 12), mat('#e87822', 0.8));
  z.rotation.z = Math.PI / 2; z.position.y = 0.06; g.add(z);
  const hojas = new T.Group(); hojas.name = 'hojas'; hojas.position.set(-0.17, 0.07, 0);
  for (let i = 0; i < 5; i++) {
    const h = new T.Mesh(new T.ConeGeometry(0.018, 0.14, 6), mat('#4e9b42', 0.9));
    h.position.set(-0.04, 0.02 + (i - 2) * 0.015, (i - 2) * 0.018);
    h.rotation.z = Math.PI / 2 - (i - 2) * 0.25; hojas.add(h);
  }
  g.add(hojas); return g;
}

/** familia: sello */
export function crearSello({ texto = 'TIRA TODO', color = '#b3261e' } = {}) {
  const g = new T.Group(); g.name = 'sello';
  const base = new T.Mesh(new T.CylinderGeometry(0.32, 0.32, 0.12, 32), mat(color, 0.5));
  base.position.y = 0.06; g.add(base);
  const mango = new T.Mesh(new T.CylinderGeometry(0.06, 0.08, 0.3, 16), mat('#3b2a20', 0.6));
  mango.position.y = 0.27; g.add(mango);
  const c = (typeof document !== 'undefined') ? document.createElement('canvas') : null;
  if (c) {
    c.width = 512; c.height = 128; const ctx = c.getContext('2d');
    ctx.fillStyle = color; ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = '#fff7ed'; ctx.font = 'bold 64px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(texto, 256, 68);
    const tex = new T.CanvasTexture(c);
    const placa = new T.Mesh(new T.PlaneGeometry(0.56, 0.14), new T.MeshBasicMaterial({ map: tex }));
    placa.position.set(0, 0.14, 0); placa.rotation.x = -Math.PI / 2; g.add(placa);
  }
  return g;
}

/** familia: basura */
export function crearBasura({ color = '#5c6b73' } = {}) {
  const g = new T.Group(); g.name = 'basura';
  const cuerpo = new T.Mesh(new T.CylinderGeometry(0.32, 0.26, 0.7, 20), mat(color, 0.7));
  cuerpo.position.y = 0.35; g.add(cuerpo);
  const tapa = new T.Group(); tapa.name = 'tapa'; tapa.position.set(-0.32, 0.72, 0);
  const disco = new T.Mesh(new T.CylinderGeometry(0.34, 0.34, 0.06, 20), mat('#39454c', 0.6));
  disco.position.set(0.32, 0, 0); tapa.add(disco);
  g.add(tapa); return g;
}

/** familia: panero */
export function crearPanero() {
  const g = new T.Group(); g.name = 'panero';
  const caja = new T.Mesh(new T.BoxGeometry(0.62, 0.34, 0.4), mat('#d9d2c3', 0.7));
  caja.position.y = 0.17; g.add(caja);
  const tapa = new T.Mesh(new T.BoxGeometry(0.66, 0.05, 0.44), mat('#b9b0a0', 0.6));
  tapa.position.y = 0.37; tapa.name = 'tapaPanero'; g.add(tapa);
  return g;
}

/** familia: plato */
export function crearPlato() {
  const g = new T.Group(); g.name = 'plato';
  const p = new T.Mesh(new T.CylinderGeometry(0.3, 0.24, 0.03, 24), mat('#f5f3ee', 0.4));
  p.position.y = 0.015; g.add(p); return g;
}

/** familia: moneda */
export function crearMoneda() {
  const g = new T.Group(); g.name = 'moneda';
  const m = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 0.012, 24), mat('#d4a531', 0.35));
  m.rotation.x = Math.PI / 2; m.position.y = 0.07; g.add(m); return g;
}

/** familia: esporas */
export function crearEsporas({ cantidad = 26 } = {}) {
  const g = new T.Group(); g.name = 'esporas';
  for (let i = 0; i < cantidad; i++) {
    const a = i * 2.399, r = 0.05 + (i % 5) * 0.05;
    g.add(sphere(0.02 + (i % 3) * 0.007, '#9b7fc7', Math.cos(a) * r * 0.6, 0.1 + (i % 7) * 0.07, Math.sin(a) * r * 0.5, 1, 1, 1, 0.5));
  }
  return g;
}

/** familia: cuchillo */
export function crearCuchillo() {
  const g = new T.Group(); g.name = 'cuchillo';
  const hoja = new T.Mesh(new T.BoxGeometry(0.26, 0.012, 0.05), mat('#cfd6dc', 0.25));
  hoja.position.set(0.1, 0.02, 0); g.add(hoja);
  const filo = new T.Mesh(new T.BoxGeometry(0.24, 0.006, 0.012), mat('#eef2f5', 0.15));
  filo.position.set(0.11, 0.012, -0.025); g.add(filo);
  const mango = new T.Mesh(new T.BoxGeometry(0.13, 0.035, 0.035), mat('#3a2a20', 0.6));
  mango.position.set(0.0, 0.02, 0); g.add(mango);
  return g;
}

/** familia: bolsa */
export function crearBolsaPan() {
  const g = new T.Group(); g.name = 'bolsa';
  const plastico = new T.Mesh(new T.BoxGeometry(0.27, 0.38, 0.16), new T.MeshStandardMaterial({ color: '#e7eef3', roughness: 0.35, transparent: true, opacity: 0.42 }));
  plastico.position.y = 0.19; g.add(plastico);
  for (let i = 0; i < 3; i++) {
    const r = new T.Mesh(new T.BoxGeometry(0.22, 0.035, 0.12), mat('#e2c184', 0.95));
    r.position.set(0, 0.08 + i * 0.075, 0); g.add(r);
    const c = new T.Mesh(new T.BoxGeometry(0.23, 0.012, 0.13), mat('#b6763a', 0.9));
    c.position.set(0, 0.105 + i * 0.075, 0); g.add(c);
  }
  const amarre = new T.Mesh(new T.TorusGeometry(0.05, 0.008, 6, 12), mat('#d8dde0', 0.5));
  amarre.position.y = 0.4; amarre.rotation.x = Math.PI / 2; g.add(amarre);
  return g;
}
