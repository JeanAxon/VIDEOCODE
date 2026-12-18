// Beat 11 — «LIBERTAD PARA MOVERTE» · Maleta LIBERTAD viaja de CIUDAD A a CIUDAD B + globo NUEVO EMPLEO + anillo verde.
import {
  armarBeat, C, objeto, FUENTE, FUENTE_MONO, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim, hash01,
} from '../utileria/casa.js';
import { crearMaletaViaje, crearBocadilloNota } from '../utileria/componentesCasa.js';

export const beat11 = armarBeat(11, {
  fxImpacto: true,
  camara: (_t, { tBomba, duracion }) => ({
    closeup: {
      tIni: Math.max(0.55, tBomba - 0.14),
      tFin: duracion - 0.30,
      orig: [360, 585],
      zoom: 1.09,
      vuelta: true,
    },
  }),
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 115, acento: C.verde });

    // Capa medio: mapa limpio de 2 destinos CIUDAD A -> CIUDAD B con ruta trazable
    const mapa = objeto(
      capas.medio,
      `<svg width="560" height="220" viewBox="0 0 560 220" style="display:block;overflow:visible;font-family:${FUENTE}">
        <!-- Tarjeta CIUDAD A (izquierda) -->
        <g transform="translate(96 122)">
          <rect x="-82" y="-66" width="164" height="140" rx="20" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
          <!-- Edificios A -->
          <rect x="-52" y="-32" width="28" height="62" rx="4" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4.5"/>
          <rect x="-18" y="-48" width="34" height="78" rx="4" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="4.5"/>
          <rect x="22" y="-22" width="28" height="52" rx="4" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4.5"/>
          <rect x="-66" y="34" width="132" height="30" rx="9" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4"/>
          <text x="0" y="55" text-anchor="middle" font-weight="900" font-size="18" fill="${C.blanco}">CIUDAD A</text>
        </g>

        <!-- Tarjeta CIUDAD B (derecha) -->
        <g transform="translate(464 122)">
          <rect x="-82" y="-66" width="164" height="140" rx="20" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
          <!-- Edificios B -->
          <rect x="-52" y="-24" width="26" height="54" rx="4" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4.5"/>
          <rect x="-20" y="-50" width="36" height="80" rx="4" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="4.5"/>
          <rect x="22" y="-34" width="30" height="64" rx="4" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4.5"/>
          <rect x="-66" y="34" width="132" height="30" rx="9" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4"/>
          <text x="0" y="55" text-anchor="middle" font-weight="900" font-size="18" fill="${C.blanco}">CIUDAD B</text>
        </g>

        <!-- Ruta curva punteada animable entre A y B -->
        <path class="ruta-viaje" d="M182 108 Q280 28 378 108" fill="none" stroke="${C.verde}" stroke-width="8" stroke-linecap="round" stroke-dasharray="280" stroke-dashoffset="280"/>
        <path class="ruta-flecha" d="M362 94 L382 109 L360 120" fill="none" stroke="${C.verde}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>
      </svg>`,
      560,
      220,
      { sombra: 6 }
    );

    // Capa héroe: maleta LIBERTAD protagonista
    const maleta = crearMaletaViaje(capas.heroe, { etiqueta: 'LIBERTAD' });

    // Capa frente: globo NUEVO EMPLEO, chispas de viento/viaje y anillos
    const globoEmpleo = crearBocadilloNota(capas.frente, {
      texto: 'NUEVO EMPLEO',
      fondo: C.oro,
      color: C.tinta,
      ancho: 252,
    });

    const destellos = Array.from({ length: 6 }, (_, i) => {
      const col = i % 2 === 0 ? C.verde : C.oroRealce;
      const obj = objeto(
        capas.frente,
        `<svg width="26" height="26" viewBox="0 0 26 26" style="display:block">
          <path d="M13 2 L16 10 L24 13 L16 16 L13 24 L10 16 L2 13 L10 10 Z" fill="${col}" stroke="${C.tinta}" stroke-width="2.5" stroke-linejoin="round"/>
        </svg>`,
        26,
        26,
        { sombra: 0 }
      );
      return {
        obj,
        rx: hash01(1103 + i * 19),
        ry: hash01(1117 + i * 29),
        fase: hash01(1129 + i * 13),
      };
    });

    const anilloBomba = crearAnillo(capas.frente, { color: C.verde, grosor: 9 });
    const anilloLlegada = crearAnillo(capas.frente, { color: C.oro, grosor: 7 });

    return {
      decor,
      mapa,
      maleta,
      globoEmpleo,
      destellos,
      anilloBomba,
      anilloLlegada,
    };
  },
  render(o, t, { palabra, tBomba, duracion }) {
    const tEmpleo = palabra('empleo', 0, Math.min(duracion - 2.0, tBomba + 1.05));
    const tMuda = palabra('muda', 0, Math.min(duracion - 0.9, tEmpleo + 1.15));

    o.decor.actualizar(t);

    // 1) Mapa CIUDAD A -> CIUDAD B entra a partir de tBomba ("libertad")
    const qMapa = tramo(t, tBomba - 0.04, tBomba + 0.38, ease.back);
    o.mapa.poner({
      x: 360,
      y: 678 + Math.sin(t * 2.0) * 3,
      s: 0.98 * qMapa,
      op: qMapa,
    });

    // 2) Maleta protagonista entra al centro, pulsa en "libertad" y luego viaja de CIUDAD A a CIUDAD B
    const qEnt = tramo(t, 0.08, 0.54, ease.back);
    const qPosA = tramo(t, tEmpleo - 0.14, tEmpleo + 0.28, ease.out);
    const qViaje = tramo(t, tEmpleo + 0.18, Math.max(tEmpleo + 0.95, tMuda + 0.15), ease.inOut);
    const dtB = Math.max(0, t - tBomba);
    const pulsoLib = t >= tBomba ? 1 + 0.08 * Math.sin(dtB * 12) * Math.exp(-dtB * 3.0) : 1;

    // Trayectoria: centro (360, 528) -> sobre Ciudad A (176, 520) -> arco hacia Ciudad B (544, 520)
    const xInicioViaje = mezcla(360, 176, qPosA);
    const malX = mezcla(xInicioViaje, 544, qViaje);
    const arcoY = -Math.sin(qViaje * Math.PI) * 58;
    const malY = mezcla(528, 514, qPosA) + arcoY + Math.sin(t * 2.6) * 5;
    const malS = mezcla(0.98, 0.72, qPosA) * qEnt * pulsoLib;
    const malRot = Math.sin(qViaje * Math.PI) * 10 + Math.sin(t * 2.2) * 2.2;

    o.maleta.poner({
      x: malX,
      y: malY,
      s: malS,
      r: malRot,
      op: qEnt,
    });

    // Trazar ruta punteada acompañando el viaje de la maleta
    const rutaEl = o.mapa.el.querySelector('.ruta-viaje');
    const flechaEl = o.mapa.el.querySelector('.ruta-flecha');
    if (rutaEl) rutaEl.setAttribute('stroke-dashoffset', (280 * (1 - qViaje)).toFixed(1));
    if (flechaEl) flechaEl.style.opacity = String(tramo(qViaje, 0.82, 1.0, ease.out).toFixed(3));

    // 3) Globo NUEVO EMPLEO aparece sobre el destino en "empleo"
    const qGlobo = tramo(t, tEmpleo - 0.08, tEmpleo + 0.28, ease.back);
    const dtE = Math.max(0, t - tEmpleo);
    const pulsoGl = t >= tEmpleo ? 1 + 0.08 * Math.sin(dtE * 12) * Math.exp(-dtE * 3.2) : 1;
    o.globoEmpleo.poner({
      x: 496,
      y: 422 + Math.sin(t * 2.9) * 4,
      s: 0.90 * qGlobo * pulsoGl,
      r: 3 + Math.sin(t * 2.3) * 1.6,
      op: qGlobo,
    });

    // 4) Destellos de libertad en capa frente
    const qDest = tramo(t, tBomba, tBomba + 0.34, ease.out);
    o.destellos.forEach((d, idx) => {
      const p = (t * 0.65 + d.fase) % 1;
      const x = mezcla(104, 616, d.rx) + Math.sin(t * 2.2 + idx) * 14;
      const y = mezcla(415, 745, d.ry) + Math.cos(t * 2.0 + idx) * 12;
      const op = qDest * (0.4 + 0.6 * Math.sin(p * Math.PI));
      d.obj.poner({ x, y, s: 0.72 + 0.35 * Math.sin(p * Math.PI), r: t * 48 + idx * 30, op });
    });

    o.anilloBomba.poner(t, tBomba, { x: 360, y: 528, r0: 44, r1: 220, dur: 0.42, col: C.verde });
    o.anilloLlegada.poner(t, tMuda, { x: 544, y: 520, r0: 32, r1: 150, dur: 0.36, col: C.oro });
  },
});
