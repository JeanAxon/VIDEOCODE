// Beat 01: Teléfono con abono +$500 desde Frame 0 + anzuelo metálico enganchando tu billetera en tBomba.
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
  dibujarSmartphone,
  dibujarBillete,
  sombraPapel,
} from '../utileria/escenaTrampa.js';

export const beat01 = montarBeatPlanoSecuencia({
  numero: 1,
  anclas: ANCLAS,
  fondo: C_TRAMPA.nocheFondo,
  titular: { texto: 'DINERO DE UN DESCONOCIDO', palabraAcento: 'DESCONOCIDO', colorAcento: C_TRAMPA.verde },
  bomba: { texto: 'PUEDES PERDER TU PLATA', fondo: C_TRAMPA.rojo, color: C_TRAMPA.blanco },
  construir({ capas, ctx }) {
    const fondo = poblarFondoTrampa(capas, 1, { semilla: 101 });
    const fx = crearFXPantalla(null, { ctx });

    // Superficie de escritorio en capa medio
    const gMesa = grupoPapel(capas.medio, 360, 795);
    svgEl('rect', { x: -340, y: 0, width: 680, height: 18, rx: 9, fill: C_TRAMPA.chasisLuz, opacity: '0.7' }, gMesa);

    // Smartphone visible desde t = 0 (Frame 0 legible al 100%)
    const gCel = grupoPapel(capas.heroe, 330, 585);
    const cel = dibujarSmartphone(gCel, { tituloApp: 'ALERTA BANCO', ancho: 256, alto: 430 });

    // Notificación de abono +$500 dentro del teléfono
    const gNotif = svgEl('g', { transform: 'translate(0, -68)' }, cel.pantalla);
    svgEl('rect', { x: -102, y: -44, width: 204, height: 88, rx: 16, fill: '#123A24', stroke: C_TRAMPA.verde, 'stroke-width': 3 }, gNotif);
    textoSvg(gNotif, '+$500', { x: 0, y: 6, fs: 44, color: C_TRAMPA.verdeClaro, peso: 900, fuente: FUENTE_MONO });
    textoSvg(gNotif, 'RECIBIDO', { x: 0, y: 32, fs: 18, color: C_TRAMPA.blanco, peso: 800, fuente: FUENTE_MONO });

    // Billete cebo saliendo del teléfono
    const gBillete = svgEl('g', { transform: 'translate(0, 74)' }, cel.pantalla);
    dibujarBillete(gBillete, { monto: '$500', color: C_TRAMPA.verde, ancho: 146, alto: 74 });

    // Billetera propia a la derecha (victima del anzuelo)
    const gCartera = grupoPapel(capas.heroe, 540, 675);
    sombraPapel(gCartera, -68, -48, 136, 96, 16, 6, 8);
    svgEl('rect', { x: -68, y: -48, width: 136, height: 96, rx: 16, fill: '#7C4A2D', stroke: C_TRAMPA.tinta, 'stroke-width': 4 }, gCartera);
    svgEl('rect', { x: 16, y: -16, width: 54, height: 32, rx: 8, fill: '#5B341E', stroke: C_TRAMPA.tinta, 'stroke-width': 3 }, gCartera);
    svgEl('circle', { cx: 34, cy: 0, r: 6, fill: C_TRAMPA.oro }, gCartera);
    textoSvg(gCartera, 'TUYO', { x: -18, y: 10, fs: 22, color: C_TRAMPA.papel, peso: 900 });

    // Anzuelo metálico descendiendo desde arriba en capa frente
    const gAnzuelo = grupoPapel(capas.frente, 540, 320);
    svgEl('line', { x1: 0, y1: -260, x2: 0, y2: 18, stroke: C_TRAMPA.grisClaro, 'stroke-width': 4, 'stroke-dasharray': '8 6' }, gAnzuelo);
    svgEl('path', {
      d: 'M 0 18 L 0 64 C 0 92 -38 92 -38 62 C -38 46 -22 40 -14 48',
      fill: 'none',
      stroke: C_TRAMPA.rojo,
      'stroke-width': 9,
      'stroke-linecap': 'round',
    }, gAnzuelo);
    svgEl('polygon', { points: '-14,48 -28,44 -20,58', fill: C_TRAMPA.rojo }, gAnzuelo);

    return { fondo, fx, gCel, gNotif, gBillete, gCartera, gAnzuelo };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondo.actualizar(t);
    const resp = respirarSutil(t, 2.2, 1);

    // Fase A: teléfono ya visible en t=0 (escala 1) con pulso de notificación
    const pNotif = tramo(t, 0.12, 0.55, ease.back);
    ponerGrupo(o.gCel, { x: 295, y: 585 + resp * 5, s: 1.0, r: Math.sin(t * 1.8) * 1.4, op: 1 });
    o.gNotif.setAttribute('transform', `translate(0, -68) scale(${(0.92 + 0.08 * pNotif + Math.sin(t * 5) * 0.025).toFixed(3)})`);
    o.gBillete.setAttribute('transform', `translate(0, ${(74 + Math.sin(t * 3.2) * 8).toFixed(1)}) rotate(${(Math.sin(t * 2.4) * 3).toFixed(1)})`);

    // Fase B (tBomba): anzuelo desciende y engancha tu billetera hacia arriba
    const pBaja = tramo(t, tBomba - 0.35, tBomba + 0.15, ease.inOut);
    const pJala = tramo(t, tBomba + 0.15, Math.min(duracion - 0.3, tBomba + 1.4), ease.out);
    const yAnzuelo = mezcla(230, 560, pBaja) - pJala * 110;
    const yCartera = 675 - pJala * 110 + Math.sin(t * 4) * 4;
    ponerGrupo(o.gAnzuelo, { x: 540, y: yAnzuelo, s: 1, r: Math.sin(t * 3.5) * 4, op: 0.25 + pBaja * 0.75 });
    ponerGrupo(o.gCartera, { x: 540, y: yCartera, s: 1 + pJala * 0.04, r: -pJala * 14 + Math.sin(t * 3.5) * 3, op: 1 });

    // Fase C: pulso cinematográfico controlado en tBomba (sin lavar el 92%)
    const pFx = tramo(t, tBomba - 0.05, tBomba + 0.32);
    if (pFx > 0 && pFx < 1 && tBomba < duracion * 0.85) {
      o.fx.flash(pFx, { inicio: 0, duracion: 1, intensidad: 0.18, color: '#FF453A' });
    }
    o.fx.vigneta(0.32 + pJala * 0.16);
  },
});
