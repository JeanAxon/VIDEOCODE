// Beat 11: Paso 1 — Bóveda de cristal con el billete intacto y candado articulado cerrándose encima.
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
  dibujarBillete,
  dibujarCandadoArticulado,
} from '../utileria/escenaTrampa.js';

export const beat11 = montarBeatPlanoSecuencia({
  numero: 11,
  anclas: ANCLAS,
  fondo: C_TRAMPA.esmeraldaFondo,
  titular: { texto: 'PASO 1 DEJA EL SALDO QUIETO', palabraAcento: 'PASO 1', colorAcento: C_TRAMPA.verde },
  bomba: { texto: 'NI LO GASTES NI LO MUEVAS', fondo: C_TRAMPA.verde, color: C_TRAMPA.negro },
  construir({ capas, ctx }) {
    const fondo = poblarFondoTrampa(capas, 11, { semilla: 1111 });
    const fx = crearFXPantalla(null, { ctx });

    // Campana/caja de cristal protegiendo el dinero
    const gCaja = grupoPapel(capas.heroe, 360, 585);
    svgEl('rect', { x: -175, y: -155, width: 350, height: 290, rx: 30, fill: 'rgba(34,197,94,0.12)', stroke: C_TRAMPA.verde, 'stroke-width': 5 }, gCaja);
    svgEl('line', { x1: -145, y1: -125, x2: -90, y2: -125, stroke: 'rgba(255,255,255,0.4)', 'stroke-width': 6, 'stroke-linecap': 'round' }, gCaja);

    const gBillete = svgEl('g', { transform: 'translate(0, -24)' }, gCaja);
    dibujarBillete(gBillete, { monto: '$500', color: C_TRAMPA.verde, ancho: 174, alto: 88 });
    textoSvg(gCaja, 'INTACTO', { x: 0, y: 88, fs: 28, color: C_TRAMPA.verdeClaro, peso: 900, fuente: FUENTE_MONO });

    // Candado articulado en frente
    const gCand = grupoPapel(capas.frente, 505, 675);
    const cand = dibujarCandadoArticulado(gCand, { color: C_TRAMPA.verde, escala: 0.92 });

    return { fondo, fx, gCaja, gBillete, gCand, cand };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const pIn = tramo(t, 0.05, 0.45, llegadaConPeso);
    const pCierre = tramo(t, tBomba - 0.15, tBomba + 0.25, ease.back);

    ponerGrupo(o.gCaja, { x: 360, y: 580 + respirarSutil(t, 2.5, 4), s: 0.92 + 0.08 * pIn, op: 1 });
    o.gBillete.setAttribute('transform', `translate(0, ${(-24 + Math.sin(t * 2.2) * 5).toFixed(1)})`);

    // El arco del candado baja al cerrarse en tBomba
    o.cand.arco.setAttribute('transform', `translate(0, ${((1 - pCierre) * -28).toFixed(1)})`);
    ponerGrupo(o.gCand, { x: 505, y: 670 + respirarSutil(t, 2.0, 5), s: 0.95 + pCierre * 0.07, r: Math.sin(t * 2.4) * 3, op: 1 });

    const pFx = tramo(t, tBomba - 0.04, tBomba + 0.24);
    if (pFx > 0 && pFx < 1 && tBomba < duracion * 0.85) {
      o.fx.flash(pFx, { inicio: 0, duracion: 1, intensidad: 0.16, color: '#22C55E' });
    }
  },
});
