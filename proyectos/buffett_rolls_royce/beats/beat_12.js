// Beat 12 — «DEJA TRABAJAR LA DIFERENCIA» · Acto 3 (Hábito 2).
// Alcancía + moneda cada segundo; dos barras: GASTAR POCO (corta) vs
// DEJAR LA DIFERENCIA TRABAJANDO (larga con flecha); sello NO BASTA; signo desigual en SVG.
import {
  ease, tramo, mezcla, componerBeatPapel2D, crearAnillo, objeto,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, transicionBeatRevelado, poblarFondoRevelado,
  crearIconoHabito, crearMonedaSimple, crearSelloTexto,
} from '../utileria/revelado.js';

export const beat12 = componerBeatPapel2D({
  numero: 12,
  anclas: ANCLAS,
  fondo: PALETA.oliva,
  titular: { texto: 'DEJA TRABAJAR LA DIFERENCIA', palabraAcento: 'DIFERENCIA', colorAcento: PALETA.verde },
  bomba: { texto: 'DIFERENCIA', fondo: PALETA.verde, color: '#FFFFFF', fs: 58 },
  transicion: transicionBeatRevelado(12),
  camara: (t, { tBomba }) => ({
    zoom: [1.0, 1.06],
    punch: [{ t: tBomba, amp: 0.08 }],
    sacudidas: [[tBomba, 0.14, 8]],
  }),
  construir({ capas, ctx }) {
    const fondoVivo = poblarFondoRevelado(capas, {
      semilla: 122,
      etiquetaEscena: 'HÁBITO 2 · CLAVE',
      contadorHabito: '2/3',
    });
    const medio = capas.medio, heroe = capas.heroe, frente = capas.frente;

    const alcancia = crearIconoHabito(medio, 'ahorra', { tam: 136 });
    const moneda = crearMonedaSimple(frente);

    // Comparativa de dos barras + signo desigual en SVG (sin carácter Unicode ≠)
    const comparativa = objeto(heroe, `
      <svg width="560" height="270" viewBox="0 0 560 270" style="overflow:visible">
        <rect x="10" y="10" width="540" height="250" rx="18" fill="${PALETA.crema}" stroke="${PALETA.tinta}" stroke-width="5"/>
        <!-- Barra 1: GASTAR POCO -->
        <text x="34" y="54" font-family="Montserrat, sans-serif" font-weight="900" font-size="22" fill="${PALETA.tinta}">GASTAR POCO</text>
        <rect x="34" y="68" width="150" height="42" rx="10" fill="${PALETA.gris}" stroke="${PALETA.tinta}" stroke-width="4"/>
        <!-- Barra 2: DEJAR LA DIFERENCIA -->
        <text x="34" y="152" font-family="Montserrat, sans-serif" font-weight="900" font-size="22" fill="${PALETA.verde}">DEJAR LA DIFERENCIA TRABAJANDO</text>
        <rect class="barra-larga" x="34" y="166" width="440" height="48" rx="10" fill="${PALETA.verde}" stroke="${PALETA.tinta}" stroke-width="4"/>
        <polygon points="484,162 518,190 484,218" fill="${PALETA.oro}" stroke="${PALETA.tinta}" stroke-width="3.5" stroke-linejoin="round"/>
        <!-- Signo desigual SVG arriba derecha -->
        <g transform="translate(460, 42)">
          <line x1="0" y1="12" x2="40" y2="12" stroke="${PALETA.rojo}" stroke-width="6" stroke-linecap="round"/>
          <line x1="0" y1="26" x2="40" y2="26" stroke="${PALETA.rojo}" stroke-width="6" stroke-linecap="round"/>
          <line x1="34" y1="2" x2="6" y2="36" stroke="${PALETA.rojo}" stroke-width="6" stroke-linecap="round"/>
        </g>
      </svg>
    `, 560, 270, { sombra: 7 });

    const selloNoBasta = crearSelloTexto(frente, { texto: 'NO BASTA', color: PALETA.rojo, ancho: 230, alto: 70 });
    const anillo = crearAnillo(heroe, { color: PALETA.verde, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });

    return { fondoVivo, alcancia, moneda, comparativa, selloNoBasta, anillo, fx };
  },
  render(o, t, { tBomba }) {
    o.fondoVivo.actualizar(t);

    const qIn = tramo(t, 0.05, 0.45, ease.back);
    o.alcancia.poner({ x: 145, y: 472, s: mezcla(0.5, 0.86, qIn), r: Math.sin(t * 2.5) * 3, op: qIn });

    // Moneda cayendo cada segundo
    const cMon = (t % 1.0);
    o.moneda.poner({
      x: 145,
      y: 392 + cMon * 50,
      s: 0.72,
      op: Math.sin(cMon * Math.PI) * qIn,
    });

    o.comparativa.poner({
      x: 360,
      y: 685 + Math.sin(t * 2.0) * 3,
      s: mezcla(0.7, 1.0, qIn),
      op: qIn,
    });

    const qSello = tramo(t, 0.45, 0.75, ease.back);
    o.selloNoBasta.poner({
      x: 470,
      y: 472,
      s: mezcla(1.6, 0.95, qSello),
      r: -7,
      op: qSello,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 660, r0: 40, r1: 220, dur: 0.35, col: PALETA.verde });
    if (t >= tBomba - 0.04 && t <= tBomba + 0.2) {
      o.fx.flash(tramo(t, tBomba - 0.02, tBomba + 0.16), { intensidad: 0.42, color: PALETA.verde });
    }
  },
});
