// Piezas del video huevos_calcio: huevo con granitos de calcio, huevo abierto, bote, taller dentro de la gallina.
import * as T from 'three';
import { mat, mesh, rr, cvt, glow, cl, ss } from '../motor/web/formas.js';

const azar = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const PERFIL = 40;
// huevo de alto 1: punta arriba, base en y = 0
const radio = (y) => 0.385 * Math.sqrt(Math.max(0, 1 - (2 * y - 1) ** 2)) * (1 - 0.13 * (2 * y - 1));
const puntos = () => Array.from({ length: PERFIL + 1 }, (_, i) => { const y = (1 - Math.cos((i / PERFIL) * Math.PI)) / 2; return new T.Vector2(radio(y), y); });
const enHuevo = (y, a, sobre = 0) => new T.Vector3((radio(y) + sobre) * Math.cos(a), y, (radio(y) + sobre) * Math.sin(a));

const texturaCascara = (base) => cvt(512, 256, (x, w, h) => {
  const r = azar(91);
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 1500; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '110,62,34' : '236,188,140'},${0.1 + r() * 0.25})`; x.beginPath(); x.arc(r() * w, r() * h, 0.6 + r() * 1.8, 0, 7); x.fill(); }
});
const grano = () => {
  const g = new T.IcosahedronGeometry(1, 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const k = 1 + 0.28 * Math.sin(p.getX(i) * 7 + p.getY(i) * 5) * Math.cos(p.getZ(i) * 6);
    p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k);
  }
  g.computeVertexNormals(); return g;
};

/** Huevo de cáscara marrón con granitos de calcio (poner(t, { calcio: 0 a 1, giro })). familia: huevo */
export function crearHuevo({ alto = 0.075, bolitas = true, color = '#c98a58', semilla = 5 } = {}) {
  const g = new T.Group(), dentro = new T.Group(); g.add(dentro); dentro.scale.setScalar(alto);
  const cascara = mesh(new T.LatheGeometry(puntos(), 48), mat({ map: texturaCascara(color), roughness: 0.42 }), null, dentro);
  const r = azar(semilla), datos = [];
  const punto = (y, a, t, parche = false) => datos.push({ y, a, t, orden: r(), parche, giro: [r() * 6, r() * 6, r() * 6], esc: [1 + r() * 0.5, 1 + r() * 0.5, 0.75 + r() * 0.3] });
  for (const [cy, ca, n, ancho] of [[0.56, 1.45, 70, 0.17], [0.34, 2.45, 34, 0.12], [0.74, 0.55, 24, 0.09], [0.42, 4.4, 28, 0.13]])
    for (let i = 0; i < n; i++) { const d = Math.sqrt(r()) * ancho, q = r() * 6.283; punto(cl(cy + d * Math.sin(q), 0.06, 0.94), ca + d * Math.cos(q) * 3, 0.01 + r() * 0.017, d < ancho * 0.4); }
  for (let i = 0; i < 90; i++) punto(0.08 + r() * 0.84, r() * 6.283, 0.005 + r() * 0.008);
  const granos = new T.InstancedMesh(grano(), mat({ color: 0xf6efe0, roughness: 0.95 }), datos.length);
  granos.castShadow = granos.receiveShadow = true; dentro.add(granos);
  const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), s = new T.Vector3();
  const poner = (t, { calcio = bolitas ? 1 : 0, giro } = {}) => {
    if (giro !== undefined) dentro.rotation.y = giro;
    datos.forEach((d, i) => {
      const k = ss(d.orden * 0.75, d.orden * 0.75 + 0.25, calcio);
      q.setFromEuler(e.set(...d.giro));
      s.set(d.esc[0], d.esc[1], d.esc[2]).multiplyScalar(d.t * k * (d.parche ? 1.25 : 1) + 1e-5);
      m.compose(enHuevo(d.y, d.a, d.t * k * 0.25), q, s); granos.setMatrixAt(i, m);
    });
    granos.instanceMatrix.needsUpdate = true; granos.visible = calcio > 0.005;
  };
  poner(0);
  return { grupo: g, poner, dentro, cascara };
}

/** Plato con un huevo que se parte: poner(t, { abrir: 0 a 1 }) suelta clara limpia y yema redonda. familia: huevo */
export function crearHuevoAbierto({ alto = 0.3 } = {}) {
  const g = new T.Group();
  const perfilPlato = [[0.001, 0.012], [0.3, 0.012], [0.4, 0.02], [0.5, 0.075], [0.52, 0.085], [0.5, 0.092], [0.39, 0.042], [0.3, 0.034], [0.001, 0.034]].map((p) => new T.Vector2(...p));
  mesh(new T.LatheGeometry(perfilPlato, 56), mat({ color: 0xf4f6f8, roughness: 0.18 }), null, g);
  mesh(new T.TorusGeometry(0.455, 0.009, 8, 72), mat({ color: 0x3f6fb0 }), [0, 0.07, 0], g).rotation.x = Math.PI / 2;
  const clara = new T.Group(); g.add(clara);
  const forma = new T.Shape();
  for (let i = 0; i <= 64; i++) { const a = (i / 64) * 6.283, d = 0.27 * (1 + 0.1 * Math.sin(2 * a + 1) + 0.08 * Math.sin(3 * a)); const x = d * Math.cos(a), y = d * Math.sin(a); if (i) forma.lineTo(x, y); else forma.moveTo(x, y); }
  const gc = new T.ExtrudeGeometry(forma, { depth: 0.012, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.014, bevelSegments: 3 }); gc.rotateX(-Math.PI / 2);
  mesh(gc, mat({ color: 0xfffdf2, roughness: 0.12, transparent: true, opacity: 0.93 }), [0, 0.042, 0], clara);
  const yema = mesh(new T.SphereGeometry(0.115, 32, 20), mat({ color: 0xffa600, emissive: 0x6a3000, roughness: 0.14 }), [0.02, 0.085, 0.01], g);
  const entero = crearHuevo({ alto }); g.add(entero.grupo);
  const mitad = (lado) => {
    const h = new T.Group(); g.add(h);
    const corte = 0.5, pts = puntos().filter((p) => (lado > 0 ? p.y >= corte : p.y <= corte));
    const geo = new T.LatheGeometry(pts, 40), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) if (Math.abs(p.getY(i) - corte) < 0.05) p.setY(i, p.getY(i) + 0.045 * Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 9) * lado);
    geo.computeVertexNormals();
    const cuerpo = new T.Group(); cuerpo.position.y = -0.5; h.add(cuerpo);
    mesh(geo, mat({ map: texturaCascara('#c98a58'), roughness: 0.45 }), null, cuerpo);
    mesh(geo, mat({ color: 0xfbf4e6, side: T.BackSide, roughness: 0.6 }), null, cuerpo).scale.setScalar(0.985);
    const r = azar(lado > 0 ? 17 : 33), gg = grano(), mm = mat({ color: 0xf6efe0, roughness: 0.95 });
    for (let i = 0; i < 46; i++) { const y = lado > 0 ? 0.56 + r() * 0.36 : 0.08 + r() * 0.36, a = r() * 6.283, t = 0.012 + r() * 0.018; mesh(gg, mm, null, cuerpo).position.copy(enHuevo(y, a, t * 0.2)); cuerpo.children[cuerpo.children.length - 1].scale.setScalar(t); }
    h.scale.setScalar(alto); return h;
  };
  const arriba = mitad(1), abajo = mitad(-1);
  const poner = (t, { abrir = 0 } = {}) => {
    const k = ss(0.05, 0.5, abrir), c = ss(0.25, 0.9, abrir), partido = abrir > 0.05;
    entero.grupo.visible = !partido; entero.grupo.position.set(0, 0.075, 0); entero.grupo.rotation.z = 0.35 * Math.sin(Math.min(1, abrir * 20) * Math.PI) + 0.12;
    arriba.visible = abajo.visible = partido;
    arriba.position.set(-0.17 * k - 0.17 * c, 0.34 - 0.21 * c, -0.05 - 0.1 * c); arriba.rotation.z = 0.5 * k + 1.7 * c;
    abajo.position.set(0.17 * k + 0.19 * c, 0.28 - 0.15 * c, -0.05 - 0.1 * c); abajo.rotation.z = -0.5 * k - 1.7 * c;
    clara.visible = yema.visible = abrir > 0.15;
    clara.scale.set(0.15 + 0.85 * c, 1, 0.15 + 0.85 * c);
    yema.position.y = 0.34 - 0.255 * ss(0.15, 0.7, abrir); yema.scale.set(1, 0.72 + 0.06 * Math.sin(t * 9) * (1 - c), 1);
  };
  poner(0);
  return { grupo: g, poner, arriba, abajo };
}

/** Los dos medios cascarones ya vacíos, con los granitos por fuera. familia: huevo */
export function crearCascarones() {
  const h = crearHuevoAbierto(), g = new T.Group();
  h.poner(0, { abrir: 1 });
  h.abajo.position.set(-0.19, 0.15, 0); h.abajo.rotation.set(0.25, 0.6, 0.18);
  h.arriba.position.set(0.19, 0.15, 0); h.arriba.rotation.set(0.35, -0.4, Math.PI - 0.25);
  g.add(h.abajo, h.arriba);
  for (const o of h.grupo.children.slice(0, 2)) { const p = o.clone(); p.position.y -= 0.02; g.add(p); }
  return { grupo: g };
}

/** Bote de basura de pedal con tapa que se abre: poner(t, { abrir: 0 a 1 }). familia: bote */
export function crearBote({ color = 0x4f7d8c } = {}) {
  const g = new T.Group(), m = mat({ color, roughness: 0.3, metalness: 0.35 }), borde = mat({ color: 0xd9e2e6, metalness: 0.9, roughness: 0.25 });
  mesh(new T.CylinderGeometry(0.2, 0.165, 0.55, 40, 1, true), m, [0, 0.29, 0], g).material.side = T.DoubleSide;
  mesh(new T.CircleGeometry(0.19, 32), mat({ color: 0x14202a }), [0, 0.5, 0], g).rotation.x = -Math.PI / 2;
  for (const y of [0.04, 0.565]) mesh(new T.TorusGeometry(y < 0.1 ? 0.167 : 0.2, 0.013, 10, 48), borde, [0, y, 0], g).rotation.x = Math.PI / 2;
  mesh(rr(0.11, 0.02, 0.06, 0.008), borde, [0, 0.03, 0.2], g);
  const tapa = new T.Group(); tapa.position.set(0, 0.575, -0.2); g.add(tapa);
  mesh(new T.SphereGeometry(0.205, 36, 10, 0, 6.283, 0, 1.05), m, [0, -0.095, 0.2], tapa);
  const poner = (t, { abrir = 0 } = {}) => { tapa.rotation.x = -1.7 * abrir; };
  return { grupo: g, poner };
}

const rotulo = (texto, ancho, { fondo = '#fff8e6', tinta = '#33202a', alto = 0.2 } = {}) => {
  const tex = cvt(512, Math.round((512 * alto) / ancho), (x, w, h) => {
    x.fillStyle = fondo; x.beginPath(); x.roundRect(6, 6, w - 12, h - 12, 40); x.fill(); x.strokeStyle = tinta; x.lineWidth = 12; x.stroke();
    x.fillStyle = tinta; x.textAlign = 'center'; x.textBaseline = 'middle';
    let px = h * 0.55; x.font = `900 ${px}px sans-serif`; while (x.measureText(texto).width > w * 0.86) x.font = `900 ${(px -= 4)}px sans-serif`;
    x.fillText(texto, w / 2, h / 2 + 4);
  });
  return new T.Mesh(new T.PlaneGeometry(ancho, alto), new T.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
};

/**
 * Panza abierta de la gallina: un taller redondo donde el huevo gira y dos boquillas lo cubren de calcio.
 * Va delante de una gallina grande. poner(t, { calcio: 0 a 1, rocio: 0 a 1, sacudida: 0 a 1, grumos: 0 a 1, reloj: 0 a 1 }). familia: taller
 */
export function crearTaller() {
  const g = new T.Group();
  const medallon = new T.Group(); g.add(medallon);
  mesh(new T.CircleGeometry(0.66, 72), mat({ color: 0x6d2f46, roughness: 0.9 }), [0, 0, 0], medallon);
  mesh(new T.TorusGeometry(0.66, 0.055, 16, 96), mat({ color: 0xf6f1e6, roughness: 0.8 }), [0, 0, 0.01], medallon);
  const carne = mat({ color: 0x8c3f55, roughness: 0.95 });
  for (let i = 0; i < 22; i++) { const q = (i / 22) * 6.283; mesh(new T.SphereGeometry(0.085, 14, 10), carne, [0.585 * Math.cos(q), 0.585 * Math.sin(q), 0], medallon, false).scale.z = 0.45; }
  const maquina = new T.Group(); maquina.position.set(0, 0, 0.2); medallon.add(maquina);
  const acero = mat({ color: 0xc9d4da, metalness: 0.8, roughness: 0.3 });
  const mesa = new T.Group(); mesa.position.y = -0.34; maquina.add(mesa);
  mesh(new T.CylinderGeometry(0.27, 0.27, 0.05, 48), acero, [0, 0, 0], mesa);
  for (let i = 0; i < 10; i++) mesh(new T.SphereGeometry(0.02, 10, 8), mat({ color: 0xffd25a, emissive: 0x553300 }), [0.25 * Math.cos(i * 0.628), 0.035, 0.25 * Math.sin(i * 0.628)], mesa);
  mesh(new T.CylinderGeometry(0.05, 0.09, 0.14, 24), acero, [0, -0.09, 0], maquina).position.y = -0.43;
  const huevo = crearHuevo({ alto: 0.52, semilla: 11 }); huevo.grupo.position.y = -0.31; maquina.add(huevo.grupo);
  const boquillas = [-1, 1].map((lado) => {
    const b = new T.Group(); b.position.set(lado * 0.43, 0.1, 0.05); maquina.add(b);
    mesh(new T.CylinderGeometry(0.035, 0.065, 0.17, 20), mat({ color: 0xffc23a, metalness: 0.5, roughness: 0.3 }), [0, 0, 0], b).rotation.z = lado * 1.45;
    mesh(new T.CylinderGeometry(0.025, 0.025, 0.2, 12), acero, [lado * 0.16, 0.02, 0], b).rotation.z = Math.PI / 2;
    return b;
  });
  const n = 150, r = azar(23), polvo = new T.InstancedMesh(new T.IcosahedronGeometry(0.014, 0), mat({ color: 0xfff6e0, emissive: 0x6a5a3a }), n); maquina.add(polvo);
  const semillas = Array.from({ length: n }, () => [r() < 0.5 ? -1 : 1, r(), r() - 0.5, r() - 0.5]);
  // reloj de 20 horas, sobre el borde
  const reloj = new T.Group(); reloj.position.set(0.2, 0.42, 0.32); reloj.userData.base = 0.85; medallon.add(reloj);
  mesh(new T.CircleGeometry(0.19, 48), mat({ color: 0xfffaf0 }), [0, 0, 0], reloj);
  mesh(new T.TorusGeometry(0.19, 0.025, 12, 48), mat({ color: 0xd8262c }), [0, 0, 0.01], reloj);
  for (let i = 0; i < 12; i++) mesh(new T.BoxGeometry(0.012, 0.035, 0.008), mat({ color: 0x33202a }), [0.15 * Math.sin(i * 0.5236), 0.15 * Math.cos(i * 0.5236), 0.01], reloj).rotation.z = -i * 0.5236;
  const aguja = new T.Group(); aguja.position.z = 0.02; reloj.add(aguja); mesh(new T.BoxGeometry(0.02, 0.14, 0.01), mat({ color: 0x33202a }), [0, 0.06, 0], aguja);
  const horas = rotulo('20 HORAS', 0.52, { alto: 0.15, fondo: '#33202a', tinta: '#ffd23f' }); horas.position.set(0, -0.3, 0.05); reloj.add(horas);
  const m = new T.Matrix4();
  const poner = (t, { calcio = 0, rocio = 0, sacudida = 0, grumos = 0, reloj: hora = 0 } = {}) => {
    const temblor = sacudida * Math.sin(t * 38);
    maquina.position.x = temblor * 0.035; maquina.rotation.z = temblor * 0.06;
    mesa.rotation.y = t * 1.6;
    // calcio 0..1 aclara la capa; los grumos son los granitos que sobran
    huevo.poner(t, { calcio: grumos, giro: t * 1.6 });
    huevo.cascara.material.color.setScalar(1).lerp(new T.Color(0xfff2dd), 1 - calcio).multiplyScalar(1);
    huevo.cascara.material.emissive.set(0xffe9c8).multiplyScalar((1 - calcio) * 0.35);
    semillas.forEach(([lado, fase, a, b], i) => {
      const k = (fase + t * 1.3) % 1, vivo = i < n * rocio;
      m.makeTranslation(lado * (0.36 - 0.24 * k) + a * 0.12 * k, 0.09 - 0.14 * k + b * 0.34 * k, 0.05 + a * b * 0.4);
      const s = vivo ? 0.6 + 0.8 * fase : 0; m.scale(new T.Vector3(s, s, s)); polvo.setMatrixAt(i, m);
    });
    polvo.instanceMatrix.needsUpdate = true; polvo.visible = rocio > 0.01;
    boquillas.forEach((b, i) => { b.rotation.z = (i ? -1 : 1) * sacudida * Math.sin(t * 26 + i) * 0.35; });
    reloj.visible = hora > 0.01; reloj.scale.setScalar(Math.max(0.01, Math.min(1, hora * 3)) * reloj.userData.base); aguja.rotation.z = -hora * 6.283 * 2;
  };
  poner(0);
  return { grupo: g, poner };
}

/** Dedo índice con la mano cerrada detrás, apunta hacia -x (para rozar la cáscara). familia: mano */
export function crearDedo({ piel = 0xdfa07a } = {}) {
  const g = new T.Group(), m = mat({ color: piel, roughness: 0.6 });
  const capsula = (largo, r, x, y, z, rz = Math.PI / 2) => { const o = mesh(new T.CapsuleGeometry(r, largo, 8, 20), m, [x, y, z], g); o.rotation.z = rz; return o; };
  capsula(0.075, 0.014, 0.052, 0, 0); // índice: punta en x = 0
  mesh(new T.SphereGeometry(0.0095, 16, 12), mat({ color: 0xf2c4b4, roughness: 0.25 }), [0.017, 0.011, 0], g).scale.set(1.5, 0.45, 0.85);
  mesh(new T.SphereGeometry(0.047, 28, 20), m, [0.14, -0.022, -0.012], g).scale.set(1.3, 0.95, 0.95);
  for (let i = 0; i < 3; i++) capsula(0.04, 0.0145, 0.115, -0.022 - i * 0.012, 0.006 - i * 0.021, Math.PI / 2 + 0.25);
  capsula(0.045, 0.017, 0.118, -0.01, 0.033, Math.PI / 2 - 0.35);
  const brazo = mesh(new T.CylinderGeometry(0.036, 0.045, 0.3, 24), m, [0.31, -0.035, -0.015], g); brazo.rotation.z = Math.PI / 2 - 0.12;
  mesh(new T.CylinderGeometry(0.052, 0.058, 0.18, 24), mat({ color: 0x8a5fa8, roughness: 0.9 }), [0.45, -0.052, -0.015], g).rotation.z = Math.PI / 2 - 0.12;
  return g;
}

/** Sartén con un huevo estrellado que burbujea y humea: poner(t, { cae: 0 a 1 }). familia: sarten */
export function crearSarten() {
  const g = new T.Group(), hierro = mat({ color: 0x2b303a, metalness: 0.65, roughness: 0.4 });
  const perfil = [[0.001, 0], [0.34, 0], [0.4, 0.09], [0.375, 0.092], [0.325, 0.022], [0.001, 0.022]].map((p) => new T.Vector2(...p));
  mesh(new T.LatheGeometry(perfil, 48), hierro, null, g).material.side = T.DoubleSide;
  mesh(rr(0.34, 0.075, 0.035, 0.03), mat({ color: 0x1b1d22, roughness: 0.6 }), [0.55, 0.07, 0], g).rotation.x = -Math.PI / 2;
  const huevo = new T.Group(); g.add(huevo);
  const forma = new T.Shape();
  for (let i = 0; i <= 64; i++) { const a = (i / 64) * 6.283, d = 0.23 * (1 + 0.11 * Math.sin(2 * a) + 0.08 * Math.sin(5 * a + 1)); if (i) forma.lineTo(d * Math.cos(a), d * Math.sin(a)); else forma.moveTo(d, 0); }
  const gc = new T.ExtrudeGeometry(forma, { depth: 0.01, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.012, bevelSegments: 2 }); gc.rotateX(-Math.PI / 2);
  mesh(gc, mat({ color: 0xfffbee, roughness: 0.3 }), [0, 0.034, 0], huevo);
  mesh(new T.TorusGeometry(0.235, 0.008, 8, 64), mat({ color: 0xd9974a, roughness: 0.7 }), [0, 0.035, 0], huevo).rotation.x = Math.PI / 2;
  mesh(new T.SphereGeometry(0.095, 32, 20), mat({ color: 0xffa600, emissive: 0x6a3000, roughness: 0.14 }), [0.02, 0.06, 0.01], huevo).scale.y = 0.62;
  const r = azar(3), burbujas = Array.from({ length: 22 }, () => { const a = r() * 6.283, d = 0.14 + r() * 0.11; return { o: mesh(new T.SphereGeometry(0.007, 10, 8), mat({ color: 0xfff3d0, roughness: 0.1 }), [d * Math.cos(a), 0.052, d * Math.sin(a)], huevo, false), f: r() }; });
  const humo = Array.from({ length: 7 }, (_, i) => glow([0, 0.2, 0], 0xffffff, 0.3, g, 0.09));
  const poner = (t, { cae = 1 } = {}) => {
    const k = cl(cae); huevo.visible = k > 0.001; huevo.position.y = (1 - k) * 0.1; huevo.scale.set(0.35 + 0.65 * k, 1, 0.35 + 0.65 * k);
    burbujas.forEach((b) => { const f = (b.f + t * 2.2) % 1; b.o.scale.setScalar(k > 0.95 ? Math.sin(f * Math.PI) : 0.001); });
    humo.forEach((h, i) => { const f = (i / 7 + t * 0.45) % 1; h.position.set(0.16 * Math.sin(i * 2.4 + t), 0.08 + f * 0.45, 0.14 * Math.cos(i * 3)); h.material.opacity = k * 0.12 * Math.sin(f * Math.PI); h.scale.setScalar(0.2 + 0.3 * f); });
  };
  poner(0);
  return { grupo: g, poner };
}

/** Huevo sospechoso bajo una campana de vidrio, con signo de pregunta (adelanto de la segunda parte). familia: huevo */
export function crearCampana() {
  const g = new T.Group();
  mesh(new T.CylinderGeometry(0.27, 0.29, 0.05, 48), mat({ color: 0x5a3a28, roughness: 0.6 }), [0, 0.025, 0], g);
  const h = crearHuevo({ alto: 0.26, bolitas: false, color: '#a9774f', semilla: 40 }); h.grupo.position.y = 0.05; g.add(h.grupo);
  const r = azar(77), mm = mat({ color: 0x55603f, roughness: 1 });
  for (let i = 0; i < 70; i++) { const y = 0.4 + r() * 0.3, a = 1.1 + r() * 1.2; mesh(new T.SphereGeometry(0.018 + r() * 0.022, 8, 6), mm, null, h.dentro).position.copy(enHuevo(y, a, 0.004)); h.dentro.children[h.dentro.children.length - 1].scale.z = 0.8; }
  const vidrio = mat({ color: 0xcfe8ff, transparent: true, opacity: 0.3, roughness: 0.05, metalness: 0.3, depthWrite: false });
  mesh(new T.CylinderGeometry(0.24, 0.24, 0.26, 48, 1, true), vidrio, [0, 0.18, 0], g, false);
  mesh(new T.SphereGeometry(0.24, 48, 18, 0, 6.283, 0, Math.PI / 2), vidrio, [0, 0.31, 0], g, false);
  mesh(new T.SphereGeometry(0.035, 20, 14), mat({ color: 0xd8a640, metalness: 0.8, roughness: 0.25 }), [0, 0.575, 0], g);
  for (const y of [0.06]) mesh(new T.TorusGeometry(0.24, 0.008, 8, 64), mat({ color: 0xe8f4ff, roughness: 0.1, metalness: 0.6 }), [0, y, 0], g).rotation.x = Math.PI / 2;
  const signo = rotulo('?', 0.15, { fondo: '#ffcf4a', alto: 0.13 }); signo.position.set(0.085, 0.064, 0.31); g.add(signo);
  const poner = (t, { giro = t * 0.5 } = {}) => { h.dentro.rotation.y = giro; signo.rotation.z = 0.08 * Math.sin(t * 3); };
  return { grupo: g, poner };
}

/** Pila de monedas que sube con el dinero perdido: poner(t, { n: 0 a 1 }). familia: moneda */
export function crearMonedas({ total = 14 } = {}) {
  const g = new T.Group(), oro = mat({ color: 0xf2bb3a, metalness: 0.85, roughness: 0.28 });
  const lista = Array.from({ length: total }, (_, i) => { const m = mesh(new T.CylinderGeometry(0.045, 0.045, 0.012, 28), oro, [(i % 2) * 0.1 + 0.004 * Math.sin(i * 7), 0.006 + Math.floor(i / 2) * 0.013, 0.004 * Math.cos(i * 5)], g); return m; });
  const poner = (t, { n = 1 } = {}) => lista.forEach((m, i) => { m.visible = i < n * total; });
  return { grupo: g, poner };
}

/** Tabla de cocina grande con cubierta de madera, para los primeros planos. familia: mesa */
export function crearCubierta({ color = '#b57a4a' } = {}) {
  const tex = cvt(512, 512, (x, w, h) => {
    const r = azar(8); x.fillStyle = color; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { x.strokeStyle = `rgba(${r() < 0.5 ? '90,50,25' : '240,200,150'},.22)`; x.lineWidth = 1 + r() * 4; const y = r() * h; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(w * 0.3, y + 14 * (r() - 0.5), w * 0.7, y + 18 * (r() - 0.5), w, y + 8 * (r() - 0.5)); x.stroke(); }
  });
  const g = new T.Group();
  mesh(rr(3, 1.6, 0.08, 0.06), mat({ map: tex, roughness: 0.55 }), [0, -0.04, 0], g).rotation.x = -Math.PI / 2;
  return g;
}

/** Comedero de la gallina con grano y muchos trozos blancos de calcio. familia: comedero */
export function crearComedero() {
  const g = new T.Group(), r = azar(19);
  const perfil = [[0.001, 0], [0.2, 0], [0.27, 0.1], [0.245, 0.11], [0.19, 0.03], [0.001, 0.03]].map((p) => new T.Vector2(...p));
  mesh(new T.LatheGeometry(perfil, 40), mat({ color: 0xb5532e, roughness: 0.7 }), null, g).material.side = T.DoubleSide;
  const maiz = mat({ color: 0xe9b040, roughness: 0.6 }), cal = mat({ color: 0xfbf8ef, roughness: 0.9 }), gg = grano();
  for (let i = 0; i < 190; i++) {
    const a = r() * 6.283, d = Math.sqrt(r()) * 0.19, es = i % 3 !== 0;
    const o = mesh(gg, es ? cal : maiz, [d * Math.cos(a), 0.05 + 0.08 * (1 - d / 0.2) * r(), d * Math.sin(a)], g);
    o.scale.setScalar(es ? 0.018 + r() * 0.012 : 0.015);
  }
  return g;
}

/** Huevo con una bolita grande: poner(t, { grieta: 0 a 1 }) abre rajitas a su alrededor. familia: huevo */
export function crearHuevoGrande({ alto = 0.3 } = {}) {
  const h = crearHuevo({ alto, semilla: 31, bolitas: false });
  const y0 = 0.55, a0 = Math.PI / 2;
  const bulto = mesh(grano(), mat({ color: 0xf6efe0, roughness: 0.95 }), null, h.dentro);
  bulto.position.copy(enHuevo(y0, a0, 0.012)); bulto.scale.set(0.085, 0.075, 0.05);
  const tinta = mat({ color: 0x4a2412, roughness: 1 });
  const rayas = [[0.3, 1], [2.3, 0.8], [3.5, 1.1], [5.2, 0.9]].map(([dir, largo], n) => {
    const pts = [];
    for (let i = 0; i <= 5; i++) { const d = 0.08 + (i / 5) * 0.17 * largo, z = 0.02 * ((i + n) % 2 ? 1 : -1); pts.push(enHuevo(cl(y0 + Math.sin(dir) * d + z, 0.05, 0.95), a0 + Math.cos(dir) * d * 2.4 + z, 0.004)); }
    const o = mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, 0.0036, 6), tinta, null, h.dentro, false); return o;
  });
  const poner = (t, { grieta = 0, giro = 0 } = {}) => {
    h.dentro.rotation.y = giro;
    rayas.forEach((o, i) => { const k = ss(i * 0.18, i * 0.18 + 0.45, grieta); o.visible = k > 0.01; const total = o.geometry.index.count; o.geometry.setDrawRange(0, Math.floor((total * k) / 36) * 36); });
  };
  poner(0);
  return { grupo: h.grupo, poner };
}

/** Junta varias piezas en un solo grupo para mirarlas como una. */
export function juntar(...piezas) { const g = new T.Group(); for (const [o, x = 0, z = 0] of piezas) { o.position.set(x, 0, z); g.add(o); } return g; }

/** Plato pequeño con un huevo frito, para sostenerlo y enseñarlo. familia: huevo */
export function crearPlatoFrito() {
  const g = new T.Group();
  const perfil = [[0.001, 0], [0.1, 0], [0.15, 0.028], [0.145, 0.034], [0.095, 0.012], [0.001, 0.012]].map((p) => new T.Vector2(...p));
  mesh(new T.LatheGeometry(perfil, 48), mat({ color: 0xf4f6f8, roughness: 0.18 }), null, g).material.side = T.DoubleSide;
  mesh(new T.TorusGeometry(0.135, 0.004, 8, 64), mat({ color: 0x3f6fb0 }), [0, 0.027, 0], g).rotation.x = Math.PI / 2;
  const forma = new T.Shape();
  for (let i = 0; i <= 48; i++) { const a = (i / 48) * 6.283, d = 0.078 * (1 + 0.1 * Math.sin(3 * a) + 0.07 * Math.sin(5 * a + 1)); if (i) forma.lineTo(d * Math.cos(a), d * Math.sin(a)); else forma.moveTo(d, 0); }
  const gc = new T.ExtrudeGeometry(forma, { depth: 0.003, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.004, bevelSegments: 2 }); gc.rotateX(-Math.PI / 2);
  mesh(gc, mat({ color: 0xfffbee, roughness: 0.3 }), [0, 0.018, 0], g);
  mesh(new T.SphereGeometry(0.033, 28, 18), mat({ color: 0xffa600, emissive: 0x6a3000, roughness: 0.14 }), [0.006, 0.028, 0.002], g).scale.y = 0.65;
  return g;
}

/** Letrero de cartón con un texto, de pie: para que se entienda de un vistazo. familia: letrero */
export function crearLetrero(texto = 'AVISO', ancho = 0.5, { poste = 0, ...opciones } = {}) { const g = new T.Group(), o = rotulo(texto, ancho, { alto: ancho * 0.36, ...opciones }); o.position.y = ancho * 0.18; g.add(o); if (poste) mesh(new T.CylinderGeometry(0.014, 0.018, poste + 0.05, 16), mat({ color: 0x7a5230, roughness: 0.8 }), [0, (0.05 - poste) / 2, -0.02], g); return g; }

