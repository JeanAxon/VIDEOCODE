// beat_11 — «HEREDEROS AJENOS» · Acto 3 (Modo Oscuro Stupy Doo).
// 0.0–2.7 s ("si él llega a faltar antes"): el hijo titular se eleva y deja la casa sola.
// 2.7–5.5 s ("no regresa a tus padres ni a tus hermanos"): casa rebota contra barrera roja NO REGRESA.
// 5.5–9.4 s ("pasa directo a su esposa@6.34, sus hijos@7.26 o sus acreedores@8.10"): 3 puertas destino se encienden.
import {
  ease,
  tramo,
  mezcla,
  llegadaConPeso,
  crearAnillo,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_CASA,
  PALETA_POR_BEAT,
  transicionBeatNumero,
  poblarFondoCasa,
  grupoPapel,
  ponerGrupo,
  sombraPapel,
  textoSvg,
  svgEl,
  dibujarCasaBase,
  dibujarPersonaBusto,
  montarBeatPlanoSecuencia,
} from '../utileria/escenaCasa.js';

function armarReboteFamilia(padre) {
  const g = grupoPapel(padre, 360, 600);
  // Familia original a la izquierda
  const gFam = svgEl('g', { transform: 'translate(-205, 10)' }, g);
  dibujarPersonaBusto(gFam, { x: 0, y: -62, s: 0.9, camisa: C_CASA.azul, pelo: C_CASA.gris, expresion: 'sorpresa' });
  dibujarPersonaBusto(gFam, { x: 0, y: 58, s: 0.9, camisa: C_CASA.verde, expresion: 'sorpresa' });
  textoSvg(gFam, 'PADRES', { x: 0, y: 132, fs: 22, color: C_CASA.grisClaro });

  // Barrera roja vertical en el centro-izq
  const gBar = svgEl('g', { transform: 'translate(-95, 0)' }, g);
  svgEl('rect', { x: -16, y: -165, width: 32, height: 330, rx: 10, fill: C_CASA.carmesi, stroke: C_CASA.tinta, 'stroke-width': 5 }, gBar);
  svgEl('circle', { cx: 0, cy: 0, r: 42, fill: C_CASA.carmesi, stroke: C_CASA.blanco, 'stroke-width': 5 }, gBar);
  textoSvg(gBar, 'X', { x: 0, y: 16, fs: 46, color: C_CASA.blanco });

  // Casa intentando volver y rebotando
  const gCasaR = svgEl('g', { transform: 'translate(135, 0) scale(0.84)' }, g);
  dibujarCasaBase(gCasaR, { colorTecho: C_CASA.terracota, colorFachada: C_CASA.papel, conChimenea: false });
  return { g, gFam, gBar, gCasaR };
}

function armarTresDestinos(padre) {
  const g = grupoPapel(padre, 360, 595);
  // Casita arriba lanzando 3 flechas hacia 3 tarjetas destino abajo
  const gTopCasa = svgEl('g', { transform: 'translate(0, -148) scale(0.54)' }, g);
  dibujarCasaBase(gTopCasa, { colorTecho: C_CASA.terracota, colorFachada: C_CASA.papel, conChimenea: false });

  const crearDestino = (x, icono, titulo, col) => {
    const dg = svgEl('g', { transform: `translate(${x}, 95)` }, g);
    sombraPapel(dg, -94, -104, 188, 214, 18, 6, 8);
    svgEl('rect', { x: -94, y: -104, width: 188, height: 214, rx: 18, fill: col, stroke: C_CASA.tinta, 'stroke-width': 6 }, dg);
    svgEl('circle', { cx: 0, cy: -34, r: 40, fill: C_CASA.papel, stroke: C_CASA.tinta, 'stroke-width': 4.5 }, dg);
    textoSvg(dg, icono, { x: 0, y: -20, fs: 38, color: C_CASA.tinta });
    textoSvg(dg, titulo, { x: 0, y: 56, fs: 22, color: C_CASA.blanco });
    return dg;
  };
  const d1 = crearDestino(-204, '01', 'ESPOSA', C_CASA.azul);
  const d2 = crearDestino(0, '02', 'SUS HIJOS', C_CASA.ambar);
  const d3 = crearDestino(204, '$$', 'ACREEDORES', C_CASA.carmesi);

  // Flechas conectoras
  for (const dx of [-180, 0, 180]) {
    svgEl('line', { x1: 0, y1: -72, x2: dx, y2: -14, stroke: C_CASA.oroClaro, 'stroke-width': 6, 'stroke-dasharray': '10 8' }, g);
  }
  return { g, d1, d2, d3 };
}

export const beat11 = montarBeatPlanoSecuencia({
  numero: 11,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[11].fondo,
  velos: { color: C_CASA.pergamino, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: 'HEREDEROS AJENOS',
    palabraAcento: 'AJENOS',
    colorAcento: C_CASA.carmesi,
    relleno: C_CASA.blanco,
    trazoColor: '#05070C',
  },
  bomba: {
    texto: 'NO REGRESA',
    fondo: C_CASA.carmesi,
    color: C_CASA.blanco,
  },
  transicion: transicionBeatNumero(11),
  camara(t) {
    return {
      zoom: [1.0, 1.05],
      punch: [
        { t: 3.24, amp: 0.08 },
        { t: 6.34, amp: 0.06 },
        { t: 8.10, amp: 0.09 },
      ],
      sacudidas: [
        [3.24, 0.16, 8],
        [8.10, 0.16, 9],
      ],
    };
  },
  construir({ capas, ctx }) {
    const amb = poblarFondoCasa(capas, 11, { semilla: 111 });
    const rebote = armarReboteFamilia(capas.heroe);
    const destinos = armarTresDestinos(capas.frente);
    const anillo = crearAnillo(capas.frente, { color: C_CASA.carmesi, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, rebote, destinos, anillo, fx };
  },
  render(o, t, { duracion }) {
    o.amb.animar(t);

    // SUB-ESCENA 1 (0.0 -> 5.45 s): Casa intenta volver a padres y rebota en barrera roja NO REGRESA
    const q1Out = tramo(t, 5.25, 5.58, ease.in);
    ponerGrupo(o.rebote.g, { x: 360, y: 600, op: 1 - q1Out });

    const qIntento = tramo(t, 2.2, 3.2, ease.in);
    const qReb = tramo(t, 3.2, 4.3, ease.out);
    const cx = mezcla(155, 22, qIntento) + qReb * 135;
    o.rebote.gCasaR.setAttribute('transform', `translate(${cx.toFixed(1)}, 0) rotate(${(qReb * 8).toFixed(1)}) scale(0.84)`);
    const qBar = llegadaConPeso(tramo(t, 2.95, 3.35, ease.lineal), 0.16);
    o.rebote.gBar.setAttribute('transform', `translate(-95, ${mezcla(-360, 0, qBar).toFixed(1)})`);
    o.rebote.gBar.style.opacity = String(tramo(t, 2.95, 3.12, ease.out));

    // SUB-ESCENA 2 (5.5 -> 9.4 s): 3 puertas destino (ESPOSA @ 6.34, HIJOS @ 7.26, ACREEDORES @ 8.10)
    const q2In = llegadaConPeso(tramo(t, 5.48, 5.95, ease.lineal), 0.14);
    ponerGrupo(o.destinos.g, {
      x: 360,
      y: mezcla(860, 600, q2In),
      op: tramo(t, 5.48, 5.65, ease.out),
    });

    const iluminar = (el, xBase, tHit) => {
      const q = llegadaConPeso(tramo(t, tHit - 0.18, tHit + 0.25, ease.lineal), 0.18);
      const pul = t > tHit ? 1 + 0.04 * Math.sin((t - tHit) * 6) : 1;
      el.setAttribute('transform', `translate(${xBase}, ${mezcla(290, 95, q).toFixed(1)}) scale(${(mezcla(0.6, 1.0, q) * pul).toFixed(3)})`);
      el.style.opacity = String(tramo(t, tHit - 0.18, tHit - 0.02, ease.out));
    };
    iluminar(o.destinos.d1, -204, 6.25);
    iluminar(o.destinos.d2, 0, 7.18);
    iluminar(o.destinos.d3, 204, 8.02);

    o.anillo.poner(t, 8.10, { x: 564, y: 695, r0: 35, r1: 210, dur: 0.42, col: C_CASA.carmesi });
    o.fx.flash(t / duracion, { inicio: 8.08 / duracion, duracion: 0.04, color: '#FFE4E4' });
  },
});
