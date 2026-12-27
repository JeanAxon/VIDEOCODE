// Beat 14 · «La hija miró otra vez la servilleta…» · sospecha: con esa cuenta sola, el promedio no sube.
import { armarBeat } from '../utileria/montaje.js';
import { cena, montarEn, TODOS } from '../utileria/mundo.js';
import { posarFamilia, MESA } from '../utileria/familia.js';
import { GESTO, SUEGRA_QUIETA } from '../utileria/gestos.js';
import { agarrarCanto } from '../utileria/agarres.js';
import { tanda2, enFila, yDe } from '../utileria/prop_b07.js';
import { actua, parpadea, sube, mez, golpe, manoEntre, camaraEntre } from '../utileria/movimiento.js';

const CUENTA = [{ texto: '(163 + 160', x: -0.435, y: 0.25, alto: 0.150, an: 0.92 }, { texto: '+ 13) ÷ 2', x: -0.400, y: 0.03, alto: 0.150, an: 0.96 }, { texto: '= 168', x: -0.31, y: -0.42, alto: 0.165, an: 1.0 }].map((q) => ({ ...q, color: '#6f8cc4' }));

/* 1 a 3 · levanta la servilleta a contraluz, frunce el ceño y toca el brazo del novio */
function aContraluz(e, camara, t) {
  e.solo(...TODOS, 'tanda2'); e.despejar(); e.suegra.grupo.visible = false; /* fuera de cuadro, junto a la cámara */ const q = tanda2(e); e.tenedor.visible = e.vasos.visible = false; e.platos.children[0].visible = false; e.fuente.visible = false;
  const k = sube(t, 0.02, 0.60); const suelta = 0.035 * golpe(t, 3.16, 0.7, 1.8); const h = q.hojaLuz; h.visible = true; h.doblar(0); h.escribir(CUENTA); h.colocar(-0.80, mez(1.33, 1.44, k) + 0.012 * golpe(t, 0.60, 0.5, 2), -0.36, Math.PI + 0.05, mez(0.86, 1.20, k) + suelta);
  const agarra = (s) => { const n = h.normal(-s * 0.45, 0.1); return agarrarCanto(e.hija, s, h.punto(-s * 0.5, 0.06), { dedos: n.clone().negate().toArray(), palma: [-s, 0.15, 0.05], codo: [s, -0.8, -0.2], estira: 1.15 }); };
  const toca = { en: [-0.50 + 0.016 * Math.max(0, golpe(t, 3.62, 0.5, 2.2)), 1.36, -0.82], dedos: [0.88, -0.32, 0.22], palma: [-0.25, -0.95, 0.1], pose: 'relajada', codo: [0.2, -1, 0.2], estira: 1.1 };
  const ceño = { ceja: -0.35, enojo: 0.45, cejaI: 0.25, pena: 0.15, boca: -0.30, ladeo: 0.4, linea: 1, ancho: 0.042, abre: 0.72, mira: [0, -0.34] }; const lee = (x, y = -0.30) => ({ ceja: 0.25, boca: 0, ancho: 0.044, abre: 0.88, mira: [x, y] });
  const hija = parpadea(t, actua(t, { lado: 0, giro: 0.05, inclina: 0.04, cabeza: [0.22, 0.02, 0.0], cara: lee(0, -0.42) }, [0.14, 0.42, { inclina: 0.02, cabeza: [0.12, 0.02, 0.03], cara: lee(0) }], [0.98, 0.20, { cara: lee(0.12) }], [1.40, 0.42, { cabeza: [0.18, 0.02, 0.10], cara: { ...ceño, mira: [-0.10, -0.32] } }], [2.02, 0.26, { cara: ceño }], [2.50, 0.30, { cabeza: [0.14, 0.02, 0.05], cara: { ...ceño, ceja: 0.05, cejaI: 0.55, abre: 0.80, mira: [0.08, -0.40] } }], [2.92, 0.36, { cabeza: [0.12, 0.02, 0.10], cara: ceño }]), 0.96, 2.52);
  const nota = { ceja: 0.65, pena: 0.2, boca: 0, ancho: 0.044, abre: 1.0, mira: [-0.25, -0.12] }; const novio = parpadea(t, actua(t, { giro: 0, cabeza: [0.10, 0.20, 0], cara: { ...GESTO.calma.cara, mira: [0.1, -0.1] } }, [3.34, 0.24, { giro: -0.12, cabeza: [0.06, -0.42, 0.04], cara: nota }], [3.86, 0.30, { cabeza: [0.14, -0.44, 0.02], cara: { ...nota, ceja: 0.45, mira: [-0.25, -0.30] } }]), 3.36);
  const manoI = t < 3.08 ? agarra(1) : manoEntre(agarra(1), toca, sube(t, 3.06, 0.38), [0.07, 0.04, 0]);
  posarFamilia(e, t, { suegra: SUEGRA_QUIETA, hija: { ...hija, manoD: agarra(-1), manoI }, novio }); const T = [[[-0.78, 1.95, 1.75], [-0.78, 1.655, -0.6], 36], [[-0.72, 1.95, 1.05], [-0.78, 1.87, -0.8], 34], [[-0.42, 2.0, 2.45], [-0.43, 1.60, -0.7], 45]];
  const c = t < 2.6 ? camaraEntre(t, 1.30, 0.66, T[0], T[1]) : camaraEntre(t, 2.98, 0.48, T[1], T[2]); camara(c[0], c[1], c[2] + 1.6 * (1 - sube(t, 0, 0.7)));
}

/* 4 y 5 · tres generaciones con el mismo promedio: 161.5, 161.5 y 161.5 */
const FILA = [['papa', 'papa', 163, -0.455, 4.26], ['mama', 'mama', 160, -0.290, 4.50], ['hijo', 'hijo', 168, -0.083, 5.86], ['hija155', 'hija', 155, 0.083, 5.96], ['nieto168', 'hijo', 168, 0.290, 6.60], ['nieta155', 'hija', 155, 0.455, 6.70]];
const PROMEDIO = 161.5; const TINTE = '#e0452c';
/** Última pose de la escena: la 15 arranca con estas mismas. */
export const ULTIMO14 = {
  novio: { giro: -0.14, inclina: 0, cabeza: [0.02, -0.50, 0.05], cara: { ceja: 0.55, pena: 0.55, boca: -0.25, ancho: 0.044, abre: 0.98, mira: [-0.32, 0] } },
  hija: { lado: 0, giro: 0.16, cabeza: [0.02, 0.50, 0.06], cara: { ceja: 0.45, cejaI: 0.35, pena: 0.25, boca: -0.20, ladeo: 0.4, linea: 1, ancho: 0.044, abre: 0.95, mira: [0.32, 0] } },
  hermano: { ...GESTO.penaAjena, cara: { ...GESTO.penaAjena.cara, boca: -0.1 } },
};
/** Encuadre final de la escena: la 15 abre aquí. */
export const FINAL14 = { pos: [-0.40, 1.95, 3.0], mira: [-0.40, 1.52, 0.35], fov: 44 };
const EJE = enFila(FINAL14.pos, FINAL14.mira, 2.65);
function generaciones(e, camara, t) {
  e.solo('novio', 'hija', 'hermano', 'cuarto', 'sillas', 'tanda2'); const q = tanda2(e); for (const k of ['vasos', 'platos', 'servilletas', 'cubiertos', 'fuente', 'tenedor']) e[k].visible = false;
  const suave = 0.03 * golpe(t, 5.50, 0.5, 2.4); for (const [n, tipo, cm, x, de] of FILA) if (t > de) q.muñeco(n, tipo, cm, EJE.en(x), 0, t < de + 1 ? { sale: [t, de, 0.36] } : { ladea: x < -0.2 ? suave : 0 });
  const hasta = mez(mez(mez(-0.60, -0.17, sube(t, 5.22, 0.34)), 0.20, sube(t, 5.94, 0.34)), 0.60, sube(t, 6.70, 0.34)); if (hasta > -0.595) q.raya(0, EJE.en(-0.60, yDe(PROMEDIO), -0.02), EJE.en(hasta, yDe(PROMEDIO), -0.02), TINTE, 0.008);
  const baja = { ceja: 0.25, boca: -0.05, ancho: 0.044, abre: 0.88, mira: [0.05, -0.36] }; const N = (x) => ({ ...baja, mira: [x, -0.36] }); const H = (x, o = {}) => ({ ...baja, enojo: 0.2, mira: [x, -0.36], ...o });
  const novio = parpadea(t, actua(t, { giro: 0, cabeza: [0.16, -0.34, 0], cara: N(-0.24) }, [5.90, 0.34, { cabeza: [0.16, -0.20, 0], cara: N(-0.12) }], [6.68, 0.34, { cabeza: [0.16, 0.0, 0], cara: N(0) }], [7.44, 0.36, ULTIMO14.novio]), 5.92, 7.46);
  const hija = parpadea(t, actua(t, { lado: 0, cabeza: [0.18, 0.04, 0.0], cara: H(0) }, [5.26, 0.34, { cabeza: [0.16, 0.12, 0.04], cara: H(0.06, { enojo: 0.35, cejaI: 0.3 }) }], [5.94, 0.34, { cabeza: [0.16, 0.18, 0.04], cara: H(0.12) }], [6.70, 0.34, { cabeza: [0.16, 0.30, 0.02], cara: H(0.20, { enojo: 0.35 }) }], [7.52, 0.36, ULTIMO14.hija]), 5.30, 7.54);
  posarFamilia(e, t, { novio, hija, hermano: ULTIMO14.hermano });
  const T = [[[-0.74, 1.82, 2.25], [-0.74, 1.41, 0.35], 39], [[-0.58, 1.88, 2.62], [-0.56, 1.45, 0.35], 42], [FINAL14.pos, FINAL14.mira, FINAL14.fov]]; const c = t < 6.4 ? camaraEntre(t, 5.78, 0.44, T[0], T[1]) : camaraEntre(t, 6.52, 0.46, T[1], T[2]); camara(c[0], c[1], c[2] + 1.4 * (1 - sube(t, 4.24, 0.6)));
}

export const beat14 = armarBeat({
  id: 'beat_14', ambiente: 0.34, construir: (ctx, { grupo }) => ({ grupo, ...cena(), suelto: grupo }),
  rotulos: [{ texto: 'MISMO PROMEDIO', y: 104, de: 6.78, a: 9, px: 58 }],
  planos: [
    { tipo: 'PM', en: 'La', cuadros: [['14a', 'a_contraluz', 0.9], ['14b', 'frunce_el_ceno', 2.4], ['14c', 'le_toca_el_brazo', 3.6]], montar: montarEn(aContraluz) },
    { tipo: 'PD', en: 'cuenta', cuadros: [['14d', 'raya_en_los_papas', 5.6], ['14e', 'los_hijos_no_la_mueven', 6.4], ['14f', 'mismo_promedio', 7.2], ['14g', 'falta_algo', 8.2]], montar: montarEn(generaciones) },
  ],
});
