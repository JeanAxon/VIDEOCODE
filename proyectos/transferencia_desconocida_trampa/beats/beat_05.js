// Beat 05: El golpe doble — el banco succiona el abono original mientras tu dinero ya voló.
import { tramo, ease, llegadaConPeso, respirarSutil, mezcla } from '@libreria/papel2d/index.js';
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
  sombraPapel,
} from '../utileria/escenaTrampa.js';

export const beat05 = montarBeatPlanoSecuencia({
  numero: 5,
  anclas: ANCLAS,
  fondo: C_TRAMPA.azulFondo,
  titular: { texto: 'PIERDES POR PARTIDA DOBLE', palabraAcento: 'DOBLE', colorAcento: C_TRAMPA.rojo },
  bomba: { texto: 'GOLPE DOBLE -$1,000', fondo: C_TRAMPA.rojo, color: C_TRAMPA.blanco },
  construir({ capas, ctx }) {
    const fondo = poblarFondoTrampa(capas, 5, { semilla: 505 });
    const fx = crearFXPantalla(null, { ctx });

    // Medidor de cuenta al centro
    const gSaldo = grupoPapel(capas.heroe, 360, 585);
    sombraPapel(gSaldo, -180, -100, 360, 200, 24, 10, 12);
    svgEl('rect', { x: -180, y: -100, width: 360, height: 200, rx: 24, fill: C_TRAMPA.chasis, stroke: C_TRAMPA.rojo, 'stroke-width': 4 }, gSaldo);
    textoSvg(gSaldo, 'TU SALDO', { x: 0, y: -46, fs: 24, color: C_TRAMPA.grisClaro, peso: 800, fuente: FUENTE_MONO });
    const txtSaldo = textoSvg(gSaldo, '-$500', { x: 0, y: 24, fs: 68, color: C_TRAMPA.rojo, peso: 900, fuente: FUENTE_MONO });
    const txtSub = textoSvg(gSaldo, 'REVERSIÓN + ENVÍO', { x: 0, y: 70, fs: 20, color: C_TRAMPA.ambarClaro, peso: 800 });

    // Billete 1 succionado a la izquierda (reversión bancaria)
    const gRev = grupoPapel(capas.frente, 220, 445);
    dibujarBillete(gRev, { monto: '-$500', color: C_TRAMPA.rojo, ancho: 130, alto: 66 });
    textoSvg(gRev, 'BANCO REVIERTE', { x: 0, y: -48, fs: 20, color: C_TRAMPA.rojoClaro, peso: 900 });

    // Billete 2 escapando a la derecha (lo que mandaste al estafador)
    const gEnv = grupoPapel(capas.frente, 500, 725);
    dibujarBillete(gEnv, { monto: '-$500', color: C_TRAMPA.oro, ancho: 130, alto: 66 });
    textoSvg(gEnv, 'YA VOLÓ', { x: 0, y: 58, fs: 20, color: C_TRAMPA.ambarClaro, peso: 900 });

    return { fondo, fx, gSaldo, txtSaldo, txtSub, gRev, gEnv };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const pIn = tramo(t, 0.05, 0.45, llegadaConPeso);
    const pGolpe = tramo(t, tBomba - 0.15, tBomba + 0.55, ease.out);
    const sacudida = t >= tBomba && t < tBomba + 0.4 ? Math.sin(t * 55) * 7 : 0;

    ponerGrupo(o.gSaldo, { x: 360 + sacudida, y: 585 + respirarSutil(t, 2.1, 4), s: 0.92 + 0.08 * pIn, op: 1 });
    const monto = Math.round(mezcla(-500, -1000, pGolpe));
    o.txtSaldo.textContent = monto === -1000 ? '-$1,000' : `-$${Math.abs(monto)}`;

    const pull = ease.inOut((t * 0.48) % 1);
    ponerGrupo(o.gRev, { x: mezcla(275, 178, pull), y: 432 - pull * 22, s: 0.94, r: -8 - pull * 6, op: 1 });
    ponerGrupo(o.gEnv, { x: mezcla(445, 542, pull), y: 735 + pull * 14, s: 0.94, r: 8 + pull * 10, op: 1 });

    const pFx = tramo(t, tBomba - 0.05, tBomba + 0.3);
    if (pFx > 0 && pFx < 1 && tBomba < duracion * 0.85) {
      o.fx.flash(pFx, { inicio: 0, duracion: 1, intensidad: 0.22, color: '#FF453A' });
    }
    o.fx.vigneta(0.35 + pGolpe * 0.18);
  },
});
