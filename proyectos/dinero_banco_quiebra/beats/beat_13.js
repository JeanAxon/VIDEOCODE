// Beat 13 — «BANCO O COLCHÓN» · Acto 4 La familia se divide (arena).
import {
  armarBeat, C, poblarFondoPapel, objeto, crearAnillo, ease, tramo, mezcla, lim, FUENTE,
} from '../utileria/quiebra.js';
import {
  crearBalanza, crearMiniBanco, crearColchon, montarDonCarlos,
} from '../utileria/componentesBanco.js';

const T = C.tinta;

function crearPanelBando(padre, { fondo = C.azulClaro, borde = C.azul } = {}) {
  return objeto(
    padre,
    `<svg width="268" height="330" viewBox="0 0 268 330" style="display:block;overflow:visible">
      <rect x="8" y="8" width="252" height="314" rx="28" fill="${fondo}" fill-opacity="0.72" stroke="${borde}" stroke-width="6" stroke-dasharray="16 10"/>
    </svg>`,
    268,
    330,
    { sombra: 0 }
  );
}

function crearRayoDivisor(padre) {
  const html = `<svg width="120" height="370" viewBox="0 0 120 370" style="display:block;overflow:visible">
    <path class="rayoBase" d="M60 12 L42 96 L78 162 L44 244 L76 304 L60 358"
      fill="none" stroke="${T}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"
      stroke-dasharray="460" stroke-dashoffset="460"/>
    <path class="rayoColor" d="M60 12 L42 96 L78 162 L44 244 L76 304 L60 358"
      fill="none" stroke="${C.violeta}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"
      stroke-dasharray="460" stroke-dashoffset="460"/>
    <path class="rayoLuz" d="M60 12 L42 96 L78 162 L44 244 L76 304 L60 358"
      fill="none" stroke="${C.oroRealce}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"
      stroke-dasharray="460" stroke-dashoffset="460"/>
  </svg>`;
  const obj = objeto(padre, html, 120, 370, { sombra: 0 });
  const trazos = ['.rayoBase', '.rayoColor', '.rayoLuz'].map((s) => obj.el.querySelector(s));
  obj.trazar = (q) => {
    const off = String((460 * (1 - lim(q))).toFixed(1));
    trazos.forEach((p) => { if (p) p.setAttribute('stroke-dashoffset', off); });
  };
  return obj;
}

function crearHaloLado(padre, { color = C.oroRealce } = {}) {
  const rayos = Array.from({ length: 10 }, (_, i) => {
    const a = (i * 36 * Math.PI) / 180;
    const x1 = (130 + Math.cos(a) * 68).toFixed(1);
    const y1 = (130 + Math.sin(a) * 68).toFixed(1);
    const x2 = (130 + Math.cos(a) * 116).toFixed(1);
    const y2 = (130 + Math.sin(a) * 116).toFixed(1);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="9" stroke-linecap="round"/>`;
  }).join('');
  return objeto(
    padre,
    `<svg width="260" height="260" viewBox="0 0 260 260" style="display:block;overflow:visible">
      <circle cx="130" cy="130" r="88" fill="${color}" fill-opacity="0.32"/>
      ${rayos}
    </svg>`,
    260,
    260,
    { sombra: 0 }
  );
}

function crearGloboBando(padre, { texto = 'BANCO', fondo = C.azul, cola = 'izq' } = {}) {
  const pathCola = cola === 'izq'
    ? 'M22 10 H218 A14 14 0 0 1 232 24 V66 A14 14 0 0 1 218 80 H112 L84 102 L90 80 H22 A14 14 0 0 1 8 66 V24 A14 14 0 0 1 22 10 Z'
    : 'M22 10 H218 A14 14 0 0 1 232 24 V66 A14 14 0 0 1 218 80 H150 L156 102 L128 80 H22 A14 14 0 0 1 8 66 V24 A14 14 0 0 1 22 10 Z';
  return objeto(
    padre,
    `<svg width="240" height="108" viewBox="0 0 240 108" style="display:block;overflow:visible;font-family:${FUENTE}">
      <path d="${pathCola}" fill="${fondo}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>
      <text x="120" y="56" text-anchor="middle" font-weight="900" font-size="30" fill="${C.blanco}">${texto}</text>
    </svg>`,
    240,
    108,
    { sombra: 6 }
  );
}

function crearBadgeControl(padre) {
  const html = `<div style="width:286px;height:94px;box-sizing:border-box;background:${C.papel};border:6px solid ${T};border-radius:22px;display:flex;align-items:center;padding:0 18px 0 14px;gap:16px;font-family:${FUENTE}">
    <svg width="58" height="62" viewBox="0 0 58 62" style="display:block;flex-shrink:0;overflow:visible">
      <path d="M18 26 V16 A11 11 0 0 1 40 16 V26" fill="none" stroke="${T}" stroke-width="7" stroke-linecap="round"/>
      <path d="M18 26 V16 A11 11 0 0 1 40 16 V26" fill="none" stroke="${C.oro}" stroke-width="3" stroke-linecap="round"/>
      <rect x="10" y="24" width="38" height="28" rx="8" fill="${C.violeta}" stroke="${T}" stroke-width="4.5"/>
      <circle cx="29" cy="36" r="4.5" fill="${C.oroRealce}"/>
      <rect x="27" y="38" width="4" height="8" rx="2" fill="${C.oroRealce}"/>
      <path d="M6 48 Q29 60 52 48" fill="none" stroke="${T}" stroke-width="6" stroke-linecap="round"/>
      <path d="M6 48 Q29 60 52 48" fill="none" stroke="${C.oroRealce}" stroke-width="2.5" stroke-linecap="round"/>
    </svg>
    <div style="font-weight:900;font-size:26px;color:${T};letter-spacing:.01em;white-space:nowrap">MI CONTROL</div>
  </div>`;
  return objeto(padre, html, 286, 94, { sombra: 7 });
}

export const beat13 = armarBeat(13, {
  fxImpacto: true,
  camara(t, { palabra, duracion }) {
    const tBanco = palabra('banco', 0, 3.56);
    const tOtra = palabra('otra', 0, 5.12);
    const tColchon = palabra('colchon', 0, 6.96);
    if (t < tOtra - 0.04) {
      return {
        closeup: { tIni: tBanco - 0.32, tFin: tOtra - 0.06, orig: [210, 520], zoom: 1.15, vuelta: true },
      };
    }
    return {
      closeup: { tIni: tColchon - 0.28, tFin: duracion - 0.42, orig: [500, 575], zoom: 1.16, vuelta: true },
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 134, acento: C.violeta });
    const panelIzq = crearPanelBando(capas.medio, { fondo: C.azulClaro, borde: C.azul });
    const panelDer = crearPanelBando(capas.medio, { fondo: C.durazno, borde: C.violeta });
    const haloBanco = crearHaloLado(capas.medio, { color: C.oroRealce });
    const haloColchon = crearHaloLado(capas.medio, { color: C.oroRealce });
    const balanza = crearBalanza(capas.heroe, { izq: 'BANCO', der: 'COLCHÓN' });
    const miniBanco = crearMiniBanco(capas.heroe, { letrero: 'BANCO', colorTecho: C.azul });
    const colchon = crearColchon(capas.heroe);
    const carlos = montarDonCarlos(capas.heroe);
    const rayo = crearRayoDivisor(capas.frente);
    const globoBanco = crearGloboBando(capas.frente, { texto: 'BANCO', fondo: C.azul, cola: 'izq' });
    const globoColchon = crearGloboBando(capas.frente, { texto: 'COLCHÓN', fondo: C.violeta, cola: 'der' });
    const badgeControl = crearBadgeControl(capas.frente);
    const anillo = crearAnillo(capas.frente, { color: C.violeta, grosor: 7 });
    const anilloCtrl = crearAnillo(capas.frente, { color: C.oro, grosor: 6 });
    return {
      decor, panelIzq, panelDer, haloBanco, haloColchon, balanza, miniBanco, colchon,
      carlos, rayo, globoBanco, globoColchon, badgeControl, anillo, anilloCtrl,
    };
  },
  render(o, t, { palabra, tBomba }) {
    const tDivide = palabra('divide', 0, 1.54);
    const tParte = palabra('parte', 0, 2.56);
    const tBanco = palabra('banco', 0, 3.56);
    const tOtra = palabra('otra', 0, 5.12);
    const tColchon = palabra('colchon', 0, 6.96);
    const tControl = palabra('control', 0, 8.06);
    o.decor.actualizar(t);

    const qEnt = tramo(t, 0.10, 0.62, ease.out);
    const qDiv = tramo(t, tDivide - 0.10, tDivide + 0.36, ease.out);
    const qFocoIzq = tramo(t, tParte - 0.10, tBanco + 0.18, ease.out) * (1 - tramo(t, tOtra - 0.12, tOtra + 0.32, ease.out));
    const qFocoDer = tramo(t, tOtra - 0.08, tColchon + 0.15, ease.out);
    const qPesoDer = tramo(t, tColchon - 0.18, tColchon + 0.42, ease.out);
    const qCtrl = tramo(t, tControl - 0.18, tControl + 0.28, ease.back);

    // Paneles de los dos bandos se separan en "divide"
    const sepX = mezcla(0, 14, qDiv);
    o.panelIzq.poner({
      x: 196 - sepX,
      y: 552,
      s: mezcla(0.86, 1.02, qFocoIzq) * qDiv,
      op: qDiv * mezcla(0.45, 0.96, qFocoIzq) * mezcla(1, 0.52, qFocoDer),
    });
    o.panelDer.poner({
      x: 524 + sepX,
      y: 552,
      s: mezcla(0.86, 1.02, qFocoDer) * qDiv,
      op: qDiv * mezcla(0.45, 0.96, qFocoDer) * mezcla(1, 0.52, qFocoIzq),
    });

    // Rayo divisor central trazado en "divide"
    o.rayo.poner({
      x: 360,
      y: 555 + Math.sin(t * 5) * 3,
      s: mezcla(0.88, 1.0, qDiv),
      op: qDiv * 0.92,
    });
    o.rayo.trazar(qDiv);

    // Balanza viva: se inclina izquierda en "banco siempre", derecha pesada en "colchón"
    const deg = -14 * qFocoIzq + (10 * qFocoDer + 7 * qPesoDer) + Math.sin(t * 2.8) * 2.2;
    o.balanza.poner({
      x: 360,
      y: 590 + Math.sin(t * 2.1) * 4,
      s: 0.84 * qEnt,
    });
    o.balanza.inclinar(deg);

    // Halos detrás del bando activo
    o.haloBanco.poner({
      x: 204,
      y: 508 - deg * 2.1,
      s: 0.92 * qFocoIzq,
      r: t * 24,
      op: qFocoIzq * 0.88,
    });
    o.haloColchon.poner({
      x: 516,
      y: 520 + deg * 2.1,
      s: 0.95 * qFocoDer,
      r: -t * 24,
      op: qFocoDer * 0.88,
    });

    // Mini-banco izquierdo crece e ilumina en "banco siempre"
    const sBanco = mezcla(0.44, 0.72, qFocoIzq) * mezcla(1, 0.88, qFocoDer) * qEnt;
    o.miniBanco.poner({
      x: 204 - qFocoIzq * 6,
      y: 510 - deg * 2.1 + Math.sin(t * 3.1) * 3,
      s: sBanco,
      r: -2 * qFocoIzq + deg * 0.12,
      op: qEnt * mezcla(1, 0.64, qFocoDer),
    });

    // Colchón derecho pesa más y levanta esquina en "colchón"
    const sColchon = mezcla(0.44, 0.74, qFocoDer) * mezcla(1, 0.88, qFocoIzq) * qEnt;
    o.colchon.poner({
      x: 516 + qFocoDer * 4,
      y: 522 + deg * 2.1 + Math.sin(t * 2.9 + 1) * 3,
      s: sColchon,
      r: 2 * qFocoDer + deg * 0.12,
      op: qEnt * mezcla(1, 0.64, qFocoIzq),
    });
    o.colchon.levantar(0.18 + 0.58 * qPesoDer + 0.14 * Math.sin(t * 4.2) * qFocoDer);

    // Globos de diálogo por bando
    const qGloboB = tramo(t, tBanco - 0.25, tBanco + 0.18, ease.back);
    o.globoBanco.poner({
      x: 206,
      y: 404 + Math.sin(t * 3.6) * 4,
      s: mezcla(0.76, 0.98, qFocoIzq) * qGloboB,
      r: -2.5 * qFocoIzq,
      op: qGloboB * mezcla(0.55, 1, qFocoIzq),
    });

    const qGloboC = tramo(t, tColchon - 0.35, tColchon + 0.15, ease.back);
    o.globoColchon.poner({
      x: 512,
      y: 404 + Math.sin(t * 3.6 + 1.2) * 4,
      s: mezcla(0.84, 1.0, qPesoDer) * qGloboC,
      r: 2.5 * qFocoDer,
      op: qGloboC,
    });

    // Badge mano + candado "MI CONTROL" sobre/bajo el colchón en "control total"
    o.badgeControl.poner({
      x: 500,
      y: mezcla(768, 718, qCtrl) + Math.sin(t * 4.2) * 3,
      s: mezcla(1.18, 0.96, qCtrl) * qCtrl,
      r: -2 + Math.sin(t * 3) * 1.5,
      op: qCtrl,
    });

    // Don Carlos observa el debate en esquina inf-izq (despejando avatar en der)
    o.carlos.poner({ x: 132, y: 716 + Math.sin(t * 2.7) * 4, s: 0.68 * qEnt });
    o.carlos.gesto({
      giro: -10 * qFocoIzq + 14 * qFocoDer,
      senalar: lim(qFocoIzq * 0.7 + qFocoDer * 0.9),
      modo: qCtrl > 0.4 ? 'alerta' : 'duda',
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 545, r0: 45, r1: 235, dur: 0.38, col: C.violeta });
    o.anilloCtrl.poner(t, tControl, { x: 500, y: 718, r0: 36, r1: 175, dur: 0.36, col: C.oro });
  },
});
