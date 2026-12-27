// Parte 01: el gancho. Fregadero desde abajo → cara de la nuera → nariz con nariz → la lechuga.
import * as THREE from 'three';
import { alturaDe, casa, rotulo, V } from '../utileria/casa.js';
import { crearBacteria } from '../utileria/bacteria.js';
import { cara, entre } from '../utileria/caras.js';
import { POSES } from '../utileria/manos.js';
import { subtitulo } from '../utileria/subtitulos.js';
import { golpes, mezclaMano, parpadea, pulso } from '../utileria/vida.js';
import { conIndice, escalaDe } from '../utileria/_reuso/estatura_hijos_pareja/utileria/agarres.js';
import { anclas, sube } from '../utileria/tiempos.js';
const A = anclas('beat_01'); const T = { suegra: A('suegra'), lava: A('lava'), pollo: A('pollo'), crudo: A('crudo'), no: A('y'), dices: A('dices'), NO: A('no'), una: A('una'), las: A('las'), dos: A('dos'), esta: A('está'), dejando: A('dejando'), bact: A('bacterias'), ens: A('ensalada') };

const CAM4 = { pos: [0.34, 1.80, 1.52], mira: [0.38, 1.86, 0.30], fov: 54 };
/** Las cinco que asoman: una por franja del plato, donde la hoja es casi plana, se ve entera desde la cámara y mira hacia arriba. */
function asoman(C) {
  const g = new THREE.Group(); const ojo = V(...CAM4.pos); const rayo = new THREE.Raycaster(); const E = C.ensalada; E.grupo.updateMatrixWorld(true); const todo = E.grupo.children; const O = E.grupo.position; const hay = []; const cd = V(...CAM4.mira).sub(ojo).normalize(); const plano = (p) => { const v = p.clone().sub(ojo); v.multiplyScalar(1 / v.dot(cd)); return v; };
  const der = cd.clone().cross(V(0, 1, 0)).normalize(); const suelo = (p, n) => { rayo.set(p.clone().addScaledVector(n, 0.05), n.clone().negate()); const r = rayo.intersectObjects(todo, false)[0]; return r && r.distance < 0.12 ? { d: 0.05 - r.distance, hoja: E.hojas.includes(r.object) } : null; };
  const libre = (p) => { const d = p.clone().sub(ojo); const L = d.length(); rayo.set(ojo, d.normalize()); const r = rayo.intersectObjects(todo, false)[0]; return !r || r.distance > L - 0.006; }; const L = 0.060;
  for (let i = 0; i <= 30; i += 1) for (let j = 0; j <= 16; j += 1) {
    const c = O.clone().add(V(-0.27 + i * 0.018, 0.03 + j * 0.013, 0.10)); rayo.set(ojo, c.sub(ojo).normalize()); const r = rayo.intersectObjects(todo, false)[0]; if (!r || !E.hojas.includes(r.object)) continue; const n = r.face.normal.clone().transformDirection(r.object.matrixWorld); if (n.dot(rayo.ray.direction) > 0) n.negate(); if (n.y < 0.12) continue; const p = r.point.clone(); const haciaOjo = ojo.clone().sub(p).normalize();
    for (const giro of [-1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2]) { const m = V(Math.sin(giro), 0.1, Math.cos(giro)); m.addScaledVector(n, -m.dot(n)).normalize(); const lado = n.clone().cross(m); const pie = [[0.42, 0], [-0.42, 0], [0, 0.18], [0, -0.18], [0.25, 0.15], [-0.25, -0.15]].map(([a, b]) => suelo(p.clone().addScaledVector(m, a * L).addScaledVector(lado, b * L), n)); if (pie.filter((q) => !q || !q.hoja).length > 1) continue; const peor = Math.max(...pie.filter(Boolean).map((q) => Math.abs(q.d))); if (peor > 0.017) continue; const alto = p.clone().addScaledVector(n, 0.24 * L); if (![-0.48, 0, 0.48].every((a) => libre(alto.clone().addScaledVector(m, a * L)))) continue; const q = plano(p); if (Math.abs(q.dot(der)) > 0.228) continue; /* entera en cuadro, con aire */ hay.push({ p, n, m, q, nota: peor * 60 - 0.5 * m.dot(haciaOjo) - 0.3 * n.y }); }
  }
  hay.sort((a, b) => a.nota - b.nota); const sola = plano(C.sola.grupo.position); const bs = []; const lejos = (h, min) => h.q.distanceTo(sola) > min * 1.35 && bs.every((b) => b.q.distanceTo(h.q) > min);
  for (const min of [0.20, 0.16, 0.13, 0.11, 0.095, 0.08, 0.07]) for (const h of hay) { if (bs.length >= 5) break; if (lejos(h, min)) bs.push(h); }
  bs.sort((a, b) => a.q.x - b.q.x); g.bs = bs.map((h, i) => { const b = crearBacteria({ largo: L * [1, 1.08, 0.95, 1.05, 1][i], semilla: 30 + i, brillo: 0.75 }); b.apoyar(h.p, h.n, h.m); g.add(b.grupo); return b; }); return g;
}
/** Párpados de la bacteria de la lechuga: 0 dormida, 1 despierta. */
const abreOjos = (b, k) => { const [, b1, p1, b2, p2] = b.grupo.children[0].children; for (const o of [b1, b2]) o.scale.y = 0.27 * (0.12 + 0.88 * k); for (const o of [p1, p2]) o.scale.y = 0.15 * (0.12 + 0.88 * k); };
const PALMA = (k, e = 0) => ({ en: [0.675 - 0.02 * k, 1.70 + 0.26 * k, 0.28 + 0.12 * k + e], dedos: [0.05, 1, -0.06], palma: [-0.06, 0, 1], pose: POSES.plana, codo: [0.8, -0.9, -0.1] });
export default {
  id: 'beat_01',
  actualizar(ctx, t) {
    const C = casa(ctx); const { suegra: s, nuera: n } = C; const voz = Math.abs(Math.sin(t * 9.5));
    if (t < T.no) { // desde el fregadero: ella talla, la otra señala y grita
      C.limpio({ bichos: true, sola: true }); C.plano({ tipo: 'PM', nombre: 'fregadero' }); C.poner(t); abreOjos(C.sola, sube(t, T.pollo, 0.16)); const foco = C.camaraGancho(t, C.base.camara); const k = sube(t, T.pollo, 0.22); C.sola.grupo.scale.setScalar(0.86 + 0.14 * k + 0.16 * Math.sin(Math.PI * k));
      const f = t * 8.2; const dx = 0.020 * Math.sin(f); s.posar({ ...C.SUEGRA, inclina: C.SUEGRA.inclina + 0.018 * Math.sin(f + 0.6), cabeza: [C.SUEGRA.cabeza[0] - 0.05 * golpes(t, [T.suegra, T.crudo]), C.SUEGRA.cabeza[1] + 0.03 * Math.sin(t * 5), C.SUEGRA.cabeza[2]], cara: { ...C.SUEGRA.cara, abreBoca: 0.035 + 0.055 * (1 - voz) }, manoI: C.agarra(dx, 0.010 * Math.cos(f)) });
      const j = golpes(t, [0.02, T.lava, T.pollo, T.crudo], 0.28); const d = V(...C.NUERA.manoI.dedos).normalize().multiplyScalar(0.045 * j).toArray(); n.posar({ ...C.NUERA, inclina: C.NUERA.inclina + 0.05 * j, cara: { ...C.NUERA.cara, abreBoca: 0.05 + 0.065 * voz }, manoI: { ...C.NUERA.manoI, en: C.NUERA.manoI.en.map((v, i) => v + d[i]) } }); C.ojos();
      const c = C.base.camara; C.cam(c.position.toArray(), [0.02, 1.88, 0.20], 45, foco, { nitida: 0.95 }); subtitulo('beat_01', t, { y: 1130 }); return;
    }
    C.sola.grupo.scale.setScalar(1); abreOjos(C.sola, 1);
    if (t < T.una) { // cara de la nuera: del dedo a la palma, y «no» con todo el cuerpo
      C.limpio({ sola: true }); C.plano({ tipo: 'PP', nombre: 'nuera' }); C.sola.mover(t); C.agua.mover(t); const u = t - T.no; const planta = sube(t, T.no + 0.02, 0.32); const NO = sube(t, T.NO - 0.03, 0.14); const no = Math.sin(u * 10) * (0.14 + 0.10 * NO) * sube(t, T.no + 0.25, 0.2); const f = t * 8.2;
      s.posar({ ...C.SUEGRA, cara: cara('orgullo', { mira: [0.4, 0] }), cabeza: [-0.08, 0.10, 0.04], manoI: C.agarra(0.020 * Math.sin(f), 0.010 * Math.cos(f)) });
      n.posar({ ...C.NUERA, giro: -0.06, inclina: 0.07 + 0.05 * NO, cabeza: [0.02 + 0.05 * NO, no, 0.02], cara: parpadea(cara('furia', { abreBoca: 0.045 + 0.05 * voz + 0.03 * NO, mira: [-no * 0.8, 0] }), t, 0.35), manoI: mezclaMano(C.NUERA.manoI, PALMA(1, 0.03 * golpes(t, [T.dices], 0.3) + 0.06 * NO), planta, 0.05) }); C.ojos();
      C.cam([0.43, 2.42, 2.54 - 0.12 * u], [0.43, 2.18, -0.2], 34); subtitulo('beat_01', t); return;
    }
    if (t < T.bact) { // nariz con nariz: el pollo quedó en la tarja; se turnan los empujones
      C.limpio({ enTarja: true, pollo: false, agua: false, llave: false, sola: true }); C.plano({ tipo: 'PM', nombre: 'nariz_con_nariz' }); C.sola.mover(t); const llega = 0.13 * (1 - sube(t, T.una, 0.24)); const js = golpes(t, [T.una + 0.10, T.dos, T.dejando], 0.26); const jn = golpes(t, [T.las - 0.02, T.esta, T.dejando + 0.17], 0.26); const DS = [0.93, 0.05, 0.22]; const DN = [-0.93, 0.02, 0.22]; const as = -llega + 0.045 * js - 0.022 * jn; const an = llega - 0.045 * jn + 0.022 * js; const ps = [0.13 + as, 1.99, 0.30]; const pn = [-0.13 + an, 1.83, 0.34];
      s.posar({ pos: [-0.52 - llega, alturaDe(s, 0.045), -0.10], giro: 1.32, inclina: 0.13 + 0.03 * js - 0.02 * jn, cabeza: [-0.06 - 0.05 * js, 0, 0.05 * jn], cara: parpadea(cara('furia', { abreBoca: 0.030 + 0.075 * js + 0.02 * voz, mira: [0, 0.05] }), t, 1.2), manoD: { en: conIndice(ps, DS, [0, -1, 0.1], { escala: escalaDe(s), lado: 1 }).toArray(), dedos: DS, palma: [0, -1, 0.1], pose: 'uno', codo: [-0.4, -0.9, 0.3] } });
      n.posar({ pos: [0.52 + llega, alturaDe(n), -0.10], giro: -1.32, inclina: 0.15 + 0.03 * jn - 0.02 * js, cabeza: [0.02 - 0.05 * jn, 0, -0.05 * js], cara: parpadea(cara('furia', { abreBoca: 0.030 + 0.075 * jn + 0.02 * (1 - voz), mira: [0, -0.05] }), t, 0.2), manoI: { en: conIndice(pn, DN, [0, -1, 0.1], { escala: escalaDe(n), lado: -1 }).toArray(), dedos: DN, palma: [0, -1, 0.1], pose: 'uno', codo: [0.7, -0.7, -0.5] } }); C.ojos(); /* codo hacia atrás: por delante, el antebrazo caía en la lechuga */
      C.cam([0, 2.30, 3.35 - 0.10 * (t - T.una)], [0, 2.16, 0], 38); subtitulo('beat_01', t); return;
    }
    // la lechuga, muy cerca; ellas al fondo voltean a la vez
    C.limpio({ enTarja: true, pollo: false, agua: false, sola: true, llave: false }); C.plano({ tipo: 'PD', nombre: 'lechuga' }); const k = sube(t, T.ens, 0.30); const g = C.tener('asoman', () => asoman(C)); const sal = sube(t, T.bact + 0.02, 0.22); C.sola.grupo.scale.setScalar(Math.max(1e-3, sal * (1 + 0.18 * pulso(t, T.bact + 0.12, 0.25)))); C.sola.mover(t);
    g.bs.forEach((b, i) => { const a = T.ens - 0.16 + [2, 0, 3, 1, 4][i] * 0.075; b.grupo.scale.setScalar(Math.max(1e-3, sube(t, a, 0.18) * (1 + 0.22 * pulso(t, a + 0.10, 0.24)))); b.mover(t); }); const pleito = 1 - k;
    s.posar({ pos: [-0.10 - 0.06 * pleito, alturaDe(s, 0.045), -1.28], giro: 0.9 - 0.65 * k, inclina: 0.10 + 0.02 * Math.sin(t * 13) * pleito, cabeza: [0.10 + 0.22 * k, 0.12 * k, 0], cara: entre(cara('furia', { abreBoca: 0.04 + 0.06 * voz }), cara('susto', { mira: [0.12, -0.45] }), k) }); n.posar({ pos: [0.76 + 0.05 * pleito, alturaDe(n), -1.30], giro: -0.9 + 0.65 * k, inclina: 0.10 + 0.02 * Math.cos(t * 13) * pleito, cabeza: [0.10 + 0.22 * k, -0.12 * k, 0], cara: entre(cara('furia', { abreBoca: 0.04 + 0.06 * (1 - voz) }), cara('susto', { mira: [-0.12, -0.45] }), k) }); C.ojos();
    C.cam(CAM4.pos, CAM4.mira, CAM4.fov, 1.06, { nitida: 0.40, rango: 3.4, radio: 5 }); rotulo('¿Quién ensució la ensalada?', sube(t, T.ens, 0.25), { alto: 34, tam: 64 }); subtitulo('beat_01', t, { y: 712 });
  },
};
