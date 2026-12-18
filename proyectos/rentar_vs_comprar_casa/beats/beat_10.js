// Beat 10 — «LA ENTRADA TRABAJANDO» · Bloque 20% ENTRADA se libera de ladrillos/hielo y se multiplica en gráfico compuesto + monedas subiendo.
import {
  armarBeat, C, objeto, FUENTE, FUENTE_MONO, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim, hash01, SVG_MONEDA,
} from '../utileria/casa.js';
import { crearGraficoLinea } from '../utileria/componentesCasa.js';

export const beat10 = armarBeat(10, {
  fxImpacto: true,
  camara: (_t, { tBomba, duracion }) => ({
    closeup: {
      tIni: Math.max(0.6, tBomba - 0.18),
      tFin: duracion - 0.30,
      orig: [360, 645],
      zoom: 1.11,
      vuelta: true,
    },
  }),
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 104, acento: C.oro });

    // Capa medio: rayos dorados rotatorios de crecimiento compuesto
    const rayos = Array.from({ length: 10 }, (_, i) => {
      const ang = (i * 36) * (Math.PI / 180);
      const x1 = (180 + Math.cos(ang) * 70).toFixed(1);
      const y1 = (180 + Math.sin(ang) * 70).toFixed(1);
      const x2 = (180 + Math.cos(ang) * 165).toFixed(1);
      const y2 = (180 + Math.sin(ang) * 165).toFixed(1);
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${C.oro}" stroke-width="6" stroke-linecap="round" stroke-dasharray="16 12"/>`;
    }).join('');
    const haloOro = objeto(
      capas.medio,
      `<svg width="360" height="360" viewBox="0 0 360 360" style="display:block;overflow:visible">
        <circle cx="180" cy="180" r="115" fill="${C.oroRealce}" fill-opacity="0.22"/>
        ${rayos}
      </svg>`,
      360,
      360,
      { sombra: 0 }
    );

    // Capa héroe: bloque 20% ENTRADA envuelto en ladrillos y hielo rompible
    const bloqueEntrada = objeto(
      capas.heroe,
      `<svg width="290" height="226" viewBox="0 0 290 226" style="display:block;overflow:visible;font-family:${FUENTE}">
        <!-- Ladrillos de fondo que se disipan -->
        <g class="ladrillos-g">
          <rect x="8" y="18" width="84" height="36" rx="8" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5"/>
          <rect x="102" y="18" width="86" height="36" rx="8" fill="${C.madera}" stroke="${C.tinta}" stroke-width="5"/>
          <rect x="198" y="18" width="84" height="36" rx="8" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5"/>
          <rect x="8" y="172" width="84" height="36" rx="8" fill="${C.madera}" stroke="${C.tinta}" stroke-width="5"/>
          <rect x="102" y="172" width="86" height="36" rx="8" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5"/>
          <rect x="198" y="172" width="84" height="36" rx="8" fill="${C.madera}" stroke="${C.tinta}" stroke-width="5"/>
        </g>
        <!-- Bloque central dorado 20% ENTRADA -->
        <rect x="34" y="42" width="222" height="142" rx="22" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="6.5"/>
        <rect x="48" y="54" width="194" height="118" rx="14" fill="${C.papel}" stroke="${C.oroBorde}" stroke-width="3.5"/>
        <text x="145" y="114" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="52" fill="${C.tinta}">20%</text>
        <text x="145" y="152" text-anchor="middle" font-weight="900" font-size="24" fill="${C.verde}">ENTRADA</text>
        <!-- Capa de hielo semitransparente con grietas que se rompe -->
        <g class="hielo-g">
          <rect x="26" y="34" width="238" height="158" rx="24" fill="${C.hielo}" fill-opacity="0.56" stroke="${C.hieloOsc}" stroke-width="6"/>
          <path d="M56 44 L96 86 L74 128" fill="none" stroke="${C.blanco}" stroke-width="5" stroke-linecap="round"/>
          <path d="M232 52 L196 102 L222 162" fill="none" stroke="${C.blanco}" stroke-width="5" stroke-linecap="round"/>
        </g>
      </svg>`,
      290,
      226,
      { sombra: 8 }
    );

    const grafico = crearGraficoLinea(capas.heroe, {
      titulo: 'INTERÉS COMPUESTO',
      etiqueta: 'SE MULTIPLICA',
      color: C.verde,
      modo: 'sube',
    });

    // Capa frente: monedas doradas subiendo en tBomba + anillos
    const monedasArriba = Array.from({ length: 10 }, (_, i) => {
      const tam = 32 + Math.round(hash01(1009 + i * 19) * 14);
      const obj = objeto(capas.frente, SVG_MONEDA(tam, C.oro, C.oroRealce), tam, tam, { sombra: 3 });
      return {
        obj,
        rx: hash01(1021 + i * 23),
        fase: hash01(1039 + i * 17),
        vel: 0.42 + hash01(1051 + i * 13) * 0.28,
        rot: (i % 2 ? 1 : -1) * (55 + hash01(1063 + i * 11) * 55),
      };
    });

    const anilloLibre = crearAnillo(capas.frente, { color: C.hieloOsc, grosor: 7 });
    const anilloBomba = crearAnillo(capas.frente, { color: C.oro, grosor: 9 });

    return {
      decor,
      haloOro,
      bloqueEntrada,
      grafico,
      monedasArriba,
      anilloLibre,
      anilloBomba,
    };
  },
  render(o, t, { palabra, tBomba, duracion }) {
    const tCong = palabra('congelado', 0, Math.min(tBomba - 2.0, duracion * 0.36));
    const tInv = palabra('invierte', 0, Math.min(tBomba - 0.95, duracion * 0.56));

    o.decor.actualizar(t);

    // 1) Bloque 20% ENTRADA entra helado y se libera de hielo/ladrillos al decir "congelado" -> "invierte"
    const qEnt = tramo(t, 0.08, 0.56, ease.back);
    const qDeshielo = tramo(t, tCong + 0.12, tInv + 0.12, ease.out);
    const qSubir = tramo(t, tInv - 0.10, tInv + 0.36, ease.out);

    const hieloG = o.bloqueEntrada.el.querySelector('.hielo-g');
    const ladrillosG = o.bloqueEntrada.el.querySelector('.ladrillos-g');
    if (hieloG) hieloG.style.opacity = String(lim(1 - qDeshielo).toFixed(3));
    if (ladrillosG) ladrillosG.style.opacity = String(lim(1 - qDeshielo * 0.92).toFixed(3));

    const temblor = t >= tCong - 0.1 && t < tInv ? Math.sin(t * 32) * (1 - qDeshielo) * 4 : 0;
    o.bloqueEntrada.poner({
      x: 360 + temblor,
      y: mezcla(562, 448, qSubir) + Math.sin(t * 2.3) * 4,
      s: mezcla(1.02, 0.62, qSubir) * qEnt,
      r: mezcla(-3, 0, qEnt) + Math.sin(t * 1.8) * 1.4,
      op: qEnt,
    });

    // Halo dorado en capa medio detrás del gráfico
    const qHalo = tramo(t, tInv, tBomba + 0.20, ease.out);
    o.haloOro.poner({
      x: 360,
      y: 652,
      s: 0.92 + 0.08 * Math.sin(t * 2.8),
      r: t * 22,
      op: qHalo * 0.85,
    });

    // 2) Gráfico INTERÉS COMPUESTO entra en "invierte" y se traza hasta tBomba ("multiplicarse")
    const qGraf = tramo(t, tInv - 0.06, tInv + 0.34, ease.back);
    const dtB = Math.max(0, t - tBomba);
    const pulsoG = t >= tBomba ? 1 + 0.065 * Math.sin(dtB * 11) * Math.exp(-dtB * 2.8) : 1;

    o.grafico.poner({
      x: 360,
      y: mezcla(764, 658, qGraf) + Math.sin(t * 2.4 + 0.9) * 4,
      s: 0.94 * qGraf * pulsoG,
      r: mezcla(-3.5, 0, qGraf) + Math.sin(t * 1.9) * 1.0,
      op: qGraf,
    });
    const qTrazo = tramo(t, tInv + 0.05, Math.max(tInv + 0.55, tBomba + 0.14), ease.out);
    o.grafico.trazar(qTrazo);

    // 3) Monedas doradas subiendo desde abajo hacia arriba en tBomba ("multiplicarse")
    const qMon = tramo(t, tBomba - 0.08, tBomba + 0.32, ease.out);
    o.monedasArriba.forEach((it, idx) => {
      if (qMon <= 0.01) {
        it.obj.poner({ op: 0 });
        return;
      }
      const p = (Math.max(0, t - tBomba) * it.vel + it.fase * 0.6) % 1;
      const x = lim(mezcla(84, 636, it.rx) + Math.sin(t * 2.6 + idx) * 18, 70, 650);
      const y = mezcla(782, 392, p);
      const op = qMon * Math.sin(p * Math.PI) * 0.94;
      it.obj.poner({
        x,
        y,
        s: 0.78 + 0.28 * Math.sin(p * Math.PI),
        r: t * it.rot,
        op,
      });
    });

    o.anilloLibre.poner(t, tInv, { x: 360, y: 492, r0: 38, r1: 175, dur: 0.36, col: C.hieloOsc });
    o.anilloBomba.poner(t, tBomba, { x: 360, y: 658, r0: 46, r1: 225, dur: 0.44, col: C.oro });
  },
});
