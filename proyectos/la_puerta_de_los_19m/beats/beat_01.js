// Beat 01 — "DE $0 A $19,000M" · Acto 1 Gancho.
// Secuencia cinematográfica multi-fase:
// Fase A/B: Contrato de compra con contador $0 → $19,000,000,000, pluma estilográfica dibujando
//           la firma con chispas doradas parabólicas y 4 billetes dorados lloviendo en tBomba.
// Fase C ("pero..."): Contrato se desgarra en 2 mitades cayendo a izq/der, entra mesa de madera
//           oscura con plato vacío y tenedor + cuchillo articulados cayendo con rebote.
import {
  crearBeat, C, crearDecorCollage, crearParticulasEditorial, animarParticulas,
  crearPlumaArticulada, crearRecorteImagen, crearStickerSVG,
  objeto, ease, tramo, mezcla, lim, hash01, FUENTE, FUENTE_MONO,
} from '../utileria/puerta.js';
import { crearAnillo } from '@libreria/papel2d/index.js';

function crearMitadContrato(padre, lado) {
  const esIzq = lado === 'izq';
  const clip = esIzq
    ? 'polygon(0 0, 51% 0, 48% 14%, 53% 28%, 47% 44%, 52% 58%, 48% 74%, 52% 88%, 49% 100%, 0 100%)'
    : 'polygon(51% 0, 100% 0, 100% 100%, 49% 100%, 52% 88%, 48% 74%, 52% 58%, 47% 44%, 53% 28%, 48% 14%)';
  const html = `<div style="width:440px;height:330px;clip-path:${clip};position:relative;box-sizing:border-box;background:${C.papel};border:6px solid ${C.tinta};border-radius:22px;padding:18px 22px;font-family:${FUENTE}">
    <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:4px solid ${C.tinta};padding-bottom:8px">
      <div style="font-weight:900;font-size:18px;letter-spacing:.08em;color:${C.tinta}">ACUERDO DE COMPRA</div>
      <div style="background:${C.oro};color:${C.tinta};font-weight:900;font-size:14px;padding:3px 10px;border-radius:8px;border:3px solid ${C.tinta}">2014</div>
    </div>
    <div class="monto-c" style="margin-top:14px;font-family:${FUENTE_MONO};font-weight:800;font-size:32px;color:${C.verdeOsc};text-align:center;background:#E8F8EE;border:4px solid ${C.tinta};border-radius:14px;padding:9px 6px">$0</div>
    <div style="margin-top:14px;display:flex;flex-direction:column;gap:8px">
      <div style="height:8px;width:92%;background:#D8D2C5;border-radius:5px"></div>
      <div style="height:8px;width:74%;background:#D8D2C5;border-radius:5px"></div>
    </div>
    <div style="position:absolute;left:22px;right:22px;bottom:16px">
      <svg width="384" height="64" viewBox="0 0 384 64" style="display:block;overflow:visible">
        <line x1="0" y1="52" x2="384" y2="52" stroke="${C.tinta}" stroke-width="4"/>
        <path class="trazo-firma" d="M22 44 C50 8 70 8 84 40 C98 14 122 14 140 38 C164 12 188 46 224 28 C252 12 284 40 344 22" fill="none" stroke="${C.azulFb}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="460" stroke-dashoffset="460"/>
      </svg>
      <div style="font-size:13px;font-weight:800;letter-spacing:.12em;color:${C.gris};margin-top:2px">FIRMA — JAN KOUM</div>
    </div>
  </div>`;
  const obj = objeto(padre, html, 440, 330, { sombra: 10 });
  const trazo = obj.el.querySelector('.trazo-firma');
  const montoEl = obj.el.querySelector('.monto-c');
  obj.firmar = (p) => { if (trazo) trazo.style.strokeDashoffset = String(460 * (1 - lim(p))); };
  obj.ponerMonto = (txt) => { if (montoEl) montoEl.textContent = txt; };
  return obj;
}

function reboteAmortiguado(dt, vel = 18, dec = 5.5) {
  if (dt <= 0) return 0;
  return Math.abs(Math.sin(dt * vel)) * Math.exp(-dt * dec);
}

export const beat01 = crearBeat(1, {
  fxImpacto: true,
  construir(esc) {
    const { capas } = esc;
    crearDecorCollage(capas.fondo, { acento: C.oro });
    const particulas = crearParticulasEditorial(capas.fondo, { color: C.oro, n: 8 });

    // Resplandor dorado detrás del contrato (se apaga al pasar a la mesa vacía)
    const brilloOro = objeto(capas.fondo, `<svg width="560" height="420" viewBox="0 0 560 420" style="display:block">
      <defs>
        <radialGradient id="b1Oro" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="${C.oro}" stop-opacity="0.48"/>
          <stop offset="65%" stop-color="${C.amarillo}" stop-opacity="0.16"/>
          <stop offset="100%" stop-color="${C.oro}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <ellipse cx="280" cy="210" rx="260" ry="190" fill="url(#b1Oro)"/>
    </svg>`, 560, 420, { sombra: 0 });

    // Capa medio: logo WhatsApp + mesa de madera oscura para Fase C
    const logoWa = crearStickerSVG(capas.medio, { archivo: 'logo_whatsapp.svg', w: 112, h: 112 });
    const mesa = objeto(capas.medio, `<svg width="560" height="140" viewBox="0 0 560 140" style="display:block">
      <rect x="8" y="12" width="544" height="108" rx="18" fill="#4A3222" stroke="${C.tinta}" stroke-width="6"/>
      <rect x="18" y="22" width="524" height="22" rx="8" fill="#5D402C" opacity="0.7"/>
      <line x1="28" y1="62" x2="532" y2="62" stroke="#352216" stroke-width="4" opacity="0.65"/>
      <line x1="48" y1="90" x2="510" y2="90" stroke="#352216" stroke-width="3.5" opacity="0.5"/>
      <rect x="34" y="114" width="34" height="22" rx="4" fill="#352216" stroke="${C.tinta}" stroke-width="4"/>
      <rect x="492" y="114" width="34" height="22" rx="4" fill="#352216" stroke="${C.tinta}" stroke-width="4"/>
    </svg>`, 560, 140, { sombra: 10 });

    // Capa héroe: contrato desgarrable en 2 mitades + plato vacío
    const contratoIzq = crearMitadContrato(capas.heroe, 'izq');
    const contratoDer = crearMitadContrato(capas.heroe, 'der');
    const grieta = objeto(capas.heroe, `<svg width="48" height="330" viewBox="0 0 48 330" style="display:block">
      <polyline points="24,4 16,48 28,94 14,146 26,192 16,244 26,290 22,326" fill="none" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
    </svg>`, 48, 330, { sombra: 0 });

    const plato = crearRecorteImagen(capas.heroe, {
      archivo: 'plato_vacio.jpg',
      w: 266,
      h: 266,
      etiqueta: 'MESA VACÍA',
      filtro: 'contrast(1.08) saturate(0.68)',
    });

    // Capa frente: pluma, 6 chispas doradas, 4 billetes dorados, tenedor y cuchillo SVG
    const pluma = crearPlumaArticulada(capas.frente);
    const chispas = Array.from({ length: 6 }, (_, i) => {
      const tam = 18 + (i % 2) * 8;
      return objeto(capas.frente, `<svg width="${tam}" height="${tam}" viewBox="0 0 24 24" style="display:block">
        <path d="M12 1 L14.8 9.2 L23 12 L14.8 14.8 L12 23 L9.2 14.8 L1 12 L9.2 9.2 Z" fill="${i % 2 ? C.amarillo : C.oro}" stroke="${C.tinta}" stroke-width="1.8"/>
      </svg>`, tam, tam, { sombra: 0 });
    });

    const billetes = Array.from({ length: 4 }, () =>
      objeto(capas.frente, `<svg width="96" height="52" viewBox="0 0 96 52" style="display:block">
        <rect x="3" y="3" width="90" height="46" rx="8" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4"/>
        <rect x="10" y="9" width="76" height="34" rx="4" fill="#F4CF5B" stroke="${C.tinta}" stroke-width="2" stroke-dasharray="6 4"/>
        <circle cx="48" cy="26" r="11" fill="${C.oro}" stroke="${C.tinta}" stroke-width="2.5"/>
        <text x="48" y="31" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="16" fill="${C.tinta}">$</text>
      </svg>`, 96, 52, { sombra: 5 })
    );

    const tenedor = objeto(capas.frente, `<svg width="68" height="220" viewBox="0 0 68 220" style="display:block">
      <rect x="27" y="92" width="14" height="118" rx="7" fill="#CBD5E1" stroke="${C.tinta}" stroke-width="4.5"/>
      <path d="M14 14 V66 C14 86 24 94 34 94 C44 94 54 86 54 66 V14" fill="#E2E8F0" stroke="${C.tinta}" stroke-width="4.5" stroke-linecap="round"/>
      <line x1="27" y1="14" x2="27" y2="62" stroke="${C.tinta}" stroke-width="4" stroke-linecap="round"/>
      <line x1="41" y1="14" x2="41" y2="62" stroke="${C.tinta}" stroke-width="4" stroke-linecap="round"/>
    </svg>`, 68, 220, { sombra: 6 });

    const cuchillo = objeto(capas.frente, `<svg width="64" height="220" viewBox="0 0 64 220" style="display:block">
      <path d="M24 14 C44 14 50 42 50 112 L24 112 Z" fill="#E2E8F0" stroke="${C.tinta}" stroke-width="4.5" stroke-linejoin="round"/>
      <rect x="25" y="110" width="16" height="100" rx="7" fill="#475569" stroke="${C.tinta}" stroke-width="4.5"/>
      <circle cx="33" cy="140" r="3" fill="#CBD5E1"/>
      <circle cx="33" cy="176" r="3" fill="#CBD5E1"/>
    </svg>`, 64, 220, { sombra: 6 });

    const anillo = crearAnillo(capas.frente, { color: C.oro, grosor: 8 });
    return {
      particulas, brilloOro, logoWa, mesa, contratoIzq, contratoDer, grieta,
      plato, pluma, chispas, billetes, tenedor, cuchillo, anillo,
    };
  },
  render(o, t, { tBomba, palabra, duracion }) {
    animarParticulas(o.particulas, t);
    const tPero = palabra('pero', Math.min(duracion - 2.2, tBomba + 1.3));
    const tComer = palabra('comer', duracion - 1.0);

    // Fase A/B: Contador $0 → $19,000,000,000 y firma física sincronizada
    const qEntC = tramo(t, 0.04, 0.36, ease.back);
    const pMonto = tramo(t, 0.08, tBomba + 0.12, ease.out);
    const miles = Math.round(pMonto * 19000);
    const txtMonto = `$${miles.toLocaleString('en-US')},000,000`;
    o.contratoIzq.ponerMonto(txtMonto);
    o.contratoDer.ponerMonto(txtMonto);

    const pFirma = tramo(t, 0.14, Math.max(tBomba + 0.55, tPero - 0.28), ease.out);
    o.contratoIzq.firmar(pFirma);
    o.contratoDer.firmar(pFirma);

    // Desgarro del contrato en 2 mitades con física parabólica al decir "pero"
    const dtRoto = Math.max(0, t - (tPero - 0.06));
    const qRoto = tramo(t, tPero - 0.06, tPero + 0.65, ease.in);
    const dxSep = dtRoto > 0 ? 340 * dtRoto + 180 * dtRoto * dtRoto : 0;
    const dyCaida = dtRoto > 0 ? -90 * dtRoto + 780 * dtRoto * dtRoto : 0;
    const opContrato = qEntC * (1 - tramo(t, tPero + 0.35, tPero + 0.68, ease.out));

    const yBaseC = mezcla(640, 565, qEntC);
    o.contratoIzq.poner({
      x: 360 - dxSep,
      y: yBaseC + dyCaida,
      s: 0.96,
      r: -1.5 - dtRoto * 42,
      op: opContrato,
    });
    o.contratoDer.poner({
      x: 360 + dxSep,
      y: yBaseC + dyCaida * 1.08,
      s: 0.96,
      r: -1.5 + dtRoto * 46,
      op: opContrato,
    });
    const opGrieta = tramo(t, tPero - 0.18, tPero - 0.04, ease.out) * (1 - tramo(t, tPero - 0.02, tPero + 0.12, ease.out));
    o.grieta.poner({ x: 360, y: yBaseC, s: 0.96, r: -1.5, op: opGrieta });

    // Brillo dorado y logo WhatsApp se apagan cuando se rompe el contrato
    const apagaOro = 1 - tramo(t, tPero - 0.08, tPero + 0.32, ease.out);
    o.brilloOro.poner({ x: 360, y: 565, s: 0.9 + pMonto * 0.22, op: apagaOro });
    o.logoWa.poner({
      x: mezcla(572, 760, qRoto),
      y: mezcla(424, 340, qRoto),
      s: mezcla(0.4, 0.95, qEntC),
      r: mezcla(8, 34, qRoto),
      op: qEntC * apagaOro,
    });

    // Pluma estilográfica sigue exactamente el trazo y lanza chispas parabólicas
    const xPunta = mezcla(188, 514, pFirma);
    const yPunta = 668 + Math.sin(pFirma * Math.PI * 5) * 12;
    const opPluma = qEntC * apagaOro * (1 - tramo(t, tPero - 0.3, tPero - 0.05, ease.out));
    o.pluma.poner({
      x: xPunta + 24,
      y: yPunta - 56,
      s: 0.9,
      r: -14 + Math.cos(pFirma * Math.PI * 5) * 14,
      op: opPluma,
    });

    o.chispas.forEach((ch, i) => {
      const tNac = 0.25 + i * 0.34;
      const dt = t - tNac;
      const vida = 0.58;
      if (dt <= 0 || dt >= vida || apagaOro <= 0.05) {
        ch.poner({ x: -100, y: -100, op: 0 });
        return;
      }
      const p0 = lim((tNac - 0.14) / Math.max(0.4, tPero - 0.42));
      const x0 = mezcla(188, 514, p0);
      const y0 = 668 + Math.sin(p0 * Math.PI * 5) * 12;
      const vx = (i % 2 === 0 ? -1 : 1) * (60 + hash01(i * 17) * 95);
      const vy = -150 - hash01(i * 31) * 90;
      const x = x0 + vx * dt;
      const y = y0 + vy * dt + 360 * dt * dt;
      const op = (1 - dt / vida) * apagaOro;
      ch.poner({ x, y, s: 1.15 - (dt / vida) * 0.55, r: dt * 240, op });
    });

    // 4 billetes dorados lloviendo en arcos parabólicos al caer tBomba
    o.billetes.forEach((b, i) => {
      const dt = t - (tBomba - 0.04 + i * 0.09);
      const durB = Math.max(0.7, tPero - tBomba + 0.15);
      if (dt <= 0 || dt > durB + 0.2) {
        b.poner({ x: -100, y: -100, op: 0 });
        return;
      }
      const x0 = 155 + i * 135;
      const vx = (i % 2 === 0 ? -1 : 1) * (45 + i * 16);
      const vy0 = -170 - (i % 3) * 45;
      const x = lim((x0 + vx * dt) / 720) * 720;
      const y = 415 + vy0 * dt + 420 * dt * dt;
      const op = apagaOro * (1 - tramo(y, 730, 810, ease.out));
      b.poner({ x, y, s: 0.92, r: (i % 2 ? 1 : -1) * (18 + dt * 110), op });
    });

    // Fase C: Mesa de madera oscura + plato vacío + tenedor y cuchillo con caída y rebote
    const qMesa = tramo(t, tPero + 0.04, tPero + 0.42, ease.out);
    o.mesa.poner({ x: 360, y: mezcla(860, 725, qMesa), s: 0.98, op: qMesa });

    const qPlato = tramo(t, tPero + 0.14, tPero + 0.52, ease.back);
    const dtComer = Math.max(0, t - tComer);
    const saltoPlato = reboteAmortiguado(dtComer, 24, 6.5) * 14;
    o.plato.poner({
      x: 360,
      y: mezcla(390, 565, qPlato) - saltoPlato,
      s: mezcla(0.72, 0.98, qPlato),
      r: mezcla(8, -1.5, qPlato) + (dtComer > 0 ? Math.sin(dtComer * 26) * Math.exp(-dtComer * 6) * 3.5 : 0),
      op: qPlato,
    });

    // Tenedor (izq) y Cuchillo (der) caen con rebote físico sobre la mesa
    const tCub = tPero + 0.34;
    const qTen = tramo(t, tCub, tCub + 0.32, ease.in);
    const rebTen = reboteAmortiguado(t - (tCub + 0.32), 20, 6.2) * 36 + reboteAmortiguado(dtComer, 22, 6.5) * 12;
    o.tenedor.poner({
      x: 158,
      y: mezcla(385, 598, qTen) - rebTen,
      s: 0.94,
      r: mezcla(-26, -6, qTen) - rebTen * 0.25,
      op: tramo(t, tCub, tCub + 0.1, ease.out),
    });

    const qCuch = tramo(t, tCub + 0.12, tCub + 0.44, ease.in);
    const rebCuch = reboteAmortiguado(t - (tCub + 0.44), 20, 6.2) * 36 + reboteAmortiguado(dtComer - 0.05, 22, 6.5) * 12;
    o.cuchillo.poner({
      x: 562,
      y: mezcla(385, 598, qCuch) - rebCuch,
      s: 0.94,
      r: mezcla(26, 6, qCuch) + rebCuch * 0.25,
      op: tramo(t, tCub + 0.12, tCub + 0.22, ease.out),
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 565, r0: 60, r1: 255, dur: 0.36, col: C.oro });
  },
  camara: (t, { tBomba }) => ({
    zoom: [1.03, 1.0],
    rot: [0.35, -0.35],
    punch: [{ t: tBomba, amp: 0.075 }],
    sacudidas: [[tBomba, 0.14, 8]],
  }),
});
