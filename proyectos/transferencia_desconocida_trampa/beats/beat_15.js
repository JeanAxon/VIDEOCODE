// Beat 15: Ajuste de 5 segundos — interruptor de alertas de movimientos activándose con campana radar.
import { tramo, ease, llegadaConPeso, respirarSutil, mezcla } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_TRAMPA,
  FUENTE_MONO,
  montarBeatPlanoSecuencia,
  poblarFondoTrampa,
  grupoPapel,
  ponerGrupo,
  svgEl,
  textoSvg,
  dibujarSmartphone,
} from '../utileria/escenaTrampa.js';

export const beat15 = montarBeatPlanoSecuencia({
  numero: 15,
  anclas: ANCLAS,
  fondo: '#081822',
  titular: { texto: 'REVISA ESTE AJUSTE HOY', palabraAcento: 'AJUSTE', colorAcento: C_TRAMPA.cian },
  bomba: { texto: 'ALERTAS ACTIVAS', fondo: C_TRAMPA.verde, color: C_TRAMPA.negro },
  construir({ capas }) {
    const fondo = poblarFondoTrampa(capas, 15, { semilla: 1515 });

    // Radar de campana en medio
    const gRadar = grupoPapel(capas.medio, 360, 560);
    const aros = [145, 205, 265].map((r) =>
      svgEl('circle', { cx: 0, cy: 0, r, fill: 'none', stroke: C_TRAMPA.cian, 'stroke-width': 3.5, opacity: '0.32' }, gRadar)
    );

    const gCel = grupoPapel(capas.heroe, 360, 595);
    const cel = dibujarSmartphone(gCel, { tituloApp: 'AJUSTES APP', colorPantalla: '#0D2234', ancho: 278, alto: 452 });

    // Campana dorada arriba
    const gCamp = svgEl('g', { transform: 'translate(0, -82)' }, cel.pantalla);
    svgEl('path', { d: 'M -34 18 C -34 -22, -24 -42, 0 -42 C 24 -42, 34 -22, 34 18 L 46 30 L -46 30 Z', fill: C_TRAMPA.oro, stroke: C_TRAMPA.tinta, 'stroke-width': 3 }, gCamp);
    svgEl('circle', { cx: 0, cy: 38, r: 10, fill: C_TRAMPA.ambarClaro }, gCamp);

    textoSvg(cel.pantalla, 'ALERTAS', { x: 0, y: 12, fs: 28, color: C_TRAMPA.blanco, peso: 900 });
    textoSvg(cel.pantalla, 'CADA MOVIMIENTO', { x: 0, y: 44, fs: 18, color: C_TRAMPA.cianClaro, peso: 800, fuente: FUENTE_MONO });

    // Interruptor táctil grande
    const gToggle = svgEl('g', { transform: 'translate(0, 114)' }, cel.pantalla);
    const pista = svgEl('rect', { x: -78, y: -32, width: 156, height: 64, rx: 32, fill: C_TRAMPA.chasisLuz, stroke: C_TRAMPA.bordeLuz, 'stroke-width': 3 }, gToggle);
    const perilla = svgEl('circle', { cx: -42, cy: 0, r: 24, fill: C_TRAMPA.blanco }, gToggle);

    return { fondo, aros, gCel, gCamp, pista, perilla };
  },
  render(o, t, { tBomba }) {
    o.fondo.actualizar(t);
    const pIn = tramo(t, 0.05, 0.45, llegadaConPeso);
    const pOn = tramo(t, tBomba - 0.18, tBomba + 0.25, ease.back);

    ponerGrupo(o.gCel, { x: 360, y: 595 + respirarSutil(t, 2.2, 4), s: 0.92 + 0.08 * pIn, op: 1 });
    o.perilla.setAttribute('cx', mezcla(-42, 42, pOn).toFixed(1));
    o.pista.setAttribute('fill', pOn > 0.5 ? C_TRAMPA.verde : C_TRAMPA.chasisLuz);
    o.gCamp.setAttribute('transform', `translate(0, -82) rotate(${(Math.sin(t * 9) * (pOn > 0.5 ? 12 : 3)).toFixed(1)})`);

    o.aros.forEach((aro, i) => {
      const c = (t * 0.78 + i * 0.33) % 1;
      aro.setAttribute('r', (145 + c * 170).toFixed(1));
      aro.setAttribute('opacity', ((1 - c) * 0.42).toFixed(3));
    });
  },
});
