// Beat 16 — «EL RIESGO ES CONCENTRAR» · Acto 4 Falso dilema vs concentrar todo (arena).
import {
  armarBeat, C, poblarFondoPapel, objeto, crearAnillo, SVG_MONEDA, SVG_X,
  ease, tramo, mezcla, lim, FUENTE,
} from '../utileria/quiebra.js';
import {
  crearMiniBanco, crearColchon, crearAlcanciaConcentrar,
} from '../utileria/componentesBanco.js';

const T = C.tinta;

function crearTacheSuave(padre) {
  return objeto(
    padre,
    `<div style="width:128px;height:128px;border-radius:50%;background:${C.papel};border:6px solid ${C.rojo};display:flex;align-items:center;justify-content:center;box-sizing:border-box">${SVG_X(C.rojo, 76)}</div>`,
    128,
    128,
    { sombra: 5 }
  );
}

function crearFlechasConvergentes(padre) {
  const flechas = [
    { d: 'M36 44 L156 122', punta: '164,127 132,126 149,102' },
    { d: 'M504 44 L384 122', punta: '376,127 408,126 391,102' },
    { d: 'M36 336 L156 258', punta: '164,253 132,254 149,278' },
    { d: 'M504 336 L384 258', punta: '376,253 408,254 391,278' },
  ];
  const paths = flechas.map((f, i) =>
    `<g class="fl-${i}">
      <path class="flp-${i}" d="${f.d}" fill="none" stroke="${T}" stroke-width="16" stroke-linecap="round"/>
      <path d="${f.d}" fill="none" stroke="${C.ambar}" stroke-width="9" stroke-linecap="round"/>
      <polygon points="${f.punta}" fill="${C.rojo}" stroke="${T}" stroke-width="4" stroke-linejoin="round"/>
    </g>`
  ).join('');
  return objeto(
    padre,
    `<svg width="540" height="380" viewBox="0 0 540 380" style="display:block;overflow:visible">${paths}</svg>`,
    540,
    380,
    { sombra: 0 }
  );
}

function crearGrietaRuptura(padre) {
  const html = `<svg width="360" height="300" viewBox="0 0 360 300" style="display:block;overflow:visible">
    <path class="gr1" d="M136 96 L168 144 L144 196 L174 246" fill="none" stroke="${C.rojo}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="200" stroke-dashoffset="200"/>
    <path class="gr2" d="M222 102 L198 152 L226 196 L204 242" fill="none" stroke="${T}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="200" stroke-dashoffset="200"/>
    <path class="gr3" d="M104 162 L152 170 L182 148 L244 168" fill="none" stroke="${C.rojo}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="200" stroke-dashoffset="200"/>
  </svg>`;
  const obj = objeto(padre, html, 360, 300, { sombra: 0 });
  const gs = ['.gr1', '.gr2', '.gr3'].map((s) => obj.el.querySelector(s));
  obj.abrir = (q) => {
    const p = lim(q);
    gs.forEach((g, idx) => {
      if (g) g.setAttribute('stroke-dashoffset', (200 * (1 - lim((p - idx * 0.12) * 1.25))).toFixed(1));
    });
  };
  return obj;
}

function crearTrianguloPeligro(padre) {
  return objeto(
    padre,
    `<svg width="136" height="124" viewBox="0 0 136 124" style="display:block;overflow:visible">
      <polygon points="68,8 126,112 10,112" fill="${C.oroRealce}" stroke="${T}" stroke-width="9" stroke-linejoin="round"/>
      <polygon points="68,22 114,104 22,104" fill="none" stroke="${C.rojo}" stroke-width="6" stroke-linejoin="round"/>
      <rect x="61" y="42" width="14" height="36" rx="7" fill="${C.rojo}" stroke="${T}" stroke-width="3"/>
      <circle cx="68" cy="92" r="8" fill="${C.rojo}" stroke="${T}" stroke-width="3"/>
    </svg>`,
    136,
    124,
    { sombra: 7 }
  );
}

export const beat16 = armarBeat(16, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara(t, { palabra, duracion }) {
    const tConc = palabra('concentrar', 0, 5.84);
    const tSolo = palabra('solo', 0, 7.44);
    return {
      closeup: { tIni: tConc - 0.10, tFin: duracion - 0.42, orig: [360, 565], zoom: 1.18, vuelta: true },
      sacudidas: [[tConc, 0.16, 7], [tSolo, 0.24, 9]],
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 167, acento: C.rojo });
    const miniBanco = crearMiniBanco(capas.medio, { letrero: 'BANCO', colorTecho: C.azul });
    const colchon = crearColchon(capas.medio);
    const flechas = crearFlechasConvergentes(capas.medio);
    const vsBadge = objeto(
      capas.heroe,
      `<div style="width:82px;height:82px;border-radius:50%;background:${C.violeta};border:6px solid ${T};display:flex;align-items:center;justify-content:center;font-family:${FUENTE};font-weight:900;font-size:30px;color:${C.blanco}">VS</div>`,
      82,
      82,
      { sombra: 6 }
    );
    const tacheIzq = crearTacheSuave(capas.heroe);
    const tacheDer = crearTacheSuave(capas.heroe);
    const noEsEsto = objeto(
      capas.frente,
      `<div style="width:316px;height:78px;box-sizing:border-box;background:${C.papel};border:7px solid ${C.rojo};border-radius:20px;display:flex;align-items:center;justify-content:center;gap:14px;font-family:${FUENTE}">
        ${SVG_X(C.rojo, 34)}
        <div style="font-weight:900;font-size:32px;color:${C.rojo};white-space:nowrap">NO ES ESTO</div>
      </div>`,
      316,
      78,
      { sombra: 7 }
    );
    const alcancia = crearAlcanciaConcentrar(capas.heroe);
    const grietaExtra = crearGrietaRuptura(capas.heroe);
    const monedasConv = Array.from({ length: 8 }, () => objeto(capas.frente, SVG_MONEDA(36), 36, 36, { sombra: 4 }));
    const badgeLugar = objeto(
      capas.frente,
      `<div style="width:356px;height:72px;box-sizing:border-box;background:${C.rojo};border:6px solid ${T};border-radius:20px;display:flex;align-items:center;justify-content:center;font-family:${FUENTE};font-weight:900;font-size:28px;color:${C.blanco};letter-spacing:.02em">100% EN UN LUGAR</div>`,
      356,
      72,
      { sombra: 7 }
    );
    const peligro = crearTrianguloPeligro(capas.frente);
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 8 });
    const anilloSolo = crearAnillo(capas.frente, { color: C.oro, grosor: 7 });
    return {
      decor, miniBanco, colchon, flechas, vsBadge, tacheIzq, tacheDer, noEsEsto,
      alcancia, grietaExtra, monedasConv, badgeLugar, peligro, anillo, anilloSolo,
    };
  },
  render(o, t, { palabra, tBomba }) {
    const tNo = palabra('no', 0, 2.98);
    const tBanco = palabra('banco', 0, 3.28);
    const tColchon = palabra('colchon', 0, 3.84);
    const tReal = palabra('real', 0, 5.36);
    const tConc = palabra('concentrar', 0, 5.84);
    const tSolo = palabra('solo', 0, 7.44);
    o.decor.actualizar(t);

    const qEnt = tramo(t, 0.10, 0.62, ease.out);
    const qNo = tramo(t, tNo - 0.14, tNo + 0.24, ease.back);
    const qTacheI = tramo(t, tBanco - 0.12, tBanco + 0.22, ease.back);
    const qTacheD = tramo(t, tColchon - 0.12, tColchon + 0.22, ease.back);
    const qSalDilema = tramo(t, tReal - 0.42, tReal + 0.08, ease.inOut);
    const qAlc = tramo(t, tReal - 0.12, tConc + 0.12, ease.back);
    const qConc = tramo(t, tConc - 0.12, tConc + 0.36, ease.out);
    const qSolo = tramo(t, tSolo - 0.14, tSolo + 0.28, ease.back);

    // Fase A: falso dilema mini-banco vs colchón tachados suavemente + NO ES ESTO
    const visDilema = qEnt * (1 - qSalDilema);
    const sepDilema = mezcla(0, 120, qSalDilema);
    o.miniBanco.poner({
      x: 196 - sepDilema,
      y: 530 + Math.sin(t * 2.5) * 4,
      s: 0.72 * qEnt * mezcla(1, 0.76, qSalDilema),
      r: -2.5,
      op: visDilema * mezcla(1, 0.56, qTacheI),
    });
    o.colchon.poner({
      x: 524 + sepDilema,
      y: 540 + Math.sin(t * 2.5 + 1.2) * 4,
      s: 0.72 * qEnt * mezcla(1, 0.76, qSalDilema),
      r: 2.5,
      op: visDilema * mezcla(1, 0.56, qTacheD),
    });
    o.vsBadge.poner({
      x: 360,
      y: 535,
      s: 0.94 * visDilema,
      r: Math.sin(t * 3.5) * 4,
      op: visDilema * mezcla(1, 0.45, qNo),
    });
    o.tacheIzq.poner({ x: 196 - sepDilema, y: 530, s: 0.92 * qTacheI, op: qTacheI * (1 - qSalDilema) * 0.9 });
    o.tacheDer.poner({ x: 524 + sepDilema, y: 540, s: 0.92 * qTacheD, op: qTacheD * (1 - qSalDilema) * 0.9 });
    o.noEsEsto.poner({
      x: 360,
      y: mezcla(768, 708, qNo),
      s: 0.98 * qNo,
      r: -1.5,
      op: qNo * (1 - qSalDilema),
    });

    // Fase B & C: alcancía gigante al centro recibiendo todas las monedas con flechas convergentes
    const pulsoFle = 1 + 0.05 * Math.sin(t * 7);
    o.flechas.poner({ x: 360, y: 565, s: 0.98 * qAlc * pulsoFle, op: qAlc * 0.92 });

    const dtSolo = Math.max(0, t - tSolo);
    const dtConc = Math.max(0, t - tConc);
    const vibra =
      (t >= tConc ? Math.sin(dtConc * 24) * 3.2 * qConc : 0) +
      (t >= tSolo ? Math.sin(dtSolo * 44) * 6.5 * qSolo : 0);
    const hincha = mezcla(1.00, 1.12, qConc) + 0.03 * Math.sin(t * 8) * qSolo;

    o.alcancia.poner({
      x: 360 + vibra,
      y: 572 + Math.sin(t * 2.8) * 4,
      s: 0.98 * qAlc * hincha,
      r: vibra * 0.45,
      op: qAlc,
    });
    o.alcancia.agrietar(lim(qConc * 0.45 + qSolo * 0.55));

    o.grietaExtra.poner({
      x: 360 + vibra,
      y: 572 + Math.sin(t * 2.8) * 4,
      s: 0.98 * qAlc * hincha,
      r: vibra * 0.45,
      op: qSolo,
    });
    o.grietaExtra.abrir(qSolo);

    // 8 monedas convergiendo desde las 4 esquinas hacia la ranura de la alcancía
    const origenes = [
      [96, 398], [624, 398], [96, 725], [624, 725],
      [152, 385], [568, 385], [152, 742], [568, 742],
    ];
    o.monedasConv.forEach((m, i) => {
      if (qAlc <= 0.05) { m.poner({ op: 0 }); return; }
      const u = (Math.max(0, t - (tReal - 0.10)) * 0.95 + i / 8) % 1;
      const [ox, oy] = origenes[i];
      const mx = mezcla(ox, 360, ease.in(u));
      const my = mezcla(oy, 492, ease.in(u)) - Math.sin(u * Math.PI) * 28;
      m.poner({
        x: mx,
        y: my,
        s: mezcla(0.98, 0.52, u) * qAlc,
        r: t * (160 + i * 24),
        op: Math.sin(u * Math.PI) * qAlc,
      });
    });

    // Placa inferior "100% EN UN LUGAR" + triángulo de peligro en "un solo lugar"
    o.badgeLugar.poner({
      x: 360,
      y: mezcla(790, 748, qConc),
      s: 0.96 * qConc,
      op: qConc,
    });

    o.peligro.poner({
      x: 534,
      y: 446 + Math.sin(t * 9) * 5,
      s: mezcla(1.26, 0.96, qSolo) * qSolo * (1 + 0.05 * Math.sin(t * 12)),
      r: 8 + Math.sin(t * 10) * 5,
      op: qSolo,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 565, r0: 60, r1: 250, dur: 0.38, col: C.rojo });
    o.anilloSolo.poner(t, tSolo, { x: 360, y: 565, r0: 55, r1: 230, dur: 0.36, col: C.oro });
  },
});
