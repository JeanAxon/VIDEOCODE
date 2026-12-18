// Beat 23 — «NI TODO NI NADA» · Acto 6 Balance inicial y 3 pilares grandes con iconos propios.
import { crearAnillo, ease, tramo, mezcla } from '@libreria/papel2d/index.js';
import { armarBeat, C, objeto, poblarFondoPapel, FUENTE, FUENTE_MONO, SVG_CHECK, SVG_X, SVG_ESCUDO } from '../utileria/quiebra.js';

function crearTarjetaMito(padre, { titulo, badge, colorBadge, esEstado = true }) {
  const icono = esEstado
    ? `<svg width="110" height="86" viewBox="0 0 110 86" style="display:block;overflow:visible">
        <polygon points="55,6 10,32 100,32" fill="${C.azul}" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
        <rect x="16" y="32" width="78" height="44" rx="6" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="5"/>
        <rect x="26" y="40" width="14" height="30" rx="3" fill="${C.papel}" stroke="${C.tinta}" stroke-width="3"/>
        <rect x="48" y="40" width="14" height="30" rx="3" fill="${C.papel}" stroke="${C.tinta}" stroke-width="3"/>
        <rect x="70" y="40" width="14" height="30" rx="3" fill="${C.papel}" stroke="${C.tinta}" stroke-width="3"/>
      </svg>`
    : `<svg width="110" height="86" viewBox="0 0 110 86" style="display:block;overflow:visible">
        <rect x="14" y="10" width="82" height="68" rx="14" fill="${C.azul}" stroke="${C.tinta}" stroke-width="5"/>
        <circle cx="55" cy="44" r="22" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="4.5"/>
        <text x="55" y="53" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="26" fill="${C.tinta}">$</text>
      </svg>`;
  const glifo = esEstado ? SVG_X(C.blanco, 22) : SVG_CHECK(C.blanco, 22);
  const html = `<div style="width:286px;height:278px;box-sizing:border-box;border:7px solid ${C.tinta};border-radius:24px;background:${C.papel};padding:18px 16px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;font-family:${FUENTE}">
    <div style="font-weight:900;font-size:28px;color:${C.tinta}">${titulo}</div>
    ${icono}
    <div style="width:100%;height:56px;box-sizing:border-box;border:5px solid ${C.tinta};border-radius:14px;background:${colorBadge};display:flex;align-items:center;justify-content:center;gap:14px;padding:0 10px">
      <div style="flex-shrink:0">${glifo}</div>
      <div style="font-weight:900;font-size:22px;color:${C.blanco};white-space:nowrap">${badge}</div>
    </div>
  </div>`;
  return objeto(padre, html, 286, 278, { sombra: 8 });
}

function crearSeparadorBalance(padre) {
  const html = `<div style="width:68px;height:68px;box-sizing:border-box;border:6px solid ${C.tinta};border-radius:50%;background:${C.oroRealce};display:flex;align-items:center;justify-content:center;font-family:${FUENTE};font-weight:900;font-size:34px;color:${C.tinta}">≠</div>`;
  return objeto(padre, html, 68, 68, { sombra: 6 });
}

function crearColumnaPilar(padre, { num, titulo, sub, color, iconoHtml }) {
  const html = `<div style="width:198px;height:336px;box-sizing:border-box;border:7px solid ${C.tinta};border-radius:24px;background:${C.papel};overflow:hidden;display:flex;flex-direction:column;align-items:center;font-family:${FUENTE}">
    <div style="width:100%;height:58px;background:${color};border-bottom:6px solid ${C.tinta};display:flex;align-items:center;justify-content:center;font-weight:900;font-size:30px;color:${C.blanco}">${num}</div>
    <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:space-evenly;padding:12px 10px">
      <div>${iconoHtml}</div>
      <div style="font-weight:900;font-size:25px;color:${C.tinta};text-align:center;line-height:1.05">${titulo}</div>
      <div style="padding:5px 12px;border:4px solid ${C.tinta};border-radius:10px;background:${C.blanco};font-family:${FUENTE_MONO};font-weight:900;font-size:22px;color:${color};white-space:nowrap">${sub}</div>
    </div>
  </div>`;
  return objeto(padre, html, 198, 336, { sombra: 8 });
}

const ICONO_CINTA_LIMITE = `<svg width="118" height="78" viewBox="0 0 118 78" style="display:block;overflow:visible">
  <line x1="6" y1="39" x2="112" y2="39" stroke="${C.violeta}" stroke-width="8" stroke-dasharray="12 8" stroke-linecap="round"/>
  <rect x="20" y="14" width="78" height="50" rx="14" fill="${C.violeta}" stroke="${C.tinta}" stroke-width="5"/>
  <text x="59" y="48" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="24" fill="${C.blanco}">$32K</text>
</svg>`;

const ICONO_CHECK_PROCESO = `<svg width="92" height="92" viewBox="0 0 92 92" style="display:block;overflow:visible">
  <rect x="12" y="10" width="68" height="72" rx="14" fill="${C.verdePapel}" stroke="${C.tinta}" stroke-width="5.5"/>
  <path d="M26 48 L41 62 L67 30" fill="none" stroke="${C.tinta}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M26 48 L41 62 L67 30" fill="none" stroke="${C.verde}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

export const beat23 = armarBeat(23, {
  camara: (_t, { palabra, duracion }) => ({
    closeup: {
      tIni: palabra('seguro', 0, 4.86) - 0.14,
      tFin: duracion - 0.38,
      orig: [360, 588],
      zoom: 1.14,
      vuelta: true,
    },
  }),
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 234, acento: C.violeta });
    const tarEstado = crearTarjetaMito(capas.medio, {
      titulo: 'ESTADO', badge: 'NO TODO', colorBadge: C.rojo, esEstado: true,
    });
    const tarBanco = crearTarjetaMito(capas.medio, {
      titulo: 'BANCO', badge: 'NO SE QUEDA', colorBadge: C.azul, esEstado: false,
    });
    const separador = crearSeparadorBalance(capas.frente);

    const col1 = crearColumnaPilar(capas.heroe, {
      num: '1', titulo: 'SEGURO', sub: 'CUBRE', color: C.azul, iconoHtml: SVG_ESCUDO(C.azul, 84),
    });
    const col2 = crearColumnaPilar(capas.heroe, {
      num: '2', titulo: 'LÍMITE', sub: '$32K', color: C.violeta, iconoHtml: ICONO_CINTA_LIMITE,
    });
    const col3 = crearColumnaPilar(capas.heroe, {
      num: '3', titulo: 'PROCESO', sub: 'OFICIAL', color: C.verde, iconoHtml: ICONO_CHECK_PROCESO,
    });
    const anillo = crearAnillo(capas.frente, { color: C.violeta, grosor: 8 });
    return { decor, tarEstado, tarBanco, separador, col1, col2, col3, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tEstado = palabra('estado', 0, 0.62);
    const tBanco = palabra('banco', 0, 2.56);
    const tHay = palabra('hay', 0, 4.64);
    const tSeg = palabra('seguro', 0, 4.86);
    const tLim = palabra('limite', 0, 5.66);
    const tProc = palabra('proceso', 0, 6.42);

    o.decor.actualizar(t);

    // Fase A: ESTADO: NO TODO (izq) y BANCO: NO SE QUEDA (der), luego se despeja el centro
    const qEst = tramo(t, Math.max(0.10, tEstado - 0.14), tEstado + 0.28, ease.back);
    const qBan = tramo(t, tBanco - 0.18, tBanco + 0.26, ease.back);
    const qDespeja = tramo(t, tHay - 0.18, tHay + 0.26, ease.inOut);

    o.tarEstado.poner({
      x: mezcla(202, 20, qDespeja),
      y: 562 + Math.sin(t * 2.2) * 4,
      s: 0.96 * qEst * (1 - 0.25 * qDespeja),
      r: -2,
      op: qEst * (1 - qDespeja),
    });
    o.tarBanco.poner({
      x: mezcla(518, 700, qDespeja),
      y: 562 + Math.sin(t * 2.2 + 1.4) * 4,
      s: 0.96 * qBan * (1 - 0.25 * qDespeja),
      r: 2,
      op: qBan * (1 - qDespeja),
    });
    o.separador.poner({
      x: 360,
      y: 562,
      s: 0.95 * qBan * (1 - qDespeja),
      op: qBan * (1 - qDespeja),
    });

    // Fase B & C: 3 columnas grandes con iconos propios encendiéndose 1 a 1
    const cols = [
      { obj: o.col1, tOn: tSeg,  x: 148 },
      { obj: o.col2, tOn: tLim,  x: 360 },
      { obj: o.col3, tOn: tProc, x: 572 },
    ];
    cols.forEach(({ obj, tOn, x }, idx) => {
      const q = tramo(t, tOn - 0.10, tOn + 0.28, ease.back);
      const lat = t >= tOn ? 1 + 0.06 * Math.sin((t - tOn) * 10) * Math.exp(-(t - tOn) * 3.4) : 1;
      obj.poner({
        x,
        y: 588 + Math.sin(t * 2.4 + idx) * 3.5,
        s: 0.96 * q * lat,
        r: (idx - 1) * 1.2,
        op: q,
      });
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 588, r0: 55, r1: 230, dur: 0.36, col: C.violeta });
  },
});
