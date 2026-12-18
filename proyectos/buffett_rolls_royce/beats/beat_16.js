// Beat 16 — «100 $ AL MES» · Acto 5 (El tiempo).
// Gráfica: línea de aportes ($36.000) vs curva exponencial ($122.000);
// etiqueta obligatoria ILUSTRATIVO · NO GARANTIZADO visible.
import {
  ease, tramo, mezcla, componerBeatPapel2D, crearAnillo, objeto, formatoMiles,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, transicionBeatRevelado, poblarFondoRevelado, crearPlacaCifra,
} from '../utileria/revelado.js';

export const beat16 = componerBeatPapel2D({
  numero: 16,
  anclas: ANCLAS,
  fondo: PALETA.turquesa,
  titular: { texto: '100 $ AL MES', palabraAcento: '100 $', colorAcento: PALETA.verde },
  bomba: { texto: 'TIEMPO', fondo: PALETA.amarillo, color: PALETA.tinta, fs: 64 },
  transicion: transicionBeatRevelado(16),
  camara: (t, { tBomba }) => ({
    zoom: [1.0, 1.06],
    punch: [{ t: tBomba, amp: 0.08 }],
  }),
  construir({ capas, ctx }) {
    const fondoVivo = poblarFondoRevelado(capas, {
      semilla: 166,
      etiquetaEscena: '100 $/MES · 30 AÑOS · 7 %',
    });
    const medio = capas.medio, heroe = capas.heroe, frente = capas.frente;

    const grafica = objeto(heroe, `
      <svg width="560" height="330" viewBox="0 0 560 330" style="overflow:visible">
        <rect x="10" y="10" width="540" height="310" rx="18" fill="${PALETA.crema}" stroke="${PALETA.tinta}" stroke-width="5"/>
        <!-- Ejes -->
        <line x1="56" y1="276" x2="510" y2="276" stroke="${PALETA.tinta}" stroke-width="4" stroke-linecap="round"/>
        <line x1="56" y1="54" x2="56" y2="276" stroke="${PALETA.tinta}" stroke-width="4" stroke-linecap="round"/>
        <!-- Línea de aportes ($36.000) -->
        <line x1="56" y1="270" x2="500" y2="195" stroke="${PALETA.gris}" stroke-width="6" stroke-dasharray="10 7" stroke-linecap="round"/>
        <text x="275" y="254" font-family="Montserrat, sans-serif" font-weight="900" font-size="18" fill="${PALETA.gris}">$36.000 APORTADOS</text>
        <!-- Curva exponencial -->
        <path class="curva-exp" d="M56 272 Q260 250 500 66" fill="none" stroke="${PALETA.verde}" stroke-width="9" stroke-linecap="round" stroke-dasharray="600" stroke-dashoffset="600"/>
        <circle class="punto-fin" cx="500" cy="66" r="12" fill="${PALETA.oro}" stroke="${PALETA.tinta}" stroke-width="4"/>
      </svg>
    `, 560, 330, { sombra: 7 });

    const curva = grafica.el.querySelector('.curva-exp');
    const punto = grafica.el.querySelector('.punto-fin');

    const cifra = crearPlacaCifra(frente, {
      texto: '$0',
      fondo: PALETA.oro,
      color: PALETA.tinta,
      fs: 58,
      relleno: '6px 22px 8px',
    });

    const aviso = crearPlacaCifra(frente, {
      texto: 'ILUSTRATIVO · NO GARANTIZADO',
      fondo: PALETA.tinta,
      color: PALETA.crema,
      fs: 22,
      relleno: '5px 14px 6px',
    });

    const anillo = crearAnillo(heroe, { color: PALETA.oro, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });

    return { fondoVivo, grafica, curva, punto, cifra, aviso, anillo, fx };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondoVivo.actualizar(t);

    const qIn = tramo(t, 0.05, 0.4, ease.out);
    o.grafica.poner({ x: 360, y: 580, s: mezcla(0.75, 1.0, qIn), op: qIn });

    const qCurva = tramo(t, 0.5, duracion * 0.78, ease.inOut);
    if (o.curva) o.curva.setAttribute('stroke-dashoffset', String(Math.round(600 * (1 - qCurva))));
    if (o.punto) o.punto.setAttribute('opacity', qCurva > 0.85 ? '1' : '0');

    const val = Math.round(122000 * qCurva);
    o.cifra.poner({
      texto: `$${formatoMiles(val)}`,
      x: 245,
      y: 470 + Math.sin(t * 2.4) * 3,
      s: mezcla(0.7, 1.0, qIn),
      op: qIn,
    });

    o.aviso.poner({ x: 360, y: 785, op: qIn });

    o.anillo.poner(t, tBomba, { x: 245, y: 470, r0: 40, r1: 200, dur: 0.35, col: PALETA.oro });
    if (t >= duracion * 0.76 && t <= duracion * 0.88) {
      o.fx.flash(tramo(t, duracion * 0.76, duracion * 0.86), { intensidad: 0.38, color: PALETA.oro });
    }
  },
});
