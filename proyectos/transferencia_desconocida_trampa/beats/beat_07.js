// Beat 07: Documento legal con mazo judicial golpeando sello de reclamo oficial.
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
  dibujarSelloTinta,
} from '../utileria/escenaTrampa.js';

export const beat07 = montarBeatPlanoSecuencia({
  numero: 7,
  anclas: ANCLAS,
  fondo: '#0E1424',
  titular: { texto: 'DINERO AJENO TRAE RECLAMO', palabraAcento: 'RECLAMO', colorAcento: C_TRAMPA.oro },
  bomba: { texto: 'IGUAL LO PAGAS', fondo: C_TRAMPA.oro, color: C_TRAMPA.negro },
  construir({ capas, ctx }) {
    const fondo = poblarFondoTrampa(capas, 7, { semilla: 707 });
    const fx = crearFXPantalla(null, { ctx });

    // Expediente / Documento en capa heroe
    const gDoc = grupoPapel(capas.heroe, 330, 595);
    sombraPapel(gDoc, -165, -205, 330, 410, 20, 10, 12);
    svgEl('rect', { x: -165, y: -205, width: 330, height: 410, rx: 20, fill: C_TRAMPA.papel, stroke: C_TRAMPA.tinta, 'stroke-width': 4 }, gDoc);
    svgEl('rect', { x: -165, y: -205, width: 330, height: 68, rx: 20, fill: C_TRAMPA.chasis }, gDoc);
    textoSvg(gDoc, 'RECLAMO FORMAL', { x: 0, y: -162, fs: 24, color: C_TRAMPA.oro, peso: 900 });
    for (let i = 0; i < 5; i += 1) {
      svgEl('rect', { x: -125, y: -102 + i * 38, width: i === 4 ? 160 : 250, height: 14, rx: 7, fill: C_TRAMPA.papelOscuro }, gDoc);
    }

    // Sello rojo golpeando el documento
    const gSello = svgEl('g', { transform: 'translate(0, 88) rotate(-11)' }, gDoc);
    dibujarSelloTinta(gSello, { texto: 'DEVOLVER', color: C_TRAMPA.rojo, ancho: 256, alto: 74 });

    // Mazo judicial en capa frente
    const gMazo = grupoPapel(capas.frente, 530, 480);
    svgEl('rect', { x: -12, y: 0, width: 24, height: 155, rx: 10, fill: '#9A6238', stroke: C_TRAMPA.tinta, 'stroke-width': 4 }, gMazo);
    svgEl('rect', { x: -64, y: -44, width: 128, height: 58, rx: 14, fill: C_TRAMPA.oro, stroke: C_TRAMPA.tinta, 'stroke-width': 4 }, gMazo);
    svgEl('rect', { x: -72, y: -48, width: 20, height: 66, rx: 8, fill: '#B45309', stroke: C_TRAMPA.tinta, 'stroke-width': 3 }, gMazo);
    svgEl('rect', { x: 52, y: -48, width: 20, height: 66, rx: 8, fill: '#B45309', stroke: C_TRAMPA.tinta, 'stroke-width': 3 }, gMazo);

    return { fondo, fx, gDoc, gSello, gMazo };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const pIn = tramo(t, 0.05, 0.48, llegadaConPeso);
    const pSello = tramo(t, tBomba - 0.12, tBomba + 0.18, ease.back);
    const pMazo = tramo(t, tBomba - 0.35, tBomba + 0.1, ease.inOut);

    ponerGrupo(o.gDoc, { x: 330, y: 595 + respirarSutil(t, 2.3, 4), s: 0.92 + 0.08 * pIn, r: -2 + Math.sin(t * 1.4) * 1.2, op: 1 });
    o.gSello.setAttribute('opacity', pSello.toFixed(3));
    o.gSello.setAttribute('transform', `translate(0, 88) rotate(-11) scale(${(1.45 - 0.45 * pSello).toFixed(3)})`);

    const angMazo = -42 + pMazo * 72 + Math.sin(t * 3.2) * 3;
    ponerGrupo(o.gMazo, { x: 520, y: 470 + respirarSutil(t, 1.9, 5), s: 1, r: angMazo, op: 1 });

    const pFx = tramo(t, tBomba - 0.04, tBomba + 0.25);
    if (pFx > 0 && pFx < 1 && tBomba < duracion * 0.85) {
      o.fx.lineasImpacto(pFx, { color: C_TRAMPA.oro });
    }
  },
});
