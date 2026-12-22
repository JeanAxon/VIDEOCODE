// Beat 16: Cierre circular — regreso al teléfono del Beat 01 ahora blindado + 4 checks + avión para compartir.
import { tramo, ease, llegadaConPeso, respirarSutil } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_TRAMPA,
  montarBeatPlanoSecuencia,
  poblarFondoTrampa,
  grupoPapel,
  ponerGrupo,
  svgEl,
  textoSvg,
  sombraPapel,
  dibujarEscudoProteccion,
} from '../utileria/escenaTrampa.js';

export const beat16 = montarBeatPlanoSecuencia({
  numero: 16,
  anclas: ANCLAS,
  fondo: C_TRAMPA.esmeraldaFondo,
  titular: { texto: 'GUARDA ESTA REGLA DE ORO', palabraAcento: 'REGLA', colorAcento: C_TRAMPA.verde },
  bomba: { texto: 'MÁNDASELO A TU FAMILIA', fondo: C_TRAMPA.oro, color: C_TRAMPA.negro },
  construir({ capas, ctx }) {
    const fondo = poblarFondoTrampa(capas, 16, { semilla: 1616 });
    const fx = crearFXPantalla(null, { ctx });

    // Tarjeta guardable limpia de 4 pasos
    const gCard = grupoPapel(capas.heroe, 326, 585);
    sombraPapel(gCard, -225, -185, 450, 370, 26, 10, 14);
    svgEl('rect', { x: -225, y: -185, width: 450, height: 370, rx: 26, fill: C_TRAMPA.chasis, stroke: C_TRAMPA.verde, 'stroke-width': 4 }, gCard);

    const items = [
      'NO GASTES EL SALDO',
      'NO ENVÍES A TERCEROS',
      'GUARDA CAPTURAS',
      'REPORTA CON FOLIO',
    ].map((txt, i) => {
      const y = -114 + i * 76;
      const g = svgEl('g', { transform: `translate(0, ${y})` }, gCard);
      svgEl('circle', { cx: -168, cy: 0, r: 22, fill: C_TRAMPA.verde }, g);
      svgEl('path', { d: 'M -178 0 L -170 9 L -156 -8', fill: 'none', stroke: C_TRAMPA.negro, 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
      textoSvg(g, txt, { x: -130, y: 9, fs: 25, color: C_TRAMPA.blanco, peso: 900, ancla: 'start' });
      return { g, y };
    });

    // Escudo esmeralda + avión de papel saliendo hacia la familia en frente
    const gEscudo = grupoPapel(capas.frente, 578, 725);
    dibujarEscudoProteccion(gEscudo, { color: C_TRAMPA.verde, texto: 'CHECK', escala: 0.60 });

    const gAvion = grupoPapel(capas.frente, 545, 430);
    svgEl('polygon', { points: '-42,10 48,-24 8,36 -4,14', fill: C_TRAMPA.oro, stroke: C_TRAMPA.tinta, 'stroke-width': 3 }, gAvion);
    svgEl('line', { x1: -4, y1: 14, x2: 48, y2: -24, stroke: C_TRAMPA.tinta, 'stroke-width': 2.5 }, gAvion);

    return { fondo, fx, gCard, items, gEscudo, gAvion };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const pIn = tramo(t, 0.05, 0.42, llegadaConPeso);
    ponerGrupo(o.gCard, { x: 326, y: 585 + respirarSutil(t, 2.4, 4), s: 0.92 + 0.08 * pIn, op: 1 });

    o.items.forEach((it, i) => {
      const p = tramo(t, 0.15 + i * 0.55, 0.55 + i * 0.55, ease.back);
      it.g.setAttribute('opacity', p.toFixed(3));
      it.g.setAttribute('transform', `translate(${((1 - p) * -28).toFixed(1)}, ${it.y})`);
    });

    const pEsc = tramo(t, tBomba - 0.15, tBomba + 0.28, ease.back);
    ponerGrupo(o.gEscudo, { x: 578, y: 725 + Math.sin(t * 2.4) * 5, s: 0.7 + 0.3 * pEsc, op: 0.35 + 0.65 * pEsc });

    const vuelo = Math.sin(t * 2.6) * 14;
    ponerGrupo(o.gAvion, { x: 548 + Math.cos(t * 1.8) * 10, y: 425 + vuelo, s: 0.95 + 0.08 * pEsc, r: -8 + Math.sin(t * 2.2) * 7, op: 1 });

    const pFx = tramo(t, tBomba - 0.04, tBomba + 0.25);
    if (pFx > 0 && pFx < 1 && tBomba < duracion * 0.85) {
      o.fx.vigneta(0.28);
    }
  },
});
