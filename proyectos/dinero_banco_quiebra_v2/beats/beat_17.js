// Beat 17 — «¿TÚ EN QUÉ CONFÍAS MÁS?» · Acto 4 Crema (Síntesis + Tablero de debate polarizante 1/2/3 para comentarios).
import {
  armarBeat, C, objeto, FUENTE, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/quiebraV2.js';
import { crearTarjetaDato, crearParticulasEstrellas } from '../utileria/componentesUsa.js';

/** Columna de votación limpia para el debate en comentarios (190×248). */
function crearColumnaDebate(padre, { num = '1', titulo = 'BANCO', sub = 'GRANDE', color = C.azul } = {}) {
  const html = `<svg width="192" height="248" viewBox="0 0 192 248" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect class="db-glow" x="0" y="0" width="192" height="248" rx="26" fill="none" stroke="${color}" stroke-width="8" opacity="0"/>
    <rect x="8" y="8" width="176" height="232" rx="22" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="8" y="8" width="176" height="62" rx="20" fill="${color}" stroke="${C.tinta}" stroke-width="5.5"/>
    <rect x="8" y="48" width="176" height="22" fill="${color}"/>
    <line x1="8" y1="70" x2="184" y2="70" stroke="${C.tinta}" stroke-width="4.5"/>
    <text x="96" y="50" text-anchor="middle" font-weight="900" font-size="30" fill="${C.blanco}">OPCIÓN ${num}</text>
    <text x="96" y="128" text-anchor="middle" font-weight="900" font-size="24" fill="${C.tinta}">${titulo}</text>
    <text x="96" y="160" text-anchor="middle" font-weight="900" font-size="20" fill="${color}">${sub}</text>
    <!-- Burbuja de comentario SVG limpia -->
    <g transform="translate(96 204)">
      <path d="M-24 -14 H24 A5 5 0 0 1 29 -9 V6 A5 5 0 0 1 24 11 H4 L-8 20 V11 H-24 A5 5 0 0 1 -29 6 V-9 A5 5 0 0 1 -24 -14 Z"
        fill="${color}" stroke="${C.tinta}" stroke-width="3.5"/>
      <circle cx="-10" cy="-2" r="3" fill="${C.blanco}"/>
      <circle cx="0" cy="-2" r="3" fill="${C.blanco}"/>
      <circle cx="10" cy="-2" r="3" fill="${C.blanco}"/>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 192, 248, { sombra: 8 });
  const glow = obj.el.querySelector('.db-glow');
  obj.iluminar = (q) => { if (glow) glow.setAttribute('opacity', lim(q).toFixed(3)); };
  return obj;
}

export const beat17 = armarBeat(17, {
  fxImpacto: true,
  camara(t, { palabra, tBomba, duracion }) {
    const closeup = { tIni: tBomba - 0.10, tFin: duracion - 0.24, orig: [360, 585], zoom: 1.13, vuelta: true };
    return {
      closeup,
      punch: [
        { t: tBomba, amp: 0.08 },
        { t: palabra('bancos', 0, 6.34), amp: 0.05 },
        { t: palabra('cooperativas', 0, 7.08), amp: 0.05 },
        { t: palabra('efectivo', 0, 7.68), amp: 0.06 },
      ],
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 117, acento: C.violeta });
    const lluvia = crearParticulasEstrellas(capas.medio, { n: 5, semilla: 171 });
    const m1 = crearTarjetaDato(capas.heroe, { titulo: 'EL BANCO', valor: 'NO ROBA', sub: 'SI ES ASEGURADO', color: C.azul, ancho: 274, alto: 146 });
    const m2 = crearTarjetaDato(capas.heroe, { titulo: 'LOGO EN APP', valor: 'NO BASTA', sub: 'VERIFICA PRIMERO', color: C.rojo, ancho: 274, alto: 146 });
    const d1 = crearColumnaDebate(capas.heroe, { num: '1', titulo: 'BANCOS', sub: 'GRANDES', color: C.azul });
    const d2 = crearColumnaDebate(capas.heroe, { num: '2', titulo: 'COOP.', sub: 'NCUA', color: C.verde });
    const d3 = crearColumnaDebate(capas.heroe, { num: '3', titulo: 'EFECTIVO', sub: 'EN CASA', color: C.ambar });
    const anillo = crearAnillo(capas.frente, { color: C.violeta, grosor: 8 });
    return { decor, lluvia, m1, m2, d1, d2, d3, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tLogo = palabra('logo', 0, 2.66);
    const tBancos = palabra('bancos', 0, 6.34);
    const tCoop = palabra('cooperativas', 0, 7.08);
    const tEfec = palabra('efectivo', 0, 7.68);

    o.decor.actualizar(t);
    o.lluvia.actualizar(t, { xMin: 100, xMax: 610, yMin: 360, alto: 380, vel: 95, op: 0.50 });

    const qEnt = tramo(t, 0.0, 0.42, ease.out);
    const qM2 = tramo(t, tLogo - 0.25, tLogo + 0.30, ease.back);
    const qDebate = tramo(t, tBomba - 0.16, tBomba + 0.38, ease.inOut);
    const q1 = tramo(t, tBancos - 0.18, tBancos + 0.26, ease.back);
    const q2 = tramo(t, tCoop - 0.18, tCoop + 0.26, ease.back);
    const q3 = tramo(t, tEfec - 0.18, tEfec + 0.26, ease.back);

    // Fase 1: 2 tarjetas de síntesis que se repliegan al abrir el debate
    o.m1.poner({
      x: 204,
      y: mezcla(548, 396, qDebate) + Math.sin(t * 2.1) * 4,
      s: mezcla(0.96, 0.54, qDebate) * qEnt,
      r: -2,
      op: lim(1 - qDebate * 0.9),
    });
    o.m2.poner({
      x: 516,
      y: mezcla(548, 396, qDebate) + Math.cos(t * 2.2) * 4,
      s: mezcla(0.96, 0.54, qDebate) * lim(qM2),
      r: 2,
      op: lim(qM2 * 1.4 * (1 - qDebate * 0.9)),
    });

    // Fase 2: Las 3 opciones del debate se encienden al mencionarse
    o.d1.iluminar(q1);
    o.d1.poner({
      x: 156,
      y: 590 - Math.sin(lim(q1) * Math.PI) * 16 + Math.sin(t * 2.3) * 4,
      s: 0.42 + 0.54 * qDebate + 0.06 * q1,
      r: -2.5,
      op: lim(qDebate * 1.4),
    });

    o.d2.iluminar(q2);
    o.d2.poner({
      x: 360,
      y: 576 - Math.sin(lim(q2) * Math.PI) * 16 + Math.cos(t * 2.4) * 4,
      s: 0.42 + 0.56 * qDebate + 0.06 * q2,
      r: 0,
      op: lim(qDebate * 1.4),
    });

    o.d3.iluminar(q3);
    o.d3.poner({
      x: 564,
      y: 590 - Math.sin(lim(q3) * Math.PI) * 16 + Math.sin(t * 2.2 + 1) * 4,
      s: 0.42 + 0.54 * qDebate + 0.06 * q3,
      r: 2.5,
      op: lim(qDebate * 1.4),
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 580, r0: 36, r1: 225, dur: 0.45 });
  },
});
