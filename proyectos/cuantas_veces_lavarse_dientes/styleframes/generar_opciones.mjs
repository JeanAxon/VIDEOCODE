import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const OUT_PROY = '/home/jean/Escritorio/VIDEOCODE/proyectos/cuantas_veces_lavarse_dientes/styleframes';
const OUT_ART = '/home/jean/.gemini/antigravity/brain/ceffb0fa-5932-4733-a2bc-90da6085f312';
fs.mkdirSync(OUT_PROY, { recursive: true });

const CSS_BASE = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 720px; height: 1280px; overflow: hidden; font-family: 'Inter', 'DejaVu Sans', system-ui, sans-serif; }
  .lienzo { position: relative; width: 720px; height: 1280px; overflow: hidden; }
  .titular {
    position: absolute; left: 48px; right: 48px; top: 76px; text-align: center;
    font-weight: 900; font-size: 46px; line-height: 1.08; letter-spacing: -0.02em;
    text-transform: uppercase; z-index: 30;
  }
  .badge-opcion {
    position: absolute; top: 22px; left: 24px; z-index: 40;
    padding: 8px 16px; border-radius: 999px; font-weight: 800; font-size: 18px;
    letter-spacing: 0.04em; text-transform: uppercase;
  }
  .karaoke {
    position: absolute; left: 54px; right: 54px; top: 888px; text-align: center;
    font-weight: 900; font-size: 38px; line-height: 1.18; z-index: 30;
    letter-spacing: -0.01em;
  }
  .karaoke span.activo {
    display: inline-block; padding: 2px 12px; border-radius: 10px;
  }
`;

// =========================================================================
// OPCIÓN A — Ilustración Anatómica Editorial 2.5D Limpia (Vox / Kurzgesagt)
// =========================================================================
const HTML_A = `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><style>${CSS_BASE}
  .lienzo { background: radial-gradient(circle at 50% 44%, #184256 0%, #0d2430 62%, #081720 100%); color: #f4f8fb; }
  .badge-opcion { background: rgba(56, 189, 248, 0.2); border: 2px solid #38bdf8; color: #e0f2fe; }
  .titular { color: #ffffff; text-shadow: 0 6px 24px rgba(0,0,0,0.45); }
  .titular .acento { color: #ff7a59; }
  .karaoke { color: #f8fafc; text-shadow: 0 4px 14px rgba(0,0,0,0.7); }
  .karaoke .activo { background: #ff7a59; color: #09131a; }
</style></head><body><div class="lienzo">
  <div class="badge-opcion">Opción A · Anatómica Editorial 2.5D</div>
  <div class="titular">DESPUÉS DE LOS <span class="acento">40</span><br>TUS DIENTES CAMBIAN</div>

  <svg viewBox="0 0 720 1280" width="720" height="1280" style="position:absolute;inset:0;z-index:10">
    <defs>
      <pattern id="gridA" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(125,211,252,0.06)" stroke-width="1"/>
      </pattern>
      <radialGradient id="glowCentro" cx="50%" cy="46%" r="38%">
        <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="esmalteGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="55%" stop-color="#e2f1f8"/>
        <stop offset="100%" stop-color="#b8d8e8"/>
      </linearGradient>
      <linearGradient id="dentinaGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#fef3c7"/>
        <stop offset="100%" stop-color="#f5d08a"/>
      </linearGradient>
      <linearGradient id="enciaGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#f47272"/>
        <stop offset="50%" stop-color="#dc4c56"/>
        <stop offset="100%" stop-color="#9e2a36"/>
      </linearGradient>
      <linearGradient id="acidoGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.92"/>
        <stop offset="100%" stop-color="#f97316" stop-opacity="0.88"/>
      </linearGradient>
      <linearGradient id="mangoGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#0ea5e9"/>
        <stop offset="100%" stop-color="#0369a1"/>
      </linearGradient>
      <filter id="sombraSuave" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="18" stdDeviation="16" flood-color="#02090f" flood-opacity="0.5"/>
      </filter>
    </defs>

    <!-- Fondo técnico limpio -->
    <rect width="720" height="1280" fill="url(#gridA)"/>
    <circle cx="360" cy="590" r="310" fill="url(#glowCentro)"/>
    <circle cx="360" cy="590" r="245" fill="none" stroke="rgba(186,230,253,0.16)" stroke-width="2" stroke-dasharray="8 10"/>

    <!-- Partículas clínicas flotantes -->
    <circle cx="120" cy="390" r="5" fill="#7dd3fc" opacity="0.45"/>
    <circle cx="605" cy="420" r="7" fill="#fbbf24" opacity="0.5"/>
    <circle cx="150" cy="740" r="4" fill="#38bdf8" opacity="0.4"/>
    <circle cx="585" cy="710" r="6" fill="#ff7a59" opacity="0.45"/>

    <!-- Encía base con volumen -->
    <path d="M 110 770 Q 210 685 360 720 Q 510 685 610 770 L 610 835 Q 360 855 110 835 Z" fill="url(#enciaGrad)" filter="url(#sombraSuave)"/>
    <path d="M 130 765 Q 230 705 360 732 Q 490 705 590 765" fill="none" stroke="rgba(255,215,215,0.45)" stroke-width="5" stroke-linecap="round"/>

    <!-- Diente molar 2.5D con corte anatómico limpio -->
    <g filter="url(#sombraSuave)">
      <!-- Silueta externa (Esmalte) -->
      <path d="M 225 460 C 215 395 275 368 330 392 C 350 402 370 402 390 392 C 445 368 505 395 495 460 C 488 530 475 595 468 680 C 463 735 445 772 415 770 C 388 768 380 712 360 712 C 340 712 332 768 305 770 C 275 772 257 735 252 680 C 245 595 232 530 225 460 Z"
            fill="url(#esmalteGrad)" stroke="#0f2938" stroke-width="4"/>

      <!-- Corte transversal izquierdo (muestra Dentina + Pulpa) -->
      <path d="M 248 470 C 244 422 288 402 336 420 C 348 425 356 426 360 426 L 360 692 C 340 692 332 746 308 748 C 288 749 275 715 271 672 C 264 598 254 534 248 470 Z"
            fill="url(#dentinaGrad)" opacity="0.92"/>
      <!-- Cámara pulpar sutil -->
      <path d="M 294 525 C 294 486 326 472 355 486 L 355 628 C 340 628 332 678 318 692 C 304 676 300 618 294 525 Z"
            fill="#ef6b73" opacity="0.72"/>
      <!-- Línea de división anatómica -->
      <line x1="360" y1="398" x2="360" y2="710" stroke="#0e7490" stroke-width="2.5" stroke-dasharray="6 6" opacity="0.55"/>

      <!-- Brillo porcelana lado derecho -->
      <path d="M 442 418 C 468 424 478 446 472 486" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round" opacity="0.85"/>

      <!-- Zona de ataque ácido en corona derecha -->
      <path d="M 382 396 C 438 375 495 402 492 456 C 465 465 426 458 394 438 C 384 426 380 410 382 396 Z"
            fill="url(#acidoGrad)"/>
      <!-- Micro-grietas de desgaste -->
      <path d="M 412 418 L 430 434 L 424 446 M 446 408 L 458 428 L 474 432"
            fill="none" stroke="#7c2d12" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    </g>

    <!-- Gotas ácidas cayendo -->
    <g>
      <path d="M 438 308 C 438 308 456 336 456 348 A 18 18 0 1 1 420 348 C 420 336 438 308 438 308 Z" fill="url(#acidoGrad)" stroke="#fef08a" stroke-width="2"/>
      <path d="M 392 332 C 392 332 404 352 404 360 A 12 12 0 1 1 380 360 C 380 352 392 332 392 332 Z" fill="url(#acidoGrad)" opacity="0.85"/>
    </g>

    <!-- Cepillo dental entrando en ángulo lijando el esmalte blando -->
    <g transform="translate(470, 412) rotate(-18)" filter="url(#sombraSuave)">
      <!-- Mango -->
      <rect x="38" y="24" width="240" height="32" rx="16" fill="url(#mangoGrad)" stroke="#082f49" stroke-width="3.5"/>
      <rect x="70" y="32" width="160" height="8" rx="4" fill="#7dd3fc" opacity="0.5"/>
      <!-- Cabezal -->
      <rect x="-46" y="20" width="96" height="38" rx="14" fill="#e0f2fe" stroke="#082f49" stroke-width="3.5"/>
      <!-- Cerdas dobladas por presión -->
      <g stroke="#38bdf8" stroke-width="4.5" stroke-linecap="round">
        <path d="M -34 20 Q -42 2 -32 -12"/>
        <path d="M -22 20 Q -30 0 -20 -14"/>
        <path d="M -10 20 Q -18 0 -8 -14"/>
        <path d="M 2 20 Q -6 0 4 -14"/>
        <path d="M 14 20 Q 6 0 16 -14"/>
        <path d="M 26 20 Q 18 2 28 -12"/>
        <path d="M 38 20 Q 30 4 40 -10"/>
      </g>
    </g>

    <!-- Virutas de esmalte desprendiéndose -->
    <g fill="#fef08a">
      <polygon points="468,386 478,376 482,390"/>
      <polygon points="496,370 508,364 504,378"/>
      <circle cx="484" cy="360" r="4"/>
      <circle cx="516" cy="388" r="3.5" fill="#ffffff"/>
    </g>

    <!-- Callouts editoriales limpios (solo 2, grandes >= 28px) -->
    <g>
      <line x1="265" y1="455" x2="195" y2="415" stroke="#7dd3fc" stroke-width="2.5"/>
      <circle cx="265" cy="455" r="5" fill="#7dd3fc"/>
      <rect x="64" y="384" width="142" height="52" rx="12" fill="rgba(15,36,48,0.88)" stroke="#38bdf8" stroke-width="2"/>
      <text x="135" y="418" text-anchor="middle" fill="#e0f2fe" font-size="24" font-weight="800">ESMALTE</text>
    </g>
    <g>
      <rect x="498" y="294" width="166" height="54" rx="14" fill="rgba(249,115,22,0.22)" stroke="#fb923c" stroke-width="2.5"/>
      <text x="581" y="330" text-anchor="middle" fill="#fed7aa" font-size="26" font-weight="900">ÁCIDO 30m</text>
    </g>
  </svg>

  <div class="karaoke">CEPILLARTE TRAS COMER <span class="activo">LIJA</span> TU ESMALTE</div>
</div></body></html>`;

// =========================================================================
// OPCIÓN B — Híbrido: Personaje Editorial 40+ en baño + Zoom Anatómico
// =========================================================================
const HTML_B = `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><style>${CSS_BASE}
  .lienzo { background: linear-gradient(180deg, #f4efe6 0%, #e7dfd1 65%, #d6cbb8 100%); color: #1b242c; }
  .badge-opcion { background: #1b242c; color: #f8fafc; }
  .titular { color: #16212b; }
  .titular .acento { color: #c93b2b; }
  .karaoke { color: #16212b; }
  .karaoke .activo { background: #16212b; color: #fff6e5; }
</style></head><body><div class="lienzo">
  <div class="badge-opcion">Opción B · Híbrido Personaje 40+ + Zoom</div>
  <div class="titular">DESPUÉS DE LOS <span class="acento">40</span><br>TUS DIENTES CAMBIAN</div>

  <svg viewBox="0 0 720 1280" width="720" height="1280" style="position:absolute;inset:0;z-index:10">
    <defs>
      <pattern id="azulejoB" width="56" height="56" patternUnits="userSpaceOnUse">
        <rect width="56" height="56" fill="none" stroke="#c8beab" stroke-width="1.5" opacity="0.55"/>
      </pattern>
      <linearGradient id="espejoGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#e3f0f4"/>
        <stop offset="50%" stop-color="#cfe4eb"/>
        <stop offset="100%" stop-color="#b8d5df"/>
      </linearGradient>
      <linearGradient id="pielGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#f2c4a2"/>
        <stop offset="100%" stop-color="#df9f78"/>
      </linearGradient>
      <filter id="sombraB" x="-15%" y="-15%" width="130%" height="130%">
        <feDropShadow dx="0" dy="12" stdDeviation="10" flood-color="#1b242c" flood-opacity="0.22"/>
      </filter>
    </defs>

    <!-- Pared de baño editorial con azulejos cálidos -->
    <rect x="0" y="250" width="720" height="600" fill="url(#azulejoB)"/>

    <!-- Espejo redondo grande de baño -->
    <circle cx="395" cy="545" r="225" fill="url(#espejoGrad)" stroke="#2c3e50" stroke-width="10" filter="url(#sombraB)"/>
    <!-- Reflejo diagonal del espejo -->
    <path d="M 270 390 L 345 345 L 495 695 L 420 740 Z" fill="#ffffff" opacity="0.26"/>

    <!-- Personaje adulto 40+ (estilo editorial limpio, canas en sienes, expresión de duda/alerta) -->
    <g transform="translate(395, 560)">
      <!-- Hombros / camisa henley azul marino -->
      <path d="M -135 190 C -130 115 -72 86 0 86 C 72 86 130 115 135 190 Z" fill="#264653" stroke="#16212b" stroke-width="4.5"/>
      <path d="M -26 90 L 0 132 L 26 90" fill="none" stroke="#e9c46a" stroke-width="4"/>
      <!-- Cuello -->
      <rect x="-26" y="42" width="52" height="58" rx="18" fill="#d6946c" stroke="#16212b" stroke-width="4"/>
      <!-- Orejas -->
      <ellipse cx="-72" cy="-22" rx="14" ry="22" fill="url(#pielGrad)" stroke="#16212b" stroke-width="4"/>
      <ellipse cx="72" cy="-22" rx="14" ry="22" fill="url(#pielGrad)" stroke="#16212b" stroke-width="4"/>
      <!-- Cabeza -->
      <rect x="-68" y="-116" width="136" height="172" rx="64" fill="url(#pielGrad)" stroke="#16212b" stroke-width="4.5"/>
      <!-- Cabello oscuro con canas en las sienes (señal visual 40+) -->
      <path d="M -72 -44 C -78 -118 -36 -144 8 -140 C 56 -136 78 -106 72 -42 C 58 -82 32 -96 -6 -94 C -40 -92 -60 -78 -72 -44 Z"
            fill="#2b2d34" stroke="#16212b" stroke-width="4"/>
      <!-- Mechones plateados en sienes -->
      <path d="M -68 -58 C -64 -76 -54 -84 -44 -82" fill="none" stroke="#d1d5db" stroke-width="7" stroke-linecap="round"/>
      <path d="M 68 -58 C 64 -76 54 -84 44 -82" fill="none" stroke="#d1d5db" stroke-width="7" stroke-linecap="round"/>
      <!-- Cejas expresivas -->
      <path d="M -42 -48 Q -24 -56 -8 -48" fill="none" stroke="#2b2d34" stroke-width="6" stroke-linecap="round"/>
      <path d="M 12 -52 Q 30 -64 46 -50" fill="none" stroke="#2b2d34" stroke-width="6" stroke-linecap="round"/>
      <!-- Ojos -->
      <circle cx="-25" cy="-26" r="7" fill="#16212b"/>
      <circle cx="28" cy="-26" r="7" fill="#16212b"/>
      <!-- Líneas sutiles de expresión 40+ -->
      <path d="M -44 6 Q -38 18 -32 24 M 44 6 Q 38 18 32 24" fill="none" stroke="#b97a56" stroke-width="2.5" stroke-linecap="round" opacity="0.7"/>
      <!-- Nariz -->
      <path d="M 2 -24 L 8 4 L -4 8" fill="none" stroke="#9e6240" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- Boca entreabierta mostrando dientes -->
      <rect x="-26" y="18" width="52" height="22" rx="10" fill="#ffffff" stroke="#16212b" stroke-width="3.5"/>
      <line x1="-24" y1="29" x2="24" y2="29" stroke="#cbd5e1" stroke-width="2"/>

      <!-- Mano sosteniendo cepillo hacia la boca -->
      <g transform="translate(88, 56) rotate(-14)">
        <rect x="-90" y="-12" width="150" height="16" rx="8" fill="#e76f51" stroke="#16212b" stroke-width="3.5"/>
        <rect x="-108" y="-22" width="32" height="14" rx="4" fill="#ffffff" stroke="#16212b" stroke-width="3"/>
        <circle cx="42" cy="-2" r="24" fill="url(#pielGrad)" stroke="#16212b" stroke-width="4"/>
      </g>
    </g>

    <!-- Repisa de lavabo + taza de café humeante (contexto cotidiano) -->
    <rect x="64" y="758" width="592" height="24" rx="10" fill="#8d7b68" stroke="#16212b" stroke-width="4"/>
    <g transform="translate(540, 690)" filter="url(#sombraB)">
      <rect x="0" y="10" width="66" height="58" rx="10" fill="#ffffff" stroke="#16212b" stroke-width="4"/>
      <path d="M 66 22 C 88 22 88 54 66 54" fill="none" stroke="#16212b" stroke-width="5"/>
      <ellipse cx="33" cy="14" rx="28" ry="7" fill="#5c3a21"/>
      <path d="M 20 -4 Q 14 -20 24 -34 M 44 -6 Q 38 -22 48 -36" fill="none" stroke="#94a3b8" stroke-width="3.5" stroke-linecap="round"/>
    </g>

    <!-- LUPA / ZOOM ANATÓMICO superpuesto (híbrido humano + ciencia) -->
    <g transform="translate(178, 632)" filter="url(#sombraB)">
      <!-- Línea conectora hacia la boca -->
      <line x1="88" y1="-55" x2="188" y2="-45" stroke="#c93b2b" stroke-width="4" stroke-dasharray="7 6"/>
      <circle cx="0" cy="0" r="118" fill="#0f2532" stroke="#c93b2b" stroke-width="8"/>
      <!-- Mini diente en ataque ácido dentro de la lupa -->
      <path d="M -46 -44 C -50 -74 -16 -84 0 -70 C 16 -84 50 -74 46 -44 C 42 4 36 42 26 70 C 16 74 10 42 0 42 C -10 42 -16 74 -26 70 C -36 42 -42 4 -46 -44 Z"
            fill="#f8fafc" stroke="#16212b" stroke-width="3.5"/>
      <path d="M 4 -68 C 28 -78 48 -64 46 -38 C 30 -34 14 -40 4 -50 Z" fill="#f97316" opacity="0.9"/>
      <path d="M 18 -56 L 30 -44 L 24 -36" fill="none" stroke="#7c2d12" stroke-width="3" stroke-linecap="round"/>
      <!-- Etiqueta lupa -->
      <rect x="-78" y="88" width="156" height="38" rx="10" fill="#c93b2b"/>
      <text x="0" y="114" text-anchor="middle" fill="#ffffff" font-size="22" font-weight="900">ESMALTE BLANDO</text>
    </g>
  </svg>

  <div class="karaoke">CEPILLARTE TRAS COMER <span class="activo">LIJA</span> TU ESMALTE</div>
</div></body></html>`;

// =========================================================================
// OPCIÓN C — Papel 2D Recortado Táctil (Papercraft limpio tipo estudio)
// =========================================================================
const HTML_C = `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><style>${CSS_BASE}
  .lienzo { background: #efe8d8; color: #1c2833; }
  .badge-opcion { background: #264653; color: #f8f4ea; }
  .titular { color: #1c2833; }
  .titular .acento { color: #d64531; }
  .karaoke { color: #1c2833; }
  .karaoke .activo { background: #d64531; color: #fffaf0; }
</style></head><body><div class="lienzo">
  <div class="badge-opcion">Opción C · Papel 2D Recortado Táctil</div>
  <div class="titular">DESPUÉS DE LOS <span class="acento">40</span><br>TUS DIENTES CAMBIAN</div>

  <svg viewBox="0 0 720 1280" width="720" height="1280" style="position:absolute;inset:0;z-index:10">
    <defs>
      <!-- Sombra dura multicapa de cartulina recortada -->
      <filter id="papelSombra" x="-20%" y="-20%" width="145%" height="145%">
        <feDropShadow dx="6" dy="14" stdDeviation="6" flood-color="#2b261d" flood-opacity="0.26"/>
      </filter>
      <filter id="papelSombraSuave" x="-20%" y="-20%" width="145%" height="145%">
        <feDropShadow dx="4" dy="8" stdDeviation="4" flood-color="#2b261d" flood-opacity="0.2"/>
      </filter>
      <pattern id="puntosPapel" width="24" height="24" patternUnits="userSpaceOnUse">
        <circle cx="4" cy="4" r="1.2" fill="#b8ae99" opacity="0.4"/>
        <circle cx="16" cy="14" r="1" fill="#b8ae99" opacity="0.35"/>
      </pattern>
    </defs>

    <!-- Capas de cartulina de fondo -->
    <rect width="720" height="1280" fill="url(#puntosPapel)"/>
    <path d="M 0 340 Q 220 290 420 355 T 720 325 L 720 845 Q 480 875 260 820 T 0 855 Z" fill="#d9e8e2" filter="url(#papelSombraSuave)"/>
    <circle cx="360" cy="590" r="248" fill="#f7f2e7" filter="url(#papelSombraSuave)"/>

    <!-- 3 fichas de comidas recortadas arriba (mito de las 3 veces) -->
    <g transform="translate(150, 365) rotate(-6)" filter="url(#papelSombraSuave)">
      <rect x="-56" y="-36" width="112" height="72" rx="14" fill="#fffdf7" stroke="#d4c9b4" stroke-width="3"/>
      <text x="0" y="10" text-anchor="middle" fill="#264653" font-size="30" font-weight="900">3x</text>
      <line x1="-38" y1="-22" x2="38" y2="22" stroke="#d64531" stroke-width="7" stroke-linecap="round"/>
      <line x1="38" y1="-22" x2="-38" y2="22" stroke="#d64531" stroke-width="7" stroke-linecap="round"/>
    </g>

    <!-- Encía en cartulina coral -->
    <path d="M 145 760 Q 255 685 360 718 Q 465 685 575 760 L 575 812 Q 360 830 145 812 Z" fill="#e76f51" filter="url(#papelSombra)"/>

    <!-- Diente gigante en capas de papel recortado -->
    <g filter="url(#papelSombra)">
      <!-- Base marfil (dentina expuesta debajo) -->
      <path d="M 232 468 C 222 404 282 378 334 402 C 352 410 368 410 386 402 C 438 378 498 404 488 468 C 480 538 468 602 460 682 C 455 734 438 766 410 764 C 384 762 376 708 360 708 C 344 708 336 762 310 764 C 282 766 265 734 260 682 C 252 602 240 538 232 468 Z"
            fill="#f4d58d"/>
      <!-- Capa superior de papel blanco (esmalte) con esquina levantándose/despegándose -->
      <path d="M 232 468 C 222 404 282 378 334 402 C 352 410 368 410 386 402 L 408 485 L 486 485 C 478 548 466 608 460 682 C 455 734 438 766 410 764 C 384 762 376 708 360 708 C 344 708 336 762 310 764 C 282 766 265 734 260 682 C 252 602 240 538 232 468 Z"
            fill="#ffffff"/>
      <!-- Esquina de papel enrollada/levantada por el cepillo -->
      <path d="M 386 402 C 412 435 422 462 408 485 C 446 472 470 462 486 485 C 464 436 436 408 386 402 Z"
            fill="#e2e8f0" filter="url(#papelSombraSuave)"/>
    </g>

    <!-- Cepillo recortado en cartulina azul petróleo -->
    <g transform="translate(476, 444) rotate(-20)" filter="url(#papelSombra)">
      <rect x="26" y="16" width="230" height="36" rx="18" fill="#2a9d8f"/>
      <rect x="64" y="24" width="146" height="10" rx="5" fill="#a8dadc"/>
      <rect x="-52" y="12" width="90" height="44" rx="14" fill="#ffffff"/>
      <!-- Cerdas de papel -->
      <rect x="-42" y="-12" width="10" height="26" rx="4" fill="#264653"/>
      <rect x="-26" y="-15" width="10" height="29" rx="4" fill="#264653"/>
      <rect x="-10" y="-15" width="10" height="29" rx="4" fill="#264653"/>
      <rect x="6" y="-15" width="10" height="29" rx="4" fill="#264653"/>
      <rect x="22" y="-12" width="10" height="26" rx="4" fill="#264653"/>
    </g>

    <!-- Virutas de papel blanco saltando -->
    <g fill="#ffffff" filter="url(#papelSombraSuave)">
      <rect x="470" y="382" width="18" height="10" rx="2" transform="rotate(-25 470 382)"/>
      <rect x="504" y="366" width="14" height="9" rx="2" transform="rotate(18 504 366)"/>
      <rect x="526" y="394" width="12" height="8" rx="2" transform="rotate(-40 526 394)"/>
    </g>

    <!-- Etiqueta recortada en cartulina -->
    <g transform="translate(530, 678) rotate(4)" filter="url(#papelSombraSuave)">
      <rect x="-92" y="-28" width="184" height="56" rx="12" fill="#264653"/>
      <text x="0" y="9" text-anchor="middle" fill="#fffaf0" font-size="24" font-weight="900">CAPA FINITA</text>
    </g>
  </svg>

  <div class="karaoke">CEPILLARTE TRAS COMER <span class="activo">LIJA</span> TU ESMALTE</div>
</div></body></html>`;

const opciones = [
  { id: 'opcion_A_anatomica', html: HTML_A },
  { id: 'opcion_B_hibrido', html: HTML_B },
  { id: 'opcion_C_papel2d', html: HTML_C },
];

const browser = await chromium.launch({
  executablePath: '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--disable-gpu'],
});

try {
  const page = await browser.newPage({ viewport: { width: 720, height: 1280 } });
  for (const op of opciones) {
    await page.setContent(op.html, { waitUntil: 'load' });
    const p1 = path.join(OUT_PROY, `${op.id}.png`);
    const p2 = path.join(OUT_ART, `${op.id}.png`);
    await page.screenshot({ path: p1 });
    fs.copyFileSync(p1, p2);
    console.log('Generado:', p1);
  }
} finally {
  await browser.close();
}
