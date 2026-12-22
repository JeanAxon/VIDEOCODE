#!/usr/bin/env node
/**
 * Prueba de salto a calidad gráfica de estudio (Full-Bleed 720×1280, iluminación dramática,
 * cel-shading con volumen, ángulos de cámara cinematográficos y paletas vibrantes por acto)
 * en 3 frames maestros clave de trampa_cuenta_conjunta: Beat 02, Beat 05 y Beat 08.
 */
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const RAIZ = "/home/jean/Escritorio/VIDEOCODE";
const OUT_DIR = path.join(RAIZ, "salida/trampa_cuenta_conjunta/styleframes_pro");
const HTML_OUT = path.join(RAIZ, "proyectos/trampa_cuenta_conjunta/styleframes/maestros_pro_3.html");
fs.mkdirSync(OUT_DIR, { recursive: true });

const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8"/>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #0a0c10; font-family: 'DejaVu Sans', system-ui, sans-serif; }
  .frame { position: relative; width: 720px; height: 1280px; overflow: hidden; }
  .titular {
    position: absolute; top: 72px; left: 40px; right: 40px; text-align: center; z-index: 20;
    font-weight: 900; font-size: 54px; line-height: 1.02; letter-spacing: -1.5px;
    color: #FFFFFF; text-transform: uppercase;
    text-shadow: 0 6px 24px rgba(0,0,0,0.65), 0 2px 0 rgba(0,0,0,0.9);
  }
  .titular .oro { color: #FFD93D; }
  .titular .rojo { color: #FF4D5A; }
  .titular .cian { color: #38E8FF; }
  .sub {
    position: absolute; top: 892px; left: 44px; right: 44px; text-align: center; z-index: 20;
    font-weight: 900; font-size: 35px; line-height: 1.15; color: #FFFFFF;
    text-shadow: -2px -2px 0 #080B10, 2px -2px 0 #080B10, -2px 2px 0 #080B10, 2px 2px 0 #080B10, 0 8px 20px rgba(0,0,0,0.8);
  }
  .sub .hl { color: #FFD93D; }
  svg.full { position: absolute; inset: 0; width: 720px; height: 1280px; }
</style>
</head>
<body>

<!-- ==================== PRO 1: BEAT 02 (CAJERO $0.00 — PLANO HOLANDÉS NOCTURNO + LUZ ROJA) ==================== -->
<div class="frame" id="p1">
  <svg class="full" viewBox="0 0 720 1280">
    <defs>
      <linearGradient id="bgNight" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0B132B"/>
        <stop offset="55%" stop-color="#1C2541"/>
        <stop offset="100%" stop-color="#090D16"/>
      </linearGradient>
      <radialGradient id="redGlow" cx="62%" cy="38%" r="48%">
        <stop offset="0%" stop-color="#FF2A4B" stop-opacity="0.65"/>
        <stop offset="45%" stop-color="#D90429" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#0B132B" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="atmMetal" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#4A5568"/>
        <stop offset="50%" stop-color="#2D3748"/>
        <stop offset="100%" stop-color="#1A202C"/>
      </linearGradient>
      <linearGradient id="screenRed" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FF1E42"/>
        <stop offset="100%" stop-color="#8B0018"/>
      </linearGradient>
      <linearGradient id="skinLit" x1="0" y1="0" x2="1" y2="0.4">
        <stop offset="0%" stop-color="#B87A56"/>
        <stop offset="55%" stop-color="#F2B892"/>
        <stop offset="100%" stop-color="#FF9E9E"/>
      </linearGradient>
      <linearGradient id="jacketLit" x1="0" y1="0" x2="1" y2="0.3">
        <stop offset="0%" stop-color="#12263A"/>
        <stop offset="65%" stop-color="#1D4E89"/>
        <stop offset="100%" stop-color="#5A3E6B"/>
      </linearGradient>
      <filter id="glowSoft" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="12" result="b"/>
        <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>

    <!-- Capa 1: Fondo nocturno ciudad/cabina bancaria con bokeh -->
    <rect width="720" height="1280" fill="url(#bgNight)"/>
    <circle cx="110" cy="230" r="46" fill="#38E8FF" opacity="0.10"/>
    <circle cx="620" cy="190" r="68" fill="#FFD93D" opacity="0.08"/>
    <circle cx="190" cy="340" r="22" fill="#FF4D5A" opacity="0.16"/>
    <!-- Rejilla sutil arquitectónica -->
    <g opacity="0.09" stroke="#90E0EF" stroke-width="2">
      <line x1="0" y1="260" x2="720" y2="220"/>
      <line x1="0" y1="440" x2="720" y2="400"/>
      <line x1="160" y1="0" x2="120" y2="1280"/>
    </g>

    <!-- Resplandor volumétrico rojo que baña toda la escena desde la pantalla del cajero -->
    <rect width="720" height="1280" fill="url(#redGlow)"/>

    <!-- Capa 2: Cajero automático en ángulo holandés dinámico (-4°) -->
    <g transform="translate(475, 490) rotate(-4)">
      <!-- Sombra proyectada -->
      <rect x="-220" y="-260" width="460" height="620" rx="30" fill="#05070C" opacity="0.55" transform="translate(18, 22)"/>
      <!-- Cuerpo metálico biselado -->
      <rect x="-220" y="-260" width="440" height="600" rx="28" fill="url(#atmMetal)" stroke="#0D1117" stroke-width="7"/>
      <rect x="-200" y="-240" width="400" height="560" rx="20" fill="none" stroke="#718096" stroke-width="2" opacity="0.45"/>

      <!-- Pantalla roja incandescente con glow -->
      <rect x="-176" y="-205" width="352" height="250" rx="16" fill="url(#screenRed)" stroke="#0D1117" stroke-width="6" filter="url(#glowSoft)"/>
      <!-- Líneas de escaneo CRT modernas -->
      <g opacity="0.12" stroke="#FFFFFF" stroke-width="2">
        <line x1="-170" y1="-170" x2="170" y2="-170"/>
        <line x1="-170" y1="-130" x2="170" y2="-130"/>
        <line x1="-170" y1="-90" x2="170" y2="-90"/>
        <line x1="-170" y1="-50" x2="170" y2="-50"/>
        <line x1="-170" y1="-10" x2="170" y2="-10"/>
      </g>
      <text x="0" y="-142" text-anchor="middle" font-size="22" font-weight="800" fill="#FFD6DC" letter-spacing="2">SALDO DISPONIBLE</text>
      <text x="0" y="-42" text-anchor="middle" font-size="88" font-weight="900" fill="#FFFFFF" filter="url(#glowSoft)">$0.00</text>
      <rect x="-132" y="-8" width="264" height="36" rx="8" fill="#4A040F" stroke="#FFD93D" stroke-width="2"/>
      <text x="0" y="17" text-anchor="middle" font-size="18" font-weight="900" fill="#FFD93D" letter-spacing="1.5">⚠ CUENTA EMBARGADA</text>

      <!-- Ranura tarjeta + recibo saliendo -->
      <rect x="-170" y="78" width="205" height="125" rx="12" fill="#1A202C" stroke="#0D1117" stroke-width="5"/>
      <!-- Teclas metálicas 3x3 -->
      <g fill="#4A5568" stroke="#0D1117" stroke-width="2">
        <rect x="-148" y="96" width="42" height="24" rx="4"/><rect x="-92" y="96" width="42" height="24" rx="4"/><rect x="-36" y="96" width="42" height="24" rx="4"/>
        <rect x="-148" y="130" width="42" height="24" rx="4"/><rect x="-92" y="130" width="42" height="24" rx="4"/><rect x="-36" y="130" width="42" height="24" rx="4"/>
        <rect x="-148" y="164" width="42" height="24" rx="4" fill="#D63031"/><rect x="-92" y="164" width="42" height="24" rx="4"/><rect x="-36" y="164" width="42" height="24" rx="4" fill="#1B8A5A"/>
      </g>
      <!-- Ranura iluminada -->
      <rect x="58" y="90" width="114" height="20" rx="6" fill="#080B10" stroke="#38E8FF" stroke-width="2"/>
      <rect x="74" y="98" width="82" height="68" rx="6" fill="#1E5AA8" stroke="#0D1117" stroke-width="4"/>
      <rect x="86" y="116" width="24" height="18" rx="3" fill="#FFD93D"/>
    </g>

    <!-- Capa 3 (HÉROE): Primer plano dramático del protagonista en shock, iluminado por rim-light rojo del cajero -->
    <g transform="translate(185, 655) rotate(3)">
      <!-- Sombra de profundidad -->
      <ellipse cx="10" cy="240" rx="175" ry="60" fill="#05070C" opacity="0.6"/>
      <!-- Chaqueta con volumen y rim-light rojo en el hombro derecho -->
      <path d="M-145,280 C-140,145 -98,108 0,108 C98,108 140,145 145,280 Z" fill="url(#jacketLit)" stroke="#080B10" stroke-width="8"/>
      <!-- Rim light rojo brillante en borde derecho -->
      <path d="M98,118 C126,148 136,200 139,272" fill="none" stroke="#FF4D5A" stroke-width="7" stroke-linecap="round" opacity="0.85"/>
      <!-- Cuello camisa + sombra bajo barbilla -->
      <path d="M-38,108 L0,162 L38,108 Z" fill="#E2E8F0" stroke="#080B10" stroke-width="5"/>
      <rect x="-26" y="62" width="52" height="54" rx="18" fill="#C98A63" stroke="#080B10" stroke-width="6"/>

      <!-- Cabeza con sombreado cel-shading en 2 tonos + rim-light rojo -->
      <circle cx="0" cy="-12" r="102" fill="url(#skinLit)" stroke="#080B10" stroke-width="8"/>
      <!-- Oreja izquierda -->
      <circle cx="-98" cy="-4" r="22" fill="#C98A63" stroke="#080B10" stroke-width="6"/>
      <!-- Cabello estilizado con mechón dinámico -->
      <path d="M-104,-24 C-112,-128 84,-146 104,-28 C78,-62 28,-74 -18,-68 C-56,-62 -82,-46 -104,-24 Z" fill="#141824" stroke="#080B10" stroke-width="7"/>
      <path d="M-60,-102 C-10,-122 48,-112 82,-76" fill="none" stroke="#3B4866" stroke-width="8" stroke-linecap="round" opacity="0.65"/>

      <!-- Ojos enormes en shock total con reflejo rojo de la pantalla -->
      <ellipse cx="-26" cy="-14" rx="26" ry="30" fill="#FFFFFF" stroke="#080B10" stroke-width="6"/>
      <ellipse cx="40" cy="-14" rx="28" ry="32" fill="#FFFFFF" stroke="#080B10" stroke-width="6"/>
      <circle cx="-18" cy="-14" r="9" fill="#080B10"/>
      <circle cx="48" cy="-14" r="9" fill="#080B10"/>
      <circle cx="-14" cy="-20" r="4" fill="#FF4D5A"/>
      <circle cx="52" cy="-20" r="4" fill="#FF4D5A"/>

      <!-- Cejas disparadas hacia arriba -->
      <path d="M-54,-56 Q-26,-74 -2,-54" fill="none" stroke="#080B10" stroke-width="9" stroke-linecap="round"/>
      <path d="M16,-56 Q44,-76 72,-54" fill="none" stroke="#080B10" stroke-width="9" stroke-linecap="round"/>

      <!-- Boca abierta en shock -->
      <ellipse cx="10" cy="48" rx="22" ry="28" fill="#590D22" stroke="#080B10" stroke-width="6"/>
      <ellipse cx="10" cy="64" rx="14" ry="8" fill="#FF758F"/>

      <!-- Gota de sudor brillante + líneas cinéticas -->
      <path d="M-76,-40 Q-94,-12 -76,6 Q-58,-12 -76,-40 Z" fill="#38E8FF" stroke="#080B10" stroke-width="4"/>
      <g stroke="#FFD93D" stroke-width="8" stroke-linecap="round" filter="url(#glowSoft)">
        <line x1="-126" y1="-92" x2="-160" y2="-118"/>
        <line x1="-136" y1="-36" x2="-174" y2="-44"/>
        <line x1="-88" y1="-132" x2="-106" y2="-168"/>
      </g>
    </g>

    <!-- Viñeta cinematográfica inferior para legibilidad brutal de subtítulos -->
    <linearGradient id="vigBot" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#080B10" stop-opacity="0"/>
      <stop offset="65%" stop-color="#080B10" stop-opacity="0.72"/>
      <stop offset="100%" stop-color="#080B10" stop-opacity="0.95"/>
    </linearGradient>
    <rect x="0" y="780" width="720" height="500" fill="url(#vigBot)"/>
  </svg>
  <div class="titular">SALDO EN <span class="rojo">$0.00</span></div>
  <div class="sub">FUI AL CAJERO... ¡Y MI SALDO ESTABA EN <span class="hl">CERO</span>!</div>
</div>

<!-- ==================== PRO 2: BEAT 05 (GERENTE OVER-THE-SHOULDER + LUZ DE ESCRITORIO) ==================== -->
<div class="frame" id="p2">
  <svg class="full" viewBox="0 0 720 1280">
    <defs>
      <linearGradient id="bgBank" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#132A2E"/>
        <stop offset="55%" stop-color="#1F4045"/>
        <stop offset="100%" stop-color="#0D191B"/>
      </linearGradient>
      <radialGradient id="lampCone" cx="46%" cy="54%" r="55%">
        <stop offset="0%" stop-color="#FFE699" stop-opacity="0.48"/>
        <stop offset="55%" stop-color="#F4A261" stop-opacity="0.14"/>
        <stop offset="100%" stop-color="#132A2E" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="deskWood" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#5C3A21"/>
        <stop offset="100%" stop-color="#2A180D"/>
      </linearGradient>
    </defs>

    <!-- Fondo oficina bancaria con profundidad -->
    <rect width="720" height="1280" fill="url(#bgBank)"/>
    <!-- Persianas cálidas de oficina al fondo -->
    <g opacity="0.16" fill="#FFD93D">
      <rect x="40" y="180" width="640" height="14"/>
      <rect x="40" y="220" width="640" height="14"/>
      <rect x="40" y="260" width="640" height="14"/>
      <rect x="40" y="300" width="640" height="14"/>
      <rect x="40" y="340" width="640" height="14"/>
    </g>
    <rect width="720" height="1280" fill="url(#lampCone)"/>

    <!-- Gerente frío en segundo plano (derecha) con gafas brillantes -->
    <g transform="translate(525, 420)">
      <path d="M-110,270 C-105,140 -82,102 0,102 C82,102 105,140 110,270 Z" fill="#182026" stroke="#080B10" stroke-width="7"/>
      <polygon points="-32,102 32,102 0,192" fill="#F8FAFC"/>
      <polygon points="-10,112 10,112 16,192 0,210 -16,192" fill="#D63031"/>
      <circle cx="0" cy="10" r="82" fill="#E6B89C" stroke="#080B10" stroke-width="7"/>
      <!-- Sombra lateral del rostro -->
      <path d="M22,-70 A82,82 0 0,1 22,90 A62,82 0 0,0 22,-70 Z" fill="#B88365" opacity="0.55"/>
      <path d="M-82,-4 C-80,-86 80,-86 82,-4 C46,-36 -46,-36 -82,-4 Z" fill="#4A5568" stroke="#080B10" stroke-width="6"/>
      <!-- Gafas con destello blanco frío (efecto anime/cómic) -->
      <rect x="-56" y="-12" width="46" height="30" rx="6" fill="#E0F7FA" stroke="#080B10" stroke-width="5"/>
      <rect x="10" y="-12" width="46" height="30" rx="6" fill="#E0F7FA" stroke="#080B10" stroke-width="5"/>
      <line x1="-10" y1="3" x2="10" y2="3" stroke="#080B10" stroke-width="5"/>
      <polygon points="-50,-8 -32,-8 -44,14 -54,14" fill="#FFFFFF" opacity="0.9"/>
      <polygon points="16,-8 34,-8 22,14 12,14" fill="#FFFFFF" opacity="0.9"/>
      <line x1="-18" y1="50" x2="18" y2="48" stroke="#080B10" stroke-width="5" stroke-linecap="round"/>
    </g>

    <!-- Escritorio masivo en perspectiva -->
    <polygon points="0,660 720,620 720,1280 0,1280" fill="url(#deskWood)" stroke="#080B10" stroke-width="7"/>

    <!-- HÉROE: Contrato gigante en primer plano inclinado hacia cámara con casilla roja brillante -->
    <g transform="translate(295, 625) rotate(-5)">
      <rect x="-225" y="-225" width="450" height="440" rx="22" fill="#080B10" opacity="0.45" transform="translate(16, 20)"/>
      <rect x="-225" y="-225" width="450" height="440" rx="20" fill="#FFFDF7" stroke="#080B10" stroke-width="7"/>
      <rect x="-225" y="-225" width="450" height="72" rx="16" fill="#1E3A5F"/>
      <text x="0" y="-178" text-anchor="middle" font-size="26" font-weight="900" fill="#FFFFFF" letter-spacing="1">CONTRATO BANCARIO</text>

      <!-- Opción 1 atenuada -->
      <rect x="-185" y="-122" width="370" height="68" rx="12" fill="#F1F5F9" stroke="#CBD5E0" stroke-width="3"/>
      <rect x="-165" y="-106" width="36" height="36" rx="6" fill="#FFF" stroke="#64748B" stroke-width="4"/>
      <text x="-112" y="-80" font-size="24" font-weight="800" fill="#64748B">Solo autorizado</text>

      <!-- Opción 2 ILUMINADA EN CARMESÍ CON RESPLANDOR -->
      <rect x="-195" y="-32" width="390" height="114" rx="16" fill="#FFE4E6" stroke="#FF1E42" stroke-width="7"/>
      <rect x="-172" y="-4" width="56" height="56" rx="10" fill="#FF1E42" stroke="#080B10" stroke-width="5"/>
      <text x="-144" y="38" text-anchor="middle" font-size="42" font-weight="900" fill="#FFFFFF">X</text>
      <text x="-98" y="20" font-size="28" font-weight="900" fill="#991B1B">TAMBIÉN ES DUEÑO</text>
      <text x="-98" y="54" font-size="19" font-weight="800" fill="#D63031">RESPONDE CON TODO TU SALDO</text>

      <!-- Opción 3 atenuada -->
      <rect x="-185" y="108" width="370" height="68" rx="12" fill="#F1F5F9" stroke="#CBD5E0" stroke-width="3"/>
      <rect x="-165" y="124" width="36" height="36" rx="6" fill="#FFF" stroke="#64748B" stroke-width="4"/>
      <text x="-112" y="150" font-size="24" font-weight="800" fill="#64748B">Beneficiario directo</text>
    </g>

    <!-- Capa 4 (FRENTE): Silueta desenfocada del hombro del protagonista (over-the-shoulder real!) -->
    <path d="M-40,1280 C-20,1040 80,960 220,1060 L250,1280 Z" fill="#0B132B" opacity="0.92"/>
    <rect x="0" y="820" width="720" height="460" fill="url(#vigBot)"/>
  </svg>
  <div class="titular">ESA SOLA <span class="rojo">CASILLA</span></div>
  <div class="sub">«USTED FIRMÓ QUE ÉL <span class="hl">TAMBIÉN ES DUEÑO</span>»</div>
</div>

<!-- ==================== PRO 3: BEAT 08-10 (EXPLICACIÓN «Y» vs «O» — INFOGRÁFICO CINEMATOGRÁFICO) ==================== -->
<div class="frame" id="p3">
  <svg class="full" viewBox="0 0 720 1280">
    <defs>
      <linearGradient id="bgSplit" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0B192C"/>
        <stop offset="50%" stop-color="#102542"/>
        <stop offset="100%" stop-color="#2B0E17"/>
      </linearGradient>
      <linearGradient id="goldKey" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FFF099"/>
        <stop offset="45%" stop-color="#FFD93D"/>
        <stop offset="100%" stop-color="#D97706"/>
      </linearGradient>
      <linearGradient id="cardBlue" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1E3A8A"/>
        <stop offset="100%" stop-color="#0F172A"/>
      </linearGradient>
      <linearGradient id="cardRed" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#881337"/>
        <stop offset="100%" stop-color="#1F0910"/>
      </linearGradient>
    </defs>

    <rect width="720" height="1280" fill="url(#bgSplit)"/>
    <!-- Patrón geométrico sutil -->
    <g opacity="0.06" stroke="#FFFFFF" stroke-width="1.5">
      <circle cx="360" cy="400" r="240" fill="none"/><circle cx="360" cy="400" r="340" fill="none"/>
      <circle cx="360" cy="720" r="240" fill="none"/>
    </g>

    <!-- TARJETA SUPERIOR: CUENTA "Y" (2 LLAVES OBLIGATORIAS) -->
    <g transform="translate(36, 210)">
      <rect x="0" y="0" width="648" height="305" rx="28" fill="url(#cardBlue)" stroke="#38E8FF" stroke-width="5"/>
      <!-- Medallón Y -->
      <rect x="26" y="26" width="114" height="114" rx="22" fill="#38E8FF" stroke="#080B10" stroke-width="5"/>
      <text x="83" y="110" text-anchor="middle" font-size="82" font-weight="900" fill="#0B192C">Y</text>
      <text x="166" y="72" font-size="36" font-weight="900" fill="#FFFFFF">TÚ  +  TU FAMILIAR</text>
      <text x="166" y="112" font-size="22" font-weight="800" fill="#7DD3FC">EXIGE LAS DOS FIRMAS JUNTAS</text>

      <!-- Llave 1 tachada + Llave 2 = BLOQUEADA -->
      <g transform="translate(115, 222)">
        <circle cx="-32" cy="0" r="24" fill="#64748B" stroke="#080B10" stroke-width="4"/>
        <rect x="-8" y="-8" width="62" height="16" rx="4" fill="#64748B" stroke="#080B10" stroke-width="4"/>
        <line x1="-60" y1="-28" x2="58" y2="28" stroke="#FF4D5A" stroke-width="8" stroke-linecap="round"/>
        <text x="0" y="54" text-anchor="middle" font-size="18" font-weight="900" fill="#FF8FA3">FALTA 1 FIRMA</text>
      </g>
      <text x="225" y="232" text-anchor="middle" font-size="44" font-weight="900" fill="#38E8FF">+</text>
      <g transform="translate(310, 222)">
        <circle cx="-24" cy="0" r="24" fill="url(#goldKey)" stroke="#080B10" stroke-width="4"/>
        <rect x="0" y="-8" width="54" height="16" rx="4" fill="url(#goldKey)" stroke="#080B10" stroke-width="4"/>
        <text x="10" y="54" text-anchor="middle" font-size="18" font-weight="900" fill="#E2E8F0">OTRA LLAVE</text>
      </g>
      <text x="415" y="232" text-anchor="middle" font-size="44" font-weight="900" fill="#38E8FF">=</text>
      <g transform="translate(534, 220)">
        <rect x="-86" y="-48" width="172" height="96" rx="16" fill="#FF1E42" stroke="#FFFFFF" stroke-width="3"/>
        <text x="0" y="-4" text-anchor="middle" font-size="24" font-weight="900" fill="#FFFFFF">CONGELADA</text>
        <text x="0" y="28" text-anchor="middle" font-size="18" font-weight="900" fill="#FFD93D">MESES / AÑOS</text>
      </g>
    </g>

    <!-- TARJETA INFERIOR: CUENTA "O" (1 SOLA LLAVE VACÍA TODO) -->
    <g transform="translate(36, 545)">
      <rect x="0" y="0" width="648" height="305" rx="28" fill="url(#cardRed)" stroke="#FF4D5A" stroke-width="5"/>
      <!-- Medallón O -->
      <rect x="26" y="26" width="114" height="114" rx="22" fill="#FF4D5A" stroke="#080B10" stroke-width="5"/>
      <text x="83" y="110" text-anchor="middle" font-size="82" font-weight="900" fill="#FFFFFF">O</text>
      <text x="166" y="72" font-size="36" font-weight="900" fill="#FFFFFF">TÚ  «O»  TU FAMILIAR</text>
      <text x="166" y="112" font-size="22" font-weight="800" fill="#FDA4AF">CUALQUIERA SACA EL 100% SOLO</text>

      <!-- 1 llave dorada brillante -> VACÍA TODO -->
      <g transform="translate(132, 222)">
        <circle cx="-26" cy="0" r="28" fill="url(#goldKey)" stroke="#080B10" stroke-width="5"/>
        <rect x="2" y="-9" width="64" height="18" rx="4" fill="url(#goldKey)" stroke="#080B10" stroke-width="5"/>
        <text x="12" y="56" text-anchor="middle" font-size="19" font-weight="900" fill="#FFD93D">1 SOLA LLAVE</text>
      </g>
      <text x="272" y="234" text-anchor="middle" font-size="52" font-weight="900" fill="#FFD93D">→</text>
      <g transform="translate(468, 220)">
        <rect x="-152" y="-52" width="304" height="104" rx="16" fill="#0B132B" stroke="#FFD93D" stroke-width="4"/>
        <text x="0" y="-6" text-anchor="middle" font-size="28" font-weight="900" fill="#FFD93D">VACÍA EL 100% SOLO</text>
        <text x="0" y="28" text-anchor="middle" font-size="17" font-weight="800" fill="#FDA4AF">PLEITO DE HERENCIA Y EMBARGO</text>
      </g>
    </g>
  </svg>
  <div class="titular">LETRA <span class="cian">Y</span> vs LETRA <span class="rojo">O</span></div>
  <div class="sub">CON <span class="hl">Y</span> SE CONGELA · CON <span class="hl">O</span> CUALQUIERA VACÍA TODO</div>
</div>

</body>
</html>`;

fs.writeFileSync(HTML_OUT, html, "utf8");

const exe = ["/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/google-chrome"].find((p) => fs.existsSync(p));
const browser = await chromium.launch({ headless: true, executablePath: exe || undefined });
const page = await browser.newPage({ viewport: { width: 720, height: 1280 }, deviceScaleFactor: 1 });
await page.goto("file://" + HTML_OUT, { waitUntil: "load" });
for (let i = 1; i <= 3; i++) {
  await page.locator(`#p${i}`).screenshot({ path: path.join(OUT_DIR, `pro_${i}.png`) });
}
await browser.close();
console.log("PRO_3_OK");
