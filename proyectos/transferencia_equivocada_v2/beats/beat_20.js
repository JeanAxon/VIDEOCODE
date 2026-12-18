// beat_20 — «ESCUDO 3: CONTACTOS Y QR» · Acto 6 (#C2EAFF).
// Teclado de 20 dígitos tachado a la izquierda -> escáner QR con láser verde animado a la derecha.
import { ease, tramo, mezcla, objeto, crearAnillo, crearParticulas } from '@libreria/papel2d/index.js';
import { armarBeat, poblarDecorBeat, PAL } from '../utileria/buzonV2.js';
import { dibujarEscanerQR, dibujarSelloImpacto } from '../utileria/componentesBuzon.js';

export const beat20 = armarBeat(20, {
  fxImpacto: true,
  camara: (_t, { tBomba, duracion }) => ({
    closeup: { tIni: tBomba - 0.14, tFin: duracion - 0.25, orig: [445, 575], zoom: 1.12, vuelta: true },
  }),
  construir({ capas }) {
    const decor = poblarDecorBeat(capas, { color: PAL.verde, x: 360, y: 575, radio: 225, semilla: 201 });
    const teclado = objeto(
      capas.medio,
      `<svg viewBox="0 0 220 260" width="220" height="260" style="display:block;overflow:visible">
         <rect x="10" y="10" width="200" height="240" rx="18" fill="${PAL.papel}" stroke="${PAL.tinta}" stroke-width="5.5"/>
         <rect x="26" y="28" width="168" height="44" rx="8" fill="${PAL.tinta}"/>
         <text x="110" y="58" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="22" fill="${PAL.rojo}">20 DÍGITOS</text>
         <rect x="28" y="90" width="44" height="36" rx="7" fill="${PAL.azulClaro}" stroke="${PAL.tinta}" stroke-width="3"/>
         <rect x="88" y="90" width="44" height="36" rx="7" fill="${PAL.azulClaro}" stroke="${PAL.tinta}" stroke-width="3"/>
         <rect x="148" y="90" width="44" height="36" rx="7" fill="${PAL.azulClaro}" stroke="${PAL.tinta}" stroke-width="3"/>
         <rect x="28" y="142" width="44" height="36" rx="7" fill="${PAL.azulClaro}" stroke="${PAL.tinta}" stroke-width="3"/>
         <rect x="88" y="142" width="44" height="36" rx="7" fill="${PAL.azulClaro}" stroke="${PAL.tinta}" stroke-width="3"/>
         <rect x="148" y="142" width="44" height="36" rx="7" fill="${PAL.azulClaro}" stroke="${PAL.tinta}" stroke-width="3"/>
         <path class="x-roja" d="M36 46 L184 214 M184 46 L36 214" stroke="${PAL.rojo}" stroke-width="14" stroke-linecap="round" opacity="0"/>
       </svg>`,
      220, 260, { sombra: 6, colorSombra: PAL.tinta }
    );
    const elX = teclado.el.querySelector('.x-roja');
    const escaner = dibujarEscanerQR(capas.heroe, { colorMarco: PAL.verde });
    const sello = dibujarSelloImpacto(capas.frente, { texto: 'VERIFICADO', color: PAL.verde, ancho: 330 });
    const anillo = crearAnillo(capas.frente, { color: PAL.verde, grosor: 8 });
    const chispas = crearParticulas(capas.frente, 16, 'chispa', { colores: [PAL.verde, PAL.oroRealce, PAL.azul] });
    return { decor, teclado, elX, escaner, sello, anillo, chispas };
  },
  render(o, t, { palabra, tBomba }) {
    o.decor.actualizar(t, tBomba);
    const tGuarda = palabra('guarda', 0, 2.71);
    const qEnt = tramo(t, 0.08, 0.55, ease.out);
    const qX = tramo(t, 1.0, 1.8, ease.out);
    const qQR = tramo(t, tGuarda - 0.2, tBomba + 0.15, ease.back);

    if (o.elX) o.elX.setAttribute('opacity', qX.toFixed(2));
    o.teclado.poner({
      x: mezcla(320, 195, qQR),
      y: 575 + Math.sin(t * 2.3) * 5,
      s: mezcla(0.95, 0.78, qQR) * qEnt,
      r: -3,
      op: (1 - qQR * 0.25) * qEnt,
    });
    o.escaner.actualizar({
      x: mezcla(600, 465, qQR),
      y: 575 + Math.cos(t * 2.2) * 5,
      s: 0.95 * qQR,
      r: 2,
      op: qQR,
      faseLaser: t * 5.2,
    });
    o.sello.poner({
      x: 465,
      y: 725 + Math.sin(t * 3) * 3,
      s: mezcla(1.4, 0.88, tramo(t, tBomba, tBomba + 0.35, ease.back)),
      r: -5,
      op: tramo(t, tBomba, tBomba + 0.35, ease.back),
    });
    o.anillo.poner(t, tBomba, { x: 465, y: 575, r0: 55, r1: 235, dur: 0.45, col: PAL.verde });
    o.chispas.poner(t, tBomba, { origen: { x: 465, y: 575 }, vel: [160, 380], ang: [0, Math.PI * 2], g: 460, vida: 0.68, giro: 340, semilla: 2020 });
  },
});
