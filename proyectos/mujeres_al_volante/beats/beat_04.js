// Beat 04 · «Ella le contesta con los choques mortales de los veinteañeros. Con la misma distancia ellos participan en más del doble que ellas.»
// 7 y 3 tapas: 7,0 y 3,2 participaciones por la misma distancia (H18).
import { armarBeat } from '../utileria/montaje.js';
import { llaves, tapaCerveza, sombraApoyo, rocio } from '../utileria/objetos.js';
import { cofreY } from '../utileria/carro.js';
import { decorado, persona, entrar, posarEl, gesto, NARANJA, AZUL } from '../utileria/escena.js';
import { bola, mate } from '../utileria/malla.js';
import { palabras, sube, curva } from '../utileria/animar.js';
import { poses, viva, abrir, mecerLlaves, mecerPelo, golpe, camina } from '../utileria/accion.js';

const w = palabras('beat_04');

const CX = -2.45; const alt = (x, z) => cofreY(x - CX, z); // el cofre queda bajo el origen
const Z1 = -0.33; const Z2 = -0.84; const X0 = -0.33; const X1 = 0.33; // las dos líneas, igual de largas
const ESC = 1.35;
const DZ = 0.40; const alt3 = (x, z) => cofreY(x - CX, z + DZ); // en el plano desde arriba el carro se corre un poco: así la chapa llena el cuadro hasta las esquinas
const altRocio3 = (x, z) => alt3(x, z) - (Math.abs(z + DZ) > 1.14 - 0.42 * Math.max(0, (x - 0.35) / 0.45) ** 2 ? 0.09 : 0);
const altRocio = (x, z) => alt(x, z) - (Math.abs(z) > 1.14 - 0.42 * Math.max(0, (x - 0.35) / 0.45) ** 2 ? 0.09 : 0); // fuera de la chapa, el parche se esconde debajo

/* 1 · le quedó el golpe: traga, se le endurecen los ojos y sube el puñado de tapas */
const PALMA = { dedos: [0.55, 0.12, 0.83], palma: [0, 1, 0.12], pose: 'copa', codo: [-0.7, -1, 0] };
const ELLA1 = [
  { giro: -0.28, inclina: 0.06, cara: gesto('verguenza', { cabeza: [0.16, 0.02, 0.05], mira: [-0.10, -0.30], pena: 0.8, abre: 0.66 }), manoD: { en: [0.06, 1.42, -1.34], ...PALMA } },
  { t: 0.20, d: 0.16, cara: gesto('verguenza', { cabeza: [0.10, 0.02, 0.04], mira: [-0.12, -0.24], pena: 0.6, abre: 0.40, aprieta: 1.0, ancho: 0.070 }) },
  { t: w('Ella') - 0.10, d: 0.26, giro: -0.35, inclina: 0.03, cara: gesto('hartazgo', { cabeza: [0.02, -0.12, 0.02], enojo: 0.9, ceja: -0.25, cejaI: 0, abre: 0.92, aprieta: 0.9, boca: -0.45, mira: [-0.30, 0.10] }) },
  { t: w('le') + 0.02, d: 0.42, q: 0.6, inclina: 0.04, cara: gesto('hartazgo', { cabeza: [0.06, -0.12, 0.02], enojo: 1.0, ceja: -0.30, cejaI: 0.0, abre: 0.80, aprieta: 0.85, boca: -0.45, mira: [-0.30, 0.10] }), manoD: { en: [0.20, 1.965, -1.22], ...PALMA } },
  { t: w('con') - 0.10, d: 0.10, manoD: { en: [0.20, 1.945, -1.22], ...PALMA } }, { t: w('con') + 0.00, d: 0.14, manoD: { en: [0.20, 1.985, -1.21], ...PALMA } },
];
const SITIOS = [[0.020, -0.034, 0.050], [-0.026, -0.036, 0.056], [0.024, -0.036, 0.096], [-0.024, -0.036, 0.104], [-0.004, -0.050, 0.064], [0.000, -0.046, 0.112], [-0.030, -0.052, 0.082]];
const CAIDA = [[0.70, 0.4, 0.20], [0.85, 1.9, -0.25], [0.55, 3.0, 0.30], [0.95, 4.1, -0.12], [1.05, 0.9, 0.10], [0.75, 5.2, 0.05], [0.60, 2.4, -0.35]]; // cada tapa cae a su manera, con la cara estampada hacia la cámara
/* 2 · clava la tapa y la arrastra a su sitio */
const CLAVA = w('choques') + 0.12; const XC = -0.065; const ZC = -0.84;
/* 3 · dos trazos iguales, siete tapas que caen y tres que ella pone */
const RAYA = [[w('Con') + 0.06, w('misma') + 0.24], [w('distancia') + 0.10, w('distancia') + 0.64]]; const CAE = Array.from({ length: 7 }, (_, i) => w('ellos') + 0.10 + i * 0.145); const PONE = [w('más') + 0.10, w('más') + 0.33, w('más') + 0.56];
const xDe = (i) => X0 + 0.03 + (i * (X1 - X0 - 0.06)) / 6;

export const beat04 = armarBeat({
  id: 'beat_04', ambiente: 0.16,
  rotulos: [{ texto: 'CHOQUES MORTALES', de: 1.80, a: 3.92, y: 104, px: 56 }, { texto: 'DE 20 A 29 AÑOS', de: 2.62, a: 3.92, y: 186, px: 50, color: '#ffd23f' }, { texto: 'MISMA DISTANCIA', de: 4.28, a: 7.12, y: 104, px: 56 }, { texto: 'ELLOS', de: 5.24, a: 7.12, x: 150, y: 192, px: 48, color: NARANJA }, { texto: 'ELLAS', de: 6.24, a: 7.12, x: 590, y: 192, px: 48, color: AZUL }],
  construir(ctx, { grupo }) {
    const noche = decorado({ sitioCarro: [CX, 0, 0] }); grupo.add(noche); const el = persona('el'); const ella = persona('ella'); const ll = llaves(0.88);
    const liso = rocio(altRocio, { x0: -0.95, x1: 0.74, z0: -1.36, z1: 0.80 }); const trazado = rocio(altRocio, { x0: -0.95, x1: 0.74, z0: -1.36, z1: 0.80, lineas: [[X0, Z1, X1, Z1], [X0, Z2, X1, Z2]] });
    const liso3 = rocio(altRocio3, { x0: -0.95, x1: 1.00, z0: -1.36, z1: 0.80 }); const trazado3 = rocio(altRocio3, { x0: -0.95, x1: 1.00, z0: -1.36, z1: 0.80, lineas: [[X0, Z1, X1, Z1], [X0, Z2, X1, Z2]] });
    trazado3.conLiso(liso3); const gotas = Array.from({ length: 14 }, () => bola(0.0032, mate('#a9d3dd', { roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.75 }), 0, 0, 0));
    const tapas = Array.from({ length: 10 }, () => { const t = tapaCerveza(); t.scale.setScalar(ESC); t.sombra = sombraApoyo(0.036 * ESC); return t; }); const mano = Array.from({ length: 7 }, () => tapaCerveza());
    return { sets: { noche }, actores: [el, ella, ll, liso, trazado, trazado3, ...tapas, ...tapas.map((t) => t.sombra), ...mano, ...gotas], gotas, el, ella, ll, liso, trazado, trazado3, tapas, mano, marcas: { rostros: [el, ella] } };
  },
  planos: [
    { tipo: 'PP', en: 'Ella', cuadros: [['b04_p1', 'rabia fría', 1.45]], montar(e, camara, t) { // traga; un puñado de tapas en la mano, sin dejar de mirarlo
      e.sets.noche.luces.clave.shadow.normalBias = 0.012; e.sets.noche.carro.position.z = 0; entrar(e, 'noche', [e.ella, ...e.mano]); const { ella } = e; ella.posar({ pos: [0.42, ella.alto, -1.72], ...abrir(viva(poses(t, ELLA1), t, { ojos: [0.52] })) });
      mecerPelo(ella, t, 0, (s) => { const p = poses(s, ELLA1); return [p.giro + p.cara.cabeza[1], 0, p.inclina * 0.8 + p.cara.cabeza[0] * 0.15]; }, { k: 1.6 });
      const bota = (i) => 0.014 * Math.abs(Math.sin(Math.min(1, Math.max(0, (t - w('con') - 0.05 - 0.012 * i) / 0.20)) * Math.PI)); e.mano.forEach((q, i) => { q.position.copy(ella.enMano('D', SITIOS[i])); q.position.y += bota(i); q.rotation.set(CAIDA[i][0], CAIDA[i][1], CAIDA[i][2], 'ZXY'); });
      const k = curva((t - 0.5) / 1.1); camara(camina([0.03, 2.16, 0.30], [0.02, 2.14, 0.16], k), [0.36, 2.08, -1.60], 34);
    } },
    { tipo: 'PD', en: 'choques', cuadros: [['b04_p2', 'clava la tapa', 3.15]], montar(e, camara, t) { // a ras del cofre: baja de golpe, aprieta y arrastra la tapa sobre el rocío
      e.sets.noche.carro.position.z = 0; e.sets.noche.luces.clave.shadow.normalBias = 0.030; /* de cerca, la sombra punteaba los dedos y la blusa */ const { ella, gotas } = e; const s = t - CLAVA; const salta = s > 0 && s < 0.34; entrar(e, 'noche', [ella, e.liso, ...ver(e, 1), ...(salta ? gotas : [])]);
      const k = sube(t, w('veinteañeros') - 0.16, 0.38); const x = XC + (0.02 - XC) * k; const y = alt(x, ZC); const cae = 0.34 * (1 - Math.min(1, Math.max(0, (t - 1.70) / (CLAVA - 1.70))) ** 2); const suelta = curva((t - w('veinteañeros') - 0.74) / 0.30);
      poner(e, 0, x, ZC); e.tapas[0].scale.setScalar(1); e.tapas[0].sombra.scale.setScalar(1 / ESC); /* de cerca, a su tamaño real junto al dedo */ e.tapas[0].rotation.y = 0.9 * (k - 1); e.tapas[0].position.y += cae; e.tapas[0].sombra.visible = cae < 0.06;
      const hunde = 0.10 * Math.exp(-Math.max(0, s) * 6) * (s > 0 ? 1 : 0); dedoEn(ella, [x - 0.02 * suelta, y + 0.0165 + cae + 0.20 * suelta, ZC - 0.07 * suelta], { cerca: true, pos: [0.30, ella.alto, -1.66], giro: -0.10, inclina: 0.55 - 0.22 * cae + 0.10 * hunde - 0.05 * suelta, ...gesto('hartazgo', { cabeza: [0.30, 0, 0] }) }); mecerPelo(ella, t, 1.7, () => [0, 0, 0]);
      if (salta) gotas.forEach((g, i) => { const a = (i / 14) * 6.283 + 0.4; const v = 0.55 + 0.35 * ((i * 7) % 5) / 5; g.position.set(XC + Math.sin(a) * (0.04 + v * s), alt(XC, ZC) + 0.01 + (0.9 + 0.5 * ((i * 3) % 4) / 4) * s - 4.6 * s * s, ZC + Math.cos(a) * (0.04 + v * s)); g.scale.setScalar(0.7 + 0.6 * ((i * 5) % 3) / 3); });
      const g = golpe(t, CLAVA, 0.012); camara([-0.34 + 0.05 * k, 1.66 + g, 0.16 - 0.03 * k], [0.04 - 0.04 * (1 - k), 1.33 + g, -0.84], 32);
    } },
    { tipo: 'CEN', en: 'Con', cuadros: [['b04_p3', 'siete y tres', 6.95]], montar(e, camara, t) { // misma línea, distinta cantidad
      e.sets.noche.luces.clave.shadow.normalBias = 0.012; const { ella } = e; const n = CAE.filter((a) => t >= a - 0.16).length; const m = PONE.filter((a, i) => t >= a - (i ? 0.10 : 0.26)).length; entrar(e, 'noche', [ella, e.trazado3, ...ver(e, n), ...e.tapas.slice(7, 7 + m).flatMap((q) => [q, q.sombra])]); e.sets.noche.carro.position.z = -DZ;
      const r = RAYA.map(([a, b]) => curva((t - a) / (b - a))); e.trazado3.trazar(r);
      for (let i = 0; i < n; i += 1) { const s = t - CAE[i]; poner(e, i, xDe(i), Z1, alt3); const h = s < 0 ? 0.9 * (1 - ((s + 0.16) / 0.16) ** 2) : 0.030 * Math.abs(Math.sin(Math.min(1, s / 0.13) * Math.PI)); const q = e.tapas[i]; q.position.y += h; if (s < 0) { /* cae desde el centro del cofre: ni la perspectiva la abre hacia los bordes ni pasa sobre el título o el subtítulo */ const u = h / 0.9; q.position.x = 0.115 + (q.position.x - 0.115) * (1 - 0.52 * u); q.position.z = Z1 + (-0.62 - Z1) * u; } q.rotation.y += s < 0 ? s * 14 : 0; q.sombra.visible = h < 0.12; }
      /* el dedo: traza la primera, traza la segunda, se retira mientras caen las siete y vuelve con tres */
      const arriba = (a, d) => Math.sin(Math.PI * Math.min(1, Math.max(0, (t - a) / d))); const fuera = 1 - sube(t, w('Con') - 0.14, 0.24) + sube(t, RAYA[1][1] + 0.02, 0.26) - sube(t, PONE[0] - 0.28, 0.22); let x; let z; let y = 0;
      if (t < RAYA[1][1] + 0.4) { const p = sube(t, RAYA[0][1] + 0.02, RAYA[1][0] - RAYA[0][1] - 0.03); z = Z1 + (Z2 - Z1) * p; x = (X0 + (X1 - X0) * r[0]) * (1 - p) + (X0 + (X1 - X0) * r[1]) * p; y = 0.10 * arriba(RAYA[0][1] + 0.02, RAYA[1][0] - RAYA[0][1] - 0.03); } else { const j1 = sube(t, PONE[0] + 0.05, 0.16); const j2 = sube(t, PONE[1] + 0.05, 0.16); x = xDe(0) + (xDe(1) - xDe(0)) * (j1 + j2); const va = arriba(PONE[0] + 0.03, 0.20) + arriba(PONE[1] + 0.03, 0.20); /* sale del cuadro por otra tapa */ z = Z2 - 0.19 * va; y = 0.0125 + 0.05 * va; }
      const meta = [x, alt3(x, z) + 0.006 + y + 0.10 * fuera, z - 0.62 * fuera]; const acerca = (z - Z2) / (Z1 - Z2); dedoEn(ella, meta, { pos: [0.22, ella.alto, -1.66], giro: -0.05, inclina: 0.58 - 0.10 * fuera, estira: 1 + 0.34 * acerca }); mecerPelo(ella, t, 3.9, () => [0, 0, 0]);
      for (let i = 0; i < m; i += 1) { poner(e, 7 + i, xDe(i), Z2, alt3); if (t < PONE[i]) { const q = e.tapas[7 + i]; q.position.set(meta[0], meta[1] - 0.0185 + 0.003, meta[2]); const h = alt3(meta[0], meta[2]); q.sombra.position.set(meta[0], h + 0.004, meta[2]); q.sombra.visible = meta[1] - h < 0.08; } else e.tapas[7 + i].sombra.visible = true; }
      const c = camara([0.115, 3.75, -0.555], [0.115, 1.25, -0.56], 34); c.up.set(-1, 0, 0); c.lookAt(0.115, 1.25, -0.56); c.updateMatrixWorld(true);
    } },
    { tipo: 'PR', en: 'ellas', cuadros: [['b04_p4', 'se le borra la sonrisa', 7.68]], montar(e, camara, t) { // desde el cofre hacia arriba: cuenta las tapas y baja las llaves
      e.sets.noche.luces.clave.shadow.normalBias = 0.012; e.sets.noche.carro.position.z = 0; entrar(e, 'noche', [e.el, e.ella, e.ll, e.trazado, ...ver(e, 10)]); filas(e); for (const q of e.tapas) q.sombra.visible = true; const { el, ella, ll } = e;
      const mano = { dedos: [0.35, -0.45, 0.80], palma: [0.2, -0.9, -0.4] }; const Q = [{ pos: [-0.30, el.alto, -1.78], giro: 0.16, inclina: 0.10, punto: [0.12, 2.13, -1.14], ...mano, cara: gesto('descaro', { cabeza: [0.10, 0.05, 0.05], mira: [0.04, -0.25], abreBoca: 0.012 }) }, { t: w('ellas') - 0.02, d: 0.40, pos: [-0.30, el.alto, -1.72], giro: 0.12, inclina: 0.26, cara: gesto('verguenza', { cabeza: [0.26, 0.06, -0.04], pena: 0.55, abre: 0.80, mira: [0.02, -0.34], boca: -0.45, ancho: 0.080, abreBoca: 0.012 }) }, { t: w('ellas') + 0.08, d: 0.36, q: 0.5, punto: [0.14, 1.94, -1.10] }];
      const en = (s) => poses(s, Q).punto; posarEl(el, { ...viva(poses(t, Q), t, { ojos: [7.84] }), llaves: ll }); mecerLlaves(ll, t, 7.08, en, { x0: [0.03, 0], tope: 0.4, topeZ: 0.3 });
      const H = [{ giro: -0.55, inclina: 0, cara: gesto('hartazgo', { cejaI: 0.1, enojo: 0.7, mira: [-0.30, 0] }) }, { t: w('ellas') + 0.20, d: 0.28, q: 0.6, cara: gesto('hartazgo', { cabeza: [-0.05, 0.05, 0.08], cejaI: 1.0, enojo: 0.2, boca: 0.25, ladeo: 0.4, mira: [-0.30, 0] }) }]; ella.posar({ pos: [0.62, ella.alto, -2.05], ...abrir(viva(poses(t, H), t, { fase: 0.4 })) }); mecerPelo(ella, t, 7.1, (s) => [0.10 * sube(s, w('ellas') + 0.2, 0.28), 0, 0]);
      const k = curva((t - 7.1) / 0.9); camara(camina([0.10, 1.78, 1.02], [0.10, 1.78, 0.90], k), [0.06, 1.86, -1.55], 42);
    } },
  ],
});
const ver = (e, n) => e.tapas.slice(0, n).flatMap((t) => [t, t.sombra]);
function poner(e, i, x, z, h = alt) { const t = e.tapas[i]; t.scale.setScalar(ESC); t.sombra.scale.setScalar(1); const y = h(x, z); t.position.set(x, y + 0.003, z); t.rotation.set(0, i * 1.9, 0); t.sombra.position.set(x, y + 0.004 + i * 1e-5, z); }
function filas(e, h = alt) { for (let i = 0; i < 7; i += 1) poner(e, i, xDe(i), Z1, h); for (let i = 0; i < 3; i += 1) poner(e, 7 + i, xDe(i), Z2, h); }
/** Pone la yema del índice derecho en un punto. La distancia de la yema a la muñeca no cambia mientras el brazo alcance: se mide una vez por postura. */
const PASO = new Map();
function dedoEn(p, meta, pose) {
  const { estira = 1, cerca = false, ...cuerpo } = pose; const mano = (en, fina = false) => ({ en, estira, fina, dedos: [0.05, -0.62, 0.78], palma: [0, -0.78, -0.62], pose: fina ? 'señala' : 'uno', codo: [-0.6, 0.2, -0.6] }); const clave = `${p.tipo}`;
  if (!PASO.has(clave)) { const en = [0.10, 1.55, -1.10]; p.posar({ pos: [0.30, p.alto, -1.66], giro: -0.10, inclina: 0.5, manoD: mano(en) }); const q = p.enMano('D', [0.037, -0.006, 0.182]); const m = p.enMano('D', [0, 0, 0]); PASO.set(clave, [q.x - m.x, q.y - m.y, q.z - m.z]); }
  const d = PASO.get(clave); p.posar({ ...cuerpo, manoD: mano(meta.map((v, k) => v - d[k]), cerca), ...(cerca ? { unaCaida: true, manoI: { loc: true, en: [0.308, -0.013, 0.07], dedos: [0, -1, 0.12], palma: [-1, 0, 0.1], fina: true } } : {}) });
}
