// Beat 15 — «A FAVOR DEL BANCO» · Acto 4 Tres ventajas secuenciales del banco (arena).
import {
  armarBeat, C, poblarFondoPapel, objeto, crearAnillo, SVG_CHECK,
  ease, tramo, mezcla, lim, FUENTE, FUENTE_MONO,
} from '../utileria/quiebra.js';

const T = C.tinta;

function crearEstacionRastro(padre) {
  const arcos = [18, 32, 46, 60].map((r, i) =>
    `<circle class="arc-${i}" cx="86" cy="108" r="${r}" fill="none" stroke="${C.azul}" stroke-width="7.5" stroke-linecap="round" stroke-dasharray="${Math.round(r * 4.8)} ${Math.round(r * 1.4)}"/>`
  ).join('');
  const html = `<div style="width:476px;height:292px;box-sizing:border-box;background:${C.papel};border:7px solid ${T};border-radius:26px;overflow:hidden;font-family:${FUENTE}">
    <div style="height:66px;background:${C.azul};border-bottom:6px solid ${T};display:flex;align-items:center;justify-content:space-between;padding:0 22px">
      <div style="font-weight:900;font-size:28px;color:${C.blanco};letter-spacing:.02em">1. RASTRO DIGITAL</div>
      <div style="width:36px;height:36px;border-radius:50%;background:${C.oroRealce};border:4px solid ${T};display:flex;align-items:center;justify-content:center;font-weight:900;font-size:20px;color:${T}">1</div>
    </div>
    <svg width="462" height="214" viewBox="0 0 462 214" style="display:block;overflow:visible">
      <!-- Panel huella digital -->
      <rect x="20" y="20" width="132" height="174" rx="22" fill="${C.azulClaro}" stroke="${T}" stroke-width="5"/>
      ${arcos}
      <line class="scan" x1="28" y1="54" x2="144" y2="54" stroke="${C.oroRealce}" stroke-width="6" stroke-linecap="round"/>
      <!-- Flecha de huella a recibo -->
      <path d="M164 108 H200 M188 94 L204 108 L188 122" fill="none" stroke="${C.azul}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- Recibo digital -->
      <g class="recibo">
        <path d="M220 20 H440 V184 L424 172 L408 184 L392 172 L376 184 L360 172 L344 184 L328 172 L312 184 L296 172 L280 184 L264 172 L248 184 L220 172 Z"
          fill="${C.blanco}" stroke="${T}" stroke-width="5.5" stroke-linejoin="round"/>
        <rect x="236" y="34" width="188" height="32" rx="8" fill="${C.azulClaro}" stroke="${T}" stroke-width="3.5"/>
        <text x="330" y="57" text-anchor="middle" font-weight="900" font-size="20" fill="${C.azul}">RECIBO #8492</text>
        <text x="330" y="108" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="34" fill="${T}">$12.000</text>
        <rect x="246" y="126" width="112" height="12" rx="6" fill="${C.azulClaro}"/>
        <circle cx="404" cy="134" r="22" fill="${C.verde}" stroke="${T}" stroke-width="4"/>
        <path d="M394 134 L401 141 L415 125" fill="none" stroke="${C.blanco}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    </svg>
  </div>`;
  const obj = objeto(padre, html, 476, 292, { sombra: 8 });
  const arcs = [0, 1, 2, 3].map((i) => obj.el.querySelector(`.arc-${i}`));
  const scan = obj.el.querySelector('.scan');
  obj.animar = (q, t) => {
    const p = lim(q);
    arcs.forEach((a, i) => {
      if (a) a.style.opacity = String(lim((p * 4 - i) * 1.25, 0.2, 1).toFixed(3));
    });
    if (scan) {
      const sy = 42 + ((Math.sin(t * 5) + 1) * 0.5) * 130;
      scan.setAttribute('y1', sy.toFixed(1));
      scan.setAttribute('y2', sy.toFixed(1));
    }
  };
  return obj;
}

function crearEstacionInteres(padre) {
  const monedas = Array.from({ length: 6 }, (_, i) => {
    const y = 162 - i * 24;
    return `<g class="mon-${i}">
      <rect x="34" y="${y}" width="118" height="24" rx="11" fill="${i % 2 ? C.oro : C.oroRealce}" stroke="${T}" stroke-width="4.5"/>
      <line x1="54" y1="${y + 12}" x2="132" y2="${y + 12}" stroke="${C.oroBorde}" stroke-width="3.5" stroke-linecap="round"/>
    </g>`;
  }).join('');
  const html = `<div style="width:476px;height:292px;box-sizing:border-box;background:${C.papel};border:7px solid ${T};border-radius:26px;overflow:hidden;font-family:${FUENTE}">
    <div style="height:66px;background:${C.verde};border-bottom:6px solid ${T};display:flex;align-items:center;justify-content:space-between;padding:0 22px">
      <div style="font-weight:900;font-size:28px;color:${C.blanco};letter-spacing:.02em">2. PAGA INTERESES</div>
      <div style="width:36px;height:36px;border-radius:50%;background:${C.oroRealce};border:4px solid ${T};display:flex;align-items:center;justify-content:center;font-weight:900;font-size:20px;color:${T}">2</div>
    </div>
    <svg width="462" height="214" viewBox="0 0 462 214" style="display:block;overflow:visible">
      ${monedas}
      <!-- Flecha verde creciente -->
      <path class="flecha" d="M182 174 L268 124 L314 140 L414 48"
        fill="none" stroke="${C.verde}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"
        stroke-dasharray="320" stroke-dashoffset="320"/>
      <polygon class="punta" points="426,38 386,44 416,76" fill="${C.verde}" stroke="${T}" stroke-width="4" stroke-linejoin="round" opacity="0"/>
      <!-- Placa +% INTERÉS -->
      <g class="placaInt" transform="translate(314 156)">
        <rect x="-112" y="-30" width="224" height="60" rx="16" fill="${C.verdePapel}" stroke="${T}" stroke-width="5"/>
        <text x="0" y="10" text-anchor="middle" font-weight="900" font-size="28" fill="${C.verde}">+% INTERÉS</text>
      </g>
    </svg>
  </div>`;
  const obj = objeto(padre, html, 476, 292, { sombra: 8 });
  const mons = Array.from({ length: 6 }, (_, i) => obj.el.querySelector(`.mon-${i}`));
  const flecha = obj.el.querySelector('.flecha');
  const punta = obj.el.querySelector('.punta');
  obj.animar = (q) => {
    const p = lim(q);
    const n = Math.max(1, Math.round(p * 6));
    mons.forEach((m, i) => { if (m) m.style.opacity = i < n ? '1' : '0.14'; });
    if (flecha) flecha.setAttribute('stroke-dashoffset', (320 * (1 - p)).toFixed(1));
    if (punta) punta.style.opacity = p > 0.72 ? '1' : '0';
  };
  return obj;
}

function crearEstacionSeguro(padre) {
  const html = `<div style="width:492px;height:292px;box-sizing:border-box;background:${C.papel};border:7px solid ${T};border-radius:26px;overflow:hidden;font-family:${FUENTE}">
    <div style="height:66px;background:${C.azul};border-bottom:6px solid ${T};display:flex;align-items:center;justify-content:space-between;padding:0 22px">
      <div style="font-weight:900;font-size:28px;color:${C.blanco};letter-spacing:.02em">3. SEGURO ACTIVO</div>
      <div style="width:36px;height:36px;border-radius:50%;background:${C.oroRealce};border:4px solid ${T};display:flex;align-items:center;justify-content:center;font-weight:900;font-size:20px;color:${T}">3</div>
    </div>
    <svg width="478" height="214" viewBox="0 0 478 214" style="display:block;overflow:visible">
      <!-- Mini-banco protegido a la izquierda -->
      <g transform="translate(26 26)">
        <polygon points="82,4 12,46 152,46" fill="${C.azul}" stroke="${T}" stroke-width="5.5" stroke-linejoin="round"/>
        <rect x="18" y="46" width="128" height="28" rx="5" fill="${C.papel}" stroke="${T}" stroke-width="4.5"/>
        <text x="82" y="67" text-anchor="middle" font-weight="900" font-size="20" fill="${T}">BANCO</text>
        <rect x="26" y="74" width="112" height="68" fill="${C.azulClaro}" stroke="${T}" stroke-width="4.5"/>
        <rect x="38" y="80" width="22" height="56" rx="4" fill="${C.papel}" stroke="${T}" stroke-width="3.5"/>
        <rect x="71" y="80" width="22" height="56" rx="4" fill="${C.papel}" stroke="${T}" stroke-width="3.5"/>
        <rect x="104" y="80" width="22" height="56" rx="4" fill="${C.papel}" stroke="${T}" stroke-width="3.5"/>
        <rect x="14" y="142" width="136" height="18" rx="6" fill="${C.azul}" stroke="${T}" stroke-width="5"/>
      </g>
      <!-- Arco de campo protector -->
      <path class="barrera" d="M222 18 Q286 106 222 194" fill="none" stroke="${C.hieloOsc}" stroke-width="9" stroke-linecap="round" stroke-dasharray="14 10" opacity="0"/>
      <!-- Escudo protector central -->
      <g class="escudoG" transform="translate(214 106)">
        <path d="M0 -68 L60 -42 V10 C60 48 30 72 0 84 C-30 72 -60 48 -60 10 V-42 Z" fill="${C.azul}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M0 -48 L42 -30 V8 C42 36 22 54 0 64 C-22 54 -42 36 -42 8 V-30 Z" fill="${C.azulClaro}" stroke="${T}" stroke-width="3.5"/>
        <path d="M-18 6 L-4 20 L22 -12" fill="none" stroke="${C.verde}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <!-- Rayo rojo de quiebra rebotando en el escudo -->
      <g class="rayoG" opacity="0">
        <path d="M446 28 L368 68 L392 82 L272 106" fill="none" stroke="${T}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M446 28 L368 68 L392 82 L272 106" fill="none" stroke="${C.rojo}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="272" cy="106" r="14" fill="${C.oroRealce}" stroke="${C.rojo}" stroke-width="4"/>
        <rect x="292" y="14" width="132" height="36" rx="10" fill="${C.rojo}" stroke="${T}" stroke-width="4"/>
        <text x="358" y="39" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">QUIEBRA</text>
      </g>
      <!-- Sello inferior derecho SEGURO ACTIVO -->
      <g class="selloOk" transform="translate(362 164)" opacity="0">
        <rect x="-108" y="-26" width="216" height="52" rx="14" fill="${C.verde}" stroke="${T}" stroke-width="5"/>
        <path d="M-92 0 L-83 9 L-68 -9" fill="none" stroke="${C.blanco}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="18" y="8" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">PROTEGIDO</text>
      </g>
    </svg>
  </div>`;
  const obj = objeto(padre, html, 492, 292, { sombra: 8 });
  const elEsc = obj.el.querySelector('.escudoG');
  const elBar = obj.el.querySelector('.barrera');
  const elRayo = obj.el.querySelector('.rayoG');
  const elSello = obj.el.querySelector('.selloOk');
  obj.animar = (qEsc, qRayo, pulso) => {
    const pe = lim(qEsc);
    const pr = lim(qRayo);
    if (elEsc) elEsc.setAttribute('transform', `translate(214 ${mezcla(20, 106, pe).toFixed(1)}) scale(${(mezcla(0.4, 1, pe) * pulso).toFixed(3)})`);
    if (elBar) elBar.style.opacity = String((pe * 0.9).toFixed(3));
    if (elRayo) elRayo.style.opacity = String(pr.toFixed(3));
    if (elSello) elSello.style.opacity = String(lim(pr * 1.4).toFixed(3));
  };
  return obj;
}

export const beat15 = armarBeat(15, {
  camara(t, { palabra, duracion }) {
    const tRastro = palabra('rastro', 0, 0.80);
    const tInteres = palabra('intereses', 0, 1.96);
    const tEntra = palabra('entra', 0, 4.32);
    const tSeguro = palabra('seguro', 0, 4.94);
    if (t < tInteres - 0.04) {
      return {
        closeup: { tIni: tRastro - 0.12, tFin: tInteres - 0.06, orig: [360, 575], zoom: 1.15, vuelta: true },
      };
    }
    if (t < tEntra - 0.04) {
      return {
        closeup: { tIni: tInteres + 0.02, tFin: tEntra - 0.06, orig: [360, 595], zoom: 1.16, vuelta: true },
      };
    }
    return {
      closeup: { tIni: tSeguro - 0.12, tFin: duracion - 0.42, orig: [360, 650], zoom: 1.17, vuelta: true },
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 156, acento: C.azul });
    const rail = objeto(
      capas.medio,
      `<svg width="560" height="240" viewBox="0 0 560 240" style="display:block;overflow:visible">
        <path d="M95 54 H465" fill="none" stroke="${C.azul}" stroke-width="6" stroke-dasharray="14 10" stroke-linecap="round"/>
        <path d="M95 54 V156 H280 V218 M465 54 V156 H280" fill="none" stroke="${C.verde}" stroke-width="5" stroke-dasharray="12 10" stroke-linecap="round"/>
      </svg>`,
      560,
      240,
      { sombra: 0 }
    );
    const est1 = crearEstacionRastro(capas.heroe);
    const est2 = crearEstacionInteres(capas.heroe);
    const est3 = crearEstacionSeguro(capas.heroe);
    const chipOk = objeto(
      capas.frente,
      `<div style="width:174px;height:58px;box-sizing:border-box;background:${C.papel};border:5px solid ${T};border-radius:29px;display:flex;align-items:center;padding:0 14px 0 8px;gap:10px;font-family:${FUENTE}">
        <div style="width:38px;height:38px;border-radius:50%;background:${C.verde};border:4px solid ${T};display:flex;align-items:center;justify-content:center;flex-shrink:0">${SVG_CHECK(C.blanco, 22)}</div>
        <div style="font-weight:900;font-size:22px;color:${T};white-space:nowrap">3 CLAVES</div>
      </div>`,
      174,
      58,
      { sombra: 6 }
    );
    const anillo = crearAnillo(capas.frente, { color: C.azul, grosor: 7 });
    const anilloQ = crearAnillo(capas.frente, { color: C.rojo, grosor: 7 });
    return { decor, rail, est1, est2, est3, chipOk, anillo, anilloQ };
  },
  render(o, t, { palabra, tBomba }) {
    const tRastro = palabra('rastro', 0, 0.80);
    const tInteres = palabra('intereses', 0, 1.96);
    const tEntra = palabra('entra', 0, 4.32);
    const tSeguro = palabra('seguro', 0, 4.94);
    const tQuiebra = palabra('quiebra', 0, 6.68);
    o.decor.actualizar(t);

    const qEnt1 = tramo(t, 0.10, 0.56, ease.back);
    const qHue = tramo(t, tRastro - 0.12, tRastro + 0.72, ease.out);
    const qDock1 = tramo(t, tInteres - 0.16, tInteres + 0.28, ease.inOut);

    const qEnt2 = tramo(t, tInteres - 0.14, tInteres + 0.30, ease.back);
    const qInt = tramo(t, tInteres, tInteres + 1.25, ease.out);
    const qDock2 = tramo(t, tEntra - 0.16, tEntra + 0.28, ease.inOut);

    const qEnt3 = tramo(t, tEntra - 0.14, tEntra + 0.30, ease.back);
    const qEsc = tramo(t, tSeguro - 0.16, tSeguro + 0.28, ease.back);
    const qRayo = tramo(t, tQuiebra - 0.12, tQuiebra + 0.24, ease.back);

    // Conector estructural de fondo cuando estaciones se acoplan arriba
    o.rail.poner({ x: 360, y: 492, s: 1, op: qDock1 * 0.65 });

    // Estación 1: RASTRO DIGITAL (centro -> dock sup-izq)
    o.est1.poner({
      x: mezcla(360, 162, qDock1),
      y: mezcla(575, 422, qDock1) + Math.sin(t * 2.4) * (1 - qDock1 * 0.6) * 4,
      s: mezcla(1.00, 0.42, qDock1) * qEnt1,
      r: mezcla(-1, -2.5, qDock1),
      op: qEnt1 * mezcla(1, 0.88, qDock1),
    });
    o.est1.animar(qHue, t);

    // Estación 2: +% INTERÉS (entra centro -> dock sup-der)
    o.est2.poner({
      x: mezcla(360, 558, qDock2),
      y: mezcla(595, 422, qDock2) + Math.sin(t * 2.6 + 1) * (1 - qDock2 * 0.6) * 4,
      s: mezcla(1.00, 0.42, qDock2) * qEnt2,
      r: mezcla(1, 2.5, qDock2),
      op: qEnt2 * mezcla(1, 0.88, qDock2),
    });
    o.est2.animar(qInt);

    // Estación 3: SEGURO ACTIVO + rayo de quiebra rebotado (héroe inferior central)
    const dtQ = Math.max(0, t - tQuiebra);
    const vibQ = t >= tQuiebra && dtQ < 0.35 ? Math.sin(dtQ * 50) * 5 * (1 - dtQ / 0.35) : 0;
    const pulsoEsc = 1 + 0.05 * Math.sin(Math.max(0, t - tSeguro) * 6) + (t >= tQuiebra ? 0.06 * Math.exp(-dtQ * 4) : 0);
    o.est3.poner({
      x: 360 + vibQ,
      y: mezcla(760, 650, qEnt3) + Math.sin(t * 2.2) * 3,
      s: 0.96 * qEnt3,
      op: qEnt3,
    });
    o.est3.animar(qEsc, qRayo, pulsoEsc);

    // Chip resumen "3 CLAVES" limpio entre los dos docks en Fase C
    const qChip = tramo(t, tSeguro + 0.25, tSeguro + 0.65, ease.back);
    o.chipOk.poner({ x: 360, y: 422, s: 0.88 * qChip, op: qChip });

    o.anillo.poner(t, tBomba, { x: 350, y: 655, r0: 48, r1: 215, dur: 0.36, col: C.azul });
    o.anilloQ.poner(t, tQuiebra, { x: 405, y: 645, r0: 32, r1: 165, dur: 0.34, col: C.rojo });
  },
});
