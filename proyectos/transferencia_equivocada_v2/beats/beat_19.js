// beat_19 — «ESCUDO 2: PRUEBA DEL DÓLAR» · Acto 5 (#B9F2D4).
// Moneda $1 cruza puente primero -> check verde -> paquete $500 cruza seguro al buzón propio.
import { ease, tramo, mezcla, objeto, crearAnillo, crearParticulas } from '@libreria/papel2d/index.js';
import { armarBeat, poblarDecorBeat, PAL } from '../utileria/buzonV2.js';
import { dibujarCelularApp, dibujarBuzonMetalico, dibujarSobreEfectivo, dibujarSelloImpacto } from '../utileria/componentesBuzon.js';

export const beat19 = armarBeat(19, {
  fxImpacto: true,
  camara: (_t, { tBomba, duracion }) => ({
    closeup: { tIni: tBomba - 0.14, tFin: duracion - 0.25, orig: [360, 565], zoom: 1.1, vuelta: true },
  }),
  construir({ capas }) {
    const decor = poblarDecorBeat(capas, { color: PAL.verde, x: 360, y: 565, radio: 225, semilla: 191 });
    const puente = objeto(
      capas.medio,
      `<svg viewBox="0 0 380 120" width="380" height="120" style="display:block">
         <path d="M20 96 Q190 12 360 96" fill="none" stroke="${PAL.verde}" stroke-width="8" stroke-dasharray="14 10" stroke-linecap="round"/>
         <polygon points="366,98 344,86 350,108" fill="${PAL.verde}"/>
       </svg>`,
      380, 120, { sombra: 0 }
    );
    const celular = dibujarCelularApp(capas.heroe, {
      titulo: 'PRUEBA $1', linea1: 'ENVIAR $1.00', linea2: 'CTA NUEVA', boton: 'PROBAR', colorBoton: PAL.verde,
    });
    const buzon = dibujarBuzonMetalico(capas.heroe, { colorCuerpo: PAL.verde, colorPuerta: '#16A34A', etiqueta: 'DESTINO' });
    const moneda = objeto(
      capas.heroe,
      `<svg viewBox="0 0 110 110" width="110" height="110" style="display:block;overflow:visible">
         <circle cx="55" cy="55" r="46" fill="${PAL.oroRealce}" stroke="${PAL.tinta}" stroke-width="6"/>
         <circle cx="55" cy="55" r="34" fill="none" stroke="${PAL.oro}" stroke-width="4" stroke-dasharray="8 6"/>
         <text x="55" y="68" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="36" fill="${PAL.tinta}">$1</text>
       </svg>`,
      110, 110, { sombra: 6, colorSombra: PAL.tinta }
    );
    const sobreGrande = dibujarSobreEfectivo(capas.heroe, { monto: '$500', colorSello: PAL.verde });
    const sello = dibujarSelloImpacto(capas.frente, { texto: 'CONFIRMADO', color: PAL.verde, ancho: 340 });
    const anillo = crearAnillo(capas.frente, { color: PAL.verde, grosor: 7 });
    const chispas = crearParticulas(capas.frente, 16, 'chispa', { colores: [PAL.verde, PAL.oroRealce, PAL.menta] });
    return { decor, puente, celular, buzon, moneda, sobreGrande, sello, anillo, chispas };
  },
  render(o, t, { palabra, tBomba }) {
    o.decor.actualizar(t, tBomba);
    const tLlego = palabra('llego', 0, 6.67);
    const qEnt = tramo(t, 0.08, 0.55, ease.out);
    const qMoneda = tramo(t, 1.4, tBomba + 0.4, ease.inOut);
    const qSello = tramo(t, tBomba + 0.1, tBomba + 0.55, ease.back);
    const qSobre = tramo(t, tBomba + 0.6, tLlego, ease.inOut);

    o.puente.poner({ x: 360, y: 475, s: qEnt, op: qEnt });
    o.celular.actualizar({ x: 190, y: 590 + Math.sin(t * 2.3) * 5, s: 0.7 * qEnt, r: -2.5, op: qEnt, escalaBoton: 1 });
    o.buzon.actualizar({ x: 520, y: 600 + Math.cos(t * 2.2) * 5, s: 0.78 * qEnt, r: 2, bandera: qSello });

    o.moneda.poner({
      x: mezcla(210, 505, qMoneda),
      y: mezcla(515, 535, qMoneda) - Math.sin(qMoneda * Math.PI) * 95,
      s: 0.85 * qEnt * (qMoneda > 0.96 ? 0.3 : 1),
      r: qMoneda * 360,
      op: qMoneda < 0.98 ? qEnt : 0,
    });
    o.sobreGrande.actualizar({
      x: mezcla(210, 500, qSobre),
      y: mezcla(535, 555, qSobre) - Math.sin(qSobre * Math.PI) * 85,
      s: mezcla(0.55, 0.74, qSobre),
      r: mezcla(-6, 4, qSobre),
      op: qSobre > 0.02 ? 1 : 0,
      billeteSal: 0.45,
    });
    o.sello.poner({
      x: 360,
      y: 725 + Math.sin(t * 2.8) * 3,
      s: mezcla(1.4, 0.9, qSello),
      r: -4,
      op: qSello,
    });
    o.anillo.poner(t, tBomba, { x: 520, y: 590, r0: 45, r1: 215, dur: 0.45, col: PAL.verde });
    o.chispas.poner(t, tBomba, { origen: { x: 520, y: 590 }, vel: [150, 360], ang: [0, Math.PI * 2], g: 450, vida: 0.68, giro: 340, semilla: 1919 });
  },
});
