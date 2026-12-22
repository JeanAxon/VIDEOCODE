import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const OUT_PROY = '/home/jean/Escritorio/VIDEOCODE/proyectos/cuantas_veces_lavarse_dientes/styleframes';
const OUT_ART = '/home/jean/.gemini/antigravity/brain/ceffb0fa-5932-4733-a2bc-90da6085f312';
fs.mkdirSync(OUT_PROY, { recursive: true });

const CSS_COMUN = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 720px; height: 1280px; overflow: hidden; font-family: 'Montserrat', 'DejaVu Sans', system-ui, sans-serif; }
  .lienzo { position: relative; width: 720px; height: 1280px; overflow: hidden; }
  .badge {
    position: absolute; top: 20px; left: 24px; z-index: 40;
    padding: 8px 16px; border-radius: 999px; font-weight: 800; font-size: 16px;
    letter-spacing: 0.05em; text-transform: uppercase;
  }
  .titular {
    position: absolute; left: 42px; right: 42px; top: 72px; text-align: center;
    font-weight: 900; font-size: 46px; line-height: 1.06; letter-spacing: -0.02em;
    text-transform: uppercase; z-index: 30;
  }
  .karaoke {
    position: absolute; left: 48px; right: 48px; top: 892px; text-align: center;
    font-weight: 900; font-size: 38px; line-height: 1.18; z-index: 30;
  }
  .karaoke .activo {
    display: inline-block; padding: 3px 14px; border-radius: 12px;
  }
`;

// =========================================================================
// A1 — Anatómica Vibrante Kurzgesagt + Óptica Cine Comercial (optica_cine)
// =========================================================================
const HTML_A1 = `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><style>${CSS_COMUN}
  .lienzo {
    background: radial-gradient(circle at 52% 45%, #0077b6 0%, #023e8a 46%, #0b1638 100%);
    color: #ffffff;
  }
  .badge { background: rgba(0, 245, 212, 0.18); border: 2px solid #00f5d4; color: #ccfbf1; }
  .titular { color: #ffffff; text-shadow: 0 8px 28px rgba(3, 10, 34, 0.55); }
  .titular .acento { color: #ffd166; text-shadow: 0 0 22px rgba(255, 209, 102, 0.55); }
  .karaoke { color: #ffffff; text-shadow: 0 5px 18px rgba(3, 10, 34, 0.72); }
  .karaoke .activo { background: linear-gradient(135deg, #ff595e, #ff924c); color: #ffffff; box-shadow: 0 6px 20px rgba(255, 89, 94, 0.5); }
  /* Simulación fiel del nuevo preset optica_cine: viñeta óptica + micro-contraste */
  .optica-vigneta {
    position: absolute; inset: 0; z-index: 35; pointer-events: none;
    background: radial-gradient(circle at 50% 46%, transparent 56%, rgba(4, 9, 26, 0.42) 100%);
  }
</style></head><body><div class="lienzo">
  <div class="badge">Opción A1 · Anatómica Vibrante + Óptica Cine</div>
  <div class="titular">DESPUÉS DE LOS <span class="acento">40</span><br>TUS DIENTES CAMBIAN</div>

  <svg viewBox="0 0 720 1280" width="720" height="1280" style="position:absolute;inset:0;z-index:10">
    <defs>
      <!-- Halos de luz viva estilo Kurzgesagt / optica_cine -->
      <radialGradient id="auraTurquesa" cx="50%" cy="46%" r="44%">
        <stop offset="0%" stop-color="#00f5d4" stop-opacity="0.42"/>
        <stop offset="55%" stop-color="#00bbf9" stop-opacity="0.16"/>
        <stop offset="100%" stop-color="#00bbf9" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="auraAcido" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#ffbe0b" stop-opacity="0.65"/>
        <stop offset="60%" stop-color="#ff595e" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#ff595e" stop-opacity="0"/>
      </radialGradient>
      <!-- Esmalte porcelana multicapa -->
      <linearGradient id="esmalteVivo" x1="0.1" y1="0" x2="0.9" y2="1">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="48%" stop-color="#e8f9ff"/>
        <stop offset="85%" stop-color="#b8e4f9"/>
        <stop offset="100%" stop-color="#89c2e8"/>
      </linearGradient>
      <!-- Dentina cálida iluminada -->
      <linearGradient id="dentinaViva" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#fff1b8"/>
        <stop offset="55%" stop-color="#ffd166"/>
        <stop offset="100%" stop-color="#f4a261"/>
      </linearGradient>
      <!-- Pulpa viva -->
      <linearGradient id="pulpaViva" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ff6b8b"/>
        <stop offset="100%" stop-color="#d62851"/>
      </linearGradient>
      <!-- Encía viva con volumen y subsuperficie -->
      <linearGradient id="enciaViva" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ff758f"/>
        <stop offset="40%" stop-color="#e63962"/>
        <stop offset="100%" stop-color="#8c1d40"/>
      </linearGradient>
      <!-- Ácido cítrico / café brillante -->
      <linearGradient id="acidoVivo" x1="0" y1="0" x2="0.8" y2="1">
        <stop offset="0%" stop-color="#ffe66d"/>
        <stop offset="45%" stop-color="#ff9f1c"/>
        <stop offset="100%" stop-color="#ff4d4d"/>
      </linearGradient>
      <!-- Cepillo coral/turquesa de estudio -->
      <linearGradient id="mangoCoral" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#ff6b6b"/>
        <stop offset="55%" stop-color="#ee3b55"/>
        <stop offset="100%" stop-color="#b5173d"/>
      </linearGradient>
      <filter id="glowVivo" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="10" result="blur"/>
        <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <filter id="sombraProfunda" x="-20%" y="-20%" width="145%" height="145%">
        <feDropShadow dx="0" dy="22" stdDeviation="18" flood-color="#050b24" flood-opacity="0.58"/>
      </filter>
      <!-- Rayos radiales sutiles de arte editorial -->
      <pattern id="puntosVivos" width="32" height="32" patternUnits="userSpaceOnUse">
        <circle cx="16" cy="16" r="1.5" fill="#72efdd" opacity="0.16"/>
      </pattern>
    </defs>

    <!-- Capa 1: Fondo rico con profundidad y ondas geométricas -->
    <rect width="720" height="1280" fill="url(#puntosVivos)"/>
    <circle cx="360" cy="585" r="350" fill="url(#auraTurquesa)"/>
    <!-- Anillos orbitales de laboratorio/ciencia viva -->
    <circle cx="360" cy="585" r="286" fill="none" stroke="rgba(114,239,221,0.2)" stroke-width="2.5"/>
    <circle cx="360" cy="585" r="236" fill="none" stroke="rgba(255,209,102,0.22)" stroke-width="2" stroke-dasharray="10 12"/>
    <circle cx="455" cy="400" r="115" fill="url(#auraAcido)"/>

    <!-- Destellos y burbujas flotantes en profundidad -->
    <g opacity="0.85">
      <circle cx="115" cy="375" r="14" fill="#00f5d4" opacity="0.22"/>
      <circle cx="115" cy="375" r="6" fill="#00f5d4"/>
      <circle cx="615" cy="535" r="18" fill="#ffd166" opacity="0.2"/>
      <circle cx="615" cy="535" r="7" fill="#ffd166"/>
      <circle cx="145" cy="690" r="10" fill="#ff758f" opacity="0.55"/>
      <circle cx="580" cy="705" r="9" fill="#00bbf9" opacity="0.65"/>
      <!-- Estrellitas de brillo -->
      <path d="M 212 365 L 216 377 L 228 381 L 216 385 L 212 397 L 208 385 L 196 381 L 208 377 Z" fill="#ffffff" opacity="0.85"/>
      <path d="M 558 352 L 561 360 L 569 363 L 561 366 L 558 374 L 555 366 L 547 363 L 555 360 Z" fill="#ffd166" opacity="0.9"/>
    </g>

    <!-- Capa 2: Encía viva con sombra y brillo subsuperficial -->
    <g filter="url(#sombraProfunda)">
      <path d="M 92 775 Q 208 672 360 714 Q 512 672 628 775 L 628 848 Q 360 874 92 848 Z" fill="url(#enciaViva)"/>
      <!-- Reflejo húmedo de la encía -->
      <path d="M 122 764 Q 225 696 355 724 Q 492 696 598 764" fill="none" stroke="#ffb3c6" stroke-width="7" stroke-linecap="round" opacity="0.65"/>
      <!-- Sombra de contacto alrededor de las raíces -->
      <ellipse cx="360" cy="754" rx="145" ry="26" fill="#590d22" opacity="0.45"/>
    </g>

    <!-- Capa 3 (Héroe): Diente molar 2.5D de arte editorial -->
    <g filter="url(#sombraProfunda)">
      <!-- Cuerpo completo Esmalte -->
      <path d="M 214 456 C 202 384 268 352 328 380 C 350 390 370 390 392 380 C 452 352 518 384 506 456 C 497 532 482 602 474 690 C 468 748 448 784 416 782 C 388 780 380 720 360 720 C 340 720 332 780 304 782 C 272 784 252 748 246 690 C 238 602 223 532 214 456 Z"
            fill="url(#esmalteVivo)" stroke="#0b1f44" stroke-width="5"/>

      <!-- Borde brillante interno del esmalte (da grosor 3D real) -->
      <path d="M 226 456 C 216 396 274 368 328 392 C 350 402 370 402 392 392 C 446 368 504 396 494 456"
            fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round" opacity="0.9"/>

      <!-- Corte anatómico izquierdo: Dentina + Pulpa + Nervios sutiles -->
      <path d="M 244 468 C 238 416 286 394 336 414 C 348 420 356 420 360 420 L 360 698 C 338 698 330 756 306 758 C 284 760 270 724 266 678 C 258 602 250 534 244 468 Z"
            fill="url(#dentinaViva)"/>
      <!-- Textura de túbulos de dentina (arte fino) -->
      <g stroke="#e08e45" stroke-width="2" opacity="0.35">
        <path d="M 254 465 L 288 485 M 256 502 L 290 518 M 260 542 L 294 552 M 266 584 L 298 590 M 272 626 L 302 628"/>
      </g>
      <!-- Cámara pulpar viva + filamentos -->
      <path d="M 294 522 C 294 480 328 464 358 480 L 358 636 C 342 636 332 688 318 704 C 304 686 300 622 294 522 Z"
            fill="url(#pulpaViva)"/>
      <path d="M 326 510 Q 332 580 320 680" fill="none" stroke="#ffd6e0" stroke-width="3" stroke-linecap="round" opacity="0.7"/>
      <path d="M 340 500 Q 345 568 338 625" fill="none" stroke="#72efdd" stroke-width="2.5" stroke-linecap="round" opacity="0.75"/>

      <!-- Línea divisoria luminosa de rayos X -->
      <line x1="360" y1="386" x2="360" y2="718" stroke="#00f5d4" stroke-width="3" stroke-dasharray="7 6"/>

      <!-- Reflejo especular brillante en lado sano -->
      <path d="M 454 495 C 450 545 444 595 438 640" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round" opacity="0.65"/>

      <!-- Zona de ataque ácido vibrante (corona derecha ablandada) -->
      <path d="M 380 385 C 442 360 508 390 504 454 C 472 468 426 458 392 434 C 380 420 376 402 380 385 Z"
            fill="url(#acidoVivo)"/>
      <!-- Burbujas efervescentes de ácido -->
      <circle cx="424" cy="408" r="8" fill="#fff3b0" opacity="0.85"/>
      <circle cx="456" cy="422" r="5" fill="#fff3b0" opacity="0.8"/>
      <circle cx="478" cy="406" r="6" fill="#fff3b0" opacity="0.75"/>
      <!-- Grietas de desgaste -->
      <path d="M 408 410 L 428 430 L 420 446 M 446 398 L 460 422 L 480 428"
            fill="none" stroke="#7f1d1d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    </g>

    <!-- Gotas ácidas luminosas cayendo con halo -->
    <g filter="url(#glowVivo)">
      <path d="M 436 286 C 436 286 458 320 458 334 A 22 22 0 1 1 414 334 C 414 320 436 286 436 286 Z" fill="url(#acidoVivo)" stroke="#fff3b0" stroke-width="2.5"/>
      <ellipse cx="429" cy="332" rx="5" ry="9" fill="#ffffff" opacity="0.7" transform="rotate(-18 429 332)"/>
      <path d="M 386 318 C 386 318 400 340 400 350 A 14 14 0 1 1 372 350 C 372 340 386 318 386 318 Z" fill="url(#acidoVivo)"/>
    </g>

    <!-- Cepillo dental coral-turquesa con cerdas dinámicas lijando -->
    <g transform="translate(476, 408) rotate(-17)" filter="url(#sombraProfunda)">
      <!-- Estela de movimiento / fricción -->
      <path d="M -52 -6 Q -20 -26 24 -22" fill="none" stroke="#ffd166" stroke-width="4" stroke-dasharray="6 8" opacity="0.85"/>
      <!-- Mango ergonómico -->
      <rect x="40" y="20" width="248" height="38" rx="19" fill="url(#mangoCoral)" stroke="#0b1f44" stroke-width="4"/>
      <!-- Grip turquesa -->
      <rect x="86" y="28" width="130" height="12" rx="6" fill="#00f5d4" opacity="0.85"/>
      <!-- Cabezal blanco brillante -->
      <rect x="-52" y="16" width="102" height="44" rx="16" fill="#ffffff" stroke="#0b1f44" stroke-width="4"/>
      <!-- Cerdas turquesa + blancas con flexión real -->
      <g stroke-width="5.5" stroke-linecap="round">
        <path d="M -38 16 Q -48 -4 -36 -18" stroke="#00f5d4"/>
        <path d="M -25 16 Q -35 -6 -23 -20" stroke="#00bbf9"/>
        <path d="M -12 16 Q -22 -6 -10 -20" stroke="#00f5d4"/>
        <path d="M 1 16 Q -9 -6 3 -20" stroke="#00bbf9"/>
        <path d="M 14 16 Q 4 -6 16 -20" stroke="#00f5d4"/>
        <path d="M 27 16 Q 17 -4 29 -18" stroke="#00bbf9"/>
        <path d="M 40 16 Q 30 -2 42 -16" stroke="#00f5d4"/>
      </g>
    </g>

    <!-- Partículas brillantes de esmalte lijado -->
    <g filter="url(#glowVivo)">
      <polygon points="462,374 476,362 480,380" fill="#ffffff"/>
      <polygon points="496,356 512,348 506,366" fill="#ffd166"/>
      <circle cx="484" cy="342" r="5" fill="#00f5d4"/>
      <circle cx="524" cy="378" r="4.5" fill="#ffffff"/>
    </g>

    <!-- Callouts nítidos (ESMALTE apuntando justo al borde blanco exterior) -->
    <g>
      <line x1="224" y1="438" x2="188" y2="412" stroke="#00f5d4" stroke-width="3"/>
      <circle cx="224" cy="438" r="6" fill="#00f5d4" stroke="#0b1f44" stroke-width="2"/>
      <rect x="46" y="382" width="150" height="54" rx="14" fill="rgba(11, 22, 56, 0.88)" stroke="#00f5d4" stroke-width="2.5"/>
      <text x="121" y="418" text-anchor="middle" fill="#ffffff" font-size="24" font-weight="900">ESMALTE</text>
    </g>
    <g>
      <rect x="498" y="284" width="176" height="56" rx="16" fill="linear-gradient(135deg,#ff595e,#ff9f1c)" style="fill:#ff595e" stroke="#ffd166" stroke-width="3"/>
      <text x="586" y="321" text-anchor="middle" fill="#ffffff" font-size="26" font-weight="900">ÁCIDO 30m</text>
    </g>
  </svg>

  <div class="karaoke">CEPILLARTE TRAS COMER <span class="activo">LIJA</span> TU ESMALTE</div>
  <div class="optica-vigneta"></div>
</div></body></html>`;

// =========================================================================
// A2 — Anatómica Pop-Editorial Luminosa + Halftone (Colores súper vivos)
// =========================================================================
const HTML_A2 = `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><style>${CSS_COMUN}
  .lienzo {
    background: radial-gradient(circle at 50% 45%, #fffdf7 0%, #f7eedc 64%, #eadbc2 100%);
    color: #14121f;
  }
  .badge { background: #14121f; color: #ffd166; border: 2px solid #14121f; }
  .titular { color: #14121f; }
  .titular .acento { color: #e63946; }
  .karaoke { color: #14121f; }
  .karaoke .activo { background: #e63946; color: #ffffff; box-shadow: 0 6px 0 #14121f; }
</style></head><body><div class="lienzo">
  <div class="badge">Opción A2 · Anatómica Pop-Editorial Viva</div>
  <div class="titular">DESPUÉS DE LOS <span class="acento">40</span><br>TUS DIENTES CAMBIAN</div>

  <svg viewBox="0 0 720 1280" width="720" height="1280" style="position:absolute;inset:0;z-index:10">
    <defs>
      <pattern id="halftoneA2" width="18" height="18" patternUnits="userSpaceOnUse">
        <circle cx="9" cy="9" r="2.2" fill="#14121f" opacity="0.07"/>
      </pattern>
      <linearGradient id="discoA2" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#00bbf9"/>
        <stop offset="55%" stop-color="#00f5d4"/>
        <stop offset="100%" stop-color="#9bf6ff"/>
      </linearGradient>
      <linearGradient id="enciaA2" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ff595e"/>
        <stop offset="100%" stop-color="#d62828"/>
      </linearGradient>
      <linearGradient id="dentinaA2" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffe66d"/>
        <stop offset="100%" stop-color="#ff9f1c"/>
      </linearGradient>
      <linearGradient id="acidoA2" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffbe0b"/>
        <stop offset="100%" stop-color="#fb5607"/>
      </linearGradient>
      <filter id="sombraPop" x="-15%" y="-15%" width="140%" height="140%">
        <feDropShadow dx="10" dy="14" stdDeviation="0" flood-color="#14121f" flood-opacity="0.22"/>
      </filter>
    </defs>

    <!-- Trama halftone editorial en todo el fondo -->
    <rect width="720" height="1280" fill="url(#halftoneA2)"/>

    <!-- Disco gráfico turquesa eléctrico + arco amarillo (pop visual inmediato) -->
    <circle cx="360" cy="585" r="272" fill="url(#discoA2)" stroke="#14121f" stroke-width="5" filter="url(#sombraPop)"/>
    <path d="M 118 465 A 272 272 0 0 1 602 465" fill="none" stroke="#ffd166" stroke-width="14" stroke-linecap="round"/>

    <!-- Rayos gráficos estilo revista científica moderna -->
    <g stroke="#14121f" stroke-width="3.5" stroke-linecap="round" opacity="0.25">
      <line x1="92" y1="360" x2="128" y2="386"/>
      <line x1="628" y1="370" x2="594" y2="394"/>
      <line x1="88" y1="740" x2="126" y2="722"/>
      <line x1="632" y1="742" x2="594" y2="724"/>
    </g>

    <!-- Encía coral saturada con tinta editorial -->
    <g filter="url(#sombraPop)">
      <path d="M 118 766 Q 222 678 360 716 Q 498 678 602 766 L 602 828 Q 360 854 118 828 Z" fill="url(#enciaA2)" stroke="#14121f" stroke-width="5"/>
      <path d="M 148 756 Q 240 704 356 728 Q 478 704 574 756" fill="none" stroke="#ffadad" stroke-width="6" stroke-linecap="round"/>
    </g>

    <!-- Diente molar 2.5D con tinta nítida + colores saturados -->
    <g filter="url(#sombraPop)">
      <path d="M 218 458 C 206 388 270 356 328 384 C 350 394 370 394 392 384 C 450 356 514 388 502 458 C 494 532 480 600 472 688 C 466 744 446 780 415 778 C 388 776 380 718 360 718 C 340 718 332 776 305 778 C 274 780 254 744 248 688 C 240 600 226 532 218 458 Z"
            fill="#ffffff" stroke="#14121f" stroke-width="5.5"/>
      <!-- Corte anatómico vivo -->
      <path d="M 248 470 C 242 420 288 398 336 418 C 348 424 356 424 360 424 L 360 696 C 338 696 330 752 307 754 C 286 756 272 722 268 676 C 260 602 254 536 248 470 Z"
            fill="url(#dentinaA2)"/>
      <path d="M 296 524 C 296 482 328 468 358 482 L 358 634 C 342 634 334 684 320 700 C 306 682 302 622 296 524 Z"
            fill="#ff006e"/>
      <line x1="360" y1="390" x2="360" y2="716" stroke="#14121f" stroke-width="3.5" stroke-dasharray="8 6"/>

      <!-- Zona de ataque ácido naranja/dorado -->
      <path d="M 380 388 C 440 364 504 394 500 456 C 468 468 424 460 392 436 C 380 422 376 404 380 388 Z"
            fill="url(#acidoA2)" stroke="#14121f" stroke-width="3.5"/>
      <path d="M 410 412 L 430 432 L 422 446 M 446 400 L 460 422 L 478 428"
            fill="none" stroke="#14121f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    </g>

    <!-- Gotas ácidas saturadas -->
    <g stroke="#14121f" stroke-width="3.5">
      <path d="M 436 290 C 436 290 458 322 458 336 A 22 22 0 1 1 414 336 C 414 322 436 290 436 290 Z" fill="url(#acidoA2)"/>
      <path d="M 386 322 C 386 322 399 342 399 352 A 13 13 0 1 1 373 352 C 373 342 386 322 386 322 Z" fill="url(#acidoA2)"/>
    </g>

    <!-- Cepillo morado-eléctrico con tinta editorial -->
    <g transform="translate(476, 410) rotate(-17)" filter="url(#sombraPop)">
      <rect x="40" y="20" width="248" height="38" rx="19" fill="#5b2eff" stroke="#14121f" stroke-width="4.5"/>
      <rect x="86" y="28" width="130" height="12" rx="6" fill="#ffd166"/>
      <rect x="-52" y="16" width="102" height="44" rx="16" fill="#ffffff" stroke="#14121f" stroke-width="4.5"/>
      <g stroke="#14121f" stroke-width="5.5" stroke-linecap="round">
        <path d="M -38 16 Q -48 -4 -36 -18" stroke="#5b2eff"/>
        <path d="M -24 16 Q -34 -6 -22 -20" stroke="#e63946"/>
        <path d="M -10 16 Q -20 -6 -8 -20" stroke="#5b2eff"/>
        <path d="M 4 16 Q -6 -6 6 -20" stroke="#e63946"/>
        <path d="M 18 16 Q 8 -6 20 -20" stroke="#5b2eff"/>
        <path d="M 32 16 Q 22 -4 34 -18" stroke="#e63946"/>
      </g>
    </g>

    <!-- Virutas pop -->
    <g stroke="#14121f" stroke-width="2.5">
      <polygon points="464,374 478,362 482,380" fill="#ffffff"/>
      <polygon points="498,356 514,348 508,366" fill="#ffd166"/>
      <circle cx="486" cy="342" r="5" fill="#e63946"/>
    </g>

    <!-- Callouts neo-brutalistas limpios -->
    <g filter="url(#sombraPop)">
      <line x1="226" y1="438" x2="188" y2="412" stroke="#14121f" stroke-width="3.5"/>
      <circle cx="226" cy="438" r="6" fill="#ffd166" stroke="#14121f" stroke-width="2.5"/>
      <rect x="46" y="382" width="150" height="54" rx="12" fill="#ffffff" stroke="#14121f" stroke-width="4"/>
      <text x="121" y="418" text-anchor="middle" fill="#14121f" font-size="24" font-weight="900">ESMALTE</text>
    </g>
    <g filter="url(#sombraPop)">
      <rect x="498" y="284" width="176" height="56" rx="12" fill="#ffd166" stroke="#14121f" stroke-width="4"/>
      <text x="586" y="321" text-anchor="middle" fill="#14121f" font-size="26" font-weight="900">ÁCIDO 30m</text>
    </g>
  </svg>

  <div class="karaoke">CEPILLARTE TRAS COMER <span class="activo">LIJA</span> TU ESMALTE</div>
</div></body></html>`;

const browser = await chromium.launch({
  executablePath: '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--disable-gpu'],
});

try {
  const page = await browser.newPage({ viewport: { width: 720, height: 1280 } });
  for (const [id, html] of [['opcion_A1_vibrante_optica', HTML_A1], ['opcion_A2_pop_editorial', HTML_A2]]) {
    await page.setContent(html, { waitUntil: 'load' });
    const p1 = path.join(OUT_PROY, `${id}.png`);
    const p2 = path.join(OUT_ART, `${id}.png`);
    await page.screenshot({ path: p1 });
    fs.copyFileSync(p1, p2);
    console.log('Generado:', p1);
  }
} finally {
  await browser.close();
}
