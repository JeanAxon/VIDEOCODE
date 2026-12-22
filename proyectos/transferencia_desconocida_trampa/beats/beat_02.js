// Beat 02: Teléfono vibrando con avalancha de mensajes desesperados y ondas de presión.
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
  dibujarSmartphone,
  sombraPapel,
} from '../utileria/escenaTrampa.js';

export const beat02 = montarBeatPlanoSecuencia({
  numero: 2,
  anclas: ANCLAS,
  fondo: C_TRAMPA.nocheFondo,
  titular: { texto: 'AL MINUTO TE ESCRIBEN', palabraAcento: 'MINUTO', colorAcento: C_TRAMPA.ambar },
  bomba: { texto: 'POR FAVOR DEVUÉLVELO', fondo: C_TRAMPA.ambar, color: C_TRAMPA.negro },
  construir({ capas }) {
    const fondo = poblarFondoTrampa(capas, 2, { semilla: 202 });

    // Ondas de vibración en capa medio
    const gOndas = grupoPapel(capas.medio, 360, 585);
    const aros = [165, 225, 285].map((r) =>
      svgEl('circle', { cx: 0, cy: 0, r, fill: 'none', stroke: C_TRAMPA.ambar, 'stroke-width': 4, opacity: '0.35' }, gOndas)
    );

    // Smartphone central
    const gCel = grupoPapel(capas.heroe, 360, 600);
    const cel = dibujarSmartphone(gCel, { tituloApp: 'DESCONOCIDO', ancho: 274, alto: 446 });

    // 3 burbujas de chat urgentes que van brotando
    const textos = [
      { txt: 'ME EQUIVOQUÉ', y: -96, w: 206, col: '#2D1D14', borde: C_TRAMPA.ambar },
      { txt: 'ERA PARA MI HIJO', y: -12, w: 214, col: '#3B181A', borde: C_TRAMPA.rojo },
      { txt: 'MÁNDALO YA', y: 74, w: 200, col: '#4A1418', borde: C_TRAMPA.rojo },
    ];
    const burbujas = textos.map((b) => {
      const g = svgEl('g', { transform: `translate(0, ${b.y})` }, cel.pantalla);
      sombraPapel(g, -b.w / 2, -30, b.w, 60, 14, 4, 5);
      svgEl('rect', { x: -b.w / 2, y: -30, width: b.w, height: 60, rx: 14, fill: b.col, stroke: b.borde, 'stroke-width': 3 }, g);
      textoSvg(g, b.txt, { x: 0, y: 9, fs: 21, color: C_TRAMPA.blanco, peso: 900 });
      return g;
    });

    // Contador 01:00 en capa frente
    const gReloj = grupoPapel(capas.frente, 545, 435);
    svgEl('circle', { cx: 0, cy: 0, r: 52, fill: C_TRAMPA.negro, stroke: C_TRAMPA.ambar, 'stroke-width': 5 }, gReloj);
    const aguja = svgEl('line', { x1: 0, y1: 0, x2: 0, y2: -32, stroke: C_TRAMPA.rojo, 'stroke-width': 5, 'stroke-linecap': 'round' }, gReloj);
    svgEl('circle', { cx: 0, cy: 0, r: 6, fill: C_TRAMPA.blanco }, gReloj);
    textoSvg(gReloj, '1 MIN', { x: 0, y: 78, fs: 22, color: C_TRAMPA.ambarClaro, peso: 900, fuente: FUENTE_MONO });

    return { fondo, aros, gCel, burbujas, gReloj, aguja };
  },
  render(o, t, { tBomba }) {
    o.fondo.actualizar(t);
    const pIn = tramo(t, 0.05, 0.5, llegadaConPeso);
    const vib = Math.sin(t * 28) * (t >= tBomba ? 4.5 : 2.2);
    ponerGrupo(o.gCel, { x: 360 + vib, y: 600 + respirarSutil(t, 2, 4), s: 0.92 + 0.08 * pIn, r: vib * 0.45, op: 1 });

    o.burbujas.forEach((b, i) => {
      const p = tramo(t, 0.35 + i * 0.75, 0.75 + i * 0.75, ease.back);
      const yBase = [-96, -12, 74][i];
      b.setAttribute('transform', `translate(0, ${(yBase + (1 - p) * 26).toFixed(1)}) scale(${(0.7 + 0.3 * p).toFixed(3)})`);
      b.setAttribute('opacity', p.toFixed(3));
    });

    o.aros.forEach((aro, i) => {
      const ciclo = ((t * 0.85 + i * 0.33) % 1);
      aro.setAttribute('r', (145 + ciclo * 175).toFixed(1));
      aro.setAttribute('opacity', ((1 - ciclo) * 0.42).toFixed(3));
    });

    ponerGrupo(o.gReloj, { x: 548, y: 440 + Math.sin(t * 2.6) * 6, s: 0.9 + 0.1 * pIn, r: Math.sin(t * 3) * 3, op: 1 });
    o.aguja.setAttribute('transform', `rotate(${(t * 95).toFixed(1)})`);
  },
});
