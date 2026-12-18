// beat_04 — «SOLO ÉL TIENE LA LLAVE» · Acto 1.
// Insignia BANCO CARTERO entrega el sobre y se aparta; dueño a la derecha aparece con llave dorada fuera de alcance.
import { ease, tramo, mezcla, objeto, crearAnillo, crearRayas } from '@libreria/papel2d/index.js';
import { armarBeat, poblarDecorBeat, PAL } from '../utileria/buzonV2.js';
import { dibujarBuzonMetalico, dibujarLlaveDorada, dibujarSobreEfectivo } from '../utileria/componentesBuzon.js';

export const beat04 = armarBeat(4, {
  fxImpacto: true,
  camara: (_t, { tBomba, duracion }) => ({
    closeup: { tIni: tBomba - 0.15, tFin: duracion - 0.2, orig: [455, 560], zoom: 1.1, vuelta: true },
  }),
  construir({ capas }) {
    const decor = poblarDecorBeat(capas, { color: PAL.oro, x: 390, y: 565, radio: 220, semilla: 44 });
    const cartero = objeto(
      capas.medio,
      `<svg viewBox="0 0 210 150" width="210" height="150" style="display:block;overflow:visible">
         <rect x="14" y="42" width="182" height="84" rx="18" fill="${PAL.azul}" stroke="${PAL.tinta}" stroke-width="5.5"/>
         <path d="M14 58 C14 20, 196 20, 196 58 Z" fill="${PAL.azulClaro}" stroke="${PAL.tinta}" stroke-width="5.5"/>
         <text x="105" y="102" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="24" fill="${PAL.blanco}">CARTERO</text>
       </svg>`,
      210, 150, { sombra: 6, colorSombra: PAL.tinta }
    );
    const sobre = dibujarSobreEfectivo(capas.heroe, { monto: '$500', colorSello: PAL.azul });
    const buzon = dibujarBuzonMetalico(capas.heroe, { colorCuerpo: PAL.acero, colorPuerta: '#334155', etiqueta: 'SELLADO' });
    const dueno = objeto(
      capas.heroe,
      `<svg viewBox="0 0 180 210" width="180" height="210" style="display:block;overflow:visible">
         <circle cx="90" cy="58" r="36" fill="${PAL.oroRealce}" stroke="${PAL.tinta}" stroke-width="5.5"/>
         <path d="M36 188 C36 122, 144 122, 144 188 Z" fill="${PAL.ambar}" stroke="${PAL.tinta}" stroke-width="5.5"/>
         <rect x="28" y="156" width="124" height="36" rx="10" fill="${PAL.tinta}"/>
         <text x="90" y="182" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="22" fill="${PAL.blanco}">DUEÑO</text>
       </svg>`,
      180, 210, { sombra: 7, colorSombra: PAL.tinta }
    );
    const llave = dibujarLlaveDorada(capas.frente, { color: PAL.oroRealce });
    const anillo = crearAnillo(capas.frente, { color: PAL.oroRealce, grosor: 7 });
    const rayas = crearRayas(capas.frente, { cantidad: 10, color: PAL.oro, grosor: 5 });
    return { decor, cartero, sobre, buzon, dueno, llave, anillo, rayas };
  },
  render(o, t, { palabra, tBomba }) {
    o.decor.actualizar(t, tBomba);
    const tSobre = palabra('sobre', 0, 2.17);
    const tPero = palabra('pero', 0, 2.79);
    const qEntrega = tramo(t, 0.25, tSobre + 0.15, ease.inOut);
    const qCarteroSale = tramo(t, tPero - 0.1, tPero + 0.65, ease.inOut);
    const qDueno = tramo(t, tBomba - 0.35, tBomba + 0.1, ease.back);
    const qLlave = tramo(t, tBomba - 0.1, tBomba + 0.3, ease.back);

    o.cartero.poner({
      x: mezcla(210, 140, qCarteroSale),
      y: 470 + Math.sin(t * 2.5) * 6,
      s: mezcla(0.9, 0.68, qCarteroSale),
      r: -5 + Math.sin(t * 2) * 2,
      op: 1 - qCarteroSale * 0.65,
    });
    o.sobre.actualizar({
      x: mezcla(210, 395, qEntrega),
      y: mezcla(510, 585, qEntrega) - Math.sin(qEntrega * Math.PI) * 80,
      s: mezcla(0.62, 0.22, tramo(t, tSobre - 0.2, tSobre + 0.2, ease.in)),
      r: mezcla(-8, 10, qEntrega),
      op: t < tSobre + 0.25 ? 1 - tramo(t, tSobre - 0.1, tSobre + 0.22, ease.in) : 0,
      billeteSal: 0.35,
    });
    o.buzon.actualizar({
      x: mezcla(395, 290, qDueno),
      y: 605 + Math.cos(t * 2.2) * 5,
      s: 0.82,
      r: Math.sin(t * 1.9) * 1.4,
      candado: 1,
      bandera: 1,
    });
    o.dueno.poner({
      x: mezcla(640, 505, qDueno),
      y: 590 + Math.sin(t * 2.4 + 1) * 5,
      s: 0.9 * qDueno,
      r: 3 * (1 - qDueno),
      op: qDueno,
    });
    o.llave.poner({
      x: 495,
      y: 465 + Math.sin(t * 4.2) * 7,
      s: 0.88 * qLlave,
      r: -18 + Math.sin(t * 5) * 10,
      op: qLlave,
    });
    o.anillo.poner(t, tBomba, { x: 495, y: 465, r0: 45, r1: 185, dur: 0.45, col: PAL.oroRealce });
    o.rayas.poner(t, tBomba - 0.02, { x: 495, y: 465, r0: 50, r1: 175, largo: 34, dur: 0.35, modo: 'explosion', col: PAL.oro });
  },
});
