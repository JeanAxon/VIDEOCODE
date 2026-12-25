// 09 · Pide dinero y pide secreto: el hilo que tapa se le escapa, cruza la pantalla y ella tira de él.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, gesto, viaje, mezclar } from '../utileria/animar.js';
import { posarConTelefono, PECHO, CARAS } from '../utileria/elenco.js';
import { pellizcar } from '../utileria/agarres.js';
import { crearHilo } from '../utileria/sueter.js';
import { V3, mez, lim } from '../utileria/malla.js';
import { planoCon, construirCon, brillo, COLORES } from '../utileria/actores.js';
import { ventana, LLENA } from '../utileria/ventana.js';
import { posarEl, habla, boca, manoEnCara, ABAJO_I, PARTIDO } from '../utileria/llamada.js';

const w = palabras('beat_09'); const ENTRA = w('además') - 0.12; const ESC = w('llamada') - 0.10; const TIRA = w('arruina') - 0.04;
/** Sitio de ella en el cuadro partido de día (09 y 10): la cámara partida la deja a la izquierda. */
export const LADO = [-0.62, -1.9]; export const CAM_PARTIDA = [[-0.03, 2.0, 4.1], [-0.03, 1.70, -1.9], 34];
export const cuartoRojo = (e, sueter = {}) => { e.lado('gris'); e.sueter.poner({ torso: 1, mangas: [1, 1], ...sueter }); e.hilo.visible = e.mesa.visible = e.monitor.visible = false; e.lGris.pantalla.intensity = 0; };
const LEJOS = [[0.05, 1.95, 6.1], [0.05, 1.52, 0], 34];
export function crear(e) {
  const plano = planoCon(e); const M = e.madre; const O = e.otro; const hiloFuera = () => e.hiloFuera || (e.hiloFuera = e.extra(crearHilo(0.0050)));
  /** Hilo que cuelga del bajo, en el cuarto gris. asoma: 0 tapado, 1 suelto. */
  const cuelga = (asoma, vaiven = 0, dentro = 0) => { const a = e.sueter.puntaAbajo(0.35); e.hilo.visible = true; e.hilo.poner([a.clone().add(V3(-0.01, dentro, -0.12 * dentro)), a.clone().add(V3(0.03, -0.03, 0.05)), a.clone().add(V3(0.05 + 0.04 * asoma + vaiven, -0.13 - 0.05 * asoma, 0.06)), a.clone().add(V3(0.01 + 0.10 * asoma + vaiven * 1.6, -0.22 - 0.12 * asoma, 0.05)), a.clone().add(V3(0.07 + 0.13 * asoma + vaiven * 2, -0.27 - 0.20 * asoma, 0.07))]); };
  const casa = (t, pose, o = {}) => { e.lado('dia', { madre: true, celular: true }); e.pantalla.reloj(40 + t); posarConTelefono(M, t, { pos: LADO, ...pose }, { oreja: e.celular, ...o }); brillo(M); };
  return armarBeat({
    id: 'beat_09', construir: construirCon(e), ambiente: 0.34,
    rotulos: [{ texto: 'EL SECRETO LO DELATA', de: ENTRA + 0.45, y: 140, px: 52, ...COLORES.amarillo }],
    planos: [
      plano({ tipo: 'PG', en: 'Fíjate' }, (camara, t) => {
        const V = ventana(e); const z = sube(t, ENTRA, 0.62); const pide = gesto(t, w('pide') - 0.14, 0.42, 0.6) * (1 - sube(t, ENTRA, 0.4)); const calla = gesto(t, w('del') - 0.12, 0.42, 0.4); const insiste = sube(t, w('Te') - 0.04, 0.35); const lloro = habla(t, 0.10, ENTRA + 0.2, 0.050); const pie = (a) => { const x = lim((t - a) / 0.22); return Math.sin(Math.PI * x); }; const golpe = Math.max(pie(0.22), pie(0.62), pie(0.90));
        const el = (cam2) => {
          cuartoRojo(e); const F = O.ficha; const k = O.grupo.scale.y; const g = -0.08; const px = 0.0; const pies = [-1, 1].map((s) => [px + s * F.cadera * 1.25 * k, F.tobillo * k + (s > 0 ? 0.030 * golpe : 0), 0.03 + (s > 0 ? 0.03 : 0), g + (s > 0 ? 0.30 : -0.10), s > 0 ? -0.38 * golpe : 0]); const sh = lim(calla);
          posarEl(e, t, { pos: [px, 0], giro: g, inclina: 0.05 * sh + 0.05 * insiste, cabeza: [0.04 + 0.06 * insiste, 0.05 - 0.10 * insiste, 0.06 + 0.05 * insiste], pies, cara: sh > 0.05 ? { boca: mez(-0.2, 0.55, insiste), ancho: mez(0.046, 0.062, insiste), linea: 1 } : boca(lloro, { boca: -0.95, ancho: 0.070, dientes: 0.6 }), manoI: ABAJO_I }, { respira: 0.5, manos: () => {
            const palmaFuera = { en: O.torso.localToWorld(V3(0.46, 0.42, 0.50)).toArray(), dedos: [0.45, -0.25, 0.86], palma: [-0.05, 0.92, 0.40], pose: 'copa', codo: [0.7, -1, -0.1] }; const dedo = manoEnCara(O, [0.085, -0.545, 0.565], { dedos: [-0.22, 1, -0.10], palma: [-0.55, 0.0, -0.85], pose: 'uno', codo: [0.8, -1, 0.1] }); const bajo = { en: O.torso.localToWorld(V3(0.40, 0.02, 0.10)).toArray(), dedos: [0, -1, 0.15], palma: [-1, 0, 0.1], pose: 'relajada', codo: [0.4, -0.3, -1] };
            return { manoI: sh > 0 ? mezclar(palmaFuera, dedo, sh) : mezclar(bajo, palmaFuera, pide) }; } });
          return cam2(...viaje(t, [[0, ...LEJOS], [ENTRA, [0.03, 1.98, 5.6], [0.03, 1.58, 0], 34], [ENTRA + 0.75, [0.04, 2.46, 2.75], [0.03, 2.50, 0.1], 34], [w('Te'), [0.04, 2.46, 2.60], [0.03, 2.50, 0.1], 34], [w('secreto'), [0.02, 2.44, 2.25], [0.02, 2.46, 0.1], 34]]));
        };
        if (z >= 1) { el(camara); return; } V.pintar(el, 0.20); const p = lim(pide);
        casa(t, { giro: 0.30, cabeza: [0.05, 0.14, 0.05], cara: { ...CARAS.susto, abreBoca: 0.022, pena: mez(1.05, 0.7, p), cejaI: 0.25 * p, mira: [0.42, mez(0.02, -0.14, p)] }, manoI: PECHO }, { parpadea: [0.8] });
        const c = camara(...CAM_PARTIDA); V.poner(c, { x: mez(PARTIDO.x, 360, z), y: mez(PARTIDO.y, 640, z), alto: mez(PARTIDO.alto, LLENA, z), giro: -0.10 * (1 - z) });
      }),
      plano({ tipo: 'PD', en: 'secreto' }, (camara, t) => {
        const tapa = gesto(t, w('secreto') + 0.12, 0.36, 0.5); const esc = gesto(t, w('sola') - 0.04, 0.34, 0.8); cuartoRojo(e); cuelga(mez(1, 0.35, lim(tapa)) + 0.75 * esc, 0.02 * Math.sin(t * 6.3) * (1 - lim(tapa)), 0.12);
        posarEl(e, t, { pos: [0, 0], giro: -0.05, cara: { boca: -0.3 } }, { respira: 0.4, manos: () => { const a = e.sueter.puntaAbajo(0.35); const lejos = { en: [a.x + 0.42, a.y + 0.20, a.z + 0.16], dedos: [-0.55, -0.80, 0.10], palma: [-0.35, 0.10, -1], pose: 'abierta', codo: [1, 0.1, -0.2] }; const sobre = { en: [a.x + 0.150, a.y + 0.055, a.z + 0.085], dedos: [-0.93, -0.32, -0.10], palma: [-0.10, 0.02, -1], pose: 'apoyada', codo: [1, 0.2, -0.3] }; return { manoI: mezclar(lejos, sobre, tapa) }; } });
        camara(...viaje(t, [[w('secreto') - 0.06, [0.16, 1.42, 2.05], [0.10, 1.26, 0.25], 34], [ESC, [0.18, 1.36, 1.80], [0.12, 1.20, 0.25], 34]]));
      }),
      plano({ tipo: 'PG', en: 'llamada' }, (camara, t) => {
        const V = ventana(e); const sale = sube(t, ESC, 0.46); const toma = gesto(t, w('le') - 0.14, 0.30, 0.4); const tira = gesto(t, TIRA, 0.34, 0.9); const s = lim(tira); const pierde = 0.19 * sube(t, TIRA + 0.06, 0.40); let desde = null;
        V.pintar((cam2) => { cuartoRojo(e, { abajo: pierde }); posarEl(e, t, { pos: [0, 0], giro: -0.12, inclina: 0.13 * s, cabeza: [0.10 + 0.14 * s, -0.10, 0.03 + 0.08 * s], cara: s > 0.1 ? boca(0.032 * s, { boca: -0.9, ancho: 0.060 }) : { boca: -0.4 }, manoI: ABAJO_I }, { respira: 0.4, manos: () => { const a = e.sueter.puntaAbajo(0.35); return { manoI: { en: [a.x + mez(0.30, 0.17, s), a.y + mez(0.02, 0.08, s), a.z + mez(0.20, 0.09, s)], dedos: [-0.9, -0.3, -0.1], palma: [-0.1, 0, -1], pose: s > 0.5 ? 'apoyada' : 'abierta', codo: [1, 0.1, -0.3] } }; } }); cam2([0.05, 1.98, 5.2], [0.05, 1.60, 0]); desde = e.sueter.puntaAbajo(0.35); }, 0.20);
        const suelto = [LADO[0] + 0.24, 1.60, LADO[1] + 0.52]; const mano = [mez(suelto[0] + 0.02, LADO[0] + 0.14, s), mez(1.66, 1.74, s), suelto[2] - 0.02 * s];
        casa(t, { giro: mez(0.42, 0.26, s), inclina: 0.02 - 0.05 * s, cabeza: [mez(0.16, 0.06, s), mez(0.18, 0.14, s), 0.03], cara: { ...CARAS.duda, abre: mez(1.10, 1.0, s), abreBoca: 0, linea: 1, enojo: 0.35 * s, pena: mez(0.6, 0.1, s), boca: mez(-0.2, -0.1, s), mira: [0.42, mez(-0.32, -0.08, s)] } }, { parpadea: [], manos: () => { const arriba = { en: M.torso.localToWorld(V3(0.12, 0.46, 0.34)).toArray(), dedos: [-0.6, 0.6, 0.4], palma: [0, 0, -1], pose: 'relajada', codo: [0.8, -1, 0] }; return { manoI: mezclar(arriba, pellizcar(M, 1, mano, { dedos: [0.55, 0.05, 0.80], palma: [0.45, -0.75, -0.30], codo: [0.6, -1, -0.1] }), toma) }; } });
        const c = camara(...CAM_PARTIDA); V.poner(c, { ...PARTIDO, giro: -0.10 }); const H = hiloFuera(); H.visible = sale > 0; if (H.visible) { const a = V.sitio(desde, 0.004); const m = V3(...mano); const nd = (q) => q.clone().project(c); const na = nd(a); const nm = nd(m); const o0 = nd(V.enCristal(-0.56, 0, 0.012)); const o1 = nd(V.enCristal(-0.56, 0.5, 0.012)); const yl = na.y + ((nm.y - na.y) * (o0.x - na.x)) / (nm.x - na.x); const orilla = V.enCristal(-0.56, (0.5 * (yl - o0.y)) / (o1.y - o0.y), 0.012); /* el hilo dobla justo en el canto, sin quiebre a la vista */ const f = a.clone().lerp(m, sale); const caida = mez(0.16, 0.0, s) * (0.4 + 0.6 * sale); const p1 = a.clone().lerp(orilla, 0.5); p1.y -= caida * 0.25; const pts = [a, p1, orilla]; const q = orilla.clone().lerp(m, 0.55); q.y -= caida; const cola = m.clone().add(V3(-0.03, -0.10 - 0.05 * (1 - s), 0.05)); if (sale >= 1) pts.push(q, m, cola); else { pts.splice(0, 3, a, a.clone().lerp(f, 0.35).add(V3(0, 0.05 * Math.sin(sale * 7), 0.05)), a.clone().lerp(f, 0.7).add(V3(0, -0.05 * Math.sin(sale * 7), 0.05)), f); } H.poner(pts); }
      }, { antes: 0.10 }),
    ],
  });
}
