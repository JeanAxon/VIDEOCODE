// Adulto estilizado: la misma base da el hijo y, con canas, lentes y bigote, a su papá (la foto de la cartera).
import * as THREE from 'three';
import { V3, mate, gauss, malla, tubo, geoTubo, mez } from './piezas.js';

/** Mano: dedos hacia +z, palma hacia -y. `pinza` = 0 abierta, 1 sujetando algo plano. */
export function crearMano(mat, lado = 1, pinza = 0) {
  const g = new THREE.Group();
  const palma = malla(new THREE.SphereGeometry(0.05, 28, 20), mat, 0, 0, 0.005); palma.scale.set(0.92, 0.42, 1.08); g.add(palma);
  for (let i = 0; i < 4; i += 1) {
    const x = lado * (-0.034 + i * 0.0225); const l = [0.064, 0.077, 0.072, 0.056][i];
    const y1 = mez(-0.004, -0.012, pinza); const y2 = mez(0.004, -0.032, pinza); const z2 = mez(l, l * 0.72, pinza);
    g.add(tubo([V3(x, 0.004, 0.034), V3(x * 1.05, y1 + 0.004, 0.036 + l * 0.52), V3(x * 1.08, y2, 0.036 + z2)], [0.0135, 0.0125, 0.0108], mat, 12));
  }
  g.add(tubo([V3(-lado * 0.034, -0.002, -0.012), V3(-lado * mez(0.066, 0.05, pinza), mez(-0.004, -0.026, pinza), 0.018), V3(-lado * mez(0.078, 0.028, pinza), mez(0.002, -0.038, pinza), mez(0.05, 0.062, pinza))], [0.0165, 0.0145, 0.0118], mat, 12));
  return g;
}

export function crearPersona({ piel: cPiel = '#d69a72', pelo: cPelo = '#2a1a12', canas = false, ropa = '#c4552f', camiseta = '#f3e7d3' } = {}) {
  const raiz = new THREE.Group();
  const cuello = new THREE.Group(); cuello.position.set(0, 1.43, 0); raiz.add(cuello);
  const cab = new THREE.Group(); cab.position.set(0, 0.215, 0.02); cab.scale.setScalar(0.52); cuello.add(cab);
  const brillo = { roughness: 0.52, sheen: 0.25, sheenColor: new THREE.Color('#ff8a60') };
  const piel = mate('#ffffff', { ...brillo, vertexColors: true }); const pielLisa = mate(cPiel, { ...brillo, side: THREE.DoubleSide });
  const pelo = mate(cPelo, { roughness: 0.5, clearcoat: 0.2, clearcoatRoughness: 0.5 });
  const R = 0.4; const OX = 0.142; const OY = 0.02; const RO = 0.094; const AX = 0.93; const AY = 1.16; const AZ = 0.95;

  const base = new THREE.Color(cPiel); const rubor = new THREE.Color(cPiel).lerp(new THREE.Color('#d8503a'), 0.42); const barba = new THREE.Color(cPiel).lerp(new THREE.Color(canas ? '#8d8078' : '#4a3226'), canas ? 0.2 : 0.42); const col = new THREE.Color();
  const geo = new THREE.SphereGeometry(1, 128, 96); const p = geo.attributes.position; const c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i += 1) {
    const ux = p.getX(i); const uy = p.getY(i); const f = Math.max(0, p.getZ(i));
    let x = ux * R * AX; const y = uy * R * AY; let z = p.getZ(i) * R * AZ;
    const abajo = Math.max(0, -uy); x *= 1 - 0.13 * abajo ** 2.6; z *= 1 - 0.03 * abajo;
    const mej = f * gauss(Math.abs(x) - 0.19, 0.09) * gauss(y + 0.10, 0.09); x += Math.sign(x) * 0.016 * mej; z += 0.022 * mej;
    z += 0.045 * f * gauss(x, 0.11) * gauss(y + 0.40, 0.08);
    z -= 0.036 * f * gauss(Math.hypot(Math.abs(x) - OX, y - OY), 0.095);
    z += 0.02 * f * gauss(y - 0.135, 0.05) * gauss(Math.abs(x) - 0.12, 0.12);
    p.setXYZ(i, x, y, z);
    const kR = Math.min(1, f * gauss(Math.hypot(Math.abs(x) - 0.21, (y + 0.10) * 1.2), 0.085) * 0.75);
    const kB = Math.min(1, Math.max(0, (-0.125 - y + 0.30 * Math.max(0, Math.abs(x) - 0.2)) / 0.09)) * (1 - 0.8 * f * gauss(Math.hypot(x * 0.7, y + 0.235), 0.045));
    col.copy(base).lerp(rubor, kR).lerp(barba, kB); c.set([col.r, col.g, col.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); geo.computeVertexNormals(); cab.add(malla(geo, piel));

  const matNariz = mate(new THREE.Color(cPiel).lerp(new THREE.Color('#d8503a'), 0.12), brillo);
  const nariz = malla(new THREE.SphereGeometry(0.052, 32, 24), matNariz, 0, -0.085, 0.395); nariz.scale.set(1.0, 0.82, 0.95);
  cab.add(nariz, tubo([V3(0, 0.055, 0.352), V3(0, -0.02, 0.385), V3(0, -0.08, 0.405)], [0.022, 0.027, 0.036], matNariz, 16));
  for (const s of [-1, 1]) {
    const ala = malla(new THREE.SphereGeometry(0.029, 20, 16), matNariz, s * 0.042, -0.097, 0.372); cab.add(ala);
    const o = malla(new THREE.SphereGeometry(0.078, 28, 20), pielLisa, s * 0.372, -0.02, -0.02); o.scale.set(0.4, 1.05, 0.72); o.rotation.z = -s * 0.14; cab.add(o);
    const oi = malla(new THREE.SphereGeometry(0.046, 20, 16), mate(rubor.clone().multiplyScalar(0.85)), s * 0.396, -0.018, 0.008); oi.scale.set(0.28, 1, 0.72); cab.add(oi);
  }

  // pelo: casquete corto con raya y copete
  const cas = new THREE.SphereGeometry(1, 128, 80); const q = cas.attributes.position;
  for (let i = 0; i < q.count; i += 1) {
    const x = q.getX(i); const y = q.getY(i); const z = q.getZ(i);
    const frente = canas ? 0.68 : 0.56; const linea = z > 0.12 ? frente - 0.5 * Math.max(0, Math.abs(x) - 0.60) * 2.2 + 0.05 * x : mez(-0.12, -0.5, Math.min(1, (0.12 - z) * 1.6));
    const borde = Math.max(0, Math.min(1, (y - linea) / 0.10)); const k = mez(0.93, 1.05 + 0.06 * Math.max(0, y), borde);
    const on = 1 + 0.010 * Math.sin(x * 34 + z * 9) * borde;
    q.setXYZ(i, x * R * AX * k * on, y * R * AY * k * on, z * R * AZ * k * on);
  }
  cas.computeVertexNormals(); cab.add(malla(cas, pelo));
  if (!canas) {
    const M = [[-0.17, 0.02], [-0.10, 0.05], [-0.03, 0.065], [0.045, 0.065], [0.12, 0.05], [0.185, 0.02]];
    M.forEach(([x, h], i) => cab.add(tubo([V3(x + 0.05, 0.345, 0.06), V3(x + 0.02, 0.36 + h, 0.19), V3(x - 0.02, 0.325 + h, 0.275), V3(x - 0.075, 0.285 + h * 0.6, 0.27)], [0.06, 0.07, 0.056, 0.012 + 0.002 * (i % 2)], pelo, 24)));
  }

  const blanco = mate('#f7f3ec', { roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.1 });
  const ojos = [-1, 1].map((s) => {
    const z0 = R * AZ * Math.sqrt(1 - (OX / (R * AX)) ** 2 - (OY / (R * AY)) ** 2) - 0.092;
    const g = new THREE.Group(); g.position.set(s * OX, OY, z0); cab.add(g);
    const globo = new THREE.Group(); g.add(globo); globo.add(malla(new THREE.SphereGeometry(RO, 40, 28), blanco));
    const disco = (r, ang, color) => { const m = malla(new THREE.SphereGeometry(RO * r, 40, 14, 0, Math.PI * 2, 0, ang), mate(color, { roughness: 0.2, clearcoat: 1 })); m.rotation.x = Math.PI / 2; m.castShadow = false; globo.add(m); };
    disco(1.006, 0.60, '#24120a'); disco(1.012, 0.53, '#6b3a1c'); disco(1.018, 0.29, '#080506');
    const chispa = new THREE.Mesh(new THREE.SphereGeometry(0.0125, 14, 10), new THREE.MeshBasicMaterial({ color: '#ffffff' })); chispa.position.set(-0.026, 0.036, RO * 0.93); g.add(chispa);
    const sup = new THREE.Group(); const inf = new THREE.Group(); const med = (a, b) => new THREE.SphereGeometry(RO * 1.09, 48, 24, 0, Math.PI * 2, a, b);
    sup.add(malla(med(0, Math.PI / 2), pielLisa)); inf.add(malla(med(Math.PI / 2, Math.PI / 2), pielLisa));
    const pest = malla(new THREE.TorusGeometry(RO * 1.095, 0.0058, 10, 60, Math.PI * 0.86), mate('#1c100a')); pest.rotation.set(Math.PI / 2, 0, Math.PI * 0.07); sup.add(pest); g.add(sup, inf);
    const ceja = new THREE.Group(); ceja.add(tubo([V3(-0.088, -0.010, -0.012), V3(-0.03, 0.013, 0.008), V3(0.035, 0.012, 0.008), V3(0.092, -0.008, -0.006)], [0.009, 0.021, 0.023, 0.013], pelo, 24));
    if (s > 0) ceja.scale.x = -1; ceja.position.set(s * OX, 0.17, 0.332); ceja.rotation.y = s * 0.3; cab.add(ceja);
    return { s, globo, sup, inf, ceja };
  });

  // boca: un tubo que pasa de sonrisa a pena, con el labio de abajo
  const boca = malla(new THREE.BufferGeometry(), mate('#7c2f26', { roughness: 0.5 })); cab.add(boca);
  const labio = malla(new THREE.BufferGeometry(), mate(new THREE.Color(cPiel).lerp(new THREE.Color('#b8443a'), 0.35), { roughness: 0.42 })); cab.add(labio);
  if (canas) {
    for (const s of [-1, 1]) cab.add(tubo([V3(s * 0.004, -0.152, 0.392), V3(s * 0.055, -0.158, 0.38), V3(s * 0.115, -0.19, 0.335)], [0.026, 0.028, 0.008], pelo, 20));
    const aro = mate('#3a2a1e', { roughness: 0.3, clearcoat: 1 });
    for (const s of [-1, 1]) { const m = malla(new THREE.TorusGeometry(0.112, 0.0095, 14, 60), aro, s * OX, OY - 0.004, 0.425); m.rotation.y = s * 0.12; cab.add(m, tubo([V3(s * 0.25, OY + 0.02, 0.41), V3(s * 0.36, OY + 0.02, 0.25), V3(s * 0.385, OY + 0.01, 0.0)], [0.009, 0.009, 0.009], aro, 16)); }
    cab.add(tubo([V3(-0.034, OY + 0.012, 0.43), V3(0, OY + 0.026, 0.436), V3(0.034, OY + 0.012, 0.43)], [0.009, 0.009, 0.009], aro, 10));
  }

  // cuerpo: chamarra abierta sobre camiseta
  const mRopa = mate(ropa, { roughness: 0.82, sheen: 0.4, sheenColor: new THREE.Color(ropa).lerp(new THREE.Color('#ffffff'), 0.4) }); const mCam = mate(camiseta, { roughness: 0.9 });
  raiz.add(tubo([V3(0, 1.30, 0), V3(0, 1.40, 0.006), V3(0, 1.50, 0.012)], [0.082, 0.07, 0.072], pielLisa, 12));
  const perfil = [[0, 0.80], [0.19, 0.80], [0.205, 0.90], [0.215, 1.05], [0.235, 1.20], [0.225, 1.30], [0.165, 1.37], [0.09, 1.405], [0.074, 1.41]].map(([x, y]) => new THREE.Vector2(x, y));
  const contorno = new THREE.SplineCurve(perfil).getPoints(60).map((v) => new THREE.Vector2(Math.max(0, v.x), v.y));
  const torso = malla(new THREE.LatheGeometry(contorno, 72), mRopa); torso.scale.z = 0.68; raiz.add(torso);
  const pecho = malla(new THREE.LatheGeometry(contorno, 40, -0.36, 0.72), mCam); pecho.scale.set(1.012, 1, 0.70); raiz.add(pecho);
  for (const s of [-1, 1]) raiz.add(tubo([V3(s * 0.076, 0.82, 0.134), V3(s * 0.082, 1.08, 0.148), V3(s * 0.082, 1.26, 0.148), V3(s * 0.088, 1.385, 0.075), V3(s * 0.05, 1.425, -0.05)], [0.010, 0.012, 0.018, 0.028, 0.026], mRopa, 40));
  const mPant = mate('#34405a', { roughness: 0.85 }); const mZap = mate('#4a2c1c', { roughness: 0.4 });
  for (const s of [-1, 1]) { const z = malla(new THREE.SphereGeometry(0.075, 24, 16), mZap, s * 0.105, 0.045, 0.045); z.scale.set(0.85, 0.6, 1.7); raiz.add(z, tubo([V3(s * 0.10, 0.84, 0), V3(s * 0.105, 0.48, 0.01), V3(s * 0.105, 0.10, 0)], [0.10, 0.082, 0.07], mPant, 20)); }

  // brazos: dos huesos con IK hacia la muñeca pedida
  const LB = 0.285; const LA = 0.265; const Y = V3(0, 1, 0);
  const brazos = [-1, 1].map((s) => {
    const seg = (a, b, l) => { const g = new THREE.Group(); const m = malla(new THREE.CylinderGeometry(b, a, l, 28), mRopa); m.position.y = l / 2; g.add(m, malla(new THREE.SphereGeometry(a, 24, 18), mRopa), malla(new THREE.SphereGeometry(b, 24, 18), mRopa, 0, l, 0)); raiz.add(g); return g; };
    const sup = seg(0.082, 0.064, LB); const ante = seg(0.064, 0.050, LA - 0.035);
    ante.add(malla(new THREE.CylinderGeometry(0.052, 0.052, 0.03, 28), mCam, 0, LA - 0.03, 0), tubo([V3(0, LA - 0.05, 0), V3(0, LA + 0.02, 0)], [0.033, 0.031], pielLisa, 6));
    const manos = [crearMano(pielLisa, s, 0), crearMano(pielLisa, s, 1)]; const mano = new THREE.Group(); mano.add(...manos); raiz.add(mano);
    const hombro = V3(s * 0.212, 1.292, 0);
    return { s, mano,
      /** muñeca, dirección de los dedos, normal del dorso y hacia dónde apunta el codo */
      poner({ m, dedos, dorso, codo = V3(s * 0.6, -1, -0.3), pinza = false }) {
        const d = m.clone().sub(hombro); const L = Math.min(d.length(), LB + LA - 0.004); d.normalize();
        const a = Math.acos(Math.max(-1, Math.min(1, (LB * LB + L * L - LA * LA) / (2 * LB * L)))); const lat = codo.clone().addScaledVector(d, -codo.dot(d)).normalize();
        const e = hombro.clone().addScaledVector(d, Math.cos(a) * LB).addScaledVector(lat, Math.sin(a) * LB); const w = hombro.clone().addScaledVector(d, L);
        sup.position.copy(hombro); sup.quaternion.setFromUnitVectors(Y, e.clone().sub(hombro).normalize());
        ante.position.copy(e); ante.quaternion.setFromUnitVectors(Y, w.clone().sub(e).normalize());
        const z = dedos.clone().normalize(); const y = dorso.clone().addScaledVector(z, -dorso.dot(z)).normalize(); const x = y.clone().cross(z);
        mano.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); mano.position.copy(w).addScaledVector(z, 0.045);
        manos[0].visible = !pinza; manos[1].visible = pinza;
      } };
  });

  let kPrevio = null;
  return { grupo: raiz, cuello, brazos,
    /** pena 0..1 (0 = sonríe), sorpresa 0..1, abre párpados 0..1, mira [x,y] */
    actuar({ pena = 0, sorpresa = 0, abre = 0.8, mira = [0, 0] }) {
      for (const o of ojos) {
        o.sup.rotation.x = mez(0.22, -0.80, abre); o.inf.rotation.x = mez(0.16, 0.76, Math.min(1, abre + 0.1) * (1 - 0.16 * (1 - pena)));
        o.globo.rotation.set(-mira[1], mira[0], 0);
        o.ceja.position.y = 0.168 + 0.035 * sorpresa + 0.006 * (1 - pena); o.ceja.rotation.z = -o.s * (0.36 * pena - 0.05);
      }
      const k = Math.round(pena * 60) / 60;
      if (k !== kPrevio) {
        kPrevio = k; const by = -0.232; const yc = mez(0.030, -0.026, k); const an = mez(0.105, 0.076, k);
        const pt = (u, dy = 0, dz = 0) => { const x = u * an; return V3(x, by + yc * u * u - mez(0.012, -0.012, k) + dy, 0.350 - 0.95 * x * x - 0.010 * u * u + dz); };
        boca.geometry.dispose(); boca.geometry = geoTubo([-1, -0.55, 0, 0.55, 1].map((u) => pt(u)), [0.004, mez(0.0125, 0.009, k), mez(0.016, 0.010, k), mez(0.0125, 0.009, k), 0.004], 40);
        labio.geometry.dispose(); labio.geometry = geoTubo([-0.6, 0, 0.6].map((u) => pt(u, -0.024, -0.004)), [0.004, 0.0145, 0.004], 24);
      }
    } };
}
