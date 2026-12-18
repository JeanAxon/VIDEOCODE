// beat_12 — «UN DÍGITO ENFRÍA EL RASTRO» · Acto 3 (#BFD9FF).
// Sobres huyen dejando rastro frío; abajo cadena gigante de dígitos bancarios con 1 dígito rojo erróneo.
import { ease, tramo, mezcla, objeto, crearAnillo, crearParticulas } from '@libreria/papel2d/index.js';
import { armarBeat, poblarDecorBeat, PAL, FUENTE_MONO } from '../utileria/buzonV2.js';
import { dibujarSobreEfectivo, dibujarCronometro } from '../utileria/componentesBuzon.js';

export const beat12 = armarBeat(12, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara: (_t, { tBomba, duracion }) => ({
    closeup: { tIni: tBomba - 0.14, tFin: duracion - 0.25, orig: [360, 620], zoom: 1.12, vuelta: true },
  }),
  construir({ capas }) {
    const decor = poblarDecorBeat(capas, { color: PAL.ambar, x: 360, y: 575, radio: 225, semilla: 121 });
    const crono = dibujarCronometro(capas.medio, { texto: 'HORAS', color: PAL.azul });
    const sobre1 = dibujarSobreEfectivo(capas.heroe, { monto: '$500', colorSello: PAL.azul });
    const sobre2 = dibujarSobreEfectivo(capas.heroe, { monto: '$200', colorSello: PAL.ambar });
    const digitos = objeto(
      capas.heroe,
      `<svg viewBox="0 0 560 116" width="560" height="116" style="display:block;overflow:visible">
         <rect x="8" y="8" width="544" height="100" rx="20" fill="${PAL.tinta}" stroke="${PAL.papel}" stroke-width="4"/>
         <text x="115" y="72" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="800" font-size="40" fill="${PAL.blanco}">4920</text>
         <text x="250" y="72" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="800" font-size="40" fill="${PAL.blanco}">881</text>
         <rect x="304" y="22" width="60" height="72" rx="12" fill="${PAL.rojo}" stroke="${PAL.oroRealce}" stroke-width="4"/>
         <text x="334" y="72" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="800" font-size="42" fill="${PAL.blanco}">7</text>
         <text x="455" y="72" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="800" font-size="40" fill="${PAL.blanco}">3014</text>
       </svg>`,
      560, 116, { sombra: 8, colorSombra: PAL.tinta }
    );
    const anillo = crearAnillo(capas.frente, { color: PAL.rojo, grosor: 7 });
    const chispas = crearParticulas(capas.frente, 16, 'chispa', { colores: [PAL.rojo, PAL.oroRealce, PAL.hielo] });
    return { decor, crono, sobre1, sobre2, digitos, anillo, chispas };
  },
  render(o, t, { palabra, tBomba }) {
    o.decor.actualizar(t, tBomba);
    const tDigito = palabra('digito', 0, 4.87);
    const qEnt = tramo(t, 0.1, 0.55, ease.out);
    const qEscapa = tramo(t, 1.4, tBomba + 0.5, ease.inOut);
    const qDig = tramo(t, tDigito - 0.15, tDigito + 0.35, ease.back);

    o.crono.actualizar({ x: 220, y: 465 + Math.sin(t * 2.4) * 4, s: 0.72 * qEnt, anguloAguja: t * 210 });
    o.sobre1.actualizar({
      x: mezcla(380, 540, qEscapa),
      y: 455 + Math.sin(t * 3) * 6,
      s: mezcla(0.68, 0.45, qEscapa),
      r: 8,
      op: (1 - qEscapa * 0.65) * qEnt,
      billeteSal: 0.3,
    });
    o.sobre2.actualizar({
      x: mezcla(380, 185, qEscapa),
      y: 525 + Math.cos(t * 3) * 6,
      s: mezcla(0.62, 0.42, qEscapa),
      r: -10,
      op: (1 - qEscapa * 0.65) * qEnt,
      billeteSal: 0.3,
    });
    o.digitos.poner({
      x: 360,
      y: 660 + Math.sin(t * 2.2) * 4,
      s: mezcla(0.84, 0.98, qDig),
      r: Math.sin(t * 1.9) * 1.1,
      op: 0.3 + qDig * 0.7,
    });
    o.anillo.poner(t, tBomba, { x: 360, y: 660, r0: 60, r1: 245, dur: 0.44, col: PAL.rojo });
    o.chispas.poner(t, tBomba, { origen: { x: 390, y: 660 }, vel: [160, 380], ang: [0, Math.PI * 2], g: 480, vida: 0.68, giro: 360, semilla: 1212 });
  },
});
