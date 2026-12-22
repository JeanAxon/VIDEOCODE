import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright-core';
import {
  evaluarRelojVelocidad,
  impulsoAmortiguado,
  calcularActitudOrganica,
  crearSplineC2,
} from '../../../motor/camaraPlanos.js';
import { calcularOndaChoqueRadial } from '../../../libreria/vfxMovimiento.js';

const FUENTES_DIR = '/home/jean/Escritorio/VIDEOCODE/libreria/fuentes';
const OUT_PROY = '/home/jean/Escritorio/VIDEOCODE/proyectos/cuantas_veces_lavarse_dientes/styleframes';
const OUT_ART = '/home/jean/.gemini/antigravity/brain/ceffb0fa-5932-4733-a2bc-90da6085f312';
const FRAMES_DIR = path.join(OUT_PROY, '_frames_prueba');
fs.mkdirSync(FRAMES_DIR, { recursive: true });

function fontFace(familia, archivo, peso = 700, estilo = 'normal') {
  const b64 = fs.readFileSync(path.join(FUENTES_DIR, archivo)).toString('base64');
  return `@font-face { font-family: '${familia}'; src: url(data:font/woff2;base64,${b64}) format('woff2'); font-weight: ${peso}; font-style: ${estilo}; }`;
}

const FONT_CSS = [
  fontFace('Plus Jakarta Sans', 'plus-jakarta-sans-700.woff2', 700, 'normal'),
  fontFace('Plus Jakarta Sans', 'plus-jakarta-sans-800.woff2', 800, 'normal'),
  fontFace('Instrument Serif', 'instrument-serif-400-italic.woff2', 400, 'italic'),
].join('\n');

// Trayectoria C2 suave [t, x, y] para la entrada y barrido del cepillo
const splineCepillo = crearSplineC2([
  [0.0, 760, 310],
  [0.25, 560, 360],
  [0.5, 472, 406],
  [0.75, 446, 416],
  [1.0, 486, 404],
]);

// Speed-ramping cinematográfico: entra ágil, frena justo en impacto ácido (1.1s–1.8s), retoma
const nodosVelocidad = [
  [0.0, 0.0, 1.35],
  [0.9, 0.25, 0.55],
  [1.7, 0.0, 0.45],
  [2.4, 0.15, 1.25],
  [3.2, 0.0, 1.0],
];

const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const easeOut = (x) => 1 - Math.pow(1 - lim(x), 3);

function evaluarEstado(t) {
  const reloj = evaluarRelojVelocidad(nodosVelocidad, t);
  const tCine = reloj.tiempo;

  // Actitud orgánica continua de cámara (nuevo camaraPlanos.js)
  const act = calcularActitudOrganica(t, { amplitudPx: 10, profundidadRel: 0.016, rollGrados: 0.7 });
  // Impulsos amortiguados reales en t=0.85s (impacto gota ácida) y t=1.65s (primer barrido de cerdas)
  const impGota = impulsoAmortiguado(t, 0.85, 0.32);
  const impCepillo = impulsoAmortiguado(t, 1.65, 0.28);
  const impCepillo2 = impulsoAmortiguado(t, 2.35, 0.26);

  const camX = act.xPx + (impCepillo + impCepillo2) * 7;
  const camY = act.yPx + impGota * 11 + (impCepillo + impCepillo2) * 4;
  const camEscala = 1 + act.zRel + easeOut(t / 3.2) * 0.045 + Math.abs(impGota) * 0.018;
  const camRoll = act.rollGrados + impCepillo * 0.65;

  // Gota ácida 1: cae de 0.15s a 0.85s e impacta
  const pGota1 = lim((t - 0.12) / 0.73);
  const gota1Y = 230 + Math.pow(pGota1, 2.1) * 165;
  const gota1Op = t < 0.86 ? lim(pGota1 * 4) : lim(1 - (t - 0.86) / 0.12);
  const gota1Stretch = 1 + Math.pow(pGota1, 1.5) * 0.38;

  // Gota ácida 2: cae de 0.45s a 1.15s
  const pGota2 = lim((t - 0.45) / 0.7);
  const gota2Y = 250 + Math.pow(pGota2, 2.0) * 150;
  const gota2Op = t > 0.45 && t < 1.16 ? lim(pGota2 * 4) : 0;

  // Expansión del ácido en la corona tras impacto t=0.85s
  const pAcido = easeOut((t - 0.8) / 0.65);
  // Onda de choque radial real (nuevo vfxMovimiento.js)
  const onda1 = calcularOndaChoqueRadial(0.6, t, 0.85, 5.2);
  const radioOnda = 18 + lim((t - 0.85) / 0.75) * 165;
  const opOnda = t > 0.85 && t < 1.6 ? (1 - lim((t - 0.85) / 0.75)) * 0.85 : 0;

  // Cepillo siguiendo spline C2 + barrido activo
  const pEntCepillo = easeOut((t - 1.05) / 0.65);
  const uSpline = lim(pEntCepillo * 0.55 + (t > 1.65 ? Math.sin((t - 1.65) * 7.5) * 0.22 + 0.22 : 0), 0, 1);
  const [cepX, cepY] = splineCepillo(uSpline);
  const rotCep = -26 + pEntCepillo * 10 + (t > 1.65 ? Math.sin((t - 1.65) * 7.5) * 4.5 : 0);
  const flexCerda = t > 1.65 ? Math.cos((t - 1.65) * 7.5) * 11 : -6;

  // Desgaste visible del esmalte + retracción sutil de encía al frotar
  const pLija = lim((t - 1.65) / 1.4);
  const retraccionEncia = pLija * 14;
  const brilloPulpa = 0.78 + Math.sin(tCine * 3.4) * 0.16;

  // Palabra activa del subtítulo S2 sincronizada
  const palabras = [
    { txt: 'Cepillarte', t0: 0.0, t1: 0.7 },
    { txt: 'tras', t0: 0.7, t1: 1.05 },
    { txt: 'comer', t0: 1.05, t1: 1.55 },
    { txt: 'lija', t0: 1.55, t1: 2.25 },
    { txt: 'tu', t0: 2.25, t1: 2.55 },
    { txt: 'esmalte', t0: 2.55, t1: 3.3 },
  ];
  const palActiva = palabras.findIndex((p) => t >= p.t0 && t < p.t1);

  return {
    t, tCine, camX, camY, camEscala, camRoll,
    gota1Y, gota1Op, gota1Stretch, gota2Y, gota2Op,
    pAcido, onda1, radioOnda, opOnda,
    cepX, cepY, rotCep, flexCerda,
    pLija, retraccionEncia, brilloPulpa, palActiva,
    impGota, impCepillo,
  };
}

function renderHtml(s) {
  const palabras = ['Cepillarte', 'tras', 'comer', 'lija', 'tu', 'esmalte'];
  const subHtml = palabras
    .map((p, idx) =>
      idx === s.palActiva
        ? `<span style="color:#ffd166;font-weight:800;text-shadow:0 0 14px rgba(255,209,102,0.38)">${p}</span>`
        : `<span>${p}</span>`
    )
    .join(' ');

  // Virutas de esmalte disparadas por el cepillo en Fase C (t > 1.65s)
  const virutas = [];
  if (s.t > 1.62) {
    for (let i = 0; i < 8; i++) {
      const localT = ((s.t - 1.62) + i * 0.17) % 0.95;
      const vx = 445 + (i % 2 ? 1 : -1) * (18 + i * 9) + localT * (65 + (i % 3) * 35);
      const vy = 398 - localT * (110 + (i % 4) * 28) + localT * localT * 125;
      const vop = Math.sin(lim(localT / 0.95) * Math.PI);
      const vr = 3 + (i % 3) * 1.8;
      const col = i % 3 === 0 ? '#ffd166' : i % 3 === 1 ? '#ffffff' : '#00f5d4';
      virutas.push(`<circle cx="${vx.toFixed(1)}" cy="${vy.toFixed(1)}" r="${vr}" fill="${col}" opacity="${(vop * 0.95).toFixed(2)}"/>`);
    }
  }

  // Burbujas efervescentes en la zona ácida
  const burbujas = [];
  if (s.pAcido > 0.15) {
    for (let i = 0; i < 6; i++) {
      const bt = ((s.t * 1.4) + i * 0.23) % 1;
      const bx = 396 + i * 17 + Math.sin(s.t * 4 + i) * 4;
      const by = 434 - bt * 48;
      const br = (3.5 + (i % 3) * 2) * (1 - bt * 0.4);
      burbujas.push(`<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="${br.toFixed(1)}" fill="#fff3b0" opacity="${((1 - bt) * 0.85 * s.pAcido).toFixed(2)}"/>`);
    }
  }

  // Cerdas dinámicas con flexión física real
  const cerdas = [-38, -25, -12, 1, 14, 27, 40]
    .map((cx, i) => {
      const col = i % 2 === 0 ? '#00f5d4' : '#38bdf8';
      const fx = cx + s.flexCerda;
      return `<path d="M ${cx} 16 Q ${(cx + fx) / 2 - 4} -4 ${fx.toFixed(1)} -20" stroke="${col}"/>`;
    })
    .join('');

  return `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><style>
    ${FONT_CSS}
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { width: 720px; height: 1280px; overflow: hidden; background: #07122b; font-family: 'Plus Jakarta Sans', sans-serif; }
    .lienzo {
      position: relative; width: 720px; height: 1280px; overflow: hidden;
      background: radial-gradient(circle at 52% 44%, #0077b6 0%, #023e8a 46%, #08122e 100%);
    }
    .escena-cam {
      position: absolute; inset: 0; transform-origin: 50% 48%;
      transform: translate(${s.camX.toFixed(2)}px, ${s.camY.toFixed(2)}px) scale(${s.camEscala.toFixed(4)}) rotate(${s.camRoll.toFixed(2)}deg);
    }
    .titular {
      position: absolute; left: 42px; right: 42px; top: 76px; text-align: center;
      font-family: 'Plus Jakarta Sans', sans-serif; font-weight: 800; font-size: 48px;
      line-height: 1.06; letter-spacing: -0.02em; color: #ffffff; z-index: 30;
      text-shadow: 0 8px 28px rgba(3, 10, 34, 0.6);
    }
    .titular .acento {
      font-family: 'Instrument Serif', Georgia, serif; font-style: italic; font-weight: 400;
      font-size: 66px; color: #ffd166; letter-spacing: 0;
      text-shadow: 0 0 24px rgba(255, 209, 102, 0.55);
    }
    .karaoke-wrap {
      position: absolute; left: 40px; right: 40px; top: 882px; display: flex; justify-content: center; z-index: 30;
    }
    .karaoke-s2 {
      display: inline-flex; gap: 10px; align-items: baseline; padding: 14px 28px; border-radius: 18px;
      background: rgba(7, 18, 46, 0.72); border: 1.5px solid rgba(114, 239, 221, 0.30);
      box-shadow: 0 14px 34px rgba(3, 10, 34, 0.52);
      font-family: 'Plus Jakarta Sans', sans-serif; font-weight: 700; font-size: 31px;
      letter-spacing: -0.015em; color: rgba(241, 247, 255, 0.84);
    }
    .optica-cine {
      position: absolute; inset: 0; z-index: 35; pointer-events: none;
      background: radial-gradient(circle at 50% 46%, transparent 54%, rgba(3, 8, 24, 0.48) 100%);
    }
    .timecode {
      position: absolute; top: 20px; right: 24px; z-index: 40;
      padding: 6px 12px; border-radius: 999px; font-size: 14px; font-weight: 800;
      background: rgba(7,18,46,0.68); border: 1px solid rgba(114,239,221,0.35); color: #72efdd;
    }
  </style></head><body><div class="lienzo">
    <div class="timecode">t = ${s.t.toFixed(2)}s · optica_cine</div>
    <div class="titular">Después de los <span class="acento">40 años</span><br>tus dientes cambian</div>

    <div class="escena-cam">
      <svg viewBox="0 0 720 1280" width="720" height="1280" style="position:absolute;inset:0;z-index:10">
        <defs>
          <radialGradient id="aura" cx="50%" cy="46%" r="46%">
            <stop offset="0%" stop-color="#00f5d4" stop-opacity="0.48"/>
            <stop offset="52%" stop-color="#00bbf9" stop-opacity="0.18"/>
            <stop offset="100%" stop-color="#00bbf9" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="hazLuz" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#72efdd" stop-opacity="0.16"/>
            <stop offset="100%" stop-color="#72efdd" stop-opacity="0"/>
          </linearGradient>
          <radialGradient id="auraAcido" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#ffbe0b" stop-opacity="${(0.75 * s.pAcido).toFixed(2)}"/>
            <stop offset="65%" stop-color="#ff595e" stop-opacity="${(0.28 * s.pAcido).toFixed(2)}"/>
            <stop offset="100%" stop-color="#ff595e" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="esmaltePro" x1="0.1" y1="0" x2="0.92" y2="1">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="40%" stop-color="#effbff"/>
            <stop offset="78%" stop-color="#bce7fb"/>
            <stop offset="100%" stop-color="#7cbbe6"/>
          </linearGradient>
          <linearGradient id="dentinaPro" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fff4c4"/>
            <stop offset="55%" stop-color="#ffd166"/>
            <stop offset="100%" stop-color="#ee964b"/>
          </linearGradient>
          <linearGradient id="pulpaPro" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ff7096"/>
            <stop offset="100%" stop-color="#c9184a"/>
          </linearGradient>
          <linearGradient id="enciaPro" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ff758f"/>
            <stop offset="38%" stop-color="#e63962"/>
            <stop offset="100%" stop-color="#7a1536"/>
          </linearGradient>
          <linearGradient id="acidoPro" x1="0" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stop-color="#fff3b0"/>
            <stop offset="40%" stop-color="#ff9f1c"/>
            <stop offset="100%" stop-color="#ff4d4d"/>
          </linearGradient>
          <linearGradient id="mangoPro" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#ff758f"/>
            <stop offset="50%" stop-color="#ef233c"/>
            <stop offset="100%" stop-color="#9b1031"/>
          </linearGradient>
          <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="11" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <filter id="sombra" x="-20%" y="-20%" width="145%" height="145%">
            <feDropShadow dx="0" dy="24" stdDeviation="20" flood-color="#03081c" flood-opacity="0.62"/>
          </filter>
          <pattern id="gridPro" width="36" height="36" patternUnits="userSpaceOnUse">
            <circle cx="18" cy="18" r="1.4" fill="#72efdd" opacity="0.18"/>
          </pattern>
        </defs>

        <!-- CAPA FONDO: Haces volumétricos + grilla + anillos rotando lentamente -->
        <rect width="720" height="1280" fill="url(#gridPro)"/>
        <polygon points="-40,180 260,180 560,960 220,960" fill="url(#hazLuz)"/>
        <circle cx="360" cy="585" r="355" fill="url(#aura)"/>
        <g transform="rotate(${(s.t * 8).toFixed(2)} 360 585)">
          <circle cx="360" cy="585" r="292" fill="none" stroke="rgba(114,239,221,0.22)" stroke-width="2.5" stroke-dasharray="18 14"/>
        </g>
        <g transform="rotate(${(-s.t * 11).toFixed(2)} 360 585)">
          <circle cx="360" cy="585" r="236" fill="none" stroke="rgba(255,209,102,0.25)" stroke-width="2" stroke-dasharray="8 12"/>
        </g>

        <!-- Partículas bokeh con paralaje -->
        <g transform="translate(${(-s.camX * 0.45).toFixed(1)}, ${(-s.camY * 0.45).toFixed(1)})">
          <circle cx="105" cy="${(370 + Math.sin(s.t * 1.6) * 10).toFixed(1)}" r="16" fill="#00f5d4" opacity="0.22"/>
          <circle cx="105" cy="${(370 + Math.sin(s.t * 1.6) * 10).toFixed(1)}" r="6" fill="#00f5d4"/>
          <circle cx="620" cy="${(530 + Math.cos(s.t * 1.4) * 12).toFixed(1)}" r="20" fill="#ffd166" opacity="0.2"/>
          <circle cx="620" cy="${(530 + Math.cos(s.t * 1.4) * 12).toFixed(1)}" r="7" fill="#ffd166"/>
          <circle cx="136" cy="${(695 + Math.cos(s.t * 1.9) * 8).toFixed(1)}" r="11" fill="#ff758f" opacity="0.5"/>
          <circle cx="590" cy="${(715 + Math.sin(s.t * 1.7) * 9).toFixed(1)}" r="10" fill="#38bdf8" opacity="0.6"/>
        </g>

        <!-- Aura ácida + Onda de choque radial real (vfxMovimiento.js) -->
        <circle cx="445" cy="406" r="128" fill="url(#auraAcido)"/>
        ${s.opOnda > 0.02 ? `<circle cx="442" cy="402" r="${s.radioOnda.toFixed(1)}" fill="none" stroke="#ffd166" stroke-width="${(5 * s.opOnda).toFixed(1)}" opacity="${s.opOnda.toFixed(2)}" filter="url(#glow)"/>` : ''}

        <!-- CAPA MEDIO (TRASERA): Volumen posterior de la encía (detrás del diente) -->
        <g transform="translate(0, ${(s.retraccionEncia * 0.45).toFixed(1)})" filter="url(#sombra)">
          <path d="M 86 740 Q 204 646 360 682 Q 516 646 634 740 L 634 860 Q 360 890 86 860 Z" fill="#a41d46"/>
          <ellipse cx="360" cy="700" rx="142" ry="26" fill="#6b0f2c" opacity="0.65"/>
        </g>

        <!-- CAPA HÉROE: Diente 2.5D con raíces ancladas DENTRO de la encía -->
        <g filter="url(#sombra)">
          <!-- Halo rim-light trasero -->
          <path d="M 212 456 C 200 382 268 350 328 378 C 350 388 370 388 392 378 C 452 350 520 382 508 456 C 499 532 484 602 476 690 C 470 756 450 806 416 804 C 388 802 380 738 360 738 C 340 738 332 802 304 804 C 270 806 250 756 244 690 C 236 602 221 532 212 456 Z"
                fill="none" stroke="#00f5d4" stroke-width="8" opacity="0.35" filter="url(#glow)"/>
          <!-- Cuerpo principal Esmalte + Raíces profundas -->
          <path d="M 214 456 C 202 384 268 352 328 380 C 350 390 370 390 392 380 C 452 352 518 384 506 456 C 497 532 482 602 474 690 C 468 756 448 804 416 802 C 388 800 380 736 360 736 C 340 736 332 800 304 802 C 272 804 252 756 246 690 C 238 602 223 532 214 456 Z"
                fill="url(#esmaltePro)" stroke="#081b3a" stroke-width="5"/>
          <!-- Brillo de borde superior porcelana -->
          <path d="M 226 454 C 216 396 274 368 328 392 C 350 402 370 402 392 392 C 446 368 504 396 494 454"
                fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity="0.92"/>

          <!-- Corte anatómico izquierdo (Dentina + Pulpa bajando por la raíz) -->
          <path d="M 244 468 C 238 416 286 394 336 414 C 348 420 356 420 360 420 L 360 714 C 338 714 330 778 306 780 C 284 782 270 742 266 688 C 258 606 250 536 244 468 Z"
                fill="url(#dentinaPro)"/>
          <g stroke="#d97724" stroke-width="2.2" opacity="0.35">
            <path d="M 254 465 L 288 485 M 256 502 L 290 518 M 260 542 L 294 552 M 266 584 L 298 590 M 272 626 L 302 628"/>
          </g>
          <!-- Pulpa viva con pulso sutil -->
          <path d="M 294 522 C 294 480 328 464 358 480 L 358 648 C 342 648 332 722 316 748 C 302 720 300 626 294 522 Z"
                fill="url(#pulpaPro)" opacity="${s.brilloPulpa.toFixed(2)}"/>
          <path d="M 326 510 Q 332 600 318 730" fill="none" stroke="#ffd6e0" stroke-width="3.2" stroke-linecap="round" opacity="0.8"/>
          <path d="M 340 500 Q 345 574 338 638" fill="none" stroke="#72efdd" stroke-width="2.6" stroke-linecap="round" opacity="0.85"/>

          <!-- Reflejo especular derecho -->
          <path d="M 454 495 C 450 545 444 595 438 640" fill="none" stroke="#ffffff" stroke-width="11" stroke-linecap="round" opacity="0.7"/>

          <!-- Mancha ácida que se expande al impactar la gota -->
          <g transform="translate(442, 412) scale(${(0.2 + s.pAcido * 0.8).toFixed(3)}) translate(-442, -412)" opacity="${s.pAcido.toFixed(2)}">
            <path d="M 380 385 C 442 360 508 390 504 454 C 472 468 426 458 392 434 C 380 420 376 402 380 385 Z" fill="url(#acidoPro)"/>
            <path d="M 408 410 L 428 430 L 420 446 M 446 398 L 460 422 L 480 428"
                  fill="none" stroke="#7f1d1d" stroke-width="${(2.5 + s.pLija * 2.5).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" opacity="${(0.35 + s.pLija * 0.65).toFixed(2)}"/>
          </g>
          ${burbujas.join('')}
        </g>

        <!-- CAPA FRENTE DE ENCÍA (ENVUELVE Y ABRAZA EL CUELLO DEL DIENTE) -->
        <g transform="translate(0, ${s.retraccionEncia.toFixed(1)})">
          <!-- Lado izquierdo: encía en corte translúcido (deja ver la raíz anclada dentro del tejido) -->
          <path d="M 86 738 Q 165 656 248 672 Q 305 686 360 676 L 360 860 Q 210 874 86 858 Z"
                fill="url(#enciaPro)" opacity="0.46"/>
          <path d="M 86 738 Q 165 656 248 672 Q 305 686 360 676"
                fill="none" stroke="#ff9ebb" stroke-width="4" stroke-dasharray="6 5" opacity="0.8"/>

          <!-- Lado derecho: encía sólida opaca abrazando completamente el cuello del diente -->
          <path d="M 360 676 Q 416 686 472 668 Q 556 654 634 738 L 634 858 Q 505 874 360 860 Z"
                fill="url(#enciaPro)" stroke="#590d22" stroke-width="3"/>
          <!-- Sombra de contacto del collarín gingival sobre el cuello del diente -->
          <path d="M 360 676 Q 418 690 476 668" fill="none" stroke="#590d22" stroke-width="8" stroke-linecap="round" opacity="0.42"/>
          <!-- Brillo húmedo del borde gingival -->
          <path d="M 364 686 Q 422 698 480 678 Q 554 672 612 738" fill="none" stroke="#ffc2d1" stroke-width="6.5" stroke-linecap="round" opacity="0.72"/>
          <!-- Línea divisoria anatómica vertical de rayos X continua hasta la base -->
          <line x1="360" y1="386" x2="360" y2="858" stroke="#00f5d4" stroke-width="3" stroke-dasharray="7 6"/>
        </g>

        <!-- Gotas ácidas cayendo con estiramiento dinámico (squash & stretch) -->
        ${s.gota1Op > 0.02 ? `
        <g transform="translate(436, ${s.gota1Y.toFixed(1)}) scale(${(1 / Math.sqrt(s.gota1Stretch)).toFixed(3)}, ${s.gota1Stretch.toFixed(3)})" opacity="${s.gota1Op.toFixed(2)}" filter="url(#glow)">
          <path d="M 0 -32 C 0 -32 22 2 22 16 A 22 22 0 1 1 -22 16 C -22 2 0 -32 0 -32 Z" fill="url(#acidoPro)" stroke="#fff3b0" stroke-width="2.5"/>
          <ellipse cx="-7" cy="14" rx="5" ry="9" fill="#ffffff" opacity="0.75" transform="rotate(-18 -7 14)"/>
        </g>` : ''}
        ${s.gota2Op > 0.02 ? `
        <g transform="translate(388, ${s.gota2Y.toFixed(1)})" opacity="${s.gota2Op.toFixed(2)}" filter="url(#glow)">
          <path d="M 0 -22 C 0 -22 14 0 14 10 A 14 14 0 1 1 -14 10 C -14 0 0 -22 0 -22 Z" fill="url(#acidoPro)"/>
        </g>` : ''}

        <!-- Cepillo entrando en spline C2 y lijando -->
        <g transform="translate(${s.cepX.toFixed(1)}, ${s.cepY.toFixed(1)}) rotate(${s.rotCep.toFixed(2)})" filter="url(#sombra)">
          <rect x="40" y="20" width="256" height="38" rx="19" fill="url(#mangoPro)" stroke="#081b3a" stroke-width="4"/>
          <rect x="86" y="28" width="134" height="12" rx="6" fill="#00f5d4" opacity="0.9"/>
          <rect x="-52" y="16" width="102" height="44" rx="16" fill="#ffffff" stroke="#081b3a" stroke-width="4"/>
          <g stroke-width="5.5" stroke-linecap="round">${cerdas}</g>
        </g>

        <!-- Partículas brillantes de esmalte lijado -->
        <g filter="url(#glow)">${virutas.join('')}</g>

        <!-- Callouts con entrada escalonada suave -->
        <g opacity="${easeOut(s.t / 0.45).toFixed(2)}" transform="translate(${((1 - easeOut(s.t / 0.45)) * -24).toFixed(1)}, 0)">
          <line x1="224" y1="438" x2="188" y2="412" stroke="#00f5d4" stroke-width="3"/>
          <circle cx="224" cy="438" r="6" fill="#00f5d4" stroke="#081b3a" stroke-width="2"/>
          <rect x="44" y="382" width="152" height="54" rx="14" fill="rgba(7, 18, 46, 0.84)" stroke="#00f5d4" stroke-width="2.5"/>
          <text x="120" y="418" text-anchor="middle" fill="#ffffff" font-size="24" font-weight="800">ESMALTE</text>
        </g>
        <g opacity="${easeOut((s.t - 0.78) / 0.35).toFixed(2)}" transform="translate(${((1 - easeOut((s.t - 0.78) / 0.35)) * 24).toFixed(1)}, 0)">
          <rect x="498" y="284" width="176" height="56" rx="16" fill="#ff595e" stroke="#ffd166" stroke-width="3"/>
          <text x="586" y="321" text-anchor="middle" fill="#ffffff" font-size="26" font-weight="900">ÁCIDO 30m</text>
        </g>
      </svg>
    </div>

    <!-- Subtítulo S2 armonizado -->
    <div class="karaoke-wrap"><div class="karaoke-s2">${subHtml}</div></div>
    <div class="optica-cine"></div>
  </div></body></html>`;
}

const browser = await chromium.launch({
  executablePath: '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--disable-gpu'],
});

try {
  const page = await browser.newPage({ viewport: { width: 720, height: 1280 } });
  const fps = 30;
  const totalFrames = 96; // 3.2 s exactos

  for (let f = 0; f < totalFrames; f++) {
    const t = f / fps;
    const estado = evaluarEstado(t);
    await page.setContent(renderHtml(estado), { waitUntil: 'load' });
    if (f === 0) await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(FRAMES_DIR, `frame_${String(f).padStart(4, '0')}.png`) });
  }

  // Compilar MP4 corto de prueba (3.2s, 30fps)
  const mp4Out = path.join(OUT_PROY, 'prueba_movimiento_beat01.mp4');
  execFileSync('ffmpeg', [
    '-y', '-framerate', String(fps),
    '-i', path.join(FRAMES_DIR, 'frame_%04d.png'),
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18',
    mp4Out,
  ], { stdio: 'ignore' });

  // Armar tira de 5 fotogramas clave (0.0s, 0.8s, 1.5s, 2.2s, 3.0s) para revisión visual instantánea
  const claves = [0, 24, 45, 66, 90];
  const imgsHtml = claves.map((idx) => {
    const b64 = fs.readFileSync(path.join(FRAMES_DIR, `frame_${String(idx).padStart(4, '0')}.png`)).toString('base64');
    return `<div class="celda"><img src="data:image/png;base64,${b64}"/><div class="lbl">t = ${(idx / fps).toFixed(1)}s</div></div>`;
  }).join('');

  const pStrip = await browser.newPage({ viewport: { width: 1850, height: 700 } });
  await pStrip.setContent(`<!DOCTYPE html><html><head><style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { width: 1850px; height: 700px; background: #050b1f; display: flex; align-items: center; justify-content: center; gap: 16px; padding: 20px; font-family: system-ui, sans-serif; }
    .celda { position: relative; width: 350px; height: 622px; border-radius: 16px; overflow: hidden; border: 2px solid rgba(114,239,221,0.35); }
    img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .lbl { position: absolute; bottom: 10px; left: 50%; transform: translateX(-50%); background: rgba(5,11,31,0.85); color: #ffd166; padding: 4px 12px; border-radius: 999px; font-weight: 800; font-size: 16px; }
  </style></head><body>${imgsHtml}</body></html>`, { waitUntil: 'load' });

  const strip1 = path.join(OUT_PROY, 'tira_movimiento_beat01.png');
  const strip2 = path.join(OUT_ART, 'tira_movimiento_beat01.png');
  await pStrip.screenshot({ path: strip1 });
  fs.copyFileSync(strip1, strip2);

  // Limpiar frames temporales
  fs.rmSync(FRAMES_DIR, { recursive: true, force: true });
  console.log('OK:', mp4Out, strip1);
} finally {
  await browser.close();
}
