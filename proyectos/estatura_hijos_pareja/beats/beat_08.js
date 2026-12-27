// Beat 08 · «Y la cuenta trae un margen…» · los dos: nadie ganó.
// @modo infografico
import { armarBeat } from '../utileria/montaje.js';
import { cena, montarEn, TODOS } from '../utileria/mundo.js';
import { posarFamilia, MESA } from '../utileria/familia.js';
import { GESTO, SUEGRA_QUIETA } from '../utileria/gestos.js';
import { CM } from '../utileria/papel.js';
import { tanda2, contraCinta, enPantalla, CENTRO, yDe, COLOR } from '../utileria/prop_b07.js';
import { actua, parpadea, sube, mez, pulso, golpe, camaraEntre } from '../utileria/movimiento.js';

// segundos medidos en la voz (las anclas de estos números están mal)
const CUENTA = [{ texto: '(163 + 160', x: -0.435, y: 0.17, alto: 0.165, an: 0.84 }, { texto: '+ 13) ÷ 2', x: -0.400, y: -0.08, alto: 0.165, an: 0.88 }, { texto: '= 168', x: -0.31, y: -0.36, alto: 0.19, an: 0.95 }];
const VOZ158 = 5.24; const VOZ178 = 7.00; const Y = enPantalla;

/* 1 · queda solo el de 168 y su raya se ensancha como franja de luz */
function margen(e, camara, t) {
  const q = contraCinta(e, camara); const k = sube(t, 0.06, 0.46); q.parar('hijo178', 'hijo', 178, mez(280, 330, k), { mide: 168, giro: -0.24 * (1 - k), atras: -0.040 * (1 - k) }); if (k < 0.99) q.parar('hijoAlto', 'hijo', 176.5, mez(548, 1010, k), { giro: -0.24 });
  const l = sube(t, 1.06, 0.46); if (l > 0.01) q.luz(168 - 10 * l, 168 + 10 * l, 0.75 - 0.22 * pulso(t, 1.98, 0.36) - 0.22 * pulso(t, 2.54, 0.40)); q.nivel(0, 168, 140, mez(400, 672, k), COLOR.hijo);
}
/* 2 · el novio mira su cuenta por encima del muñeco: no era tan exacta */
function noEraExacta(e, camara, t) {
  e.solo(...TODOS, 'tanda2', 'hoja'); e.despejar(); const q = tanda2(e); e.vasos.visible = e.tenedor.visible = false; e.ponerHoja({ x: 0.0, z: 0.13 }); e.hoja.escribir(CUENTA); e.platos.children[1].visible = false; const X = -0.27; const Z = -0.27; q.muñeco('hijo178', 'hijo', 178, [X, MESA, Z], 0.1, { mide: 168 }); // detrás de la hoja: la cuenta queda libre y entera
  /* sin franja: junto a la cinta ya se explicó y aquí flotaba tras la cabeza */
  const duda = { ceja: 0.25, cejaI: 0.35, cejaD: -0.45, pena: 0.45, boca: -0.25, ladeo: -0.5, linea: 1, ancho: 0.048, abre: 0.80, mira: [-0.06, -0.36] };
  const novio = parpadea(t, actua(t, { giro: 0, inclina: 0.04, cabeza: [0.08, -0.26, 0.02], cara: { ...duda, ceja: 0.45, cejaI: 0, cejaD: 0, pena: 0.1, boca: 0.15, ladeo: 0, linea: 0, abre: 0.92, mira: [-0.26, -0.18] } }, [3.06, 0.40, { inclina: 0.10, cabeza: [0.16, -0.06, -0.10], cara: duda }], [3.80, 0.30, { cabeza: [0.20, 0.06, 0.05], cara: { ...duda, boca: -0.40, mira: [0.10, -0.38] } }]), 3.10, 3.82);
  posarFamilia(e, t, { suegra: SUEGRA_QUIETA, novio, hermano: GESTO.penaAjena });
  camara([0, 2.05, 2.02], [0, 1.60, -0.3], 43 - 1.0 * sube(t, 2.98, 0.6));
}
/* 3 · baja con él y el mismo papel se pliega hasta 158 */
function sePliega(e, camara, t) {
  const v = mez(168, 158, sube(t, VOZ158 - 0.02, 0.36)) + 1.4 * golpe(t, VOZ158 + 0.32, 0.45, 2.6); const q = contraCinta(e, camara, { centro: mez(CENTRO, 143, sube(t, 4.24, 0.86)) }); q.parar('hijo178', 'hijo', 178, 330, { mide: v }); q.luz(158, 178, mez(0.75, 0.40, sube(t, 4.6, 0.6)) + 0.3 * pulso(t, 6.42, 0.46)); q.nivel(0, v, 140, 672, COLOR.hijo);
}
/* 4 · se estira hasta 178; los dos lo siguen con la vista y acaban mirándose por encima de él */
function seMiran(e, camara, t) {
  const v = Math.min(178, mez(158, 178, sube(t, VOZ178 - 0.02, 0.44)) - 3 * golpe(t, VOZ178 + 0.38, 0.4, 2.6)); e.solo(...TODOS, 'tanda2', 'hoja'); e.despejar(); const q = tanda2(e); e.vasos.visible = e.tenedor.visible = false; e.platos.children[3].visible = false; e.ponerHoja({ z: -0.06 }); e.hoja.escribir(CUENTA);
  const X = -0.46; const Z = 0.40; q.muñeco('hijo178', 'hijo', 178, [X, MESA, Z], 0, { mide: v });
  const f = q.franja; f.visible = true; f.position.set(X, yDe(168), Z - 0.02); f.rotation.y = 0; f.scale.set(0.26, 20 * CM, 1); f.material.opacity = 0.75;
  const ella = { ceja: 0.15, cejaI: 0.25, cejaD: -0.45, pena: 0.35, boca: -0.20, ladeo: -0.6, linea: 1, ancho: 0.050, abre: 0.92, mira: [0.42, 0.02] }; const el = { ceja: 0.40, pena: 0.40, boca: -0.10, ladeo: 0.4, linea: 1, ancho: 0.048, abre: 0.92, mira: [-0.30, 0.0] };
  const suegra = parpadea(t, actua(t, { ...SUEGRA_QUIETA, giro: 0.80, inclina: 0.12, cabeza: [0.20, 0.12, -0.02], cara: { ...ella, cejaD: 0, boca: 0, ladeo: 0, abre: 0.80, mira: [0.22, -0.36] } }, [7.02, 0.40, { inclina: 0.08, cabeza: [0.10, 0.12, -0.04], cara: { ...ella, ceja: 0.45, cejaD: 0, abre: 1.0, mira: [0.26, -0.16] } }], [7.46, 0.30, { giro: 0.74, inclina: 0.06, cabeza: [0.0, 0.10, -0.08], cara: ella }], [8.02, 0.26, { cabeza: [0.04, 0.02, -0.12], cara: { ...ella, boca: -0.35, abre: 0.80 } }]), 7.44);
  const novio = parpadea(t, actua(t, { giro: -0.10, inclina: 0.06, cabeza: [0.20, -0.26, 0.02], cara: { ...el, boca: 0, linea: 0, abre: 0.82, mira: [-0.20, -0.36] } }, [7.04, 0.40, { cabeza: [0.10, -0.30, 0.03], cara: { ...el, ceja: 0.7, abre: 1.02, mira: [-0.24, -0.16] } }], [7.50, 0.28, { giro: -0.16, inclina: 0, cabeza: [0.02, -0.36, 0.05], cara: el }], [8.04, 0.26, { cabeza: [0.0, -0.36, 0.12], cara: { ...el, ceja: 0.65, boca: 0.10 } }]), 7.48);
  posarFamilia(e, t, { suegra, novio, hija: { cabeza: [0.14, 0.12, 0], cara: { ceja: 0.4, abre: 0.9, boca: 0.1, ancho: 0.045, mira: [0.1, -0.35] } }, hermano: GESTO.ayuda });
  camara(...camaraEntre(t, 6.92, 0.70, [[-0.26, 1.96, 4.4], [-0.55, 1.54, -0.2], 34], [[-0.20, 2.0, 5.2], [-0.60, 1.60, -0.2], 34]));
}

export const beat08 = armarBeat({
  id: 'beat_08', ambiente: 0.34, construir: (ctx, { grupo }) => ({ grupo, ...cena(), suelto: grupo }),
  rotulos: [
    { texto: '168', x: 330, y: 1040, de: -1, a: 2.98, px: 100 },
    { texto: '+ 10', x: 580, y: Y(173), de: 1.68, a: 2.98, px: 88 }, { texto: '− 10', x: 580, y: Y(163), de: 1.80, a: 2.98, px: 88 },
    { texto: '158', x: 572, y: 566, de: 5.44, a: 6.92, px: 108, color: '#ffd23f' },
    { texto: '158 a 178', y: 150, de: 7.20, a: 8.4, px: 116 },
  ],
  planos: [
    { tipo: 'PD', en: 'Y', cuadros: [['08a', 'queda_el_de_168', 0.8], ['08b', 'diez_para_cada_lado', 2.4]], montar: montarEn(margen) },
    { tipo: 'PR', en: 'lado', cuadros: [['08c', 'no_era_tan_exacta', 3.6]], montar: montarEn(noEraExacta) },
    { tipo: 'PD', en: 'niño', cuadros: [['08d', 'se_pliega_a_158', 6.2]], montar: montarEn(sePliega) },
    { tipo: 'PM', en: 'ocho', antes: 0.06, cuadros: [['08e', 'se_miran_por_encima', 7.8]], montar: montarEn(seMiran) },
  ],
});
