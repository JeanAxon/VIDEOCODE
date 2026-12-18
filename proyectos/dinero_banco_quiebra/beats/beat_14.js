// Beat 14 — «EL COLCHÓN TAMBIÉN FALLA» · Acto 4 Riesgos del colchón (arena).
import {
  armarBeat, C, poblarFondoPapel, objeto, crearAnillo, SVG_MONEDA,
  ease, tramo, mezcla, lim, FUENTE, FUENTE_MONO,
} from '../utileria/quiebra.js';
import {
  crearColchon, crearGraficoCaida, crearBolsaBotin,
} from '../utileria/componentesBanco.js';

const T = C.tinta;

function crearHaloTentador(padre) {
  const rayos = Array.from({ length: 12 }, (_, i) => {
    const a = (i * 30 * Math.PI) / 180;
    const x1 = (180 + Math.cos(a) * 92).toFixed(1);
    const y1 = (180 + Math.sin(a) * 92).toFixed(1);
    const x2 = (180 + Math.cos(a) * 164).toFixed(1);
    const y2 = (180 + Math.sin(a) * 164).toFixed(1);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${C.oroRealce}" stroke-width="10" stroke-linecap="round"/>`;
  }).join('');
  const estrella = (cx, cy, r) =>
    `<path d="M${cx} ${cy - r} L${cx + r * 0.28} ${cy - r * 0.28} L${cx + r} ${cy} L${cx + r * 0.28} ${cy + r * 0.28} L${cx} ${cy + r} L${cx - r * 0.28} ${cy + r * 0.28} L${cx - r} ${cy} L${cx - r * 0.28} ${cy - r * 0.28} Z" fill="${C.papel}" stroke="${T}" stroke-width="3.5" stroke-linejoin="round"/>`;
  return objeto(
    padre,
    `<svg width="360" height="360" viewBox="0 0 360 360" style="display:block;overflow:visible">
      <circle cx="180" cy="180" r="126" fill="${C.oroRealce}" fill-opacity="0.34"/>
      ${rayos}
      ${estrella(54, 72, 20)}
      ${estrella(308, 86, 18)}
      ${estrella(292, 286, 16)}
    </svg>`,
    360,
    360,
    { sombra: 0 }
  );
}

function crearGrietasColchon(padre) {
  const html = `<svg width="310" height="220" viewBox="0 0 310 220" style="display:block;overflow:visible">
    <rect class="sombraOsc" x="16" y="64" width="278" height="84" rx="28" fill="${T}" fill-opacity="0"/>
    <path class="g1" d="M128 66 L152 100 L136 126 L162 148" fill="none" stroke="${C.rojo}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="140" stroke-dashoffset="140"/>
    <path class="g2" d="M214 68 L194 98 L212 122 L196 146" fill="none" stroke="${T}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="140" stroke-dashoffset="140"/>
  </svg>`;
  const obj = objeto(padre, html, 310, 220, { sombra: 0 });
  const osc = obj.el.querySelector('.sombraOsc');
  const g1 = obj.el.querySelector('.g1');
  const g2 = obj.el.querySelector('.g2');
  obj.aplicar = (q) => {
    const p = lim(q);
    if (osc) osc.setAttribute('fill-opacity', (0.34 * p).toFixed(3));
    if (g1) g1.setAttribute('stroke-dashoffset', (140 * (1 - p)).toFixed(1));
    if (g2) g2.setAttribute('stroke-dashoffset', (140 * (1 - lim((p - 0.15) * 1.2))).toFixed(1));
  };
  return obj;
}

function crearBilletesValor(padre) {
  const html = `<div style="width:430px;height:134px;box-sizing:border-box;background:${C.papel};border:6px solid ${T};border-radius:22px;padding:12px 18px;font-family:${FUENTE}">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
      <div class="p100" style="font-family:${FUENTE_MONO};font-weight:900;font-size:28px;color:${C.verde};padding:2px 10px;border-radius:10px;border:4px solid ${T};background:${C.verdePapel}">$100</div>
      <svg width="26" height="22" viewBox="0 0 26 22"><path d="M3 11 H20 M14 4 L22 11 L14 18" fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <div class="p80" style="font-family:${FUENTE_MONO};font-weight:900;font-size:28px;color:${C.ambar};padding:2px 10px;border-radius:10px;border:4px solid ${T};background:${C.crema}">$80</div>
      <svg width="26" height="22" viewBox="0 0 26 22"><path d="M3 11 H20 M14 4 L22 11 L14 18" fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <div class="p60" style="font-family:${FUENTE_MONO};font-weight:900;font-size:28px;color:${C.blanco};padding:2px 10px;border-radius:10px;border:4px solid ${T};background:${C.rojo}">$60</div>
    </div>
    <svg width="382" height="50" viewBox="0 0 382 50" style="display:block;overflow:visible">
      <rect x="0" y="6" width="382" height="38" rx="10" fill="${C.arena}" stroke="${T}" stroke-width="4" stroke-dasharray="10 8"/>
      <g class="billete">
        <rect class="billeteRect" x="0" y="6" width="382" height="38" rx="10" fill="${C.verde}" stroke="${T}" stroke-width="5"/>
        <circle class="billeteCirc" cx="191" cy="25" r="15" fill="${C.oroRealce}" stroke="${T}" stroke-width="3.5"/>
        <text class="billeteTxt" x="191" y="33" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="22" fill="${T}">$</text>
      </g>
    </svg>
  </div>`;
  const obj = objeto(padre, html, 430, 134, { sombra: 7 });
  const p100 = obj.el.querySelector('.p100');
  const p80 = obj.el.querySelector('.p80');
  const p60 = obj.el.querySelector('.p60');
  const rect = obj.el.querySelector('.billeteRect');
  const circ = obj.el.querySelector('.billeteCirc');
  const txt = obj.el.querySelector('.billeteTxt');
  obj.encoger = (q) => {
    const p = lim(q);
    const w = mezcla(382, 200, p);
    const col = p < 0.35 ? C.verde : p < 0.72 ? C.ambar : C.rojo;
    if (rect) { rect.setAttribute('width', w.toFixed(1)); rect.setAttribute('fill', col); }
    if (circ) circ.setAttribute('cx', (w * 0.5).toFixed(1));
    if (txt) txt.setAttribute('x', (w * 0.5).toFixed(1));
    if (p100) p100.style.opacity = p < 0.35 ? '1' : '0.45';
    if (p80) p80.style.opacity = p >= 0.30 && p < 0.72 ? '1' : p >= 0.72 ? '0.52' : '0.32';
    if (p60) p60.style.opacity = p >= 0.68 ? '1' : '0.30';
  };
  return obj;
}

function crearLadron(padre) {
  const html = `<svg width="210" height="225" viewBox="0 0 210 225" style="display:block;overflow:visible">
    <!-- Cuerpo a rayas -->
    <path d="M40 214 V142 Q40 102 105 102 Q170 102 170 142 V214 Z" fill="${C.papel}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>
    <rect x="46" y="128" width="118" height="16" fill="${T}"/>
    <rect x="44" y="160" width="122" height="16" fill="${T}"/>
    <rect x="44" y="192" width="122" height="16" fill="${T}"/>
    <!-- Mano enguantada extendida hacia la izquierda -->
    <g class="mano" transform="translate(46 144)">
      <path d="M0 0 L-36 -10" stroke="${T}" stroke-width="18" stroke-linecap="round"/>
      <circle cx="-38" cy="-11" r="12" fill="${T}"/>
    </g>
    <!-- Cabeza con gorro y antifaz -->
    <g class="cabeza" transform="translate(105 64)">
      <circle cx="0" cy="0" r="40" fill="${C.crema}" stroke="${T}" stroke-width="6"/>
      <!-- Gorro oscuro -->
      <path d="M-40 -6 Q-36 -48 0 -48 Q36 -48 40 -6 Z" fill="${T}" stroke="${T}" stroke-width="4"/>
      <rect x="-42" y="-14" width="84" height="12" rx="6" fill="${C.gris}" stroke="${T}" stroke-width="4"/>
      <!-- Antifaz -->
      <path d="M-36 -2 Q-18 -14 0 -5 Q18 -14 36 -2 Q34 15 16 14 Q4 12 0 6 Q-4 12 -16 14 Q-34 15 -36 -2 Z" fill="${T}"/>
      <ellipse cx="-16" cy="2" rx="6.5" ry="4.5" fill="${C.blanco}"/>
      <ellipse cx="16" cy="2" rx="6.5" ry="4.5" fill="${C.blanco}"/>
      <circle cx="-18" cy="2" r="2.6" fill="${T}"/>
      <circle cx="14" cy="2" r="2.6" fill="${T}"/>
      <path d="M-10 22 Q0 16 12 21" fill="none" stroke="${T}" stroke-width="4.5" stroke-linecap="round"/>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 210, 225, { sombra: 7 });
  const elMano = obj.el.querySelector('.mano');
  const elCab = obj.el.querySelector('.cabeza');
  obj.animar = (t) => {
    if (elMano) elMano.setAttribute('transform', `translate(46 144) rotate(${(Math.sin(t * 7) * 10).toFixed(1)})`);
    if (elCab) elCab.setAttribute('transform', `translate(105 64) rotate(${(-4 + Math.sin(t * 4) * 4).toFixed(1)})`);
  };
  return obj;
}

function crearEscudoSinSeguro(padre) {
  const html = `<div style="width:374px;height:106px;box-sizing:border-box;background:${C.rojo};border:7px solid ${T};border-radius:24px;display:flex;align-items:center;padding:0 22px 0 18px;gap:18px;font-family:${FUENTE}">
    <svg width="64" height="68" viewBox="0 0 64 68" style="display:block;flex-shrink:0;overflow:visible">
      <path d="M32 4 L58 14 V32 C58 47 44 58 32 64 C20 58 6 47 6 32 V14 Z" fill="${C.papel}" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M12 12 L52 54" stroke="${T}" stroke-width="11" stroke-linecap="round"/>
      <path d="M12 12 L52 54" stroke="${C.rojo}" stroke-width="6" stroke-linecap="round"/>
      <path d="M52 12 L12 54" stroke="${T}" stroke-width="11" stroke-linecap="round"/>
      <path d="M52 12 L12 54" stroke="${C.rojo}" stroke-width="6" stroke-linecap="round"/>
    </svg>
    <div style="font-weight:900;font-size:34px;color:${C.blanco};letter-spacing:.02em;white-space:nowrap">SIN SEGURO</div>
  </div>`;
  return objeto(padre, html, 374, 106, { sombra: 8 });
}

export const beat14 = armarBeat(14, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara(t, { palabra }) {
    const tInfl = palabra('inflacion', 0, 3.76);
    const tEntra = palabra('entra', 0, 6.14);
    return {
      closeup: { tIni: tInfl - 0.16, tFin: tEntra - 0.06, orig: [345, 595], zoom: 1.16, vuelta: true },
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 145, acento: C.rojo });
    const halo = crearHaloTentador(capas.medio);
    const grafico = crearGraficoCaida(capas.medio, { etiqueta: 'VALOR' });
    const colchon = crearColchon(capas.heroe);
    const grietas = crearGrietasColchon(capas.heroe);
    const billetes = crearBilletesValor(capas.heroe);
    const ladron = crearLadron(capas.heroe);
    const bolsa = crearBolsaBotin(capas.heroe);
    const tagTentador = objeto(
      capas.frente,
      `<div style="width:236px;height:64px;box-sizing:border-box;background:${C.oroRealce};border:6px solid ${T};border-radius:18px;display:flex;align-items:center;justify-content:center;font-family:${FUENTE};font-weight:900;font-size:28px;color:${T}">TENTADOR</div>`,
      236,
      64,
      { sombra: 6 }
    );
    const monedasRobo = Array.from({ length: 3 }, () => objeto(capas.frente, SVG_MONEDA(38), 38, 38, { sombra: 4 }));
    const sinSeguro = crearEscudoSinSeguro(capas.frente);
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 8 });
    const anilloSeg = crearAnillo(capas.frente, { color: C.rojo, grosor: 7 });
    return {
      decor, halo, grafico, colchon, grietas, billetes, ladron, bolsa,
      tagTentador, monedasRobo, sinSeguro, anillo, anilloSeg,
    };
  },
  render(o, t, { palabra, tBomba }) {
    const tTentador = palabra('tentador', 0, 0.74);
    const tRiesgos = palabra('riesgos', 0, 2.58);
    const tInfl = palabra('inflacion', 0, 3.76);
    const tAnio = palabra('ano', 0, 5.06);
    const tEntra = palabra('entra', 0, 6.14);
    const tLadron = palabra('ladron', 0, 6.48);
    const tSeguro = palabra('seguro', 0, 7.22);
    o.decor.actualizar(t);

    const qEnt = tramo(t, 0.10, 0.62, ease.out);
    const qRiesgo = tramo(t, tRiesgos - 0.14, tRiesgos + 0.34, ease.out);
    const qInfl = tramo(t, tInfl - 0.14, tInfl + 0.38, ease.out);
    const qCaida = tramo(t, tInfl - 0.10, tAnio + 0.38, ease.out);
    const qRobo = tramo(t, tEntra - 0.14, tLadron + 0.25, ease.back);
    const qSinSeg = tramo(t, tSeguro - 0.16, tSeguro + 0.24, ease.back);

    // Fase A: brillo tentador que se apaga al llegar "riesgos"
    const qBrillo = qEnt * (1 - qRiesgo);
    o.halo.poner({ x: 360, y: 545, s: 1.05 * qBrillo, r: t * 22, op: qBrillo * 0.92 });
    const qTagT = tramo(t, tTentador - 0.18, tTentador + 0.22, ease.back) * (1 - qRiesgo);
    o.tagTentador.poner({
      x: 360,
      y: 406 + Math.sin(t * 4) * 4,
      s: 0.96 * qTagT,
      r: -2,
      op: qTagT,
    });

    // Colchón: centrado tentador -> se corre izquierda y se agrieta/oscurece -> queda saqueado en ladrón
    const colX = mezcla(360, 208, qRiesgo);
    const colY = mezcla(555, 508, qRiesgo) + Math.sin(t * 2.5) * 4;
    const colS = mezcla(0.98, 0.76, qRiesgo) * mezcla(1, 0.88, qRobo) * qEnt;
    const vibR = t >= tRiesgos && t < tRiesgos + 0.45 ? Math.sin((t - tRiesgos) * 42) * 5 * (1 - (t - tRiesgos) / 0.45) : 0;
    o.colchon.poner({ x: colX + vibR, y: colY, s: colS, r: -2 * qRiesgo + vibR * 0.35 });
    o.colchon.levantar(0.32 + 0.22 * Math.sin(t * 3.8) * (1 - qRiesgo) + 0.28 * qRobo);
    o.colchon.decolorar(qInfl);

    o.grietas.poner({ x: colX + vibR, y: colY, s: colS, r: -2 * qRiesgo + vibR * 0.35, op: qRiesgo });
    o.grietas.aplicar(qRiesgo);

    // Inflación: gráfico VALOR cae + billetes bajo el colchón se encogen ($100 -> $80 -> $60)
    const qVisInfl = qInfl * (1 - tramo(t, tEntra - 0.22, tEntra + 0.16, ease.out));
    o.grafico.poner({
      x: mezcla(620, 495, qInfl),
      y: 498 + Math.sin(t * 2.3) * 4,
      s: 0.64 * qInfl,
      r: 1.5,
      op: qVisInfl,
    });
    o.grafico.caer(qCaida);

    o.billetes.poner({
      x: 345,
      y: mezcla(768, 702, qInfl) + Math.sin(t * 3.2) * 3,
      s: 0.98 * qInfl,
      op: qVisInfl,
    });
    o.billetes.encoger(qCaida);

    // Ladrón con antifaz + bolsa de botín que se lleva monedas del colchón
    const dtR = Math.max(0, t - tEntra);
    o.ladron.poner({
      x: mezcla(630, 424, qRobo) + Math.sin(dtR * 4) * 6,
      y: 530 + Math.sin(dtR * 5) * 5,
      s: 0.90 * qRobo,
      r: -3 + Math.sin(dtR * 4.5) * 3,
      op: qRobo,
    });
    o.ladron.animar(t);

    o.bolsa.poner({
      x: mezcla(660, 560, qRobo) + Math.sin(dtR * 4.5) * 5,
      y: 562 + Math.abs(Math.sin(dtR * 5.2)) * -8,
      s: 0.70 * qRobo,
      r: 6 + Math.sin(dtR * 6) * 6,
      op: qRobo,
    });

    // Monedas volando en arco desde el colchón hacia la bolsa del ladrón
    o.monedasRobo.forEach((m, i) => {
      if (qRobo <= 0.05) { m.poner({ op: 0 }); return; }
      const u = (dtR * 1.15 + i / 3) % 1;
      const mx = mezcla(225, 555, u);
      const my = mezcla(535, 520, u) - Math.sin(u * Math.PI) * 95;
      m.poner({ x: mx, y: my, s: 0.92 * qRobo, r: dtR * 220 + i * 90, op: Math.sin(u * Math.PI) * qRobo });
    });

    // Escudo rojo tachado SIN SEGURO en "no hay seguro"
    o.sinSeguro.poner({
      x: 356,
      y: mezcla(790, 728, qSinSeg),
      s: mezcla(1.24, 0.98, qSinSeg) * qSinSeg,
      r: -2.2,
      op: qSinSeg,
    });

    o.anillo.poner(t, tBomba, { x: 208, y: 508, r0: 52, r1: 220, dur: 0.36, col: C.rojo });
    o.anilloSeg.poner(t, tSeguro, { x: 356, y: 728, r0: 48, r1: 205, dur: 0.34, col: C.rojo });
  },
});
