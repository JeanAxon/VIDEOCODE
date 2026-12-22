// Beat 12: Paso 2 — Marco de captura archivando mensajes, número y comprobante en carpeta segura.
import { tramo, ease, llegadaConPeso, respirarSutil } from '@libreria/papel2d/index.js';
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
  sombraPapel,
} from '../utileria/escenaTrampa.js';

export const beat12 = montarBeatPlanoSecuencia({
  numero: 12,
  anclas: ANCLAS,
  fondo: C_TRAMPA.esmeraldaFondo,
  titular: { texto: 'PASO 2 GUARDA LAS PRUEBAS', palabraAcento: 'PRUEBAS', colorAcento: C_TRAMPA.menta },
  bomba: { texto: 'CERO CÓDIGOS POR TELÉFONO', fondo: C_TRAMPA.rojo, color: C_TRAMPA.blanco },
  construir({ capas }) {
    const fondo = poblarFondoTrampa(capas, 12, { semilla: 1212 });

    // Carpeta de evidencia central
    const gCarp = grupoPapel(capas.heroe, 360, 625);
    sombraPapel(gCarp, -195, -135, 390, 270, 22, 10, 12);
    svgEl('path', { d: 'M -195 -135 L -40 -135 L -10 -105 L 195 -105 L 195 135 L -195 135 Z', fill: '#12382D', stroke: C_TRAMPA.menta, 'stroke-width': 4 }, gCarp);
    textoSvg(gCarp, 'RESPALDO', { x: 0, y: 102, fs: 26, color: C_TRAMPA.menta, peso: 900, fuente: FUENTE_MONO });

    // 3 fichas de evidencia entrando en la carpeta
    const pruebas = [
      { txt: 'CHAT', x: -112, col: C_TRAMPA.cian },
      { txt: 'NÚMERO', x: 0, col: C_TRAMPA.ambar },
      { txt: 'RECIBO', x: 112, col: C_TRAMPA.verde },
    ].map((p) => {
      const g = svgEl('g', { transform: `translate(${p.x}, -120)` }, gCarp);
      svgEl('rect', { x: -48, y: -58, width: 96, height: 116, rx: 12, fill: C_TRAMPA.papel, stroke: p.col, 'stroke-width': 4 }, g);
      svgEl('rect', { x: -32, y: -32, width: 64, height: 10, rx: 5, fill: p.col }, g);
      svgEl('rect', { x: -32, y: -12, width: 48, height: 8, rx: 4, fill: C_TRAMPA.gris }, g);
      textoSvg(g, p.txt, { x: 0, y: 38, fs: 16, color: C_TRAMPA.tinta, peso: 900 });
      return { g, x: p.x };
    });

    // Marco visor de captura en capa frente
    const gVisor = grupoPapel(capas.frente, 360, 585);
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      svgEl('path', {
        d: `M ${sx * 230} ${sy * 145} L ${sx * 230} ${sy * 190} L ${sx * 185} ${sy * 190}`,
        fill: 'none',
        stroke: C_TRAMPA.blanco,
        'stroke-width': 7,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      }, gVisor);
    }

    return { fondo, gCarp, pruebas, gVisor };
  },
  render(o, t, { tBomba }) {
    o.fondo.actualizar(t);
    const pIn = tramo(t, 0.05, 0.45, llegadaConPeso);
    ponerGrupo(o.gCarp, { x: 360, y: 625 + respirarSutil(t, 2.4, 4), s: 0.92 + 0.08 * pIn, op: 1 });

    o.pruebas.forEach((pr, i) => {
      const p = tramo(t, 0.25 + i * 0.45, 0.78 + i * 0.45, ease.back);
      const y = -150 + p * 126 + Math.sin(t * 2.5 + i) * 4;
      pr.g.setAttribute('transform', `translate(${pr.x}, ${y.toFixed(1)}) rotate(${((i - 1) * 6).toFixed(1)})`);
    });

    const pSnap = tramo(t, tBomba - 0.1, tBomba + 0.18, ease.out);
    const sVisor = 1.06 - pSnap * 0.06 + Math.sin(t * 2.1) * 0.015;
    ponerGrupo(o.gVisor, { x: 360, y: 585, s: sVisor, op: 0.85 });
  },
});
