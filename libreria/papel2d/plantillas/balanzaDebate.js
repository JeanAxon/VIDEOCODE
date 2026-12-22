// Plantilla 7: `balanza_debate` (@libreria/papel2d/plantillas/balanzaDebate.js).
// Modos: `'balanza'` (inclinable izquierda/derecha/equilibrio) y `'dos_columnas'` (contraste A vs B).
import { C, FUENTE, objeto } from '../papel2d.js';
import { ease, tramo, mezcla, llegadaConPeso, respirarSutil, crearAnillo } from '../fx2d.js';
import {
  crearPropFabrica,
  crearEtiquetaCapsula,
  aplicarEntradaDeclarativa,
  resolverTiempoEvento,
} from './utilesPlantilla.js';

function crearTarjetaColumna(padre, { titulo = 'OPCIÓN', subtitulo = '', colorCab = C.naranja, paleta }) {
  const ancho = 286;
  const alto = 360;
  const html = `<svg width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="6" width="${ancho - 12}" height="${alto - 12}" rx="24" fill="${paleta.papel}" stroke="${paleta.borde}" stroke-width="7"/>
    <rect x="20" y="20" width="${ancho - 40}" height="58" rx="14" fill="${colorCab}" stroke="${paleta.borde}" stroke-width="4"/>
    <text x="${ancho / 2}" y="57" text-anchor="middle" font-size="22" font-weight="900" fill="#FFFFFF">${titulo}</text>
    ${
      subtitulo
        ? `<text x="${ancho / 2}" y="318" text-anchor="middle" font-size="20" font-weight="800" fill="${paleta.tinta}">${subtitulo}</text>`
        : ''
    }
  </svg>`;
  return objeto(padre, html, ancho, alto, { sombra: 7, colorSombra: paleta.borde });
}

export function plantillaBalanzaDebate({ capas, beat, paleta, sincro }) {
  const cfg = beat.datos || {};
  const modo = cfg.modo === 'dos_columnas' ? 'dos_columnas' : 'balanza';
  const ladoA = cfg.ladoA || { titulo: 'OPCIÓN A' };
  const ladoB = cfg.ladoB || { titulo: 'OPCIÓN B' };

  const tA = resolverTiempoEvento(ladoA.dispararEn || { fraccion: 0.12 }, {
    sincro,
    duracion: sincro.duracion,
    tBomba: sincro.tBomba,
    respaldoFraccion: 0.12,
  });
  const tB = resolverTiempoEvento(ladoB.dispararEn || { fraccion: 0.32 }, {
    sincro,
    duracion: sincro.duracion,
    tBomba: sincro.tBomba,
    respaldoFraccion: 0.32,
  });
  const tContraste = resolverTiempoEvento(cfg.dispararEn || { en: 'bomba' }, {
    sincro,
    duracion: sincro.duracion,
    tBomba: sincro.tBomba,
    respaldoFraccion: 0.58,
  });

  const anillo = crearAnillo(capas.medio, { color: paleta.acento, grosor: 6 });

  if (modo === 'dos_columnas') {
    const colA = crearTarjetaColumna(capas.heroe, {
      titulo: ladoA.titulo || 'OPCIÓN A',
      subtitulo: ladoA.subtitulo || '',
      colorCab: ladoA.color || paleta.exito,
      paleta,
    });
    const colB = crearTarjetaColumna(capas.heroe, {
      titulo: ladoB.titulo || 'OPCIÓN B',
      subtitulo: ladoB.subtitulo || '',
      colorCab: ladoB.color || paleta.alerta,
      paleta,
    });
    const propA = ladoA.prop ? crearPropFabrica(capas.frente, ladoA.prop, ladoA.propOpciones || {}, paleta) : null;
    const propB = ladoB.prop ? crearPropFabrica(capas.frente, ladoB.prop, ladoB.propOpciones || {}, paleta) : null;
    const badgeVs = crearEtiquetaCapsula(capas.frente, 'VS', {
      fondo: paleta.tinta,
      color: '#FFFFFF',
      borde: paleta.borde,
      fs: 28,
      anchoMax: 110,
    });
    const ganador = cfg.ganador || cfg.inclinacion || 'equilibrio';

    return {
      actualizar(t) {
        const qC = tramo(t, tContraste, tContraste + 0.3, ease.out);
        const sA = ganador === 'izquierda' ? mezcla(1, 1.06, qC) : ganador === 'derecha' ? mezcla(1, 0.93, qC) : 1;
        const sB = ganador === 'derecha' ? mezcla(1, 1.06, qC) : ganador === 'izquierda' ? mezcla(1, 0.93, qC) : 1;

        aplicarEntradaDeclarativa(colA, t, tA, { animacion: 'deslizar_izq', x: 202, y: 575, escala: sA, ampRespirar: 3 });
        aplicarEntradaDeclarativa(colB, t, tB, { animacion: 'deslizar_der', x: 518, y: 575, escala: sB, ampRespirar: 3 });

        if (propA) {
          aplicarEntradaDeclarativa(propA, t, tA + 0.14, { animacion: 'escala', x: 202, y: 575, escala: 0.62 * sA, ampRespirar: 3 });
        }
        if (propB) {
          aplicarEntradaDeclarativa(propB, t, tB + 0.14, { animacion: 'escala', x: 518, y: 575, escala: 0.62 * sB, ampRespirar: 3 });
        }

        const qVs = llegadaConPeso(tramo(t, tB + 0.08, tB + 0.4, ease.lineal), 0.16);
        badgeVs.poner({
          x: 360,
          y: 575 + respirarSutil(t, 2.4, 4),
          s: Math.max(0.01, qVs),
          r: -6 + Math.sin(t * 2.5) * 2,
          op: tramo(t, tB + 0.06, tB + 0.2, ease.out),
        });
        anillo.poner(t, tContraste, { x: 360, y: 575, r0: 55, r1: 260, dur: 0.48, col: paleta.acento });
      },
    };
  }

  // Modo `'balanza'`
  const balanza = crearPropFabrica(
    capas.heroe,
    'balanza',
    {
      etiquetaIzq: (ladoA.etiquetaCorta || ladoA.titulo || 'A').slice(0, 8),
      etiquetaDer: (ladoB.etiquetaCorta || ladoB.titulo || 'B').slice(0, 8),
    },
    paleta
  );
  const burbA = crearEtiquetaCapsula(capas.frente, ladoA.titulo || 'LADO A', {
    fondo: ladoA.color || paleta.exito,
    color: C.tinta,
    borde: paleta.borde,
    fs: 22,
    anchoMax: 290,
  });
  const burbB = crearEtiquetaCapsula(capas.frente, ladoB.titulo || 'LADO B', {
    fondo: ladoB.color || paleta.alerta,
    color: '#FFFFFF',
    borde: paleta.borde,
    fs: 22,
    anchoMax: 290,
  });

  const inclinacionObjetivo =
    cfg.inclinacion === 'izquierda' ? -15 : cfg.inclinacion === 'derecha' ? 15 : 0;

  return {
    actualizar(t) {
      aplicarEntradaDeclarativa(balanza, t, 0.06, {
        animacion: 'peso',
        x: 360,
        y: 635,
        escala: 1.08,
        ampRespirar: 4,
      });

      const qInc = llegadaConPeso(tramo(t, tContraste - 0.1, tContraste + 0.45, ease.lineal), 0.14);
      const osc = Math.sin(t * 2.4) * (inclinacionObjetivo === 0 ? 11 : 2.8);
      const grados = mezcla(0, inclinacionObjetivo, qInc) + osc;
      balanza.inclinar(grados);

      const desfaseY = (grados / 15) * 26;
      aplicarEntradaDeclarativa(burbA, t, tA, {
        animacion: 'deslizar_izq',
        x: 200,
        y: 440 - desfaseY,
        escala: 1,
        rot: -3,
        ampRespirar: 2.5,
      });
      aplicarEntradaDeclarativa(burbB, t, tB, {
        animacion: 'deslizar_der',
        x: 520,
        y: 440 + desfaseY,
        escala: 1,
        rot: 3,
        ampRespirar: 2.5,
      });

      anillo.poner(t, tContraste, { x: 360, y: 580, r0: 55, r1: 255, dur: 0.46, col: paleta.acento });
    },
  };
}
