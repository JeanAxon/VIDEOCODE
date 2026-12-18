// Beat 18 — «PROTECCIÓN 2: REPARTE» · Acto 5 Repartir en dos bancos y resistir si uno falla.
import {
  armarBeat, C, poblarFondoPapel, objeto, crearAnillo, SVG_MONEDA, SVG_CHECK, SVG_X,
  ease, tramo, mezcla, lim, FUENTE, FUENTE_MONO,
} from '../utileria/quiebra.js';
import { crearMiniBanco } from '../utileria/componentesBanco.js';

const T = C.tinta;

function crearLineasEstres(padre) {
  const trazos = [
    'M44 68 L14 44', 'M28 134 L4 134', 'M44 198 L16 218',
    'M316 68 L346 44', 'M332 134 L356 134', 'M316 198 L344 218',
  ].map((d) => `<path d="${d}" fill="none" stroke="${C.rojo}" stroke-width="9" stroke-linecap="round"/>`).join('');
  return objeto(
    padre,
    `<svg width="360" height="260" viewBox="0 0 360 260" style="display:block;overflow:visible">${trazos}</svg>`,
    360,
    260,
    { sombra: 0 }
  );
}

function crearFlechaReparto(padre) {
  const html = `<svg width="420" height="120" viewBox="0 0 420 120" style="display:block;overflow:visible">
    <path class="arco" d="M58 96 Q210 8 358 84" fill="none" stroke="${C.verde}" stroke-width="11" stroke-linecap="round" stroke-dasharray="380" stroke-dashoffset="380"/>
    <polygon class="punta" points="372,92 332,96 352,62" fill="${C.verde}" stroke="${T}" stroke-width="4" stroke-linejoin="round" opacity="0"/>
  </svg>`;
  const obj = objeto(padre, html, 420, 120, { sombra: 0 });
  const arco = obj.el.querySelector('.arco');
  const punta = obj.el.querySelector('.punta');
  obj.trazar = (q) => {
    const p = lim(q);
    if (arco) arco.setAttribute('stroke-dashoffset', (380 * (1 - p)).toFixed(1));
    if (punta) punta.style.opacity = p > 0.72 ? '1' : '0';
  };
  return obj;
}

function crearGrietaBanco(padre) {
  const html = `<svg width="280" height="260" viewBox="0 0 280 260" style="display:block;overflow:visible">
    <rect class="velo" x="24" y="84" width="232" height="156" rx="10" fill="${C.rojo}" fill-opacity="0"/>
    <path class="gr1" d="M126 26 L154 88 L120 138 L166 190 L138 242" fill="none" stroke="${T}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="280" stroke-dashoffset="280"/>
    <path class="gr2" d="M126 26 L154 88 L120 138 L166 190 L138 242" fill="none" stroke="${C.rojo}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="280" stroke-dashoffset="280"/>
  </svg>`;
  const obj = objeto(padre, html, 280, 260, { sombra: 0 });
  const velo = obj.el.querySelector('.velo');
  const g1 = obj.el.querySelector('.gr1');
  const g2 = obj.el.querySelector('.gr2');
  obj.aplicar = (q) => {
    const p = lim(q);
    if (velo) velo.setAttribute('fill-opacity', (0.28 * p).toFixed(3));
    if (g1) g1.setAttribute('stroke-dashoffset', (280 * (1 - p)).toFixed(1));
    if (g2) g2.setAttribute('stroke-dashoffset', (280 * (1 - p)).toFixed(1));
  };
  return obj;
}

function crearHaloSalvo(padre) {
  const rayos = Array.from({ length: 12 }, (_, i) => {
    const a = (i * 30 * Math.PI) / 180;
    const x1 = (160 + Math.cos(a) * 86).toFixed(1);
    const y1 = (160 + Math.sin(a) * 86).toFixed(1);
    const x2 = (160 + Math.cos(a) * 146).toFixed(1);
    const y2 = (160 + Math.sin(a) * 146).toFixed(1);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${i % 2 ? C.verde : C.oroRealce}" stroke-width="9" stroke-linecap="round"/>`;
  }).join('');
  return objeto(
    padre,
    `<svg width="320" height="320" viewBox="0 0 320 320" style="display:block;overflow:visible">
      <circle cx="160" cy="160" r="112" fill="${C.verde}" fill-opacity="0.24"/>
      ${rayos}
    </svg>`,
    320,
    320,
    { sombra: 0 }
  );
}

function crearPlacaPct(padre, { texto = 'BANCO A (50%)', fondo = C.azulClaro, color = C.azul } = {}) {
  return objeto(
    padre,
    `<div style="width:260px;height:66px;box-sizing:border-box;background:${fondo};border:6px solid ${T};border-radius:18px;display:flex;align-items:center;justify-content:center;font-family:${FUENTE};font-weight:900;font-size:24px;color:${color};white-space:nowrap">${texto}</div>`,
    260,
    66,
    { sombra: 6 }
  );
}

export const beat18 = armarBeat(18, {
  fxImpacto: true,
  camara(t, { palabra, duracion }) {
    const tUno = palabra('uno', 0, 7.12);
    const tFalla = palabra('falla', 0, 7.32);
    return {
      closeup: { tIni: tUno - 0.28, tFin: duracion - 0.38, orig: [524, 565], zoom: 1.18, vuelta: true },
      sacudidas: [[tFalla, 0.22, 8]],
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 189, acento: C.verde });
    const flecha = crearFlechaReparto(capas.medio);
    const haloSalvo = crearHaloSalvo(capas.medio);
    const estres = crearLineasEstres(capas.medio);
    const bancoA = crearMiniBanco(capas.heroe, { letrero: 'BANCO A', colorTecho: C.azul });
    const grietaA = crearGrietaBanco(capas.heroe);
    const bancoB = crearMiniBanco(capas.heroe, { letrero: 'BANCO B', colorTecho: C.verde });
    const badge100 = objeto(
      capas.frente,
      `<div style="width:248px;height:78px;box-sizing:border-box;background:${C.rojo};border:6px solid ${T};border-radius:20px;display:flex;align-items:center;justify-content:center;gap:12px;font-family:${FUENTE_MONO}">
        <div style="font-weight:900;font-size:40px;color:${C.blanco}">100%</div>
      </div>`,
      248,
      78,
      { sombra: 7 }
    );
    const placaA = crearPlacaPct(capas.frente, { texto: 'BANCO A (50%)', fondo: C.azulClaro, color: C.azul });
    const placaB = crearPlacaPct(capas.frente, { texto: 'BANCO B (50%)', fondo: C.verdePapel, color: C.verde });
    const selloFalla = objeto(
      capas.frente,
      `<div style="width:238px;height:74px;box-sizing:border-box;background:${C.rojo};border:6px solid ${T};border-radius:18px;display:flex;align-items:center;justify-content:center;gap:14px;font-family:${FUENTE}">
        ${SVG_X(C.blanco, 30)}
        <div style="font-weight:900;font-size:32px;color:${C.blanco}">FALLA</div>
      </div>`,
      238,
      74,
      { sombra: 7 }
    );
    const selloSalvo = objeto(
      capas.frente,
      `<div style="width:256px;height:74px;box-sizing:border-box;background:${C.verde};border:6px solid ${T};border-radius:18px;display:flex;align-items:center;justify-content:center;gap:14px;font-family:${FUENTE}">
        <div style="width:40px;height:40px;border-radius:50%;background:${C.papel};border:3.5px solid ${T};display:flex;align-items:center;justify-content:center;flex-shrink:0">${SVG_CHECK(C.verde, 24)}</div>
        <div style="font-weight:900;font-size:28px;color:${C.blanco};white-space:nowrap">A SALVO</div>
      </div>`,
      256,
      74,
      { sombra: 7 }
    );
    const monedasVuelo = Array.from({ length: 5 }, () => objeto(capas.frente, SVG_MONEDA(36), 36, 36, { sombra: 4 }));
    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 7 });
    const anilloSalvo = crearAnillo(capas.frente, { color: C.verde, grosor: 8 });
    return {
      decor, flecha, haloSalvo, estres, bancoA, grietaA, bancoB,
      badge100, placaA, placaB, selloFalla, selloSalvo, monedasVuelo, anillo, anilloSalvo,
    };
  },
  render(o, t, { palabra, tBomba }) {
    const tUna = palabra('una', 0, 2.60);
    const tReparte = palabra('reparte', 0, 3.94);
    const tDos = palabra('dos', 0, 5.34);
    const tFalla = palabra('falla', 0, 7.32);
    o.decor.actualizar(t);

    const qEnt = tramo(t, 0.10, 0.62, ease.out);
    const qUna = tramo(t, tUna - 0.18, tUna + 0.24, ease.back);
    const qSep = tramo(t, tReparte - 0.12, tReparte + 0.48, ease.back);
    const qDos = tramo(t, tDos - 0.20, tDos + 0.22, ease.back);
    const qFalla = tramo(t, tFalla - 0.24, tFalla + 0.22, ease.back);

    // Fase A: un solo banco sobrecargado temblando (100% en rojo)
    const qSobre = qUna * (1 - qSep);
    const temblorA = Math.sin(t * 32) * 5.5 * qSobre;
    const dtF = Math.max(0, t - tFalla);
    const golpeA = t >= tFalla - 0.18 ? Math.sin(dtF * 42) * Math.exp(-dtF * 3.5) * 8 : 0;

    o.estres.poner({
      x: 360 + temblorA,
      y: 545,
      s: (0.98 + 0.06 * Math.sin(t * 14)) * qSobre,
      op: qSobre * 0.92,
    });
    o.badge100.poner({
      x: 360 + temblorA,
      y: 716 + Math.sin(t * 8) * 3,
      s: 0.98 * qSobre,
      r: Math.sin(t * 12) * 3,
      op: qSobre,
    });

    // Fase B: separación física en BANCO A (izq) y BANCO B (der)
    const xA = mezcla(360, 196, qSep) + temblorA + golpeA;
    const yA = 548 + Math.sin(t * 2.4) * 4 + 10 * qFalla;
    const sA = mezcla(0.98, 0.80, qSep) * mezcla(1, 0.90, qFalla) * qEnt;
    const rA = mezcla(0, -2, qSep) - 6 * qFalla;

    o.bancoA.poner({ x: xA, y: yA, s: sA, r: rA, op: qEnt * mezcla(1, 0.72, qFalla) });
    o.grietaA.poner({ x: xA, y: yA, s: sA, r: rA, op: qFalla });
    o.grietaA.aplicar(qFalla);

    const xB = mezcla(360, 524, qSep);
    const yB = mezcla(548, 532, qFalla) + Math.sin(t * 2.4 + 1.4) * 4;
    const sB = mezcla(0.42, 0.80, qSep) * mezcla(1, 1.14, qFalla);

    // Halo brillante detrás de BANCO B cuando BANCO A falla
    o.haloSalvo.poner({ x: xB, y: yB, s: 1.04 * qFalla, r: t * 26, op: qFalla * 0.94 });
    o.bancoB.poner({ x: xB, y: yB, s: sB, r: mezcla(2, 0, qFalla), op: qSep });

    // Flecha de reparto + monedas volando en arco de A hacia B
    const visFlujo = qSep * (1 - qFalla);
    o.flecha.poner({ x: 360, y: 414, s: 0.95 * visFlujo, op: visFlujo * 0.92 });
    o.flecha.trazar(tramo(t, tReparte, tDos + 0.10, ease.out));

    const dtRep = Math.max(0, t - tReparte);
    o.monedasVuelo.forEach((m, i) => {
      if (visFlujo <= 0.04) { m.poner({ op: 0 }); return; }
      const u = (dtRep * 0.95 + i / 5) % 1;
      const mx = mezcla(206, 514, u);
      const my = 515 - Math.sin(u * Math.PI) * 124;
      m.poner({
        x: mx,
        y: my,
        s: 0.92 * visFlujo,
        r: dtRep * 200 + i * 72,
        op: Math.sin(u * Math.PI) * visFlujo,
      });
    });

    // Placas BANCO A (50%) y BANCO B (50%) -> reemplazadas en "falla" por FALLA y A SALVO
    const visPct = qDos * (1 - qFalla);
    o.placaA.poner({ x: 196, y: 702, s: 0.96 * visPct, op: visPct });
    o.placaB.poner({ x: 524, y: 702, s: 0.96 * visPct, op: visPct });

    o.selloFalla.poner({
      x: 196,
      y: mezcla(768, 704, qFalla),
      s: mezcla(1.22, 0.96, qFalla) * qFalla,
      r: -4,
      op: qFalla,
    });
    o.selloSalvo.poner({
      x: 524,
      y: mezcla(768, 704, qFalla),
      s: mezcla(1.24, 1.00, qFalla) * qFalla,
      r: 2,
      op: qFalla,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 545, r0: 56, r1: 240, dur: 0.36, col: C.verde });
    o.anilloSalvo.poner(t, tFalla, { x: 524, y: 536, r0: 48, r1: 215, dur: 0.38, col: C.verde });
  },
});
