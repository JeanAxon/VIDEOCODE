// Beat 11 — «FIDEICOMISO O HERENCIA» · Comparativa visual limpia (Sin plan 24 meses vs Fideicomiso rápido) + monedas.
import {
  armarBeat, C, objeto, poblarFondoPapel, crearAnillo, FUENTE, FUENTE_MONO,
  ease, tramo, mezcla,
} from '../utileria/congelada.js';
import { SVG_MONEDA, SVG_CHECK } from '../utileria/componentesHielo.js';

export const beat11 = armarBeat(11, {
  fxImpacto: false,
  camara(t, { palabra, tBomba, duracion }) {
    const tLiq = palabra('liquidez', 0, 8.24);
    const closeup = t < tLiq - 0.1
      ? { tIni: tBomba, tFin: tLiq - 0.12, orig: [360, 535], zoom: 1.09, vuelta: true }
      : { tIni: tLiq, tFin: duracion - 0.22, orig: [360, 605], zoom: 1.10, vuelta: true };
    return { closeup, punch: [{ t: tBomba, amp: 0.06 }, { t: tLiq, amp: 0.065 }] };
  },
  construir({ capas }) {
    const decor = poblarFondoPapel(capas, { semilla: 111, acento: C.verde });

    // Respaldo de panel en capas.medio
    const marco = objeto(
      capas.medio,
      `<svg width="510" height="306" viewBox="0 0 510 306" style="display:block;font-family:${FUENTE}">
        <rect x="8" y="8" width="494" height="290" rx="26" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
        <rect x="8" y="8" width="494" height="56" rx="20" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6"/>
        <text x="255" y="45" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">TIEMPO DE ACCESO AL DINERO</text>
      </svg>`,
      510, 306, { sombra: 7 }
    );

    // Barras comparativas limpias (0 solapes de texto)
    const comparativa = objeto(
      capas.heroe,
      `<svg width="460" height="214" viewBox="0 0 460 214" style="display:block;overflow:visible;font-family:${FUENTE}">
        <!-- Fila 1: Sin plan -->
        <text x="16" y="32" font-weight="900" font-size="19" fill="${C.rojo}">CUENTA SIN BENEFICIARIO</text>
        <rect x="16" y="44" width="428" height="44" rx="12" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="4"/>
        <rect class="bar-lenta" x="20" y="48" width="248" height="36" rx="9" fill="${C.rojo}"/>
        <text x="432" y="73" text-anchor="end" font-family="${FUENTE_MONO}" font-weight="900" font-size="18" fill="${C.rojo}">MESES / AÑOS</text>

        <!-- Fila 2: Con Fideicomiso / Beneficiario -->
        <text x="16" y="128" font-weight="900" font-size="19" fill="${C.verde}">FIDEICOMISO / BENEFICIARIO</text>
        <rect x="16" y="140" width="428" height="44" rx="12" fill="${C.verdeClaro}" stroke="${C.tinta}" stroke-width="4"/>
        <rect class="bar-rapida" x="20" y="144" width="118" height="36" rx="9" fill="${C.verde}"/>
        <text x="150" y="169" font-family="${FUENTE_MONO}" font-weight="900" font-size="19" fill="${C.verde}">LIQUIDEZ RÁPIDA</text>
      </svg>`,
      460, 214, { sombra: 0 }
    );

    const tarjetaLiquidez = objeto(
      capas.frente,
      `<svg width="366" height="82" viewBox="0 0 366 82" style="display:block;font-family:${FUENTE}">
        <rect x="4" y="4" width="358" height="74" rx="18" fill="${C.verdeClaro}" stroke="${C.tinta}" stroke-width="5.5"/>
        <g transform="translate(20 23)">${SVG_CHECK(C.verde, 34)}</g>
        <text x="196" y="38" text-anchor="middle" font-weight="900" font-size="21" fill="${C.tinta}">LIQUIDEZ INMEDIATA</text>
        <text x="196" y="62" text-anchor="middle" font-weight="800" font-size="16" fill="${C.verde}">PARA TUS SERES QUERIDOS</text>
      </svg>`,
      366, 82, { sombra: 5 }
    );

    const monedas = Array.from({ length: 4 }, (_, i) => ({
      obj: objeto(capas.frente, SVG_MONEDA(32), 32, 32, { sombra: 3 }),
      i,
    }));

    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 8 });
    return { decor, marco, comparativa, tarjetaLiquidez, monedas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tSeres = palabra('seres', 0, 7.22);
    const tLiq = palabra('liquidez', 0, 8.24);

    o.decor.actualizar(t);

    const qEnt = tramo(t, 0.0, 0.45, ease.back);
    const qBarLenta = tramo(t, 0.25, 1.35, ease.out);
    const qBarRap = tramo(t, tBomba - 0.15, tBomba + 0.50, ease.back);
    const qLiq = tramo(t, tSeres - 0.25, tSeres + 0.30, ease.back);

    o.marco.poner({ x: 360, y: 530, s: 0.96 * qEnt, op: qEnt });
    o.comparativa.poner({ x: 360, y: 556, s: 0.96 * qEnt, op: qEnt });

    const bl = o.comparativa.el.querySelector('.bar-lenta');
    const br = o.comparativa.el.querySelector('.bar-rapida');
    if (bl) bl.setAttribute('width', Math.round(44 + 220 * qBarLenta).toString());
    if (br) br.setAttribute('width', Math.round(36 + 88 * qBarRap).toString());

    const dtL = Math.max(0, t - tLiq);
    const pulsoL = t >= tLiq ? 1 + 0.06 * Math.sin(dtL * 11) * Math.exp(-dtL * 2.5) : 1;
    o.tarjetaLiquidez.poner({
      x: 336,
      y: 742 + Math.sin(t * 2.8) * 4,
      s: 0.94 * qLiq * pulsoL,
      r: Math.sin(t * 2.1) * 1.5,
      op: qLiq,
    });

    o.monedas.forEach(({ obj, i }) => {
      const p = ((t * 0.55 + i * 0.25) % 1);
      const x = mezcla(130, 540, p);
      const y = 696 + Math.sin(p * Math.PI * 2) * 16;
      const op = qLiq * Math.sin(p * Math.PI) * 0.92;
      obj.poner({ x, y, r: t * 80 + i * 40, op });
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 530, r0: 70, r1: 250, dur: 0.36, col: C.verde });
  },
});
