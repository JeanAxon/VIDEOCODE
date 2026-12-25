// Beat 08 · «Pero fueron fracciones de segundo y no probó que choquen más. El alcohol sí sube ese riesgo aunque sea poco.»
// Misma prueba que el 07, ahora vista de frente y a velocidad real: los brazos suben casi a la vez.
import * as THREE from 'three';
import { armarBeat } from '../utileria/montaje.js';
import { llaves, botella, rocio, sombraApoyo } from '../utileria/objetos.js';
import { sujetar, manoCon } from '../utileria/agarres.js';
import { cofreY } from '../utileria/carro.js';
import { decorado, persona, entrar, posarEl, gesto } from '../utileria/escena.js';
import { bola, mate } from '../utileria/malla.js';
import { palabras, sube, curva } from '../utileria/animar.js';
import { poses, viva, abrir, mecerLlaves, mecerPelo, golpe, camina } from '../utileria/accion.js';
import { luzFranjas, pantalla } from '../utileria/laboratorio.js';

const w = palabras('beat_08');
const CX = -2.45; const alt = (x, z) => cofreY(x - CX, z);
const altRocio = (x, z) => alt(x, z) - (Math.abs(z) > 1.14 - 0.42 * Math.max(0, (x - 0.35) / 0.45) ** 2 ? 0.09 : 0);
/** La sombra sigue la pendiente del cofre; plana, la chapa le cortaba un borde. */
const EJEZ = new THREE.Vector3(0, 0, 1); const recuesta = (so, x, z) => { const d = 0.06; so.quaternion.setFromUnitVectors(EJEZ, new THREE.Vector3(alt(x - d, z) - alt(x + d, z), 2 * d, alt(x, z - d) - alt(x, z + d)).normalize()); };
const BOT = [0.06, -0.15]; // dónde queda plantada en el cofre

/** La misma botella, casi vacía y con la etiqueta girada hacia un lado: así se ve a través del vidrio. */
function botellaClara() {
  const g = botella({ nivel: 0.12 }); g.traverse((o) => { const m = o.material; if (!m || Array.isArray(m)) return; if (m.isMeshPhysicalMaterial && m.transparent && m.color.getHexString() === '5a2606') { o.material = new THREE.MeshPhysicalMaterial({ color: '#d9822a', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.30, depthWrite: false, side: THREE.FrontSide, envMap: m.envMap, envMapIntensity: 0.25 }); o.material.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float orilla = 1.0 - abs(dot(normalize(vViewPosition), normal)); diffuseColor.a = mix(0.40, 0.96, smoothstep(0.35, 1.0, orilla)); outgoingLight = mix(outgoingLight, vec3(0.20, 0.07, 0.015), smoothstep(0.45, 1.0, orilla) * 0.8);\n#include <opaque_fragment>'); }; o.castShadow = false; }
    if (o.geometry?.type === 'CylinderGeometry' && o.geometry.parameters.height > 0.1) { const p = o.geometry.parameters; o.geometry = new THREE.CylinderGeometry(p.radiusTop, p.radiusBottom, p.height, 40, 1, true, 0.95, 0.95); o.material = o.material.clone(); o.material.side = THREE.DoubleSide; o.material.map = o.material.map.clone(); o.material.map.repeat.set(0.16, 1); o.material.map.needsUpdate = true; } });
  /* la cerveza se mueve: su superficie se inclina hacia un lado y vuelve; el fondo no se despega del vidrio */
  const cuba = []; g.children.forEach((o) => { const c = o.material?.emissive?.getHexString?.(); if (c === 'd97f10' || o.isInstancedMesh || o.material?.emissiveMap) cuba.push([o, o.isInstancedMesh ? null : o.geometry.attributes.position.array.slice()]); }); const y0 = g.pie + 0.012; const yN = g.pie + 0.06;
  g.oleaje = (k) => { for (const [o, P] of cuba) { if (!P) { o.matrixAutoUpdate = false; o.matrix.set(1, 0, 0, 0, k, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1); o.matrixWorldNeedsUpdate = true; continue; } const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i += 1) p.setY(i, P[i * 3 + 1] + k * P[i * 3] * curva((P[i * 3 + 1] - y0) / (yN - y0))); p.needsUpdate = true; } return g; }; return g;
}

/* 1 · a velocidad real: el mismo gesto con UN fotograma de diferencia (límite de rigor de direccion.md) */
const ALZA = w('fueron') + 0.20; const FOT = 1 / 30; const DURA = 0.26;
const arriba = (t, a) => { const x = Math.min(1, Math.max(0, (t - a) / DURA)); const u = x - 1; return x <= 0 ? 0 : 1 + 1.9 * u * u * u + 0.9 * u * u; };
const arco = (abajo, alto, k, sale) => { const c = Math.sin(Math.PI * Math.min(1, k)); return alto.map((v, i) => abajo[i] + (v - abajo[i]) * k + sale[i] * c); };
/* 2 · «¿y eso qué prueba?» */
const mano2 = (s, k) => ({ loc: true, en: [s * (0.24 + 0.03 * k), 0.22 + 0.34 * k, 0.26 + 0.06 * k], dedos: [s * 0.35 * k, -0.5 + 0.85 * k, 0.85], palma: [-s * (1 - k), k, -0.1], pose: ['relajada', 'ofrecer', k], codo: [s * 0.7, -1, -0.2] });
const ELLA2 = [
  { giro: -0.30, inclina: 0.0, cara: gesto('neutra', { cabeza: [0.0, 0.06, 0.0], ceja: 0.1, abre: 0.88, boca: 0.0, mira: [-0.16, 0.10] }), manoD: mano2(-1, 0), manoI: mano2(1, 0) },
  { t: w('y') + 0.10, d: 0.34, q: 0.6, giro: -0.42, inclina: 0.02, manoD: mano2(-1, 1), manoI: mano2(1, 1), cara: gesto('neutra', { cabeza: [-0.04, 0.0, 0.10], cejaI: 0.7, cejaD: 0.35, abre: 0.88, abajo: 0.2, boca: 0.1, ladeo: 0.4, abreBoca: 0.0, mira: [-0.20, 0.04] }) },
  { t: w('probó') + 0.02, d: 0.28, q: 0.5, cara: gesto('neutra', { cabeza: [-0.04, 0.0, 0.14], cejaI: 1.05, cejaD: 0.35, abre: 0.85, abajo: 0.3, boca: 0.4, ladeo: 0.7, abreBoca: 0.010, mira: [-0.20, 0.04] }) },
  { t: w('choquen') - 0.02, d: 0.16, manoD: { ...mano2(-1, 1), en: [-0.30, 0.62, 0.34] }, manoI: { ...mano2(1, 1), en: [0.30, 0.62, 0.34] } }, { t: w('choquen') + 0.18, d: 0.24, manoD: mano2(-1, 1), manoI: mano2(1, 1) },
  { t: 3.10, d: 0.30, giro: -0.50, inclina: 0.06, cara: gesto('hartazgo', { cabeza: [0.12, -0.10, 0.02], enojo: 0.6, ceja: 0.0, cejaI: 0.1, abre: 0.80, boca: -0.2, mira: [-0.28, -0.24] }), manoI: mano2(1, 0.15) }, // ve la botella de él
  { t: 3.30, d: 0.28, manoD: { loc: true, en: [-0.16, 0.42, 0.56], dedos: [-0.10, 0.05, 1], palma: [0.7, -0.4, 0], pose: ['relajada', 'ofrecer', 0], codo: [-0.7, -1, -0.2] } },
];
/* 3 · planta la botella con golpe, la suelta y se aparta; la cámara se mete detrás del vidrio */
const PLANTA = w('alcohol') + 0.10; const SUELTA = PLANTA + 0.24;
const EL3 = [
  { giro: 0.06, inclina: 0.22, punto: [0.16, 2.06, -1.72], cara: gesto('hartazgo', { cabeza: [0.02, 0.10, 0.02], enojo: 0.1, ceja: 0.2, abre: 0.9, boca: 0.0, mira: [0.10, -0.10] }) },
  { t: PLANTA - 0.02, d: 0.14, q: 0.8, inclina: 0.16, punto: [0.16, 2.10, -1.74], cara: gesto('susto', { cabeza: [-0.06, 0.06, 0.02], abre: 1.12, ceja: 0.8, abreBoca: 0.012, mira: [0.04, -0.24] }) },
  { t: PLANTA + 0.42, d: 0.50, giro: 0, inclina: 0.30, punto: [0.14, 1.97, -1.72], cara: gesto('verguenza', { cabeza: [0.10, 0.05, 0.03], pena: 0.5, abre: 0.92, boca: -0.4, mira: [0.04, -0.28] }) },
  { t: w('riesgo') + 0.02, d: 0.34, cara: gesto('verguenza', { cabeza: [0.04, 0.10, 0.02], pena: 0.65, abre: 0.94, boca: -0.5, mira: [0.22, -0.20] }) }, // de la botella a las llaves
];
const LUZ_ELLA = 0.50;
const ELLA3 = [
  { pos: [0.66, 0, -1.46], giro: -0.40, inclina: 0.50, cara: gesto('hartazgo', { cabeza: [0.16, -0.05, 0.05], enojo: 0.8, cejaI: 0.1, abre: 0.8, mira: [-0.16, -0.26] }) },
  { t: SUELTA + 0.04, d: 0.55, pos: [0.61, 0, -2.40], giro: -0.45, inclina: 0.02, cara: gesto('hartazgo', { cabeza: [0.0, -0.05, 0.05], cejaI: 0.5, enojo: 0.5, boca: -0.1, mira: [-0.30, 0] }) },
  { t: w('sube') + 0.10, d: 0.30, q: 0.5, inclina: -0.02, pos: [0.61, 0, -2.50], cara: gesto('hartazgo', { cabeza: [-0.04, -0.05, 0.09], cejaI: 0.95, enojo: 0.25, boca: 0.1, ladeo: 0.3, mira: [-0.30, 0] }) },
];
/* 4 · se le enfría la cara */
const EL4 = [
  { giro: 0.22, inclina: 0.10, punto: [0.24, 2.05, -1.18], cara: gesto('verguenza', { cabeza: [0.0, 0.14, 0], pena: 0.35, ceja: 0.45, abre: 1.04, aprieta: 0, boca: -0.1, abreBoca: 0.022, mira: [0.30, 0.02] }) },
  { t: w('poco') - 0.10, d: 0.34, giro: 0.28, inclina: 0.14, cara: gesto('verguenza', { cabeza: [0.10, 0.08, 0], pena: 0.75, ceja: 0.2, abre: 0.98, aprieta: 0.8, boca: -0.55, mira: [0.24, -0.22] }) },
  { t: w('poco') + 0.02, d: 0.44, punto: [0.24, 1.95, -1.18] },
  { t: 6.28, d: 0.24, cara: gesto('verguenza', { cabeza: [0.16, 0.02, 0.03], pena: 0.85, ceja: 0.2, abre: 0.80, aprieta: 0.9, boca: -0.6, mira: [-0.10, -0.30] }) },
];

export const beat08 = armarBeat({
  id: 'beat_08', ambiente: 0.16,
  rotulos: [{ texto: 'VELOCIDAD REAL', de: 0.30, a: 1.53, y: 118, px: 60, color: '#ffd23f' }],
  construir(ctx, { grupo }) {
    const prueba = decorado({ conCarro: false, luces: { clave: 0.8, naranja: 2.0, azul: 2.0, relleno: 0.9 } }); luzFranjas(prueba, [1.6, 2.0, 4.6], [0, 1.95, 0], { n: 15, angulo: 0.40, fuerza: 26, limpio: 0.5 }); const muro = pantalla({ h: 5.4, n: 8.6 }); muro.position.set(0.9, 1.9, -1.25); muro.rotation.y = -0.55; muro.fase(0.35); prueba.add(muro); const noche = decorado(); noche.luces.clave.shadow.intensity = 0.30; /* si no, su mano deja una mancha en la blusa */ const cofre = decorado({ sitioCarro: [CX, 0, 0] }); const luzElla = new THREE.PointLight('#ffd9bd', 0, 1.05, 2); cofre.add(luzElla); grupo.add(prueba, noche, cofre);
    const el = persona('el'); const ella = persona('ella'); const ll = llaves(0.88); const bo = botellaClara(); const so = sombraApoyo(0.075, 0.8); const liso = rocio(altRocio, { x0: -0.95, x1: 0.74, z0: -1.36, z1: 0.80 });
    const gotas = Array.from({ length: 12 }, () => bola(0.0032, mate('#a9d3dd', { roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.75 }), 0, 0, 0));
    return { luzElla, sets: { prueba, noche, cofre }, actores: [el, ella, ll, bo, so, liso, ...gotas], gotas, muro, el, ella, ll, bo, so, liso, marcas: { rostros: [el, ella] } };
  },
  planos: [
    { tipo: 'PM', en: 'Pero', cuadros: [['b08_p1', 'casi a la vez', 1.35]], montar(e, camara, t) { // de frente, desde el muro: las franjas arrancan y los dos brazos suben con un fotograma de diferencia
      const { el, ella } = e; entrar(e, 'prueba', [el, ella]); e.muro.fase(0.35 + 0.55 * (Math.max(t, 0.16) - 1.35)); const k = arriba(t, ALZA); const j = arriba(t, ALZA + FOT); const baja = sube(t, ALZA - 0.16, 0.13); const v = sube(t, 0.14, 0.24);
      el.posar({ pos: [-0.40, el.alto, -0.10], ...abrir(viva(poses(t, [{ giro: 0.62, inclina: 0.02 * baja * (1 - k), cara: gesto('neutra', { cabeza: [0.02 - 0.16 * v, 0.10, 0.03], ceja: 0.15 + 0.30 * v, abre: 0.92 + 0.13 * v, boca: 0.1, abreBoca: 0.012 * k, mira: [0.06, 0.26 * v] }) }]), t)), manoI: { en: arco([-0.06, 1.50 - 0.05 * baja, 0.34], [-0.12, 2.28, 0.30], k, [0.03, 0, 0.12]), dedos: [0.04, -0.8 + 1.8 * k, 0.06 + 0.8 * Math.sin(Math.PI * Math.min(1, k))], palma: [-0.8 * (1 - k) + 0.1, -0.1, k], pose: ['relajada', 'uno', Math.min(1, k)], codo: [0.1, -1, 0.2] } });
      ella.posar({ pos: [0.42, ella.alto, 0.12], ...abrir(viva(poses(t, [{ giro: 0.50, inclina: 0.02 * baja * (1 - j), cara: gesto('neutra', { cabeza: [0.02 - 0.16 * v, 0.05, -0.03], ceja: 0.10 + 0.30 * v, abre: 0.92 + 0.12 * v, boca: 0.2, mira: [-0.06, 0.26 * v] }) }]), t, { fase: 0.4 })), manoD: { en: arco([0.12, 1.42 - 0.03 * baja, 0.29], [0.17, 2.18, 0.40], j, [-0.03, 0, 0.12]), dedos: [-0.04, -0.8 + 1.8 * j, 0.06 + 0.8 * Math.sin(Math.PI * Math.min(1, j))], palma: [0.8 * (1 - j) - 0.1, -0.1, j], pose: ['relajada', 'uno', Math.min(1, j)], codo: [-0.8 * (1 - Math.min(1, j)), -0.3 - 0.7 * Math.min(1, j), -0.5 + 0.7 * Math.min(1, j)] } }); mecerPelo(ella, t, 0, (s) => [0, 0, 0.06 * sube(s, ALZA, 0.2)]);
      camara([0.0, 1.85, 4.32 - 0.10 * curva(t / 1.5)], [-0.01, 2.04, 0], 38);
    } },
    { tipo: 'PM', en: 'y', cuadros: [['b08_p2', '¿y eso qué prueba?', 2.85]], montar(e, camara, t) { // vuelve la fiesta: vista desde el lado de él, ella abre las manos
      const { ella } = e; entrar(e, 'noche', [ella]); ella.posar({ pos: [0.30, ella.alto, 0], ...abrir(viva(poses(t, ELLA2), t, { ojos: [3.12] })) }); mecerPelo(ella, t, 1.53, (s) => { const p = poses(s, ELLA2); return [p.giro + p.cara.cabeza[1] - 0.5 * p.cara.cabeza[2], 0, p.inclina]; }, { k: 1.5 });
      const k = curva((t - 1.6) / 1.6); camara(camina([-0.66, 2.02, 2.62], [-0.66, 2.02, 2.48], k), [0.24, 1.98, 0.05], 38);
    } },
    { tipo: 'PD', en: 'El', cuadros: [['b08_p3', 'a través del vidrio', 5.2]], montar(e, camara, t) { // la mano de ella planta la botella en el cofre; después, por el vidrio se ven la cara de él y las llaves
      const { el, ella, ll, bo, so, gotas } = e; const s = t - PLANTA; const salta = s > 0 && s < 0.30; entrar(e, 'cofre', [el, ella, ll, bo, so, e.liso, ...(salta ? gotas : [])]); const [x, z] = BOT; const y = alt(x, z);
      const c = Math.min(1, Math.max(0, (t - 3.56) / (PLANTA - 3.56))); const h = 0.20 * (1 - c * c) + (s > 0 ? 0.008 * Math.exp(-s * 16) * Math.abs(Math.sin(s * 34)) : 0); const P = [x + 0.01 * (1 - c), y + 0.150 + h, z - 0.05 * (1 - c)];
      const q = viva(poses(t, ELLA3), t, { fase: 0.4 }); q.pos = [q.pos[0], ella.alto, q.pos[2]]; const D = [-0.86, -0.10, 0.50]; const Pm = [0.50, 0.02, 0.86]; const su = sube(t, SUELTA, 0.30); const agarra = manoCon(ella, 'D', 'botella', [P[0], P[1] + 0.02, P[2]], D, Pm, [-0.2, 0.3, -0.6]);
      const lejos = [0.40, 1.52, -1.75]; const manoD = { ...agarra, codo: camina([-0.2, 0.3, -0.6], [0.35, -0.8, -0.5], sube(t, SUELTA, 0.16)) /* el codo baja: si no, cruzaba por detrás del vidrio */, en: agarra.en.map((v, i) => v + (lejos[i] - v) * su + [0.14, 0.03, -0.04][i] * Math.sin(Math.PI * su)), pose: ['botella', 'relajada', sube(t, SUELTA - 0.10, 0.16)], estira: 1.32 - 0.32 * su };
      ella.posar({ ...abrir(q), manoD }); /* luz corta frente a su cara, solo mientras planta la botella; se apaga antes de que la cámara entre al vidrio */ { const a = ella.punto('ojoI'); const b = ella.punto('ojoD'); e.luzElla.position.set((a.x + b.x) / 2 - 0.02, (a.y + b.y) / 2 - 0.10, (a.z + b.z) / 2 + 0.50); e.luzElla.intensity = LUZ_ELLA * (1 - sube(t, 4.30, 0.50)); }
      mecerPelo(ella, t, 3.56, (u) => { const p = poses(u, ELLA3); return [p.giro, 0, p.inclina]; });
      bo.position.set(...P); bo.rotation.set(0, 0, -0.10 * (1 - c)); so.position.set(x, y + 0.005, z); recuesta(so, x, z); so.visible = h < 0.08; bo.oleaje(s < 0 ? 0.10 * Math.sin(t * 16) : 0.55 * Math.exp(-s * 2.4) * Math.cos(s * 17)); if (salta) gotas.forEach((g, i) => { const a = (i / 12) * 6.283 + 0.4; const v = 0.35 + 0.35 * ((i * 7) % 5) / 5; g.position.set(x + Math.sin(a) * (0.05 + v * s), y + 0.01 + (0.7 + 0.4 * ((i * 3) % 4) / 4) * s - 4.6 * s * s, z + Math.cos(a) * (0.05 + v * s)); g.scale.setScalar(0.6 + 0.5 * ((i * 5) % 3) / 3); });
      posarEl(el, { ...viva(poses(t, EL3), t, { ojos: [4.62] }), pos: [0.0, el.alto, -2.35], dedos: [-0.45, -0.2, 0.85], palma: [-0.2, -0.95, -0.2], codo: [0.9, -0.8, 0], llaves: ll, encara: 0 }); mecerLlaves(ll, t, 3.59, (u) => { const p = poses(u, EL3).punto; return [p[0] + 0.05 * sube(u, PLANTA, 0.10), 0, p[2]]; }, { x0: [0.03, 0], tope: 0.4, topeZ: 0.3 });
      const g = golpe(t, PLANTA, 0.010); const k = sube(t, SUELTA + 0.10, 0.80); const a = camina([-0.04, 1.66, 0.98], [0.07, 1.425, 0.30], k); const o = camina([0.10, 1.56, -0.50], [0.055, 1.535, -0.15], k); a[1] += g; o[1] += g; camara(a, o, 46);
    } },
    { tipo: 'PR', en: 'poco', antes: 0.36, cuadros: [['b08_p4', 'se le enfría la cara', 6.2]], montar(e, camara, t) { // sale del vidrio: se le va la seguridad y bajan las llaves
      const { el, ll, bo, so } = e; entrar(e, 'cofre', [el, ll, bo, so, e.liso]); e.luzElla.intensity = 0; const x = -0.27; const z = -0.72; const y = alt(x, z); bo.position.set(x, y + 0.150, z); bo.rotation.set(0, 0, 0); bo.oleaje(0.02 * Math.sin(t * 9) * Math.exp(-(t - 5.5) * 2)); so.position.set(x, y + 0.005, z); recuesta(so, x, z);
      posarEl(el, { ...viva(poses(t, EL4), t, { ojos: [5.78] }), pos: [-0.12, el.alto, -1.70], dedos: [0.2, -0.45, 0.80], palma: [0.2, -0.9, -0.4], llaves: ll, encara: -0.3 }); mecerLlaves(ll, t, 5.55, (s) => { const p = poses(s, EL4); return [p.punto[0] + 0.5 * p.giro, 0, p.punto[2]]; }, { x0: [0.03, 0], tope: 0.4, topeZ: 0.3 });
      const k = curva((t - 5.55) / 0.8); camara(camina([-0.14, 1.62, 0.92], [-0.04, 1.62, 0.98], k), [0.0, 1.85, -1.6], 42);
    } },
  ],
});
