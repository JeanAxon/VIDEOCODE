// Beat 13 · «Un niño que dejó de crecer…» · ella: ternura sin explicar.
import { armarBeat } from '../utileria/montaje.js';
import { cena, montarEn, TODOS } from '../utileria/mundo.js';
import { posarFamilia, EMOCION, MESA } from '../utileria/familia.js';
import { SUEGRA_QUIETA } from '../utileria/gestos.js';
import { crearMuneco, CM } from '../utileria/papel.js';
import { crearTira, crearLuzFalta, TIRA } from '../utileria/prop_b13.js';
import { rayaPunteada } from '../utileria/prop_b10.js';
import { actua, parpadea, sube, mez, golpe, manoEntre, camaraEntre, parado } from '../utileria/movimiento.js';

let B = null; const Z = 0.34; const NINO = -0.46; const RAYA = MESA + 118 * CM; const HERMANA = 138;
const base = (e) => { e.solo(...TODOS); for (const k of ['platos', 'vasos', 'servilletas', 'fuente', 'cubiertos', 'tenedor']) e[k].visible = false; for (const o of Object.values(B)) o.visible = false; };
/** De pie en la mesa; `sale`: [t, inicio, duración] lo hace brotar; `ladea`: vaivén de papel. */
const poner = (k, x, giro = 0, { sale = null, ladea = 0 } = {}) => { const m = B[k]; m.visible = true; m.colocar(x, MESA + 0.001, Z, giro); m.rotation.order = 'YXZ'; m.rotation.x = 0; m.rotation.z = ladea; if (sale) parado(sale[0], m, sale[1], sale[2]); else if (m.userData.movido) { m.userData.movido = false; m.hundir(0); } return m; };
const ATENTO = { ceja: 0.35, pena: 0.45, boca: -0.08, ancho: 0.050, abre: 0.92, mira: [-0.2, -0.32] };
const mesaAtenta = (e, t, mas = {}) => posarFamilia(e, t, { novio: { giro: -0.15, inclina: 0.08, cabeza: [0.14, -0.20, 0], cara: ATENTO }, hija: { giro: 0.05, lado: 0, inclina: 0.06, cabeza: [0.16, 0.05, 0.03], cara: { ...ATENTO, mira: [0.1, -0.35] } }, hermano: { giro: -0.3, inclina: 0.05, cabeza: [0.14, -0.35, 0], cara: ATENTO }, suegra: SUEGRA_QUIETA, ...mas });

/* 1 · cada año sube la raya y el niño crece con ella, hasta que 8 y 9 caen en la misma altura */
const TX = -0.080; const ANOS = [-0.3, 0.02, 0.13, 0.24, 0.34];
function rayas(e, camara, t) {
  base(e); const n = poner('nino', NINO, 0.10, { ladea: 0.04 * golpe(t, 0.98, 0.5, 2.4) }); const cm = 100 + 6 * (sube(t, ANOS[1], 0.12) + sube(t, ANOS[2], 0.12) + sube(t, ANOS[3], 0.12)); if (n.userData.cm !== cm) { n.userData.cm = cm; n.estatura(cm); }
  B.tira.visible = true; B.tira.position.set(TX, MESA + 0.001, Z - 0.03); ANOS.forEach((a, i) => B.tira.barra(i, sube(t, a, 0.13)));
  const mira = (x, o = {}) => ({ ...ATENTO, mira: [x, -0.32], ...o }); mesaAtenta(e, t, { novio: parpadea(t, actua(t, { giro: -0.15, inclina: 0.08, cabeza: [0.14, -0.28, 0], cara: mira(-0.26, { ceja: 0.55, pena: 0.1, boca: 0.15 }) }, [0.20, 0.30, { cabeza: [0.14, -0.20, 0], cara: ATENTO }], [0.86, 0.32, { cabeza: [0.18, -0.10, 0.04], cara: mira(-0.02, { pena: 0.75, boca: -0.22 }) }]), 0.88), hija: actua(t, { giro: 0.05, lado: 0, inclina: 0.06, cabeza: [0.16, 0.05, 0.03], cara: mira(0.1) }, [0.94, 0.32, { cabeza: [0.16, 0.16, -0.02], cara: mira(0.18, { pena: 0.8, boca: -0.2 }) }]) });
  camara(...camaraEntre(t, 0.64, 0.40, [[-0.20, 1.60, 2.95], [-0.20, 1.40, Z], 34], [[-0.17, 1.60, 2.62], [-0.17, 1.41, Z], 34]));
}

/* 2 · la suegra se inclina hacia el niño con ternura; luego busca con la mirada quién lo revise */
function seInclina(e, camara, t) {
  base(e); poner('nino', NINO, 1.05); const tierna = { ceja: 0.40, pena: 0.12, boca: 1.0, ancho: 0.072, abre: 0.72, abajo: 0.55, mira: [0.02, -0.30] }; const mano = (z, dz, s, x = -0.90) => ({ en: [x, MESA + 0.05, z], dedos: [0.9, -0.1, dz], palma: [0, -1, 0], pose: 'relajada', codo: [-0.3, -0.6, s * 0.6] });
  const suegra = parpadea(t, actua(t, { giro: 1.75, inclina: 0.10, cabeza: [0.04, 0.02, 0.10], cara: { ...tierna, mira: [0.02, -0.22] }, manoD: mano(0.52, -0.2, 1, -0.98), manoI: mano(0.12, 0.1, -1, -0.98) }, [1.60, 0.54, { inclina: 0.30, cabeza: [0.08, 0.02, 0.15], cara: { ...tierna, boca: 1.1, abajo: 0.65 }, manoD: mano(0.52, -0.2, 1), manoI: mano(0.12, 0.1, -1) }], [2.52, 0.36, { inclina: 0.24, cabeza: [-0.04, 0.16, 0.04], cara: { ...tierna, ceja: 0.55, abre: 0.82, abajo: 0.4, mira: [0.16, 0.0] } }]), 1.62, 2.54);
  mesaAtenta(e, t, { suegra }); e.reves.visible = e.luces.relleno.visible = true; camara([1.30, 1.78, 0.02], [-1.0, 1.33, 0.50], 46 - 2.2 * sube(t, 2.46, 0.6) + 1.8 * (1 - sube(t, 1.46, 0.6)));
}

/* 3 · la pediatra vuelve a su lado; detrás se levanta la fila de su familia y la luz marca cuánto le falta */
const FILA = [['nina', 0.02, 0.05], ['mama', 0.27, 0], ['papa', 0.55, -0.05]];
function revisa(e, camara, t) {
  base(e);
  if (t < 4.18) {
    const saluda = 0.05 * golpe(t, 3.72, 0.5, 2.4); poner('nino', NINO, -0.1 - 0.25 * sube(t, 3.66, 0.3), { ladea: -0.5 * saluda }); poner('pediatra', NINO - 0.27, 0.16 + 0.16 * sube(t, 3.66, 0.3), { sale: t < 3.95 ? [t, 3.04, 0.42] : null }); if (t > 3.6) B.pediatra.rotation.z = -saluda;
    mesaAtenta(e, t, { hija: parpadea(t, actua(t, { giro: 0.05, lado: 0, inclina: 0.06, cabeza: [0.16, 0.10, 0.03], cara: { ...ATENTO, mira: [0.16, -0.35] } }, [3.14, 0.34, { cabeza: [0.16, 0.05, 0.03], cara: { ...ATENTO, ceja: 0.6, mira: [0.1, -0.35] } }], [3.66, 0.34, { cabeza: [0.12, 0.02, 0.08], cara: { ...ATENTO, ceja: 0.5, pena: 0.35, boca: 0.45, abajo: 0.2, mira: [0.04, -0.32] } }]), 3.68) }); e.suegra.grupo.visible = false;
    camara([-0.58, 1.60, 2.30], [-0.58, 1.31, Z], 35.4 - 1.4 * sube(t, 3.06, 0.5) - 1.0 * sube(t, 3.62, 0.5)); return;
  }
  poner('nino', NINO, 0, { ladea: 0.04 * golpe(t, 5.86, 0.5, 2.4) }); FILA.forEach(([q, x, g], i) => poner(q, x, g, { sale: t < 5.6 ? [t, 4.22 + i * 0.17, 0.34] : null }));
  const ve = (x, o = {}) => ({ ...ATENTO, mira: [x, -0.32], ...o }); mesaAtenta(e, t, { novio: parpadea(t, actua(t, { giro: -0.15, inclina: 0.08, cabeza: [0.14, -0.26, 0], cara: ve(-0.28) }, [4.34, 0.36, { cabeza: [0.12, 0.10, 0], cara: ve(0.05, { ceja: 0.6, pena: 0.25 }) }], [4.72, 0.28, { cabeza: [0.14, -0.20, 0], cara: ATENTO }], [5.66, 0.34, { cabeza: [0.14, -0.34, 0.04], cara: ve(-0.30, { pena: 0.8, boca: -0.2 }) }]), 4.74, 5.68), hija: actua(t, { giro: 0.05, lado: 0, inclina: 0.06, cabeza: [0.16, 0.05, 0.03], cara: ve(0.1) }, [4.40, 0.34, { cabeza: [0.12, 0.35, 0.03], cara: ve(0.22, { ceja: 0.6 }) }], [5.28, 0.34, { cabeza: [0.18, 0.05, 0.03], cara: ve(0.05, { pena: 0.7 }) }]), hermano: actua(t, { giro: -0.3, inclina: 0.05, cabeza: [0.14, -0.35, 0], cara: ATENTO }, [5.30, 0.34, { cabeza: [0.18, -0.42, 0.04], cara: ve(-0.28, { pena: 0.7 }) }]) });
  const y1 = MESA + HERMANA * CM; const sube1 = sube(t, 5.60, 0.30);
  if (sube1 > 0.02) B.luz.poner({ x0: NINO - 0.085, x1: NINO + 0.085, y0: RAYA + 0.004, y1: mez(RAYA + 0.006, y1, sube1), z: Z - 0.004, mesa: MESA });
  const k = sube(t, 5.16, 0.44); if (k > 0) { B.nivel.visible = true; B.nivel.position.set((NINO - 0.09 + FILA[0][1]) / 2, y1, Z + 0.012); const n = B.nivel.children.length; B.nivel.children.forEach((o, i) => { o.visible = n - 1 - i < n * k; }); } /* la raya sale de la hermana y llega hasta él */
  camara([0.03, 1.72, 4.15 + 0.22 * (1 - sube(t, 4.18, 0.7))], [0.05, 1.40, Z], 34);
}

/* 4 · su mano rodea al niño y lo acerca; el novio la mira en silencio */
function loAcerca(e, camara, t) {
  base(e); const cerca = t >= 6.86; const x = NINO + 0.10 * sube(t, 6.88, 0.30); poner('nino', x, 0.05, { ladea: 0.035 * golpe(t, 6.54, 0.4, 2.4) - 0.05 * golpe(t, 6.90, 0.5, 2) }); FILA.forEach(([q, a, g]) => poner(q, a, g));
  const rodea = { en: [x - 0.175, MESA + 0.135, Z - 0.085], dedos: [0.93, 0.10, 0.02], palma: [0.10, 0, 1], pose: { d: [[0.30, 0.34, 0.22, 0.06], [0.32, 0.36, 0.22, 0.0], [0.34, 0.38, 0.24, -0.04], [0.38, 0.42, 0.26, -0.10]], p: [[0.62, -0.30, 0.72], [0.30, -0.42, 0.86]] }, codo: [-0.5, -0.5, -0.7], estira: 1.15 };
  const lejos = { ...rodea, en: [-0.92, MESA + 0.12, Z - 0.13], pose: { d: [[0.10, 0.16, 0.10, 0.08], [0.10, 0.18, 0.10, 0], [0.12, 0.20, 0.12, -0.05], [0.16, 0.24, 0.14, -0.12]], p: [[0.72, -0.20, 0.62], [0.42, -0.28, 0.86]] } }; const manoI = manoEntre(lejos, rodea, sube(t, 6.22, 0.36)); const T = EMOCION.ternura; const G = { ...T.cara, mira: [0.28, -0.30] };
  const suegra = cerca ? parpadea(t, actua(t, { giro: 1.32, inclina: 0.16, cabeza: [0.16, -0.10, 0.10], cara: T.cara }, [6.86, 0.32, { giro: 1.15, inclina: 0.26, cabeza: [0.10, -0.30, 0.12], cara: G }], [7.38, 0.34, { cabeza: [0.16, -0.30, 0.18], cara: { ...G, boca: 0.95, abre: 0.56, abajo: 0.7 } }]), 7.40) : { giro: 1.45, inclina: 0.08, ...T, cabeza: [0.20, 0.10, 0.10] };
  const mira = { ceja: 0.40, pena: 0.35, boca: 0.22, ancho: 0.052, abre: 0.92, mira: [-0.28, -0.04] }; const novio = parpadea(t, actua(t, { giro: -0.20, inclina: 0.06, cabeza: [0.14, -0.30, 0.02], cara: { ...mira, boca: 0, mira: [-0.25, -0.25] } }, [6.40, 0.32, { giro: -0.30, inclina: 0.04, cabeza: [0.08, -0.38, 0.05], cara: mira }], [7.36, 0.36, { cabeza: [0.10, -0.38, 0.11], cara: { ...mira, boca: 0.60, abajo: 0.3 } }]), 7.02);
  mesaAtenta(e, t, { suegra: { ...suegra, manoI, manoD: { en: [-0.88, MESA + 0.05, 0.62], dedos: [0.8, -0.1, -0.3], palma: [0, -1, 0], pose: 'relajada', codo: [-0.3, -0.6, 0.6] } }, novio, hija: actua(t, { giro: 0.05, lado: 0, inclina: 0.06, cabeza: [0.16, 0.05, 0.03], cara: { ...ATENTO, mira: [0.1, -0.35] } }, [6.44, 0.34, { cabeza: [0.18, 0.02, 0.07], cara: { ...ATENTO, boca: 0.25, mira: [0.08, -0.36] } }]) });
  if (cerca) camara([0.35, 2.05, 4.90], [-0.75, 1.60, -0.1], 37 - 1.6 * sube(t, 7.22, 0.6)); else camara([-0.30, 1.70, 2.05], [-0.44, 1.365, Z], 42 - 1.4 * sube(t, 6.56, 0.3));
}

const Y8 = RAYA + 0.030; const xRaya = (i) => TX + ((TIRA.rayas[i][1] + TIRA.rayas[i][2]) / 2 - 0.5) * TIRA.ancho;
export const beat13 = armarBeat({
  id: 'beat_13', ambiente: 0.34,
  construir: (ctx, { grupo }) => { const c = cena(); const nivel = rayaPunteada(0.62, { color: '#ff6a14', grueso: 0.008, paso: 0.030 }); B = { nino: crearMuneco('nino', { cm: 118 }), pediatra: crearMuneco('pediatra', { cm: 163 }), nina: crearMuneco('nina', { cm: HERMANA }), mama: crearMuneco('mama', { cm: 164 }), papa: crearMuneco('papa', { cm: 176 }), tira: crearTira(), luz: crearLuzFalta(), nivel }; grupo.add(...Object.values(B)); return { grupo, ...c, suelto: grupo }; },
  rotulos: [{ texto: '8 AÑOS', de: 0.74, a: 1.44, en: [xRaya(3), Y8, Z], px: 32, color: '#1f4fa8', borde: '#ffffff' }, { texto: '9 AÑOS', de: 0.86, a: 1.44, en: [xRaya(4), Y8, Z], px: 32, color: '#c4301f', borde: '#ffffff' }],
  planos: [
    { tipo: 'PD', en: 'Un', cuadros: [['13a', 'rayas_de_cada_ano', 0.5], ['13b', 'ocho_y_nueve_iguales', 1.2]], montar: montarEn(rayas) },
    { tipo: 'PR', en: 'necesita', cuadros: [['13c', 'la_suegra_se_inclina', 2.2]], montar: montarEn(seInclina) },
    { tipo: 'PD', en: 'pediatra', cuadros: [['13d', 'vuelve_la_pediatra', 3.6], ['13e', 'fila_de_su_familia', 5.0], ['13f', 'queda_lejos', 6.0]], montar: montarEn(revisa) },
    { tipo: 'PM', en: 'estatura', cuadros: [['13g', 'la_mano_lo_rodea', 6.6], ['13h', 'lo_acerca', 7.2]], montar: montarEn(loAcerca) },
  ],
});
