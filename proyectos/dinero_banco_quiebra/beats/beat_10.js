// Beat 10 — «NADIE COBRA AL DÍA SIGUIENTE» · Calendario DÍA 1 tachado -> 3 pasos (Liquidación -> Validación -> Pago).
import {
  armarBeat, C, FUENTE, FUENTE_MONO, objeto, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/quiebra.js';
import { crearLluviaMonedas } from '../utileria/componentesBanco.js';

function crearTarjetaPaso(padre, { num, titulo, acento, iconoSvg }) {
  const html = `<svg width="476" height="98" viewBox="0 0 476 98" style="display:block;overflow:visible">
    <rect class="tp-fondo" x="6" y="6" width="464" height="86" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
    <!-- Barra de progreso interna detrás del texto (sin clipPath global) -->
    <rect class="tp-fill" x="12" y="12" width="0" height="74" rx="16" fill="${acento}" fill-opacity="0.28"/>
    <!-- Círculo numerado -->
    <circle class="tp-num-bg" cx="54" cy="49" r="28" fill="${C.gris}" stroke="${C.tinta}" stroke-width="5"/>
    <text x="54" y="60" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="32" fill="${C.blanco}">${num}</text>
    <!-- Texto grande bien separado del círculo (margen 20px) -->
    <text class="tp-txt" x="102" y="59" text-anchor="start" font-family="${FUENTE}" font-weight="900" font-size="28" fill="${C.tinta}">${titulo}</text>
    <!-- Icono derecho bien separado -->
    <g class="tp-ico" transform="translate(424 49)" opacity="0.35">
      ${iconoSvg}
    </g>
  </svg>`;
  const obj = objeto(padre, html, 476, 98, { sombra: 7 });
  const elFill = obj.el.querySelector('.tp-fill');
  const elNum = obj.el.querySelector('.tp-num-bg');
  const elIco = obj.el.querySelector('.tp-ico');
  const elFondo = obj.el.querySelector('.tp-fondo');
  obj.estado = (progreso, activo) => {
    const p = lim(progreso);
    if (elFill) {
      elFill.setAttribute('width', String((452 * p).toFixed(1)));
      elFill.style.opacity = p > 0.02 ? '1' : '0';
    }
    if (elNum) elNum.setAttribute('fill', p > 0.05 ? acento : C.gris);
    if (elFondo) elFondo.setAttribute('stroke', activo ? acento : C.tinta);
    if (elIco) {
      elIco.style.opacity = String(lim(0.28 + 0.72 * p).toFixed(3));
      const sc = mezcla(0.85, 1.08, p);
      elIco.setAttribute('transform', `translate(424 49) scale(${sc.toFixed(3)})`);
    }
  };
  return obj;
}

function crearFlechaPaso(padre, acento) {
  const html = `<svg width="68" height="46" viewBox="0 0 68 46" style="display:block;overflow:visible">
    <path class="fp-lin" d="M34 4 V28" fill="none" stroke="${C.gris}" stroke-width="9" stroke-linecap="round"/>
    <polygon class="fp-punta" points="16,22 52,22 34,42" fill="${C.gris}" stroke="${C.tinta}" stroke-width="4" stroke-linejoin="round"/>
  </svg>`;
  const obj = objeto(padre, html, 68, 46, { sombra: 0 });
  const lin = obj.el.querySelector('.fp-lin');
  const punta = obj.el.querySelector('.fp-punta');
  obj.encender = (q) => {
    const on = lim(q) > 0.25;
    if (lin) lin.setAttribute('stroke', on ? acento : C.gris);
    if (punta) punta.setAttribute('fill', on ? acento : C.gris);
  };
  return obj;
}

export const beat10 = armarBeat(10, {
  camara: (_t, { palabra, duracion }) => {
    const tEntonces = palabra('entonces', 0, 6.48);
    return {
      closeup: {
        tIni: tEntonces - 0.12,
        tFin: duracion - 0.30,
        orig: [376, 650],
        zoom: 1.14,
        vuelta: true,
      },
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 101, acento: C.ambar });

    // Fase 1: Calendario grande "DÍA 1" con X roja SVG animada (sin Unicode prohibido)
    const calDia1 = objeto(
      capas.heroe,
      `<svg width="310" height="310" viewBox="0 0 310 310" style="display:block;overflow:visible">
        <rect x="20" y="34" width="270" height="256" rx="26" fill="${C.papel}" stroke="${C.tinta}" stroke-width="7"/>
        <rect x="20" y="34" width="270" height="68" rx="22" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="7"/>
        <rect x="20" y="76" width="270" height="26" fill="${C.rojo}"/>
        <line x1="20" y1="102" x2="290" y2="102" stroke="${C.tinta}" stroke-width="6"/>
        <rect x="74" y="14" width="24" height="40" rx="8" fill="${C.tinta}"/>
        <rect x="212" y="14" width="24" height="40" rx="8" fill="${C.tinta}"/>
        <text x="155" y="79" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="28" fill="${C.blanco}">AL DÍA SIGUIENTE</text>
        <text x="155" y="210" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="76" fill="${C.tinta}">DÍA 1</text>
        <!-- X roja SVG gruesa tachando el DÍA 1 -->
        <g class="d1-x" transform="translate(155 186)" opacity="0">
          <path d="M-86 -72 L86 72 M86 -72 L-86 72" fill="none" stroke="${C.tinta}" stroke-width="24" stroke-linecap="round"/>
          <path d="M-86 -72 L86 72 M86 -72 L-86 72" fill="none" stroke="${C.rojo}" stroke-width="14" stroke-linecap="round"/>
        </g>
      </svg>`,
      310,
      310,
      { sombra: 9 }
    );

    // Fase 2: Línea de 3 pasos grandes y nítidos
    const paso1 = crearTarjetaPaso(capas.heroe, {
      num: '1',
      titulo: '1. LIQUIDACIÓN',
      acento: C.ambar,
      iconoSvg: `<circle cx="0" cy="0" r="24" fill="${C.ambar}" stroke="${C.tinta}" stroke-width="4.5"/>
        <path d="M-10 -2 L-2 8 L12 -9" fill="none" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
    });

    const paso2 = crearTarjetaPaso(capas.heroe, {
      num: '2',
      titulo: '2. VALIDACIÓN',
      acento: C.azul,
      iconoSvg: `<circle cx="0" cy="0" r="24" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4.5"/>
        <path d="M-10 1 L-2 9 L12 -9" fill="none" stroke="${C.blanco}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
    });

    const paso3 = crearTarjetaPaso(capas.heroe, {
      num: '3',
      titulo: '3. PAGO',
      acento: C.verde,
      iconoSvg: `<circle cx="0" cy="0" r="25" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4.5"/>
        <text x="0" y="10" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="28" fill="${C.tinta}">$</text>`,
    });

    const fl12 = crearFlechaPaso(capas.medio, C.azul);
    const fl23 = crearFlechaPaso(capas.medio, C.verde);

    const capaLluvia = document.createElement('div');
    Object.assign(capaLluvia.style, {
      position: 'absolute',
      inset: '0',
      pointerEvents: 'none',
      display: 'none',
    });
    capas.frente.appendChild(capaLluvia);
    const lluvia = crearLluviaMonedas(capaLluvia, { n: 7, semilla: 10 });
    const anillo = crearAnillo(capas.frente, { color: C.ambar, grosor: 7 });
    const anilloPago = crearAnillo(capas.frente, { color: C.verde, grosor: 8 });

    return { decor, calDia1, paso1, paso2, paso3, fl12, fl23, capaLluvia, lluvia, anillo, anilloPago };
  },
  render(o, t, { palabra, tBomba }) {
    const tDia = palabra('dia', 0, 1.18);
    const tPrimero = palabra('primero', 0, 2.38);
    const tLuego = palabra('luego', 0, 4.36);
    const tValida = palabra('valida', 0, 4.90);
    const tEntonces = palabra('entonces', 0, 6.48);
    const tPago = palabra('pago', 0, 7.52);

    o.decor.actualizar(t);

    // 1. Calendario DÍA 1 tachado (entra al inicio, se tacha en "día", sale en "Primero")
    const qCalEnt = tramo(t, 0.10, 0.56, ease.back);
    const qCalX = tramo(t, tDia - 0.12, tDia + 0.22, ease.back);
    const qCalSal = tramo(t, tPrimero - 0.26, tPrimero + 0.14, ease.in);
    const dtDia = Math.max(0, t - tDia);
    const vibraCal = t >= tDia ? Math.sin(dtDia * 28) * Math.exp(-dtDia * 3.5) * 6 : 0;

    o.calDia1.poner({
      x: mezcla(360, 120, qCalSal) + vibraCal,
      y: 542 + Math.sin(t * 2.6) * 5,
      s: 1.02 * qCalEnt * mezcla(1, 0.52, qCalSal),
      r: mezcla(-2, -14, qCalSal) + vibraCal * 0.4,
      op: lim(qCalEnt - qCalSal),
    });
    const elX = o.calDia1.el.querySelector('.d1-x');
    if (elX) {
      elX.style.opacity = String(qCalX.toFixed(3));
      elX.setAttribute('transform', `translate(155 186) scale(${mezcla(1.45, 1, qCalX).toFixed(3)})`);
    }

    // 2. Línea de 3 pasos grandes y nítidos (entran en "Primero")
    const qPasos = tramo(t, tPrimero - 0.14, tPrimero + 0.28, ease.back);
    const qP1 = tramo(t, tPrimero, tPrimero + 0.72, ease.out);
    const qFl12 = tramo(t, tLuego - 0.18, tLuego + 0.16, ease.out);
    const qP2 = tramo(t, tValida - 0.28, tValida + 0.58, ease.out);
    const qFl23 = tramo(t, tEntonces - 0.18, tEntonces + 0.16, ease.out);
    const qP3 = tramo(t, tEntonces + 0.05, tPago + 0.35, ease.out);

    const pulso1 = t >= tPrimero && t < tLuego ? 1.045 + 0.02 * Math.sin((t - tPrimero) * 8) : 0.98;
    const pulso2 = t >= tLuego && t < tEntonces ? 1.045 + 0.02 * Math.sin((t - tLuego) * 8) : 0.98;
    const dtPago = Math.max(0, t - tPago);
    const pulso3 =
      t >= tEntonces
        ? 1.06 + (t >= tPago ? 0.06 * Math.sin(dtPago * 12) * Math.exp(-dtPago * 2.2) : 0.02 * Math.sin((t - tEntonces) * 8))
        : 0.98;

    o.paso1.poner({
      x: 376,
      y: mezcla(495, 434, qPasos) + Math.sin(t * 2.4) * 3,
      s: 0.96 * qPasos * pulso1,
      op: qPasos,
    });
    o.paso1.estado(qP1, t >= tPrimero && t < tLuego);

    o.fl12.poner({
      x: 376,
      y: 508 + Math.sin(t * 5) * (qFl12 * 3),
      s: 0.94 * qPasos,
      op: qPasos,
    });
    o.fl12.encender(qFl12);

    const qPasos2 = tramo(t, tPrimero - 0.04, tPrimero + 0.38, ease.back);
    o.paso2.poner({
      x: 376,
      y: mezcla(645, 582, qPasos2) + Math.sin(t * 2.4 + 1) * 3,
      s: 0.96 * qPasos2 * pulso2,
      op: qPasos2,
    });
    o.paso2.estado(qP2, t >= tLuego && t < tEntonces);

    o.fl23.poner({
      x: 376,
      y: 656 + Math.sin(t * 5 + 1) * (qFl23 * 3),
      s: 0.94 * qPasos2,
      op: qPasos2,
    });
    o.fl23.encender(qFl23);

    const qPasos3 = tramo(t, tPrimero + 0.06, tPrimero + 0.48, ease.back);
    o.paso3.poner({
      x: 376,
      y: mezcla(795, 730, qPasos3) + Math.sin(t * 2.4 + 2) * 3,
      s: 0.96 * qPasos3 * pulso3,
      op: qPasos3,
    });
    o.paso3.estado(qP3, t >= tEntonces);

    // Lluvia de monedas doradas al llegar el Paso 3 (PAGO), 100% determinista
    const qLluvia = tramo(t, tEntonces - 0.05, tEntonces + 0.30, ease.out);
    o.capaLluvia.style.display = qLluvia > 0.01 ? 'block' : 'none';
    o.capaLluvia.style.opacity = String(qLluvia.toFixed(3));
    if (qLluvia > 0.01) {
      o.lluvia.actualizar(t, { xMin: 140, xMax: 610, yMin: 375, alto: 405, vel: 165 });
    }

    o.anillo.poner(t, tBomba, { x: 376, y: 434, r0: 55, r1: 205, dur: 0.35, col: C.ambar });
    o.anilloPago.poner(t, tPago, { x: 376, y: 730, r0: 60, r1: 235, dur: 0.40, col: C.verde });
  },
});
