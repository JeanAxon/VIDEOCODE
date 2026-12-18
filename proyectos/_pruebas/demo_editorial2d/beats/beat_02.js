// beat_02.js — mismo mundo parque persistente: plano continuo desde beat_01, primer plano con rack focus y barrido final.
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import {
  crearElSvg,
  asegurarSvgContenedor,
  hash01,
  lim,
  mezcla,
  suavizar,
  modPositivo,
  obtenerMundoEditorial2D,
  calcularPlanoPersonaje,
  interpolarCamaraContinua,
  aplicarCamaraContinua,
  aplicarEnfoqueCapas,
  crearBarridoFrente
} from '@libreria/editorial2d/index.js';
import { construirMundoParque } from './beat_01.js';

const SUELO_Y = 975;
const TILE_MUNDO = 1440;
const DESFASE_MUNDO = 4;

export const pulso02 = componerBeatPapel2D({
  numero: 2,
  id: 'beat_02',
  fondo: '#2d8e65',
  titular: false,
  bomba: false,
  subtitulos: false,
  semilla: 102,
  construir({ capas }) {
    const { mundo } = obtenerMundoEditorial2D(
      window.__VIDEOCODE_CTX__,
      'parque',
      () => construirMundoParque(capas.heroe),
      { padreSvg: capas.heroe }
    );

    const svgMedio = asegurarSvgContenedor(capas.medio);
    const svgFrente = asegurarSvgContenedor(capas.frente);
    const grupoMedio = crearElSvg('g', {}, svgMedio);
    const grupoFrente = crearElSvg('g', {}, svgFrente);
    for (let i = 0; i < 5; i++) {
      crearElSvg('ellipse', { cx: 90 + hash01(i * 17.3 + 3) * 540, cy: SUELO_Y - 30 - hash01(i * 7.9 + 1) * 36, rx: 26 + hash01(i * 11.1) * 34, ry: 10 + hash01(i * 5.3) * 8, fill: '#2e7d55', opacity: 0.55 }, grupoMedio);
    }
    for (let i = 0; i < 24; i++) {
      crearElSvg('circle', { cx: 40 + hash01(i * 23.7 + 8) * 680, cy: 330 + hash01(i * 13.1 + 4) * 580, r: 3.5 + hash01(i * 3.3) * 3, fill: '#ffffff', opacity: 0.45 }, grupoFrente);
    }

    const grupoRamas = crearElSvg('g', {}, svgFrente);
    crearElSvg('path', { d: 'M -10,330 C 60,360 110,382 172,402', fill: 'none', stroke: '#5d4232', 'stroke-width': 10, 'stroke-linecap': 'round' }, grupoRamas);
    crearElSvg('path', { d: 'M 36,352 C 64,382 76,412 80,444', fill: 'none', stroke: '#5d4232', 'stroke-width': 6, 'stroke-linecap': 'round' }, grupoRamas);
    crearElSvg('path', { d: 'M 730,330 C 662,358 612,384 552,404', fill: 'none', stroke: '#5d4232', 'stroke-width': 10, 'stroke-linecap': 'round' }, grupoRamas);
    crearElSvg('path', { d: 'M 686,352 C 660,382 648,412 644,444', fill: 'none', stroke: '#5d4232', 'stroke-width': 6, 'stroke-linecap': 'round' }, grupoRamas);
    const posicionesHojas = [
      [30, 352], [66, 372], [104, 390], [142, 402], [52, 398], [84, 434],
      [664, 372], [626, 392], [588, 404], [668, 398], [640, 434],
      [16, 392], [706, 392], [120, 430], [604, 430], [44, 452], [680, 452],
      [8, 470], [70, 492], [100, 470], [712, 470], [650, 492], [620, 470], [36, 500], [684, 500], [24, 540],
      [20, 760], [60, 800], [110, 780], [700, 760], [660, 800], [610, 780]
    ];
    for (let i = 0; i < posicionesHojas.length; i++) {
      const [cxHoja, cyHoja] = posicionesHojas[i];
      const hoja = crearElSvg('ellipse', {
        cx: cxHoja, cy: cyHoja,
        rx: 30 + hash01(i * 3.7 + 1) * 20, ry: 13 + hash01(i * 4.9 + 2) * 10,
        fill: i % 3 ? '#1e5c3a' : '#2e7d55', opacity: 0.95
      }, grupoRamas);
      hoja.setAttribute('transform', `rotate(${(hash01(i * 6.1 + 8) * 70 - 35).toFixed(1)} ${cxHoja} ${cyHoja})`);
    }

    const barrido = crearBarridoFrente(capas.frente, { tipo: 'tronco', direccion: -1 });

    return {
      mundo,
      escena: mundo.escena,
      personaje: mundo.chica,
      hombre: mundo.hombre,
      perro: mundo.perro,
      casas: mundo.casas,
      arboles: mundo.arboles,
      grupoCasas: mundo.grupoCasas,
      grupoArboles: mundo.grupoArboles,
      grupoMedio,
      grupoFrente,
      marcoPersonaje: mundo.marcoPersonaje,
      marcoPerro: mundo.marcoPerro,
      marcoHombre: mundo.marcoHombre,
      barrido
    };
  },
  render(elementos, tSeg) {
    const tMundo = DESFASE_MUNDO + tSeg;
    const velocidad = elementos.personaje.velocidadSueloBase;

    const progresoGiro = suavizar(lim((tSeg - 0.8) / 2.2, 0, 1));
    elementos.mundo.estado.expresionHombre = tSeg < 2.0 ? 'alegre' : 'sorpresa';
    elementos.mundo.estado.giroHombre = mezcla(-0.45, 0.42, progresoGiro);
    elementos.mundo.estado.mirarHombre = mezcla(-0.4, 0.45, progresoGiro);

    const entradaHombre = (1 - suavizar(lim(tSeg / 1.4, 0, 1))) * 170;
    elementos.marcoHombre.setAttribute('opacity', '1');
    elementos.marcoHombre.setAttribute('transform', `translate(${entradaHombre.toFixed(2)}, 0)`);

    const desplazamientoPersonajeX = 45 - tMundo * 22.5;
    elementos.marcoPersonaje.setAttribute('transform', `translate(${desplazamientoPersonajeX.toFixed(2)}, 0)`);
    elementos.marcoPerro.setAttribute('transform', `translate(${desplazamientoPersonajeX.toFixed(2)}, 0)`);

    const desplazamientoCasas = modPositivo(velocidad * 0.22 * tMundo, TILE_MUNDO);
    elementos.grupoCasas.setAttribute('transform', `translate(${desplazamientoCasas.toFixed(2)}, 0)`);
    const desplazamientoArboles = modPositivo(velocidad * 0.45 * tMundo, TILE_MUNDO);
    elementos.grupoArboles.setAttribute('transform', `translate(${desplazamientoArboles.toFixed(2)}, 0)`);

    const desplazamientoMedio = modPositivo(velocidad * 0.45 * tSeg, 1200);
    elementos.grupoMedio.setAttribute('transform', `translate(${desplazamientoMedio.toFixed(2)}, 0)`);
    const desplazamientoFrente = modPositivo(90 * tSeg, 720);
    elementos.grupoFrente.setAttribute('transform', `translate(${(-desplazamientoFrente).toFixed(2)}, 0)`);

    for (const casa of elementos.casas) casa.actualizar(tMundo);
    for (const arbol of elementos.arboles) arbol.actualizar(tMundo);

    elementos.escena.actualizar(tMundo, { velocidadSuelo: velocidad, direccion: -1 });

    const planoMedio = calcularPlanoPersonaje(elementos.personaje, 'plano_medio', { x: 335, sueloY: SUELO_Y, direccion: -1, aireMirada: 42, zoom: 1.45 });
    const planoPrimer = calcularPlanoPersonaje(elementos.hombre, 'primer_plano', { x: 560, sueloY: SUELO_Y, direccion: -1, aireMirada: 26, zoom: 1.65 });
    aplicarCamaraContinua(elementos.escena, interpolarCamaraContinua(planoMedio, planoPrimer, lim((tSeg - 2.9) / 1.1, 0, 1)));

    const avanceEnfoque = suavizar(lim((tSeg - 1.2) / 1.6, 0, 1));
    aplicarEnfoqueCapas(elementos.escena, {
      fondoBlur: 1.2 * avanceEnfoque,
      medioBlur: 0.5 * avanceEnfoque,
      frenteBlur: 0,
      contrasteFondo: 1 - 0.12 * avanceEnfoque
    });

    elementos.barrido.actualizar(suavizar(lim((tSeg - 3.05) / 0.95, 0, 1)));
  }
});
