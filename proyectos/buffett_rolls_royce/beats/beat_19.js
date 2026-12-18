// Beat 19 — «PRUEBA DE 10 SEGUNDOS» · Acto 5 (Herramienta práctica para guardar).
// Dos botones: ¿VER RICO? vs ¿AYUDARME A SERLO? + temporizador Flip Solari de 10 s.
import {
  ease, tramo, mezcla, componerBeatPapel2D, crearAnillo, objeto,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, transicionBeatRevelado, poblarFondoRevelado, crearPlacaCifra,
} from '../utileria/revelado.js';

export const beat19 = componerBeatPapel2D({
  numero: 19,
  anclas: ANCLAS,
  fondo: PALETA.turquesa,
  titular: { texto: 'PRUEBA DE 10 SEGUNDOS', palabraAcento: '10 SEGUNDOS', colorAcento: PALETA.azulOscuro },
  bomba: { texto: 'PRUEBA', fondo: PALETA.azulOscuro, color: '#FFFFFF', fs: 62 },
  transicion: transicionBeatRevelado(19),
  camara: (t, { tBomba }) => ({
    zoom: [1.0, 1.06],
    punch: [{ t: tBomba, amp: 0.08 }],
  }),
  construir({ capas, ctx }) {
    const fondoVivo = poblarFondoRevelado(capas, {
      semilla: 199,
      etiquetaEscena: 'GUARDA ESTA PRUEBA',
    });
    const medio = capas.medio, heroe = capas.heroe, frente = capas.frente;

    const flip = crearPlacaCifra(frente, { texto: '10 s', fs: 48, fondo: PALETA.tinta, color: PALETA.amarillo, relleno: '8px 24px 10px' });

    // Dos botones con iconos SVG (cruz y check, sin emojis)
    const btnVer = objeto(heroe, `
      <svg width="460" height="106" viewBox="0 0 460 106" style="overflow:visible">
        <rect x="6" y="6" width="448" height="94" rx="16" fill="${PALETA.crema}" stroke="${PALETA.tinta}" stroke-width="5"/>
        <circle cx="58" cy="53" r="24" fill="${PALETA.rojo}" stroke="${PALETA.tinta}" stroke-width="4"/>
        <line x1="48" y1="43" x2="68" y2="63" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>
        <line x1="68" y1="43" x2="48" y2="63" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>
        <text x="258" y="62" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="30" fill="${PALETA.tinta}">¿ME HACE VER RICO?</text>
      </svg>
    `, 460, 106, { sombra: 6 });

    const btnSer = objeto(heroe, `
      <svg width="480" height="114" viewBox="0 0 480 114" style="overflow:visible">
        <rect x="6" y="6" width="468" height="102" rx="16" fill="${PALETA.verde}" stroke="${PALETA.tinta}" stroke-width="5"/>
        <circle cx="60" cy="57" r="25" fill="${PALETA.oro}" stroke="${PALETA.tinta}" stroke-width="4"/>
        <polyline points="48,57 57,67 74,47" fill="none" stroke="${PALETA.tinta}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="272" y="66" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="28" fill="#FFFFFF">¿ME AYUDA A SERLO?</text>
      </svg>
    `, 480, 114, { sombra: 7 });

    const anillo = crearAnillo(heroe, { color: PALETA.verde, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });

    return { fondoVivo, flip, btnVer, btnSer, anillo, fx };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondoVivo.actualizar(t);

    const qIn = tramo(t, 0.05, 0.4, ease.back);
    const seg = Math.max(1, 10 - Math.floor(tramo(t, 0.2, duracion - 0.5) * 9.99));
    o.flip.poner({ texto: `${String(seg).padStart(2, '0')} s`, x: 360, y: 455, s: mezcla(0.6, 1.0, qIn), op: qIn });

    const q1 = tramo(t, duracion * 0.35, duracion * 0.55, ease.back);
    o.btnVer.poner({
      x: 360,
      y: 585,
      s: mezcla(0.6, 0.94, q1),
      op: 0.78 * q1,
    });

    const q2 = tramo(t, duracion * 0.58, duracion * 0.78, ease.back);
    o.btnSer.poner({
      x: 360,
      y: 725 + Math.sin(t * 2.8) * 4,
      s: mezcla(0.6, 1.04, q2),
      op: q2,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 455, r0: 40, r1: 190, dur: 0.35, col: PALETA.azulOscuro });
    if (t >= duracion * 0.6 && t <= duracion * 0.75) {
      o.fx.flash(tramo(t, duracion * 0.6, duracion * 0.72), { intensidad: 0.35, color: PALETA.verde });
    }
  },
});
