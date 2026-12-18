// Beat 09 — "EL ERROR MÁS CARO" · Acto 3 Rechazo.
// Secuencia multi-fase articulada:
// - Fase A ("ese no..."): Balanza clásica con viga y platillos colgantes articulados (cuerdas verticales que SIEMPRE cuelgan recto). El platillo izquierdo cae con logo_facebook.svg + sello NO.
// - Fase B/C ("diecinueve mil millones de dólares"): 3 lingotes dorados masivos ($6,000M, $12,000M, $19,000M) caen desde arriba con gravedad y rebote secuencial sobre el platillo derecho, pivoteando la viga con fuerza y lanzando por los aires el sello NO del platillo izquierdo.
import {
  crearBeat, C, crearDecorCollage, crearParticulasEditorial, animarParticulas,
  crearStickerSVG, crearSelloRojo, objeto, ease, tramo, mezcla, lim, FUENTE_MONO,
} from '../utileria/puerta.js';
import { crearAnillo } from '@libreria/papel2d/index.js';

function caidaRebote(t, tIni, durCaida = 0.34) {
  const dt = t - tIni;
  if (dt <= 0) return { yNorm: 0, impacto: 0, aterrizado: false };
  if (dt < durCaida) {
    const u = dt / durCaida;
    return { yNorm: u * u, impacto: 0, aterrizado: false };
  }
  const dp = dt - durCaida;
  const reb = Math.abs(Math.sin(dp * 12)) * Math.exp(-dp * 6.5) * 0.12;
  const imp = Math.exp(-dp * 12);
  return { yNorm: 1 - reb, impacto: imp, aterrizado: true };
}

function crearPlatilloColgante(padre, { ancho = 176 } = {}) {
  const html = `<svg width="${ancho}" height="114" viewBox="0 0 ${ancho} 114" style="display:block;overflow:visible">
    <circle cx="${ancho / 2}" cy="6" r="6" fill="${C.oro}" stroke="${C.tinta}" stroke-width="3.5"/>
    <line x1="${ancho / 2}" y1="10" x2="18" y2="88" stroke="${C.tinta}" stroke-width="4" stroke-linecap="round"/>
    <line x1="${ancho / 2}" y1="10" x2="${ancho - 18}" y2="88" stroke="${C.tinta}" stroke-width="4" stroke-linecap="round"/>
    <path d="M8 88 L${ancho - 8} 88 C${ancho - 16} 106 16 106 8 88 Z" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
  </svg>`;
  return objeto(padre, html, ancho, 114, { sombra: 5 });
}

function crearLingoteOro(padre, texto) {
  const html = `<svg width="204" height="52" viewBox="0 0 204 52" style="display:block">
    <polygon points="18,6 186,6 198,46 6,46" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
    <polygon points="24,11 180,11 184,22 20,22" fill="#FDE68A" opacity="0.72"/>
    <text x="102" y="36" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="25" fill="${C.tinta}">${texto}</text>
  </svg>`;
  return objeto(padre, html, 204, 52, { sombra: 6 });
}

export const beat09 = crearBeat(9, {
  fxImpacto: true,
  construir(esc) {
    const { capas } = esc;
    crearDecorCollage(capas.fondo, { acento: C.azulFb });
    const particulas = crearParticulasEditorial(capas.fondo, { color: C.oro, n: 7 });

    // Base y columna central de la balanza clásica
    const columna = objeto(capas.medio, `<svg width="220" height="312" viewBox="0 0 220 312" style="display:block">
      <rect x="98" y="24" width="24" height="256" rx="8" fill="${C.tinta}"/>
      <polygon points="110,218 46,288 174,288" fill="#334155" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
      <rect x="26" y="280" width="168" height="24" rx="10" fill="${C.tinta}"/>
      <circle cx="110" cy="24" r="18" fill="${C.oro}" stroke="${C.tinta}" stroke-width="6"/>
    </svg>`, 220, 312, { sombra: 6 });

    // Viga horizontal articulada
    const viga = objeto(capas.medio, `<svg width="416" height="28" viewBox="0 0 416 28" style="display:block">
      <rect x="8" y="6" width="400" height="16" rx="8" fill="${C.tinta}"/>
      <circle cx="24" cy="14" r="7" fill="${C.oro}" stroke="${C.tinta}" stroke-width="3"/>
      <circle cx="392" cy="14" r="7" fill="${C.oro}" stroke="${C.tinta}" stroke-width="3"/>
      <circle cx="208" cy="14" r="10" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4"/>
    </svg>`, 416, 28, { sombra: 4 });

    // Platillos colgantes con cuerdas verticales que siempre cuelgan recto (r = 0)
    const platilloIzq = crearPlatilloColgante(capas.medio, { ancho: 172 });
    const platilloDer = crearPlatilloColgante(capas.medio, { ancho: 204 });

    // Contenido del platillo izquierdo: logo Facebook + sello NO
    const fb = crearStickerSVG(capas.heroe, { archivo: 'logo_facebook.svg', w: 92, h: 92 });
    const selloNo = crearSelloRojo(capas.heroe, { texto: 'NO', color: C.rojo, w: 122, h: 56 });

    // 3 lingotes dorados masivos cayendo secuencialmente sobre el platillo derecho
    const lingotes = ['$6,000M', '$12,000M', '$19,000M'].map((txt) => crearLingoteOro(capas.heroe, txt));

    // Chispas doradas al impactar los lingotes
    const chispas = Array.from({ length: 6 }, (_, i) =>
      objeto(capas.frente, `<svg width="22" height="22" viewBox="0 0 22 22"><polygon points="11,1 14,8 21,11 14,14 11,21 8,14 1,11 8,8" fill="${i % 2 === 0 ? C.amarillo : C.oro}" stroke="${C.tinta}" stroke-width="2"/></svg>`, 22, 22, { sombra: 0 })
    );

    const anilloNo = crearAnillo(capas.frente, { color: C.rojo, grosor: 7 });
    const anilloOro = crearAnillo(capas.frente, { color: C.oro, grosor: 9 });

    return {
      particulas, columna, viga, platilloIzq, platilloDer,
      fb, selloNo, lingotes, chispas, anilloNo, anilloOro,
    };
  },
  render(o, t, { tBomba, palabra }) {
    animarParticulas(o.particulas, t);

    const tNo = palabra('no', tBomba);
    const tCostando = palabra('costando', 3.96);
    const tDiecinueve = palabra('diecinueve', 4.80);
    const tMillones = palabra('millones', 5.86);

    const tL1 = tCostando - 0.1;
    const tL2 = tDiecinueve - 0.12;
    const tL3 = tMillones - 0.25;

    const qBase = tramo(t, 0.08, 0.42, ease.out);
    const qFb = tramo(t, 0.35, 0.72, ease.back);
    const cNo = caidaRebote(t, tNo - 0.22, 0.26);

    const c1 = caidaRebote(t, tL1, 0.30);
    const c2 = caidaRebote(t, tL2, 0.30);
    const c3 = caidaRebote(t, tL3, 0.30);

    // Ángulo físico de la viga: primero se inclina a la izquierda por Facebook + NO,
    // luego cada lingote la hace pivotar progresivamente con golpe amortiguado hacia la derecha
    const pesoIzq = qFb * 0.45 + (cNo.aterrizado ? 0.55 : cNo.yNorm * 0.55);
    const w1 = c1.aterrizado ? 1 : 0;
    const w2 = c2.aterrizado ? 1 : 0;
    const w3 = c3.aterrizado ? 1 : 0;

    const angObjetivo = -15 * pesoIzq + w1 * 12 + w2 * 13 + w3 * 13;
    const osc1 = c1.aterrizado ? Math.sin((t - (tL1 + 0.3)) * 18) * Math.exp(-(t - (tL1 + 0.3)) * 5) * 4.5 : 0;
    const osc2 = c2.aterrizado ? Math.sin((t - (tL2 + 0.3)) * 18) * Math.exp(-(t - (tL2 + 0.3)) * 5) * 5.5 : 0;
    const osc3 = c3.aterrizado ? Math.sin((t - (tL3 + 0.3)) * 16) * Math.exp(-(t - (tL3 + 0.3)) * 4.2) * 7.5 : 0;
    const ang = angObjetivo + osc1 + osc2 + osc3;

    const cx = 360;
    const cy = 492;
    const brazo = 184;
    const rad = (ang * Math.PI) / 180;

    // Anclajes exactos en ambos extremos de la viga
    const xIzq = cx - Math.cos(rad) * brazo;
    const yIzq = cy - Math.sin(rad) * brazo;
    const xDer = cx + Math.cos(rad) * brazo;
    const yDer = cy + Math.sin(rad) * brazo;

    o.columna.poner({ x: cx, y: 632, s: 1, op: qBase });
    o.viga.poner({ x: cx, y: cy, s: 1, r: ang, op: qBase });

    // Platillos colgantes: cuerdas SIEMPRE verticales (r = 0) ancladas exactamente a los extremos de la viga
    o.platilloIzq.poner({ x: xIzq, y: yIzq + 51, s: 1, r: 0, op: qBase });
    o.platilloDer.poner({ x: xDer, y: yDer + 51, s: 1, r: 0, op: qBase });

    const yPlatoIzq = yIzq + 94;
    const yPlatoDer = yDer + 94;

    // Logo Facebook posado sobre el platillo izquierdo (se eleva cuando la viga pivota a la derecha)
    o.fb.poner({
      x: xIzq - 20,
      y: yPlatoIzq - 44,
      s: 0.92,
      r: w3 ? -12 : -3,
      op: qFb,
    });

    // Sello NO: cae en Fase A sobre el platillo izquierdo, y al golpear el 3er lingote ($19,000M) es CATAPULTADO por los aires
    const tLanzar = tL3 + 0.30;
    if (t < tLanzar) {
      const yNo = mezcla(376, yPlatoIzq - 28, cNo.yNorm);
      const opNo = tramo(t, tNo - 0.24, tNo - 0.14, ease.out);
      o.selloNo.poner({
        x: xIzq + 24,
        y: yNo,
        sx: 0.9 + cNo.impacto * 0.12,
        sy: 0.9 - cNo.impacto * 0.1,
        r: -7,
        op: opNo,
      });
    } else {
      const dtV = t - tLanzar;
      const xVuelo = xIzq + 24 - dtV * 175;
      const yVuelo = (yPlatoIzq - 28) - dtV * 340 + 0.5 * 520 * dtV * dtV;
      const opVuelo = 1 - tramo(dtV, 0.55, 0.98, ease.in);
      o.selloNo.poner({
        x: Math.max(66, xVuelo),
        y: Math.max(368, Math.min(790, yVuelo)),
        s: 0.92,
        r: -7 - dtV * 460,
        op: opVuelo,
      });
    }

    // 3 lingotes dorados cayendo desde arriba con gravedad y rebote sobre el platillo derecho
    const caidas = [c1, c2, c3];
    const inicios = [tL1, tL2, tL3];
    o.lingotes.forEach((ling, i) => {
      const ci = caidas[i];
      const yDestino = yPlatoDer - 24 - i * 44;
      const yAct = mezcla(368, yDestino, ci.yNorm);
      const opL = tramo(t, inicios[i], inicios[i] + 0.08, ease.out);
      ling.poner({
        x: xDer,
        y: yAct,
        sx: 0.94 + ci.impacto * 0.1,
        sy: 0.94 - ci.impacto * 0.12,
        r: 0,
        op: opL,
      });
    });

    // Chispas doradas en el impacto del 3er lingote ($19,000M)
    const dtCh = Math.max(0, t - tLanzar);
    o.chispas.forEach((ch, i) => {
      const angC = -Math.PI * 0.18 - (i / 5) * Math.PI * 0.64;
      const vel = 145 + (i % 3) * 45;
      const xC = xDer + Math.cos(angC) * vel * dtCh;
      const yC = (yPlatoDer - 90) + Math.sin(angC) * vel * dtCh + 0.5 * 420 * dtCh * dtCh;
      const opC = t >= tLanzar ? (1 - tramo(dtCh, 0.35, 0.78, ease.out)) : 0;
      ch.poner({
        x: Math.max(64, Math.min(656, xC)),
        y: Math.max(368, Math.min(790, yC)),
        s: mezcla(1.0, 0.3, lim(dtCh / 0.8)),
        r: dtCh * 240,
        op: opC,
      });
    });

    o.anilloNo.poner(t, tNo, { x: xIzq, y: yPlatoIzq - 24, r0: 36, r1: 170, dur: 0.32, col: C.rojo });
    o.anilloOro.poner(t, tLanzar, { x: xDer, y: yPlatoDer - 56, r0: 46, r1: 235, dur: 0.38, col: C.oro });
  },
  camara: (t, { tBomba, palabra }) => {
    const tMillones = palabra('millones', 5.86);
    const tGolpe3 = tMillones + 0.05;
    return {
      zoom: [1.0, 1.06],
      rot: [-0.25, 0.35],
      punch: [{ t: tBomba, amp: 0.06 }, { t: tGolpe3, amp: 0.095 }],
      sacudidas: [[tGolpe3, 0.2, 13]],
    };
  },
});
