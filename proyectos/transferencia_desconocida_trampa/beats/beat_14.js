// Beat 14: El banco devuelve el depósito directo al origen real y levanta un escudo oficial sobre ti.
import { tramo, ease, llegadaConPeso, respirarSutil, mezcla } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_TRAMPA,
  montarBeatPlanoSecuencia,
  poblarFondoTrampa,
  grupoPapel,
  ponerGrupo,
  svgEl,
  dibujarBovedaBanco,
  dibujarBillete,
  dibujarEscudoProteccion,
} from '../utileria/escenaTrampa.js';

export const beat14 = montarBeatPlanoSecuencia({
  numero: 14,
  anclas: ANCLAS,
  fondo: '#081B18',
  titular: { texto: 'DEVOLUCIÓN AL ORIGEN REAL', palabraAcento: 'ORIGEN', colorAcento: C_TRAMPA.verde },
  bomba: { texto: 'QUEDAS RESPALDADO', fondo: C_TRAMPA.verde, color: C_TRAMPA.negro },
  construir({ capas }) {
    const fondo = poblarFondoTrampa(capas, 14, { semilla: 1414 });

    // Riel oficial verde en medio
    const gRiel = grupoPapel(capas.medio, 360, 565);
    const ruta = svgEl('line', { x1: -175, y1: 0, x2: 175, y2: 0, stroke: C_TRAMPA.verde, 'stroke-width': 10, 'stroke-dasharray': '16 10', 'stroke-linecap': 'round' }, gRiel);

    const gOrigen = grupoPapel(capas.heroe, 175, 565);
    dibujarBovedaBanco(gOrigen, { etiqueta: 'ORIGEN REAL', color: C_TRAMPA.cian, escala: 0.88 });

    const gTu = grupoPapel(capas.heroe, 545, 565);
    dibujarBovedaBanco(gTu, { etiqueta: 'TU CUENTA', color: C_TRAMPA.verde, escala: 0.88 });

    const gEscudo = grupoPapel(capas.frente, 545, 722);
    dibujarEscudoProteccion(gEscudo, { color: C_TRAMPA.verde, texto: 'CHECK', escala: 0.62 });

    const gBillete = grupoPapel(capas.frente, 360, 515);
    dibujarBillete(gBillete, { monto: '$500', color: C_TRAMPA.verde, ancho: 112, alto: 56 });

    return { fondo, ruta, gOrigen, gTu, gEscudo, gBillete };
  },
  render(o, t, { tBomba }) {
    o.fondo.actualizar(t);
    const pIn = tramo(t, 0.05, 0.45, llegadaConPeso);
    const pEsc = tramo(t, tBomba - 0.15, tBomba + 0.3, ease.back);
    const resp = respirarSutil(t, 2.3, 4);

    ponerGrupo(o.gOrigen, { x: 175, y: 565 + resp, s: 0.92 + 0.08 * pIn, op: 1 });
    ponerGrupo(o.gTu, { x: 545, y: 565 - resp, s: 0.92 + 0.08 * pIn, op: 1 });
    ponerGrupo(o.gEscudo, { x: 545, y: 722 + Math.sin(t * 2.5) * 5, s: 0.65 + 0.35 * pEsc, op: 0.25 + 0.75 * pEsc });

    o.ruta.setAttribute('stroke-dashoffset', (t * 68).toFixed(1));
    const u = ease.inOut((t * 0.45) % 1);
    ponerGrupo(o.gBillete, { x: mezcla(510, 210, u), y: 495 - Math.sin(u * Math.PI) * 55, s: 0.94, r: -Math.sin(u * Math.PI) * 8, op: 1 });
  },
});
