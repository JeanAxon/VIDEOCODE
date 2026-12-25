// 18 · Golpe de frío: es de noche y ya pagó. Su hijo entra sano, ella entiende; llama al banco y pisa el hilo que se lleva el dinero.
import * as THREE from 'three';
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, gesto, viaje, pulso, mezclar, caminar } from '../utileria/animar.js';
import { enPie, CARAS } from '../utileria/elenco.js';
import { V3, mez, lim } from '../utileria/malla.js';
import { planoCon, construirCon, brillo, COLORES, X, Z } from '../utileria/actores.js';
import { actuar } from '../utileria/animar.js';
import { dinero, camino, CEL } from '../utileria/dinero_hilo.js';
import { mochila } from '../utileria/mesa_carpeta.js';
import { posarEn, alTelefono, dice, relleno, calleNoche } from '../utileria/acciones_16_19.js';

const w = palabras('beat_18'); const ABRE = w('te') - 0.05; const PISA = w('frenen') + 0.10; const PARA = 0.52; const SUELA = 0.68;
/** Luz del corredor que entra con el hijo. */
const farol = (e) => { if (!e.farol) { const g = new THREE.Group(); const l = new THREE.PointLight('#ffc98a', 0, 6, 1.5); l.position.set(X, 2.9, Z - 0.7); const c = new THREE.PointLight('#ffe0b8', 0, 5, 1.2); c.position.set(0.55, 2.35, -2.15); g.add(l, c); g.encender = (k) => { l.intensity = 9 * k; c.intensity = 4.2 * k; }; e.farol = e.extra(g); } return e.farol; }; // la segunda le da en la cara: a contraluz no se sabía quién entraba
/** El piso del dinero: ella de pie junto al hilo, con el auricular, y su zapato encima. Lo sigue el beat 19. k: 0 zapato en el aire, 1 pisando. */
export function pieEnHilo(e, t, k, pose = {}, o = {}) {
  const T = camino(SUELA); const aire = 1 - k; const pies = [[-0.36, 0.09, -3.22, 0.05], [T.x - 0.055 - 0.16 * aire, 0.105 + 0.30 * aire, T.z - 0.15 - 0.10 * aire, 0.32, -0.30 * aire]];
  return alTelefono(e, t, 1, { pos: [-0.14, -3.28], giro: 0.12, inclina: 0.06, cabeza: [0.20, 0.10, 0.04], cara: { ...CARAS.valor, mira: [0.12, -0.35] }, pies, ...pose }, o);
}
export const CAM_PISO = [[0.30, 1.72, -0.25], [0.20, 0.05, -2.35], 34];
export function crear(e) {
  const plano = planoCon(e); const M = e.madre; const H = e.hijo; const noche = (o) => { e.lado('noche', o); e.rendija.encender(0); e.lNoche.celular.intensity = 0; e.bolsa.visible = false; };
  const P = [-0.50, 0.17, -2.95]; const suelo = (giro) => ({ pos: P, giro, pies: [[P[0] - 0.20, 0.09, P[2] + 0.66, giro - 0.1], [P[0] + 0.12, 0.09, P[2] + 0.62, giro + 0.1]], rodillas: [[-0.25, 1, 0.35], [0.15, 1, 0.35]] });
  return armarBeat({
    id: 'beat_18', construir: construirCon(e), ambiente: 0.13,
    rotulos: [{ texto: 'SI YA PAGASTE', de: 0, a: w('dinero') - 0.06, y: 136, px: 70, ...COLORES.rojo }, { texto: 'LLAMA A TU BANCO', de: w('banco') - 0.05, a: w('Y') - 0.05, y: 136, px: 54, ...COLORES.azul }],
    planos: [
      plano({ tipo: 'PG', en: 'Quizá' }, (camara, t) => {
        noche({ madre: true }); const D = dinero(e); D.poner(t, { conReloj: false }); const va = sube(t, w('mandaste') - 0.05, 0.62); const tm = 0.006 * Math.sin(t * 39);
        posarEn(M, t, { ...suelo(0.30), inclina: 0.16, cabeza: [0.10, 0.22, 0.05], cara: { ...CARAS.terror, abre: 0.85 } }, { manos: () => ({ manoI: { en: [P[0] + 0.36 + tm, 0.06, P[2] + 0.36], dedos: [0.85, -0.12, 0.35], palma: [0, -1, 0], pose: 'apoyada', codo: [0.6, 0.6, -0.4] }, manoD: { en: [P[0] - 0.10, 0.66, P[2] + 0.42], dedos: [0.7, -0.2, 0.5], palma: [0, -1, 0.1], pose: 'copa', codo: [-0.8, -0.1, 0] } }) });
        relleno(e, [0.10, 1.5, -1.7], 2.0); const alto = (h, x, z, d = 0.02) => [[x, h, z + d], [x, 0, z], 34]; camara(...viaje(t, [[0, ...alto(6.9, -0.10, -2.45, 2.7)], [w('el') - 0.04, ...alto(6.1, -0.10, -2.45, 2.35)], [w('y'), ...alto(1.62, CEL[0] - 0.02, CEL[1] + 0.10, 0.55)], [ABRE + 0.1, ...alto(1.50, CEL[0] - 0.02, CEL[1] + 0.10, 0.52)]])); void va;
      }),
      plano({ tipo: 'PG', en: 'acabas' }, (camara, t) => {
        noche({ madre: true, hijo: true }); e.bolsa.visible = false; const k = gesto(t, ABRE, 0.55, 0.3); e.casa.abrir(lim(k)); calleNoche(e); relleno(e, [-0.35, 1.7, -1.35], 2.6); farol(e).visible = true; farol(e).encender(lim(k)); mochila(e).visible = true; dinero(e).poner(t, { conReloj: true });
        const oye = sube(t, ABRE + 0.24, 0.30); const cae = sube(t, w('dar') + 0.08, 0.42); const paso = caminar(t, { de: [X, Z - 0.75], a: [X - 0.10, Z + 1.10], t0: ABRE + 0.12, t1: 3.05, alto: enPie(H), giro: -0.30, F: H.ficha }); const ve = sube(t, w('dar'), 0.35);
        actuar(H, t, [{ ...paso, cabeza: [0.10 + 0.12 * ve, -0.18, 0.05 * ve], cara: mezclar({ boca: 0.55, ancho: 0.070, abre: 0.95, ceja: 0.3, linea: 1, mira: [-0.1, -0.1] }, { ...CARAS.duda, pena: 0.8, mira: [-0.35, -0.30] }, ve) }], { fase: 0.6 }); brillo(H, { luz: 0.7 });
        posarEn(M, t, { ...suelo(-0.10), inclina: 0.14 - 0.06 * oye + 0.14 * cae, cabeza: [0.26 - 0.26 * oye + 0.16 * cae, 0.05 + 0.70 * oye - 0.57 * cae, 0.05 + 0.05 * cae], cara: mezclar(mezclar({ ...CARAS.terror, abre: 0.9, mira: [0.3, -0.4] }, { ...CARAS.susto, abre: 1.18, ceja: 1.0, pena: 0.7, abreBoca: 0.040, mira: [0.26, 0.10] }, oye), { ceja: 0.75, pena: 1.35, boca: -0.85, ancho: 0.054, abre: 0.98, abreBoca: 0.022, dientes: 0.4, mira: [0.25, -0.35], luz: 0.4 }, cae) }, { parpadea: [w('dar') + 0.10], manos: () => ({ manoD: { en: [P[0] - 0.16, 0.66, P[2] + 0.40], dedos: [0.7, -0.2, 0.5], palma: [0, -1, 0.1], pose: 'copa', codo: [-0.8, -0.1, 0] }, manoI: mezclar({ en: [P[0] + 0.44, 0.06, P[2] + 0.22], dedos: [0.6, -0.1, 0.7], palma: [0, -1, 0], pose: 'apoyada', codo: [0.8, 0.4, -0.3] }, { en: M.torso.localToWorld(V3(0.10, 0.46, 0.30)).toArray(), dedos: [-0.85, 0.42, 0.10], palma: [0.05, 0.05, -1], pose: 'apoyada', codo: [0.8, -0.6, 0.2] }, cae) }) }); brillo(M, { luz: 0.75, reflejo: 1.5 });
        camara(...viaje(t, [[w('acabas') - 0.06, [-1.02, 0.66, 2.45], [-0.02, 1.36, -2.75], 34], [w.fin * 0.42, [-0.98, 0.72, 2.10], [-0.03, 1.36, -2.75], 34]]));
      }),
      plano({ tipo: 'PM', en: 'Llama' }, (camara, t) => {
        noche({ madre: true, hijo: true }); e.bolsa.visible = false; mochila(e).visible = true; dinero(e).poner(t, { conReloj: false }); relleno(e, [-0.15, 2.3, -2.2], 2.6); const k = sube(t, w('Llama') - 0.10, 0.50); const saca = gesto(t, w('banco') - 0.22, 0.42, 0.5); const urge = pulso(t, w('ahora'), 0.6);
        alTelefono(e, t, k, { pos: [-0.42, -3.56], giro: mez(-0.10, 0.10, k), inclina: 0.05 * (1 - k) + 0.05 * urge, cabeza: [mez(0.22, 0.10, k), mez(-0.30, 0.08, k), 0.04], cara: { ...CARAS.valor, enojo: 0.25, abre: 1.04, mira: [mez(-0.35, 0.15, k), mez(-0.25, -0.22, saca)], abreBoca: 0.006 + dice(t, w('banco'), 4.8, 0.034), linea: 0, dientes: 0.7 } }, { tar: { en: [-0.16, mez(1.42, 1.74, saca), -3.04] }, parpadea: [3.62] }); brillo(M, { luz: 0.75, reflejo: 1.4 });
        const dh = sube(t, w('Llama'), 0.35); actuar(H, t, [{ pos: [0.34, enPie(H), -3.86], giro: -0.42, inclina: 0.06, cabeza: [0.14, -0.20, 0.08], cara: { ceja: 0.45, pena: 0.75, boca: -0.1, ancho: 0.058, linea: 1, mira: [-0.35, -0.12] }, manoD: { en: [mez(0.02, -0.20, dh), mez(1.70, 2.01, dh), -3.52], dedos: [-0.80, -0.35, 0.35], palma: [-0.15, -0.95, -0.1], pose: 'copa', codo: [-0.4, -0.8, -0.4] } }], { fase: 0.6, parpadea: [4.3] }); brillo(H, { luz: 0.7 });
        camara(...viaje(t, [[w('Llama') - 0.06, [-0.22, 2.16, 1.45], [-0.17, 2.02, -3.6], 34], [w('Y'), [-0.20, 2.16, 1.10], [-0.17, 2.04, -3.6], 34]]));
      }),
      plano({ tipo: 'PD', en: 'Y' }, (camara, t) => {
        noche({ madre: true }); const D = dinero(e); const s = lim((t - w('Y') + 0.06) / (PISA + 0.05 - w('Y') + 0.06)); const u = PARA * (0.25 * s + 0.75 * s ** 1.6); const pisa = sube(t, PISA - 0.26, 0.26); const clava = t >= PISA; const seco = clava ? Math.exp(-(t - PISA) * 5) : 0; D.poner(t, { u, pisa: clava ? SUELA : null, tira: clava ? 0.35 + 0.65 * seco : 0.35, traga: clava ? 0.6 : 1 });
        pieEnHilo(e, t, pisa, {}, { respira: 0.4 }); const g = 0.028 * seco * Math.sin((t - PISA) * 46); const c = viaje(t, [[w('Y') - 0.06, [0.40, 1.45, -0.35], [0.30, 0.10, -2.75], 34], [PISA, ...CAM_PISO], [w.fin, ...CAM_PISO]]); c[0] = [c[0][0], c[0][1] + g, c[0][2]]; camara(...c);
      }),
    ],
  });
}
