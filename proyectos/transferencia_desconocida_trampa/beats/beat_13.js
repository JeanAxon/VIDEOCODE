// Beat 13: Paso 3 — Reverso de tarjeta bancaria con número oficial y sello de FOLIO escrito.
import { tramo, ease, llegadaConPeso, respirarSutil } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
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
  dibujarSelloTinta,
} from '../utileria/escenaTrampa.js';

export const beat13 = montarBeatPlanoSecuencia({
  numero: 13,
  anclas: ANCLAS,
  fondo: C_TRAMPA.esmeraldaFondo,
  titular: { texto: 'PASO 3 REPÓRTALO EN TU BANCO', palabraAcento: 'BANCO', colorAcento: C_TRAMPA.oro },
  bomba: { texto: 'PIDE FOLIO ESCRITO', fondo: C_TRAMPA.oro, color: C_TRAMPA.negro },
  construir({ capas, ctx }) {
    const fondo = poblarFondoTrampa(capas, 13, { semilla: 1313 });
    const fx = crearFXPantalla(null, { ctx });

    // Reverso de tarjeta bancaria
    const gTarj = grupoPapel(capas.heroe, 360, 535);
    sombraPapel(gTarj, -215, -132, 430, 264, 24, 10, 14);
    svgEl('rect', { x: -215, y: -132, width: 430, height: 264, rx: 24, fill: C_TRAMPA.chasis, stroke: C_TRAMPA.oro, 'stroke-width': 4 }, gTarj);
    // Banda magnética
    svgEl('rect', { x: -215, y: -92, width: 430, height: 48, fill: C_TRAMPA.negro }, gTarj);
    // Franja resaltada con teléfono oficial
    svgEl('rect', { x: -175, y: -12, width: 350, height: 68, rx: 14, fill: '#102F24', stroke: C_TRAMPA.verde, 'stroke-width': 3 }, gTarj);
    textoSvg(gTarj, 'TELÉFONO OFICIAL', { x: 0, y: 14, fs: 18, color: C_TRAMPA.verdeClaro, peso: 800, fuente: FUENTE_MONO });
    textoSvg(gTarj, 'DETRÁS DE TU TARJETA', { x: 0, y: 42, fs: 22, color: C_TRAMPA.blanco, peso: 900 });
    textoSvg(gTarj, 'O CHAT EN APP OFICIAL', { x: 0, y: 96, fs: 20, color: C_TRAMPA.grisClaro, peso: 800 });

    // Sello de FOLIO en capa frente
    const gFolio = grupoPapel(capas.frente, 360, 742);
    dibujarSelloTinta(gFolio, { texto: 'FOLIO #8421', color: C_TRAMPA.oro, ancho: 310, alto: 82 });

    return { fondo, fx, gTarj, gFolio };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const pIn = tramo(t, 0.05, 0.48, llegadaConPeso);
    const pFolio = tramo(t, tBomba - 0.12, tBomba + 0.2, ease.back);

    ponerGrupo(o.gTarj, { x: 360, y: 525 + respirarSutil(t, 2.3, 4), s: 0.92 + 0.08 * pIn, r: Math.sin(t * 1.8) * 1.8, op: 1 });
    ponerGrupo(o.gFolio, {
      x: 360,
      y: 736 + respirarSutil(t, 2.0, 3),
      s: 1.4 - 0.4 * pFolio,
      r: -5 + Math.sin(t * 2.5) * 2,
      op: pFolio,
    });

    const pFx = tramo(t, tBomba - 0.04, tBomba + 0.26);
    if (pFx > 0 && pFx < 1 && tBomba < duracion * 0.85) {
      o.fx.lineasImpacto(pFx, { color: C_TRAMPA.oro });
    }
  },
});
