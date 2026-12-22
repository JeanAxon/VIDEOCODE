// Beat 03: Cuenta original tachada con grieta falsa vs. desvío hacia cuenta fantasma en sombras.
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
  sombraPapel,
  dibujarBillete,
} from '../utileria/escenaTrampa.js';

export const beat03 = montarBeatPlanoSecuencia({
  numero: 3,
  anclas: ANCLAS,
  fondo: '#101222',
  titular: { texto: 'TE PIDEN OTRA CUENTA', palabraAcento: 'OTRA', colorAcento: C_TRAMPA.rojo },
  bomba: { texto: 'ESA PRISA ES ENGAÑO', fondo: C_TRAMPA.rojo, color: C_TRAMPA.blanco },
  construir({ capas, ctx }) {
    const fondo = poblarFondoTrampa(capas, 3, { semilla: 303 });
    const fx = crearFXPantalla(null, { ctx });

    // Cuenta A (supuestamente rota) arriba-izquierda
    const gCuentaA = grupoPapel(capas.heroe, 200, 485);
    sombraPapel(gCuentaA, -120, -72, 240, 144, 18, 7, 9);
    svgEl('rect', { x: -120, y: -72, width: 240, height: 144, rx: 18, fill: C_TRAMPA.chasis, stroke: C_TRAMPA.gris, 'stroke-width': 3 }, gCuentaA);
    svgEl('rect', { x: -94, y: -42, width: 46, height: 32, rx: 6, fill: C_TRAMPA.oro }, gCuentaA);
    textoSvg(gCuentaA, 'CUENTA A', { x: 24, y: -18, fs: 24, color: C_TRAMPA.grisClaro, peso: 900, fuente: FUENTE_MONO });
    textoSvg(gCuentaA, 'ORIGEN', { x: 0, y: 42, fs: 22, color: C_TRAMPA.gris, peso: 800 });
    const tachon = svgEl('g', { opacity: '0' }, gCuentaA);
    svgEl('line', { x1: -96, y1: -54, x2: 96, y2: 54, stroke: C_TRAMPA.rojo, 'stroke-width': 11, 'stroke-linecap': 'round' }, tachon);
    svgEl('line', { x1: 96, y1: -54, x2: -96, y2: 54, stroke: C_TRAMPA.rojo, 'stroke-width': 11, 'stroke-linecap': 'round' }, tachon);

    // Flecha de desvío roja en capa medio
    const gFlecha = grupoPapel(capas.medio, 360, 595);
    const ruta = svgEl('path', {
      d: 'M -120 -60 C 20 -60, -20 80, 120 80',
      fill: 'none',
      stroke: C_TRAMPA.rojo,
      'stroke-width': 9,
      'stroke-dasharray': '16 10',
      'stroke-linecap': 'round',
    }, gFlecha);

    // Cuenta B (anónima / estafador) abajo-derecha
    const gCuentaB = grupoPapel(capas.heroe, 505, 695);
    sombraPapel(gCuentaB, -132, -82, 264, 164, 20, 8, 10);
    svgEl('rect', { x: -132, y: -82, width: 264, height: 164, rx: 20, fill: '#2A1219', stroke: C_TRAMPA.rojo, 'stroke-width': 4 }, gCuentaB);
    // Silueta anónima
    svgEl('circle', { cx: -68, cy: -16, r: 22, fill: C_TRAMPA.rojoClaro, opacity: '0.85' }, gCuentaB);
    svgEl('path', { d: 'M -100 42 C -100 12, -36 12, -36 42 Z', fill: C_TRAMPA.rojoClaro, opacity: '0.85' }, gCuentaB);
    textoSvg(gCuentaB, 'OTRA', { x: 42, y: -12, fs: 28, color: C_TRAMPA.blanco, peso: 900 });
    textoSvg(gCuentaB, 'CUENTA', { x: 42, y: 24, fs: 28, color: C_TRAMPA.rojoClaro, peso: 900 });

    // Billete deslizándose por el desvío en capa frente
    const gBillete = grupoPapel(capas.frente, 240, 530);
    dibujarBillete(gBillete, { monto: '$500', color: C_TRAMPA.ambar, ancho: 118, alto: 60 });

    return { fondo, fx, gCuentaA, tachon, ruta, gCuentaB, gBillete };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const pA = tramo(t, 0.08, 0.55, llegadaConPeso);
    const pTach = tramo(t, 0.7, 1.15, ease.back);
    const pB = tramo(t, tBomba - 0.3, tBomba + 0.25, ease.back);

    ponerGrupo(o.gCuentaA, { x: 200, y: 480 + respirarSutil(t, 2.3, 4), s: 0.92 + 0.08 * pA, r: -3, op: 1 });
    o.tachon.setAttribute('opacity', pTach.toFixed(3));
    ponerGrupo(o.gCuentaB, { x: 495, y: 695 + respirarSutil(t, 2.0, 5), s: 0.85 + 0.15 * pB, r: 2.5, op: 0.35 + 0.65 * pB });

    o.ruta.setAttribute('stroke-dashoffset', (-t * 70).toFixed(1));
    const uBill = (t * 0.45) % 1;
    const bx = mezcla(225, 480, ease.inOut(uBill));
    const by = mezcla(515, 675, ease.inOut(uBill)) - Math.sin(uBill * Math.PI) * 42;
    ponerGrupo(o.gBillete, { x: bx, y: by, s: 0.88 + Math.sin(uBill * Math.PI) * 0.12, r: Math.sin(uBill * Math.PI * 2) * 10, op: 1 });

    const pFx = tramo(t, tBomba - 0.05, tBomba + 0.28);
    if (pFx > 0 && pFx < 1 && tBomba < duracion * 0.85) {
      o.fx.lineasImpacto(pFx, { color: C_TRAMPA.rojo });
    }
  },
});
