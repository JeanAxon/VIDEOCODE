// Beat 14 — «HÁBITO 3: MIDE» · Acto 4 (Hábito 3).
// Lápiz anotando qué entra y qué sale en la libreta, lupa barriendo y sello MEDIDO.
import {
  ease, tramo, mezcla, componerBeatPapel2D, crearAnillo, objeto,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, transicionBeatRevelado, poblarFondoRevelado,
  crearIconoHabito, crearSelloTexto, crearPlacaCifra,
} from '../utileria/revelado.js';

export const beat14 = componerBeatPapel2D({
  numero: 14,
  anclas: ANCLAS,
  fondo: PALETA.azulClaro,
  titular: { texto: 'HÁBITO 3: MIDE', palabraAcento: 'MIDE', colorAcento: PALETA.azulOscuro },
  bomba: { texto: 'MIDES', fondo: PALETA.amarillo, color: PALETA.tinta, fs: 64 },
  transicion: transicionBeatRevelado(14),
  camara: (t, { tBomba }) => ({
    zoom: [1.0, 1.06],
    punch: [{ t: tBomba, amp: 0.08 }],
    sacudidas: [[tBomba, 0.14, 8]],
  }),
  construir({ capas, ctx }) {
    const fondoVivo = poblarFondoRevelado(capas, {
      semilla: 144,
      etiquetaEscena: 'HÁBITO 3 · MIDE',
      contadorHabito: '3/3',
    });
    const medio = capas.medio;
    const heroe = capas.heroe;
    const frente = capas.frente;

    const iconoMide = crearIconoHabito(medio, 'mide', { tam: 120 });

    const hoja = objeto(heroe, `
      <svg width="410" height="310" viewBox="0 0 410 310" style="overflow:visible">
        <rect x="10" y="10" width="390" height="290" rx="16" fill="${PALETA.crema}" stroke="${PALETA.tinta}" stroke-width="5"/>
        <line x1="205" y1="24" x2="205" y2="286" stroke="${PALETA.tinta}" stroke-width="3.5" stroke-dasharray="6 6"/>
        <rect x="28" y="26" width="160" height="44" rx="8" fill="${PALETA.verde}"/>
        <text x="108" y="55" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="24" fill="#FFFFFF">ENTRA</text>
        <rect x="222" y="26" width="160" height="44" rx="8" fill="${PALETA.rojo}"/>
        <text x="302" y="55" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="24" fill="#FFFFFF">SALE</text>
        <text class="f1" x="108" y="116" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="30" fill="${PALETA.verde}">+$350</text>
        <text class="f2" x="108" y="168" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="30" fill="${PALETA.verde}">+$140</text>
        <text class="f3" x="108" y="220" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="30" fill="${PALETA.verde}">+$100</text>
        <text class="s1" x="302" y="116" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="30" fill="${PALETA.rojo}">-$35</text>
        <text class="s2" x="302" y="168" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="30" fill="${PALETA.rojo}">-$18</text>
        <text class="s3" x="302" y="220" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="30" fill="${PALETA.rojo}">-$3</text>
      </svg>
    `, 410, 310, { sombra: 7 });

    const filas = ['.f1', '.s1', '.f2', '.s2', '.f3', '.s3'].map((sel) => hoja.el.querySelector(sel));

    const lapiz = objeto(frente, `
      <svg width="80" height="110" viewBox="0 0 80 110" style="overflow:visible">
        <g transform="translate(36,10) rotate(24)">
          <rect x="0" y="0" width="16" height="74" rx="4" fill="${PALETA.amarillo}" stroke="${PALETA.tinta}" stroke-width="4"/>
          <polygon points="0,74 16,74 8,92" fill="${PALETA.crema}" stroke="${PALETA.tinta}" stroke-width="3.5"/>
        </g>
      </svg>
    `, 80, 110, { sombra: 3 });

    const lupa = objeto(frente, `
      <svg width="110" height="110" viewBox="0 0 120 120" style="overflow:visible">
        <circle cx="50" cy="50" r="36" fill="${PALETA.azulClaro}" fill-opacity="0.45" stroke="${PALETA.tinta}" stroke-width="6"/>
        <line x1="76" y1="76" x2="108" y2="108" stroke="${PALETA.tinta}" stroke-width="11" stroke-linecap="round"/>
      </svg>
    `, 110, 110, { sombra: 4 });

    const selloMedido = crearSelloTexto(frente, { texto: 'MEDIDO', color: PALETA.azulOscuro, ancho: 230, alto: 70 });
    const frase = crearPlacaCifra(frente, {
      texto: 'LO QUE NO MIDES, NO CRECE',
      fondo: PALETA.tinta,
      color: PALETA.amarillo,
      fs: 28,
      relleno: '6px 16px 8px',
    });

    const anillo = crearAnillo(heroe, { color: PALETA.azulOscuro, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });

    return { fondoVivo, iconoMide, hoja, filas, lapiz, lupa, selloMedido, frase, anillo, fx };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondoVivo.actualizar(t);

    const qIn = tramo(t, 0.05, 0.45, ease.back);
    o.iconoMide.poner({ x: 120, y: 465, s: mezcla(0.5, 0.92, qIn), r: Math.sin(t * 2.2) * 3, op: qIn });
    o.hoja.poner({ x: 395, y: 585 + Math.sin(t * 2.0) * 3, s: mezcla(0.7, 1.0, qIn), op: qIn });

    // Filas aparecen una por una mientras el lápiz anota
    const qEsc = tramo(t, 0.25, Math.min(duracion * 0.55, tBomba - 0.2));
    o.filas.forEach((f, i) => {
      if (f) f.setAttribute('opacity', qEsc > i / 6 ? '1' : '0.12');
    });
    o.lapiz.poner({
      x: 315 + (qEsc % 0.33) * 420,
      y: 515 + qEsc * 130 + Math.sin(t * 14) * 4,
      op: qEsc > 0.02 && qEsc < 0.98 ? 1 : 0,
    });

    o.lupa.poner({
      x: 395 + Math.sin(t * 2.4) * 95,
      y: 575 + Math.cos(t * 1.8) * 45,
      op: qIn,
    });

    const qS = tramo(t, tBomba - 0.05, tBomba + 0.25, ease.back);
    o.selloMedido.poner({ x: 500, y: 445, s: mezcla(1.6, 0.95, qS), r: -8, op: qS });
    o.frase.poner({ x: 360, y: 785, s: mezcla(0.6, 1.0, qS), op: qS });

    o.anillo.poner(t, tBomba, { x: 395, y: 585, r0: 40, r1: 220, dur: 0.35, col: PALETA.azulOscuro });
    if (t >= tBomba - 0.04 && t <= tBomba + 0.2) {
      o.fx.flash(tramo(t, tBomba - 0.02, tBomba + 0.16), { intensidad: 0.4, color: PALETA.azulClaro });
    }
  },
});
