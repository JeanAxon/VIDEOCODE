// Beat 05 · «Si es niña le restas trece…» · ella toma partido · él nos invita.
// @modo infografico
import { armarBeat } from '../utileria/montaje.js';
import { cena, montarEn, TODOS } from '../utileria/mundo.js';
import { posarFamilia, apoyo, MESA } from '../utileria/familia.js';
import { GESTO, SUEGRA_QUIETA } from '../utileria/gestos.js';
import { escribirCon, indiceEn } from '../utileria/agarres.js';
import { camaraNovio, SUMA, MAS13, MENOS13, TACHA, ENTRE2 } from '../utileria/planos_cuenta.js';
import { actua, parpadea, golpe, sube, gesto, mez, pulso, levanta, parado, redacta, manoQueEscribe, yema } from '../utileria/movimiento.js';

const parar = (e, k, x, y = 0.47, giro = 0) => { const p = e.hoja.punto(x, y); e.M[k].colocar(p.x, p.y, p.z, Math.PI + giro); };
const base = (e, ...mas) => { e.solo(...TODOS, 'hoja', ...mas); e.despejar(); e.tenedor.visible = false; };

/* 1 · le quita la pluma de los dedos y la enseña en alto, con media sonrisa */
function leQuita(e, camara, t) {
  base(e, 'pluma'); e.ponerHoja({ dobla: 0.10 }); e.hoja.escribir([...SUMA, MAS13, ENTRE2]);
  const k = sube(t, 0.10, 0.52); const x = [[-0.24, -0.46], [1.40, 1.50], [-0.24, -0.30]].map(([a, b], i) => mez(a, b, k) + (i === 1 ? 0.05 * Math.sin(Math.PI * Math.min(1, k)) : 0));
  const m = escribirCon(e.hija, -1, e.pluma, x, { dedos: [0.72, 0.10, 0.62], palma: [0.25, -0.92, 0.25], codo: [-0.5, -1, -0.1], estira: 1.15 - 0.15 * k });
  const C = GESTO.calma; const suya = { en: [-0.12, 1.36, -0.46], dedos: [-0.35, 0.25, 0.9], palma: [0.2, 0.9, -0.3], pose: 'relajada', codo: [-0.6, -1, 0] };
  const novio = actua(t, { giro: -0.18, inclina: 0.04, cabeza: [0.16, -0.30, 0.02], cara: { ...C.cara, boca: 0.1, ceja: 0.1, abre: 0.75, mira: [-0.1, -0.35] }, manoD: { ...suya, en: [-0.14, 1.34, -0.43], pose: 'copa' } }, [0.12, 0.30, { giro: -0.25, inclina: 0, cabeza: [0.02, -0.45, 0.04], cara: { ...C.cara, ceja: 0.75, abre: 0.95 } }], [0.22, 0.30, { manoD: suya }]);
  const I = GESTO.complice; const hija = actua(t, { lado: 0, giro: 0.45, inclina: 0.08, cabeza: [0.10, 0.40, 0.04], cara: { ...I.cara, boca: 0.3, ladeo: 0.3, abre: 0.80, mira: [0.15, -0.3] } }, [0.16, 0.38, { giro: 0.35, inclina: 0.02, ...I, cabeza: [0.02, 0.45, 0.10] }]);
  posarFamilia(e, t, { novio, hija: { ...hija, manoD: m }, suegra: SUEGRA_QUIETA }); camara([-0.45, 2.02, 2.52 - 0.09 * sube(t, 0, 0.8)], [-0.42, 1.76, -0.8], 34);
}

/* 2 · tacha + 13, escribe − 13; sale la niña y el niño se mete en la hoja */
function menosTrece(e, camara, t) {
  base(e, 'pluma', 'papel'); e.ponerHoja({ dobla: 0.10 }); e.muñecos('nino', 'nina'); parar(e, 'nino', -0.24, 0.49, -0.08); parar(e, 'nina', 0.18, 0.49, 0.08);
  parado(t, e.M.nina, 1.40, 0.44); if (t > 2.08) levanta(e.M.nino, 1 - sube(t, 2.08, 0.42)); if (t > 2.46) e.M.nina.rotation.x = 0.07 * golpe(t, 2.46, 0.44, 3);
  const punta = redacta(e.hoja, t, [...SUMA, MAS13, ENTRE2, { ...TACHA, de: 0.86, a: 1.18 }, { ...MENOS13, de: 1.28, a: 1.70 }]);
  const manoD = manoQueEscribe(e.hija, e, t, punta, { dedos: [0.80, -0.42, 0.42], palma: [0.10, -0.90, -0.42], codo: [-0.6, -0.4, 0.5], estira: 1.7 + 0.6 * Math.max(0, Math.min(1, (0.15 - punta.x) / 0.5)) }, { antes: [-0.42, 0.06, 0.03], llega: [0.74, 0.11], luego: [0.47, -0.09, 0.012], sale: [1.70, 0.19] });
  posarFamilia(e, t, { suegra: SUEGRA_QUIETA, novio: { giro: 0, inclina: 0 }, hija: { lado: 0, giro: 0.55, inclina: 0.06, manoD } }); camaraNovio(e, camara, { x: -0.13, mira: [-0.14, MESA + 0.06, 0.03], fov: 48.6 - 1.2 * sube(t, 0.8, 1.9) });
}

/* 3 · desliza hacia nosotros una servilleta con dos huecos; los huecos laten y él nos la ofrece */
const HUECOS = [{ texto: 'PAPÁ', x: -0.43, y: 0.09, alto: 0.20, an: 0.68 }, { texto: '_', x: 0.12, y: 0.09, alto: 0.17, an: 0.62 }, { texto: 'MAMÁ', x: -0.43, y: -0.26, alto: 0.20, an: 0.68 }, { texto: '_', x: 0.12, y: -0.26, alto: 0.17, an: 0.62 }];
const tinta = (k) => `rgb(${[[31, 232], [79, 88], [168, 32]].map(([a, b]) => Math.round(mez(a, b, k))).join(',')})`;
function hazLaTuya(e, camara, t) {
  const l = [Math.max(pulso(t, 3.62, 0.42), pulso(t, 4.62, 0.36)), Math.max(pulso(t, 3.96, 0.42), pulso(t, 4.82, 0.36))]; const llega = 1 - sube(t, 2.94, 0.62); const z = 0.30 - 0.34 * (1 - sube(t, 2.94, 0.62)) + 0.05 * sube(t, 4.22, 0.34);
  base(e); e.ponerHoja({ x: 0.02, z, giro: 0.10 * (1 - sube(t, 2.94, 0.62)) }); e.hoja.escribir(HUECOS.map((q, i) => (i % 2 ? { ...q, color: tinta(l[(i - 1) / 2]), grueso: Math.round(44 + 26 * l[(i - 1) / 2]) } : q))); e.fuente.visible = false; e.platos.children[1].visible = false; e.vasos.visible = false;
  const p = e.hoja.punto(-0.22, 0.45); const encima = { en: [p.x - 0.03, p.y + 0.055, p.z - 0.19], dedos: [0.10, -0.10, 1], palma: [0, -1, -0.05], pose: 'apoyada', codo: [-0.9, -0.5, -0.1], estira: 1.1 };
  const canto = { en: [-0.24, 1.36, -0.08], dedos: [0.10, 0.05, 1], palma: [0.95, 0.05, 0], pose: 'relajada', codo: [-0.9, -0.7, -0.1], estira: 1.1 }; const ofrece = { en: [-0.30, 1.36, 0.0], dedos: [0.05, 0.02, 1], palma: [0.25, 0.95, 0.1], pose: 'abierta', codo: [-0.9, -0.8, -0.1], estira: 1.1 };
  const G = GESTO.invita; const novio = parpadea(t, actua(t, { giro: 0, inclina: 0.14, cabeza: [0.10, 0.02, 0.0], cara: { ...G.cara, boca: 0.5, abreBoca: 0, abajo: 0.2, ceja: 0.2, abre: 0.80, mira: [0, -0.35] }, manoD: encima }, [2.96, 0.52, { inclina: 0.30, cabeza: [-0.10, 0.02, 0.02] }], [3.24, 0.36, { ...G, cabeza: [-0.22, 0.04, 0.08] }], [4.50, 0.30, { manoD: canto }], [4.72, 0.30, { inclina: 0.24, cabeza: [-0.14, 0.02, -0.06], cara: { ...G.cara, ceja: 0.95 }, manoD: ofrece }]), 3.20, 4.44);
  const hermano = actua(t, { giro: -0.22, inclina: 0.02, ...GESTO.ayuda }, [3.50, 0.4, { ...GESTO.cuenta }]);
  posarFamilia(e, t, { novio, hija: { cabeza: [0.05, 0.40, 0.06], cara: GESTO.complice.cara }, hermano, suegra: SUEGRA_QUIETA }); /* mira primero su cara y baja con la hoja: PAPÁ queda siempre por debajo del subtítulo */ camara([0.05, 2.28, 1.95], [0.03, 1.54 + 0.17 * llega, -0.25], 41.5);
}

/* 4 · el hermano hace la suya tocándose los dedos, uno por uno, y se queda de una pieza */
const TRES = { en: [0.98, 1.60, -0.52], dedos: [-0.15, 1, 0.05], palma: [-0.45, 0.05, -0.9], pose: { d: [[0.0, 0.08, 0.05, 0.12], [0.0, 0.08, 0.05, 0.0], [0.05, 0.10, 0.06, -0.12], [1.45, 1.7, 0.9, 0]], p: [[0.55, -0.62, 0.55], [-0.55, -0.45, 0.70]] }, codo: [0.8, -1, 0] };
const TOCA = [0.914, 1.818, -0.50]; // el contacto aprobado, en el último dedo
function cuentaDedos(e, camara, t) {
  base(e); e.ponerHoja(); const yemas = [0, 1, 2].map((i) => yema(e.hermano, 1, TRES, i)); const cual = [0, 1, 2].sort((a, b) => yemas[a].distanceTo(yemas[0].clone().set(...TOCA)) - yemas[b].distanceTo(yemas[0].clone().set(...TOCA))); const sep = yemas[cual[0]].clone().set(...TOCA).sub(yemas[cual[0]]);
  const punto = (n) => yemas[cual[n]].clone().add(sep); const orden = [punto(2), punto(1), punto(0)]; for (const q of [0, 1]) { orden[q].z += 0.055; orden[q].y -= 0.012; } /* a los dos de atrás llega por delante, para que se vea */ const s1 = sube(t, 5.44, 0.17); const s2 = sube(t, 5.66, 0.17); const p = orden[0].clone().lerp(orden[1], s1).lerp(orden[2], s2); const aire = Math.sin(Math.PI * s1) + Math.sin(Math.PI * s2) + (1 - sube(t, 5.16, 0.14)); p.x -= 0.035 * aire; p.y += 0.030 * aire; p.z += 0.030 * aire;
  const h = parpadea(t, actua(t, { giro: 0, inclina: 0.05, cabeza: [0.12, 0.10, 0.04], cara: { ...GESTO.cuenta.cara, mira: [0.30, -0.42] } }, [5.42, 0.2, { cabeza: [0.09, 0.08, 0.05] }], [5.64, 0.2, { cabeza: [0.13, 0.06, 0.03] }], [5.80, 0.20, { inclina: 0, ...GESTO.sorpresa }], [6.10, 0.26, { inclina: -0.03, cabeza: [-0.08, 0.02, -0.03], cara: { ...GESTO.sorpresa.cara, ceja: 1.2 } }]), 5.78);
  posarFamilia(e, t, { hermano: { ...h, manoI: TRES, manoD: indiceEn(e.hermano, p.toArray(), { dedos: [0.85, 0.42, -0.10], palma: [0.1, -0.5, -0.85], codo: [-0.6, -1, 0.1] }) }, suegra: SUEGRA_QUIETA }); const z = sube(t, 5.70, 0.55); camara([0.72, 2.05, 1.82 - 0.20 * z], [0.76, 1.93 + 0.02 * z, -0.8], 34);
}

export const beat05 = armarBeat({
  id: 'beat_05', ambiente: 0.34, construir: (ctx, { grupo }) => ({ grupo, ...cena(), suelto: grupo }),
  planos: [
    { tipo: 'PM', en: 'Si', cuadros: [['05a', 'la_hija_toma_la_pluma', 0.7]], montar: montarEn(leQuita) },
    { tipo: 'CEN', en: 'restas', cuadros: [['05b', 'menos_trece', 1.9]], montar: montarEn(menosTrece) },
    { tipo: 'PM', en: 'Hazla', cuadros: [['05c', 'haz_la_tuya', 3.9]], montar: montarEn(hazLaTuya) },
    { tipo: 'PP', en: 'falló', cuadros: [['05d', 'el_hermano_hace_la_cuenta', 6.0]], montar: montarEn(cuentaDedos) },
  ],
});
