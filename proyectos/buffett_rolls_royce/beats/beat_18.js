// Beat 18 — «EL TIEMPO PREMIA» · Acto 5 (Curiosidad atemporal).
// Línea de tiempo 17 → 50 → 96 años; la curva se dispara después del 50;
// lazo negro discreto en el 96 (sin fecha, tono respetuoso).
import {
  ease, tramo, mezcla, componerBeatPapel2D, crearAnillo, objeto,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, transicionBeatRevelado, poblarFondoRevelado, crearPlacaCifra,
} from '../utileria/revelado.js';

export const beat18 = componerBeatPapel2D({
  numero: 18,
  anclas: ANCLAS,
  fondo: PALETA.turquesa,
  titular: { texto: 'EL TIEMPO PREMIA', palabraAcento: 'PREMIA', colorAcento: PALETA.verde },
  bomba: { texto: 'CINCUENTA', fondo: PALETA.amarillo, color: PALETA.tinta, fs: 58 },
  transicion: transicionBeatRevelado(18),
  camara: (t, { tBomba }) => ({
    zoom: [1.0, 1.06],
    punch: [{ t: tBomba, amp: 0.07 }],
  }),
  construir({ capas }) {
    const fondoVivo = poblarFondoRevelado(capas, {
      semilla: 188,
      etiquetaEscena: 'LÍNEA DE TIEMPO',
    });
    const medio = capas.medio, heroe = capas.heroe, frente = capas.frente;

    const lineaTiempo = objeto(heroe, `
      <svg width="560" height="310" viewBox="0 0 560 310" style="overflow:visible">
        <rect x="10" y="10" width="540" height="290" rx="18" fill="${PALETA.crema}" stroke="${PALETA.tinta}" stroke-width="5"/>
        <!-- Eje temporal -->
        <line x1="60" y1="242" x2="500" y2="242" stroke="${PALETA.tinta}" stroke-width="5" stroke-linecap="round"/>
        <!-- Curva que despega tras los 50 -->
        <path class="curva-vida" d="M60 236 L250 218 Q360 198 488 58"
          fill="none" stroke="${PALETA.verde}" stroke-width="9" stroke-linecap="round" stroke-dasharray="580" stroke-dashoffset="580"/>
        <!-- Nodos 17, 50, 96 -->
        <circle cx="68" cy="242" r="14" fill="${PALETA.azulOscuro}" stroke="${PALETA.tinta}" stroke-width="4"/>
        <text x="68" y="280" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="26" fill="${PALETA.tinta}">17</text>

        <circle cx="250" cy="242" r="16" fill="${PALETA.oro}" stroke="${PALETA.tinta}" stroke-width="4"/>
        <text x="250" y="280" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="28" fill="${PALETA.tinta}">50</text>

        <circle cx="488" cy="242" r="14" fill="${PALETA.tinta}"/>
        <text x="488" y="280" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="26" fill="${PALETA.tinta}">96</text>
        <!-- Lazo negro discreto en el 96 -->
        <path d="M478 204 C478 188 498 188 498 204 L488 220 L478 204 M488 220 L476 232 M488 220 L500 232"
          fill="none" stroke="${PALETA.tinta}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    `, 560, 310, { sombra: 7 });

    const curva = lineaTiempo.el.querySelector('.curva-vida');

    const etq = crearPlacaCifra(frente, {
      texto: 'CASI TODO, DESPUÉS DE LOS 50',
      fondo: PALETA.oro,
      color: PALETA.tinta,
      fs: 28,
      relleno: '6px 16px 8px',
    });

    const anillo = crearAnillo(heroe, { color: PALETA.oro, grosor: 7 });

    return { fondoVivo, lineaTiempo, curva, etq, anillo };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondoVivo.actualizar(t);

    const qIn = tramo(t, 0.05, 0.4, ease.out);
    o.lineaTiempo.poner({ x: 360, y: 565, s: mezcla(0.75, 1.0, qIn), op: qIn });

    const qC = tramo(t, 0.45, duracion * 0.82, ease.inOut);
    if (o.curva) o.curva.setAttribute('stroke-dashoffset', String(Math.round(580 * (1 - qC))));

    const qE = tramo(t, tBomba - 0.05, tBomba + 0.3, ease.back);
    o.etq.poner({ x: 360, y: 765 + Math.sin(t * 2.3) * 3, s: mezcla(0.6, 1.0, qE), op: qE });

    o.anillo.poner(t, tBomba, { x: 250, y: 635, r0: 30, r1: 180, dur: 0.35, col: PALETA.oro });
  },
});
