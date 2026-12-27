// Beat 07 · «La suegra contestó…» · ella: del desafío a la duda.
// @modo infografico
import * as THREE from 'three';
import { armarBeat } from '../utileria/montaje.js';
import { cena, montarEn, TODOS } from '../utileria/mundo.js';
import { posarFamilia, EMOCION, MESA } from '../utileria/familia.js';
import { GESTO, SUEGRA_QUIETA } from '../utileria/gestos.js';
import { pellizcar } from '../utileria/agarres.js';
import { tanda2, enFila, yDe, contraCinta, sostieneCinta, enPantalla, COLOR } from '../utileria/prop_b07.js';
import { actua, parpadea, sube, mez, pulso, golpe, manoEntre } from '../utileria/movimiento.js';

const CARA_ELLA = [-0.984, 1.816, 0.476];
/* recorrido final de la cinta, del cero (en la mesa) a la punta (entre sus dedos) */
const CAIDA = new THREE.CatmullRomCurve3([[-0.50, MESA + 0.004, 0.43], [-0.60, MESA + 0.006, 0.535], [-0.652, MESA + 0.05, 0.59], [-0.665, 1.45, 0.603], [-0.66, 1.70, 0.60], [-0.665, 1.735, 0.605]].map((p) => new THREE.Vector3(...p)), false, 'centripetal');

/* 1 · saca su cinta de costura del bolsillo y la deja caer desenrollada */
function sacaLaCinta(e, camara, t) {
  e.solo('suegra', 'cuarto', 'sillas', 'tanda2'); e.despejar(); const q = tanda2(e); e.reves.visible = e.luces.relleno.visible = true; e.vasos.visible = e.tenedor.visible = false; e.platos.children[3].visible = false;
  const alza = 1 - sube(t, 0.02, 0.46); const d = [-0.16 * alza, -0.42 * alza, 0.24 * alza]; const cae = Math.min(1, Math.max(0, (t - 0.50) / 0.34)) ** 2; const largo = mez(0.12, 1, cae); const mece = 0.03 * golpe(t, 0.84, 0.5, 2.5) + 0.02 * golpe(t, 0.30, 0.5, 2.5);
  q.cinta.tender(Array.from({ length: 12 }, (_, i) => { const u = i / 11; const p = CAIDA.getPointAt(1 - largo * (1 - u)); const libre = (1 - u) * (p.y > MESA + 0.03 ? 1 : 0); return [p.x + d[0] + mece * libre, p.y + d[1], p.z + d[2] - mece * libre]; }), [-0.57, 0, -0.82]);
  const p = [-0.66 + d[0], 1.70 + d[1], 0.60 + d[2]]; const reta = { ceja: 0.10, cejaI: 0.55, cejaD: -0.30, enojo: 0.30, boca: 0.35, ladeo: 0.9, ancho: 0.062, abre: 0.72, abajo: 0.25, mira: [0.10, 0.0] };
  const s = parpadea(t, actua(t, { ...SUEGRA_QUIETA, giro: 2.05, inclina: 0.14, cabeza: [0.10, -0.04, 0.0], cara: { ...reta, cejaI: 0.1, cejaD: 0, boca: -0.25, ladeo: 0, abre: 0.80, mira: [-0.05, -0.25] } }, [0.44, 0.40, { inclina: 0.10, cabeza: [-0.06, 0.06, 0.04], cara: reta }], [1.34, 0.26, { cabeza: [-0.10, 0.10, 0.07], cara: { ...reta, cejaI: 0.70, boca: 0.5 } }]), 0.42);
  posarFamilia(e, t, { suegra: { ...s, manoD: sostieneCinta(e, p) } });
  const [x, y, z] = CARA_ELLA; camara([x + 2.10, y + 0.02, z - 1.35], [x + 0.10, y - 0.22, z + 0.06], 37.2 - 1.2 * sube(t, 0.1, 1.0));
}

/* 2 · planta otro novio junto al de 163 y el papel se estira hasta 180 */
function plantaOtro(e, camara, t) {
  e.solo(...TODOS, 'tanda2'); e.despejar(); const q = tanda2(e); e.tenedor.visible = e.vasos.visible = e.fuente.visible = false; e.platos.children[3].visible = false;
  const C = [0.02, 1.78, 2.45]; const T = [0.02, 1.62, 0.25]; const f = enFila(C, T, 2.2); q.muñeco('papa', 'papa', 163, f.en(0.20), -0.08, { ladea: -0.05 * golpe(t, 1.96, 0.5, 2.6) });
  const aire = 1 - sube(t, 1.60, 0.36); const P = f.en(-0.12); const mide = Math.min(180, mez(158, 180, sube(t, 2.32, 0.36)) - 3 * golpe(t, 2.66, 0.45, 2.6));
  const h = q.muñeco('hombre', 'hombre', 180, [P[0] - 0.26 * aire, P[1] + 0.13 * aire, P[2] + 0.04 * aire], 0.08, { mide, ladea: 0.22 * aire }); h.updateMatrixWorld(true);
  const hombro = h.localToWorld(h.position.clone().set(-0.118 * h.alto(), 0.72 * h.alto(), 0)); const planta = pellizcar(e.suegra, -1, hombro.toArray(), { dedos: [0.92, -0.12, -0.30], palma: [-0.25, -0.40, -0.88], codo: [-0.2, -1, 0.5], estira: 1.7 });
  const manoD = manoEntre(planta, SUEGRA_QUIETA.manoD, sube(t, 2.22, 0.42), [-0.06, 0.05, 0.10]);
  const novio = parpadea(t, actua(t, { giro: 0, inclina: 0, cabeza: [0.04, -0.30, 0.02], cara: { ceja: 0.25, boca: 0.2, ancho: 0.050, abre: 0.86, mira: [-0.25, -0.10] } }, [1.66, 0.30, { cabeza: [0.12, -0.12, 0.03], cara: { ceja: 0.45, pena: 0.2, boca: 0, ancho: 0.046, abre: 0.92, mira: [-0.14, -0.28] } }], [2.46, 0.36, { cara: { ceja: 0.35, pena: 0.65, boca: -0.35, linea: 1, ancho: 0.040, abre: 0.80, mira: [-0.12, -0.30] } }], [3.14, 0.30, { cabeza: [0.16, 0.06, 0.0], cara: { ceja: 0.30, pena: 0.75, boca: -0.40, linea: 1, ancho: 0.040, abre: 0.76, mira: [0.16, -0.32] } }]), 2.44, 3.16);
  posarFamilia(e, t, { suegra: { ...SUEGRA_QUIETA, inclina: mez(0.35, 0.08, sube(t, 2.26, 0.44)), manoD }, novio, hermano: GESTO.penaAjena });
  camara(C, T, 35.2 - 1.2 * sube(t, 1.64, 0.36));
}

/* 3 · segura de su argumento */
function segura(e, camara, t) {
  e.solo('suegra', 'cuarto', 'sillas', 'tanda2'); e.despejar(); const q = tanda2(e); e.reves.visible = true; e.vasos.visible = e.tenedor.visible = false; const T = EMOCION.triunfo; const C = [0.88, 1.90, 2.11]; const M = [-1.07, 1.63, 0.58];
  const f = enFila(C, M, 1.72); q.muñeco('hombre', 'hombre', 180, f.en(0.15), f.giro - 0.15);
  const gana = { ...T.cara, mira: [0.16, -0.10] }; const s = parpadea(t, actua(t, { giro: 0.98, inclina: 0.10, cabeza: [0.06, 0.20, 0.0], cara: { ...gana, cejaI: 0.10, cejaD: 0, boca: 0.15, ladeo: 0.4, abre: 0.78, mira: [0.30, -0.26] } }, [3.62, 0.44, { giro: 0.95, inclina: 0.06, cabeza: T.cabeza, cara: gana }], [4.40, 0.30, { cabeza: [-0.06, 0.04, 0.12], cara: { ...gana, boca: 0.95, abre: 0.42 } }]), 3.64);
  posarFamilia(e, t, { suegra: { ...s, manoD: null, manoI: null } }); camara(C, M, 39.4 - 1.4 * sube(t, 3.56, 0.6));
}

/* 4 · los dos papás contra la cinta: diecisiete centímetros */
const crece = (q, i, t, a, cm, x0, x1, color) => { const k = sube(t, a, 0.30); if (k > 0.01) q.nivel(i, cm, x0, mez(x0 + 6, x1, k), color); };
function papasContraCinta(e, camara, t) {
  const q = contraCinta(e, camara); q.parar('papa', 'papa', 163, 280, { giro: -0.24, atras: -0.040 * (1 - sube(t, 5.12, 0.28)), sale: [t, 4.66, 0.40] }); q.parar('hombre', 'hombre', 180, 548, { giro: -0.24, sale: [t, 4.78, 0.42] });
  crece(q, 0, t, 5.06, 163, 140, 400, COLOR.papa); crece(q, 1, t, 5.26, 180, 140, 672, COLOR.hombre); const k = sube(t, 5.50, 0.26); if (k > 0.01) q.escalon(2, 168, 163, mez(163.2, 180, k), '#ffffff').scale.y *= 1 + 1.2 * pulso(t, 5.96, 0.50) + 1.2 * pulso(t, 6.86, 0.40);
}
/* 5 · los dos hijos, a la misma escala: las rayas de sus papás bajan y suben hasta ellos; ocho y medio */
function hijosContraCinta(e, camara, t) {
  const q = contraCinta(e, camara); q.parar('hijo168', 'hijo', 168, 280, { giro: -0.24, atras: -0.040 * (1 - sube(t, 8.04, 0.30)), sale: [t, 7.68, 0.40] }); q.parar('hijoAlto', 'hijo', 176.5, 548, { giro: -0.24, sale: [t, 7.74, 0.42] }); const v = sube(t, 8.00, 0.36);
  q.nivel(0, mez(163, 168, v), 140, 400, COLOR.papa); q.nivel(1, mez(180, 176.5, v), 140, 672, COLOR.hombre); const k = sube(t, 8.42, 0.24); if (k > 0.01) q.escalon(2, 168, 168, mez(168.2, 176.5, k), '#ffffff').scale.y *= 1 + 1.2 * pulso(t, 8.94, 0.44);
}

const CORTE = 7.96; const Y = enPantalla;
export const beat07 = armarBeat({
  id: 'beat_07', ambiente: 0.34, construir: (ctx, { grupo }) => ({ grupo, ...cena(), suelto: grupo }),
  rotulos: [
    { texto: '180', en: [-0.10, yDe(180), 0.25], dx: -128, dy: 6, de: 2.32, a: 3.56, px: 100 }, { texto: '163', en: [0.22, yDe(181), 0.25], de: 1.75, a: 3.56, px: 80 },
    { texto: '163', x: 280, y: 1030, de: 5.02, a: CORTE, px: 88, color: '#bff3e6' }, { texto: '180', x: 545, y: 1030, de: 5.22, a: CORTE, px: 88, color: '#e6c9ff' },
    { texto: '+ 17', x: 300, y: Y(171.5), de: 5.53, a: CORTE, px: 104, color: '#ffd23f' },
    { texto: '(180 + 160 + 13) ÷ 2', y: 100, de: 7.22, a: 9.7, px: 54 }, { texto: '= 176.5', y: 188, de: 7.40, a: 9.7, px: 96 },
    { texto: '168', x: 280, y: 1030, de: CORTE, a: 9.7, px: 88, color: '#bff3e6' }, { texto: '176.5', x: 545, y: 1030, de: CORTE, a: 9.7, px: 88, color: '#e6c9ff' },
    { texto: '+ 8.5', x: 290, y: Y(176.5) - 66, de: 8.44, a: 9.7, px: 100, color: '#ffd23f' },
  ],
  planos: [
    { tipo: 'PM', en: 'La', cuadros: [['07a', 'saca_la_cinta', 1.2]], montar: montarEn(sacaLaCinta) },
    { tipo: 'PD', en: 'novio', cuadros: [['07b', 'planta_otro_novio', 2.05], ['07c', 'se_estira_a_180', 3.0]], montar: montarEn(plantaOtro) },
    { tipo: 'PR', en: 'altos', cuadros: [['07d', 'la_suegra_segura', 4.2]], montar: montarEn(segura) },
    { tipo: 'PD', en: 'cierto', cuadros: [['07e', 'mas_diecisiete', 6.4], ['07f', 'la_cuenta_con_180', 7.8]], montar: montarEn(papasContraCinta) },
    { tipo: 'PD', en: 'suben', cuadros: [['07g', 'solo_ocho_y_medio', 9.2]], montar: montarEn(hijosContraCinta) },
  ],
});
