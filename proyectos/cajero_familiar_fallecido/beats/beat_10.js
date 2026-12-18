// beat_10 — «EL CRUCE FATAL» · Acto 2: pantalla dividida ACTA 11:10 AM vs CAJERO 02:22 PM + cinta roja INCONSISTENCIA.
import { ease, tramo, mezcla, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_CAJERO, PALETA_POR_BEAT, transicionBeatNumero, poblarFondoCajero,
  grupoPapel, ponerGrupo, sombraPapel, textoSvg, svgEl,
} from '../utileria/escenaCajero.js';

function armarCruceHoras(padre) {
  const g = grupoPapel(padre, 360, 585);

  // Tarjeta izquierda: ACTA 11:10 AM
  const gIzq = svgEl('g', { transform: 'translate(-145, -10)' }, g);
  sombraPapel(gIzq, -125, -175, 250, 350, 20, 6, 8);
  svgEl('rect', { x: -125, y: -175, width: 250, height: 350, rx: 20, fill: C_CAJERO.blanco, stroke: C_CAJERO.tinta, 'stroke-width': 6 }, gIzq);
  svgEl('rect', { x: -125, y: -175, width: 250, height: 58, rx: 14, fill: C_CAJERO.azul, stroke: C_CAJERO.tinta, 'stroke-width': 5 }, gIzq);
  textoSvg(gIzq, 'ACTA DECESO', { x: 0, y: -138, fs: 22, color: C_CAJERO.blanco });
  svgEl('rect', { x: -102, y: -48, width: 204, height: 84, rx: 14, fill: C_CAJERO.tinta }, gIzq);
  const txtIzq = textoSvg(gIzq, '00:00', { x: 0, y: 6, fs: 40, color: C_CAJERO.oro, mono: true });
  textoSvg(gIzq, 'AM · HORAS ANTES', { x: 0, y: 74, fs: 18, color: C_CAJERO.azul });

  // Tarjeta derecha: CAJERO 02:22 PM
  const gDer = svgEl('g', { transform: 'translate(145, -10)' }, g);
  sombraPapel(gDer, -125, -175, 250, 350, 20, 6, 8);
  svgEl('rect', { x: -125, y: -175, width: 250, height: 350, rx: 20, fill: C_CAJERO.crema, stroke: C_CAJERO.tinta, 'stroke-width': 6 }, gDer);
  svgEl('rect', { x: -125, y: -175, width: 250, height: 58, rx: 14, fill: C_CAJERO.rojo, stroke: C_CAJERO.tinta, 'stroke-width': 5 }, gDer);
  textoSvg(gDer, 'CAJERO ATM', { x: 0, y: -138, fs: 22, color: C_CAJERO.blanco });
  svgEl('rect', { x: -102, y: -48, width: 204, height: 84, rx: 14, fill: C_CAJERO.tinta }, gDer);
  const txtDer = textoSvg(gDer, '00:00', { x: 0, y: 6, fs: 40, color: C_CAJERO.rojo, mono: true });
  textoSvg(gDer, 'PM · TU RETIRO', { x: 0, y: 74, fs: 18, color: C_CAJERO.rojo });

  // Cinta roja uniendo ambas marcas de tiempo (debajo de los visores para no tapar los números)
  const cinta = svgEl('line', { x1: -145, y1: 46, x2: 145, y2: 46, stroke: C_CAJERO.rojo, 'stroke-width': 11, 'stroke-linecap': 'round', 'stroke-dasharray': '300', 'stroke-dashoffset': '300' }, g);

  // Sello central INCONSISTENCIA
  const gSello = svgEl('g', { transform: 'translate(0, 128) rotate(-6)', opacity: 0 }, g);
  sombraPapel(gSello, -185, -38, 370, 76, 16, 6, 8);
  svgEl('rect', { x: -185, y: -38, width: 370, height: 76, rx: 16, fill: C_CAJERO.rojo, stroke: C_CAJERO.tinta, 'stroke-width': 6 }, gSello);
  textoSvg(gSello, 'INCONSISTENCIA', { x: 0, y: 12, fs: 32, color: C_CAJERO.blanco });

  return { el: g, gIzq, gDer, txtIzq, txtDer, cinta, gSello };
}

export const beat10 = componerBeatPapel2D({
  numero: 10,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[10].fondo,
  titular: {
    texto: 'EL CRUCE FATAL',
    palabraAcento: 'FATAL',
    colorAcento: C_CAJERO.rojo,
    y: 148,
  },
  bomba: {
    texto: 'INCONSISTENCIA',
    fondo: C_CAJERO.rojo,
    color: C_CAJERO.blanco,
    t: 6.03,
    y: 290,
  },
  transicion: transicionBeatNumero(10),
  construir({ capas, ctx }) {
    const amb = poblarFondoCajero(capas, 10, { semilla: 101 });
    const cruce = armarCruceHoras(capas.heroe);
    const fx = crearFXPantalla(null, { ctx });
    return { amb, cruce, fx };
  },
  render(o, t, { sfx, duracion }) {
    const tPop = sfx('pop_titulo', 0.04);
    const tPag = sfx('banco_cc0/pagina_pasar_01', 1.07);
    const tOdo = sfx('odometro_rodar', 3.28);
    const tCinta = sfx('whoosh_corto', 4.96);
    const tError = sfx('glitch_error', 6.03);

    o.amb.animar(t);

    const qEnt = tramo(t, tPop, tPop + 0.42, ease.back);
    const qPag = t >= tPag - 0.05 ? tramo(t, tPag - 0.05, tPag + 0.45, ease.back) : 0;
    const qOdo = t >= tOdo - 0.05 ? tramo(t, tOdo - 0.05, tCinta - 0.1, ease.out) : 0;
    const qCinta = t >= tCinta - 0.05 ? tramo(t, tCinta - 0.05, tCinta + 0.35, ease.out) : 0;
    const qError = t >= tError - 0.05 ? tramo(t, tError - 0.05, tError + 0.32, ease.back) : 0;

    ponerGrupo(o.cruce.el, { x: 360, y: 585 + Math.sin(t * 2.1) * 4, s: qEnt });

    o.cruce.gIzq.setAttribute('transform', `translate(${mezcla(-195, -145, qPag).toFixed(1)}, -10) rotate(${(-2 + Math.sin(t * 1.9) * 1).toFixed(2)})`);
    o.cruce.gDer.setAttribute('transform', `translate(${mezcla(195, 145, qPag).toFixed(1)}, -10) rotate(${(2 - Math.sin(t * 1.9) * 1).toFixed(2)})`);

    // Odómetros ruedan hacia 11:10 y 02:22
    const h1 = Math.round(qOdo * 11);
    const m1 = Math.round(qOdo * 10);
    const h2 = Math.round(qOdo * 2);
    const m2 = Math.round(qOdo * 22);
    o.cruce.txtIzq.textContent = `${String(h1).padStart(2, '0')}:${String(m1).padStart(2, '0')}`;
    o.cruce.txtDer.textContent = `${String(h2).padStart(2, '0')}:${String(m2).padStart(2, '0')}`;

    o.cruce.cinta.setAttribute('stroke-dashoffset', (300 * (1 - qCinta)).toFixed(1));

    const temblor = t >= tError ? Math.sin(t * 48) * 5 : 0;
    o.cruce.gSello.style.opacity = String(t >= tError - 0.04 ? qError.toFixed(2) : '0');
    o.cruce.gSello.setAttribute('transform', `translate(${temblor.toFixed(1)}, 128) rotate(-5) scale(${mezcla(1.35, 1.0, qError).toFixed(3)})`);

    o.fx.lineasImpacto(t / duracion, { inicio: tError / duracion, duracion: 0.12, color: C_CAJERO.rojo });
  },
});
