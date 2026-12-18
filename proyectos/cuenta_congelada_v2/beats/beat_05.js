// Beat 05 — «SIN TESTAMENTO ES PEOR» · Silueta vacía -> pila de expedientes judiciales + calendario años.
import {
  armarBeat, C, objeto, poblarFondoPapel, crearAnillo, FUENTE, FUENTE_MONO,
  ease, tramo, mezcla,
} from '../utileria/congelada.js';

export const beat05 = armarBeat(5, {
  fxImpacto: false,
  camara(t, { palabra, tBomba, duracion }) {
    const tMeses = palabra('meses', 0, 6.02);
    const closeup = t < tMeses - 0.1
      ? { tIni: tBomba, tFin: tMeses - 0.12, orig: [360, 560], zoom: 1.09, vuelta: true }
      : { tIni: tMeses, tFin: duracion - 0.25, orig: [480, 575], zoom: 1.11, vuelta: true };
    return { closeup, punch: [{ t: tBomba, amp: 0.06 }, { t: tMeses, amp: 0.065 }] };
  },
  construir({ capas }) {
    const decor = poblarFondoPapel(capas, { semilla: 55, acento: C.ambar });

    // Columnas de juzgado en capas.medio
    const juzgado = objeto(
      capas.medio,
      `<svg width="450" height="290" viewBox="0 0 450 290" style="display:block;overflow:visible;font-family:${FUENTE}">
        <polygon points="225,14 26,86 424,86" fill="${C.ambar}" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
        <text x="225" y="68" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">JUZGADO / NOTARÍA</text>
        <rect x="46" y="86" width="358" height="170" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
        <rect x="74" y="102" width="44" height="136" rx="6" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="4"/>
        <rect x="203" y="102" width="44" height="136" rx="6" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="4"/>
        <rect x="332" y="102" width="44" height="136" rx="6" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="4"/>
      </svg>`,
      450, 290, { sombra: 5 }
    );

    // Silueta punteada "SIN TESTAMENTO"
    const huecoTestamento = objeto(
      capas.heroe,
      `<svg width="230" height="270" viewBox="0 0 230 270" style="display:block;font-family:${FUENTE}">
        <rect x="10" y="10" width="210" height="250" rx="18" fill="rgba(253,246,232,0.55)" stroke="${C.rojo}" stroke-width="6" stroke-dasharray="14 10"/>
        <text x="115" y="114" text-anchor="middle" font-weight="900" font-size="28" fill="${C.rojo}">SIN</text>
        <text x="115" y="152" text-anchor="middle" font-weight="900" font-size="24" fill="${C.tinta}">TESTAMENTO</text>
        <circle cx="115" cy="204" r="24" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4"/>
        <text x="115" y="214" text-anchor="middle" font-weight="900" font-size="30" fill="${C.blanco}">!</text>
      </svg>`,
      230, 270, { sombra: 4 }
    );

    // Pila creciente de carpetas de juicio legítimo
    const carpetas = [0, 1, 2, 3].map((i) =>
      objeto(
        capas.heroe,
        `<svg width="240" height="68" viewBox="0 0 240 68" style="display:block;font-family:${FUENTE}">
          <path d="M12 18 H88 L104 6 H226 A10 10 0 0 1 236 16 V56 A10 10 0 0 1 226 66 H12 A10 10 0 0 1 2 56 V28 A10 10 0 0 1 12 18 Z"
            fill="${i % 2 === 0 ? C.oroRealce : C.papel}" stroke="${C.tinta}" stroke-width="5"/>
          <text x="120" y="48" text-anchor="middle" font-weight="900" font-size="18" fill="${C.tinta}">TRÁMITE LEGÍTIMO #${i + 1}</text>
        </svg>`,
        240, 68, { sombra: 4 }
      )
    );

    // Calendario dinámico que avanza "MESES -> AÑOS" + reloj en capas.frente
    const calendario = objeto(
      capas.frente,
      `<svg width="224" height="236" viewBox="0 0 224 236" style="display:block;overflow:visible;font-family:${FUENTE}">
        <rect x="10" y="22" width="204" height="202" rx="20" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
        <rect x="10" y="22" width="204" height="58" rx="16" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="6"/>
        <rect x="52" y="8" width="16" height="32" rx="6" fill="${C.tinta}"/>
        <rect x="156" y="8" width="16" height="32" rx="6" fill="${C.tinta}"/>
        <text class="cal-mes" x="112" y="59" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">MESES</text>
        <text class="cal-anio" x="112" y="148" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="56" fill="${C.tinta}">1+</text>
        <text class="cal-sub" x="112" y="194" text-anchor="middle" font-weight="900" font-size="22" fill="${C.rojo}">DE ESPERA</text>
      </svg>`,
      224, 236, { sombra: 7 }
    );

    const anillo = crearAnillo(capas.frente, { color: C.ambar, grosor: 8 });
    return { decor, juzgado, huecoTestamento, carpetas, calendario, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tSucesion = palabra('sucesion', 0, 2.50);
    const tMeses = palabra('meses', 0, 6.02);
    const tAnos = palabra('anos', 0, 6.74);

    o.decor.actualizar(t);

    const qEnt = tramo(t, 0.0, 0.45, ease.out);
    const qHueco = tramo(t, 0.12, 0.60, ease.back);
    const qJuzg = tramo(t, tSucesion - 0.15, tSucesion + 0.35, ease.out);
    const qCal = tramo(t, tBomba, tBomba + 0.38, ease.back);

    o.juzgado.poner({
      x: 360,
      y: 572 + Math.sin(t * 1.4) * 3,
      s: 0.86 * qJuzg,
      op: 0.70 * qJuzg,
    });

    const shiftIzq = tramo(t, tBomba - 0.12, tBomba + 0.35, ease.inOut);
    o.huecoTestamento.poner({
      x: mezcla(360, 190, shiftIzq),
      y: mezcla(560, 488, shiftIzq) + Math.sin(t * 2.2) * 4,
      s: mezcla(1.0, 0.56, shiftIzq) * qHueco,
      r: -3 + Math.sin(t * 1.8) * 1.5,
      op: qHueco * (1 - shiftIzq),
    });

    o.carpetas.forEach((carp, idx) => {
      const qC = tramo(t, tSucesion + idx * 0.25, tSucesion + idx * 0.25 + 0.32, ease.back);
      carp.poner({
        x: mezcla(360, 206, shiftIzq),
        y: 742 - idx * 36 + Math.sin(t * 2.5 + idx) * 2.5,
        s: 0.84 * qC,
        r: (idx % 2 ? -2 : 2),
        op: qC,
      });
    });

    const dtAnos = Math.max(0, t - tAnos);
    const enAnos = t >= tAnos - 0.08;
    const pulsoCal = enAnos ? 1 + 0.08 * Math.sin(dtAnos * 12) * Math.exp(-dtAnos * 2.4) : 1;
    o.calendario.poner({
      x: 500,
      y: 575 + Math.sin(t * 2.6 + 1) * 5,
      s: 0.98 * qCal * pulsoCal * qEnt,
      r: 3 + Math.sin(t * 2.2) * 2.5,
      op: qCal,
    });
    const calMes = o.calendario.el.querySelector('.cal-mes');
    const calAnio = o.calendario.el.querySelector('.cal-anio');
    if (calMes) calMes.textContent = enAnos ? 'VARIOS AÑOS' : (t >= tMeses ? 'MESES' : 'JUICIO');
    if (calAnio) {
      const nAnios = enAnos ? Math.min(4, 1 + Math.floor((t - tAnos) * 1.6)) : Math.min(11, 2 + Math.floor(Math.max(0, t - tBomba) * 3));
      calAnio.textContent = enAnos ? `${nAnios} AÑOS` : `${nAnios}M`;
      calAnio.setAttribute('font-size', enAnos ? '38' : '52');
      calAnio.setAttribute('fill', enAnos ? C.rojo : C.tinta);
    }

    o.anillo.poner(t, tBomba, { x: 360, y: 550, r0: 65, r1: 245, dur: 0.36, col: C.ambar });
  },
});
