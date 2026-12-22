#!/usr/bin/env node
/**
 * Genera los 20 frames maestros (cómic editorial 2D completo, 720×1280) de trampa_cuenta_conjunta
 * y los renderiza vía Playwright en salida/trampa_cuenta_conjunta/styleframes/fm_01..20.png.
 */
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const RAIZ = "/home/jean/Escritorio/VIDEOCODE";
const OUT_DIR = path.join(RAIZ, "salida/trampa_cuenta_conjunta/styleframes");
const HTML_OUT = path.join(RAIZ, "proyectos/trampa_cuenta_conjunta/styleframes/comic_20_maestros.html");
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(HTML_OUT), { recursive: true });

// Helpers SVG reutilizables para personajes consistentes en todo el cómic
function persona({ x, y, s = 1, camisa = "#2A6F97", piel = "#F2C29B", pelo = "#24292E", expr = "neutro", peloLargo = false, lentes = false, corbata = false }) {
  const ojos = expr === "shock"
    ? `<circle cx="-20" cy="-2" r="15" fill="#FFF" stroke="#182026" stroke-width="4"/><circle cx="20" cy="-2" r="15" fill="#FFF" stroke="#182026" stroke-width="4"/><circle cx="-17" cy="-2" r="5" fill="#182026"/><circle cx="23" cy="-2" r="5" fill="#182026"/>`
    : expr === "enojado"
    ? `<ellipse cx="-18" cy="4" rx="7" ry="8" fill="#182026"/><ellipse cx="18" cy="4" rx="7" ry="8" fill="#182026"/><line x1="-32" y1="-14" x2="-6" y2="-4" stroke="#182026" stroke-width="6" stroke-linecap="round"/><line x1="32" y1="-14" x2="6" y2="-4" stroke="#182026" stroke-width="6" stroke-linecap="round"/>`
    : expr === "preocupado"
    ? `<ellipse cx="-18" cy="2" rx="7" ry="9" fill="#182026"/><ellipse cx="18" cy="2" rx="7" ry="9" fill="#182026"/><circle cx="-16" cy="-1" r="2.3" fill="#FFF"/><circle cx="20" cy="-1" r="2.3" fill="#FFF"/><line x1="-32" y1="-14" x2="-8" y2="-22" stroke="#182026" stroke-width="5" stroke-linecap="round"/><line x1="8" y1="-22" x2="32" y2="-14" stroke="#182026" stroke-width="5" stroke-linecap="round"/>`
    : `<ellipse cx="-18" cy="2" rx="6.5" ry="8.5" fill="#182026"/><ellipse cx="18" cy="2" rx="6.5" ry="8.5" fill="#182026"/><circle cx="-16" cy="-1" r="2.2" fill="#FFF"/><circle cx="20" cy="-1" r="2.2" fill="#FFF"/>`;

  const boca = expr === "shock"
    ? `<ellipse cx="0" cy="30" rx="14" ry="18" fill="#7F1D1D" stroke="#182026" stroke-width="4"/>`
    : expr === "enojado"
    ? `<path d="M-18,30 Q0,18 18,30" fill="none" stroke="#182026" stroke-width="5" stroke-linecap="round"/>`
    : expr === "feliz"
    ? `<path d="M-16,22 Q0,36 16,22" fill="none" stroke="#182026" stroke-width="4.5" stroke-linecap="round"/>`
    : expr === "preocupado"
    ? `<path d="M-14,28 Q0,20 14,28" fill="none" stroke="#182026" stroke-width="4.5" stroke-linecap="round"/>`
    : `<line x1="-12" y1="26" x2="12" y2="26" stroke="#182026" stroke-width="4.5" stroke-linecap="round"/>`;

  const cabello = peloLargo
    ? `<path d="M-52,-4 C-56,-62 56,-62 52,-4 C52,22 64,45 48,60 L38,10 C22,-22 -22,-22 -38,10 L-48,60 C-64,45 -52,22 -52,-4 Z" fill="${pelo}" stroke="#182026" stroke-width="4"/>`
    : `<path d="M-54,-8 C-56,-56 48,-66 54,-8 C34,-28 -26,-32 -54,-8 Z" fill="${pelo}" stroke="#182026" stroke-width="4"/>`;

  const accLentes = lentes
    ? `<rect x="-36" y="-8" width="30" height="20" rx="4" fill="#E0F2FE" fill-opacity="0.7" stroke="#182026" stroke-width="4"/><rect x="6" y="-8" width="30" height="20" rx="4" fill="#E0F2FE" fill-opacity="0.7" stroke="#182026" stroke-width="4"/><line x1="-6" y1="2" x2="6" y2="2" stroke="#182026" stroke-width="4"/>`
    : "";

  const accCorbata = corbata
    ? `<polygon points="-18,74 18,74 0,136" fill="#FFF"/><polygon points="-6,82 6,82 10,134 0,146 -10,134" fill="#C0392B"/>`
    : "";

  return `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M-58,180 C-58,95 -46,72 0,72 C46,72 58,95 58,180 Z" fill="${camisa}" stroke="#182026" stroke-width="5"/>
    ${accCorbata}
    <rect x="-14" y="48" width="28" height="30" rx="10" fill="${piel}" stroke="#182026" stroke-width="4"/>
    <circle cx="0" cy="0" r="54" fill="${piel}" stroke="#182026" stroke-width="5"/>
    ${cabello}
    ${ojos}
    ${accLentes}
    ${boca}
  </g>`;
}

function llave({ x, y, s = 1, color = "#FFE04A", tachada = false }) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <circle cx="-32" cy="0" r="24" fill="${color}" stroke="#182026" stroke-width="5"/>
    <circle cx="-32" cy="0" r="8" fill="#F4EFE6" stroke="#182026" stroke-width="3"/>
    <rect x="-8" y="-8" width="64" height="16" rx="4" fill="${color}" stroke="#182026" stroke-width="5"/>
    <rect x="26" y="8" width="10" height="14" rx="2" fill="${color}" stroke="#182026" stroke-width="4"/>
    <rect x="42" y="8" width="10" height="18" rx="2" fill="${color}" stroke="#182026" stroke-width="4"/>
    ${tachada ? `<line x1="-62" y1="-30" x2="62" y2="30" stroke="#D63031" stroke-width="8" stroke-linecap="round"/>` : ""}
  </g>`;
}

function sello({ x, y, texto, color = "#D63031", rot = -6, w = 360, fs = 30 }) {
  return `<g transform="translate(${x},${y}) rotate(${rot})">
    <rect x="${-w/2}" y="-36" width="${w}" height="72" rx="12" fill="${color}" stroke="#182026" stroke-width="5"/>
    <text x="0" y="10" text-anchor="middle" font-size="${fs}" font-weight="900" fill="#FFFFFF">${texto}</text>
  </g>`;
}

const PANELS = [
  {
    n: 1, tag: "BEAT 01 · GANCHO", tit: `CUENTA <span class="rojo">COMPARTIDA</span>`,
    sub: `SI ABRISTE UNA CUENTA <span class="hl">COMPARTIDA</span> TEN CUIDADO`,
    bg: "#EAE2D3",
    svg: `
      <rect x="36" y="470" width="648" height="160" fill="#D4C2A8"/><line x1="36" y1="470" x2="684" y2="470" stroke="#182026" stroke-width="5"/>
      ${persona({ x: 175, y: 290, expr: "preocupado", camisa: "#2A6F97" })}
      ${persona({ x: 545, y: 295, expr: "feliz", camisa: "#E07A5F", piel: "#EBB48A", pelo: "#4A2C2A", peloLargo: true })}
      <g transform="translate(360,415)">
        <rect x="-112" y="-76" width="224" height="152" rx="16" fill="#1E3A5F" stroke="#182026" stroke-width="6"/>
        <rect x="-96" y="-58" width="192" height="46" rx="8" fill="#F4EFE6"/>
        <text x="0" y="-28" text-anchor="middle" font-size="19" font-weight="900" fill="#182026">BANCO · AHORROS</text>
        <text x="0" y="34" text-anchor="middle" font-size="38" font-weight="900" fill="#FFE04A">$20,000</text>
      </g>
      ${sello({ x: 455, y: 335, texto: "¡CUIDADO!", rot: 12, w: 170, fs: 22 })}
    `,
  },
  {
    n: 2, tag: "BEAT 02 · SALDO EN CERO", tit: `SALDO EN <span class="rojo">$0.00</span>`,
    sub: `FUI AL CAJERO... ¡Y MI SALDO ESTABA EN <span class="hl">CERO</span>!`,
    bg: "#222B36",
    svg: `
      <g transform="translate(430,310)">
        <rect x="-195" y="-225" width="390" height="450" rx="22" fill="#52606D" stroke="#182026" stroke-width="6"/>
        <rect x="-160" y="-185" width="320" height="210" rx="14" fill="#B71C1C" stroke="#182026" stroke-width="5"/>
        <text x="0" y="-128" text-anchor="middle" font-size="22" font-weight="800" fill="#FFCDD2">SALDO DISPONIBLE</text>
        <text x="0" y="-42" text-anchor="middle" font-size="74" font-weight="900" fill="#FFFFFF">$0.00</text>
        <rect x="-112" y="-10" width="224" height="28" rx="6" fill="#7F0000"/>
        <text x="0" y="10" text-anchor="middle" font-size="16" font-weight="800" fill="#FFE04A">CUENTA BLOQUEADA</text>
        <rect x="-155" y="54" width="180" height="86" rx="10" fill="#323F4B" stroke="#182026" stroke-width="4"/>
        <rect x="48" y="64" width="108" height="16" rx="6" fill="#182026"/>
        <rect x="64" y="70" width="76" height="48" rx="6" fill="#2A6F97" stroke="#182026" stroke-width="4"/>
      </g>
      ${persona({ x: 165, y: 425, s: 1.15, expr: "shock", camisa: "#2A6F97" })}
      <line x1="72" y1="355" x2="46" y2="335" stroke="#FFE04A" stroke-width="7" stroke-linecap="round"/>
      <line x1="65" y1="405" x2="38" y2="400" stroke="#FFE04A" stroke-width="7" stroke-linecap="round"/>
    `,
  },
  {
    n: 3, tag: "BEAT 03 · EL CHOQUE AJENO", tit: `EL CHOQUE <span class="rojo">AJENO</span>`,
    sub: `CHOCÓ SIN SEGURO Y UN JUEZ <span class="hl">VACIÓ MI CUENTA</span>`,
    bg: "#DCE8F2",
    svg: `
      <rect x="36" y="445" width="648" height="185" fill="#4A5568"/><line x1="36" y1="445" x2="684" y2="445" stroke="#182026" stroke-width="5"/>
      <line x1="80" y1="535" x2="640" y2="535" stroke="#FFE04A" stroke-width="10" stroke-dasharray="44 30"/>
      <g transform="translate(275,405)">
        <circle cx="105" cy="-120" r="34" fill="#CBD5E0" stroke="#182026" stroke-width="4"/>
        <circle cx="140" cy="-156" r="42" fill="#E2E8F0" stroke="#182026" stroke-width="4"/>
        <path d="M-185,25 L-185,-55 L-95,-108 L45,-108 L105,-48 L122,25 Z" fill="#C0392B" stroke="#182026" stroke-width="6"/>
        <path d="M-85,-92 L35,-92 L72,-50 L-105,-50 Z" fill="#A9CCE3" stroke="#182026" stroke-width="4"/>
        <polygon points="115,-30 142,-58 135,-18 175,-20 140,8 162,38 122,22 105,48 102,10" fill="#FFE04A" stroke="#182026" stroke-width="4"/>
        <circle cx="-112" cy="30" r="36" fill="#182026"/><circle cx="-112" cy="30" r="16" fill="#CBD5E0"/>
        <circle cx="52" cy="30" r="36" fill="#182026"/><circle cx="52" cy="30" r="16" fill="#CBD5E0"/>
      </g>
      ${persona({ x: 560, y: 385, s: 0.88, expr: "preocupado", camisa: "#4A7C59", pelo: "#5D4037" })}
      ${sello({ x: 360, y: 145, texto: "ORDEN DE EMBARGO", rot: -5, w: 390, fs: 32 })}
    `,
  },
  {
    n: 4, tag: "BEAT 04 · RECLAMO EN EL BANCO", tit: `EL GERENTE <span class="azul">VOLTEÓ</span>`,
    sub: `LLEGUÉ FURIOSO... Y ÉL SOLO <span class="hl">VOLTEÓ SU PANTALLA</span>`,
    bg: "#EFE8DC",
    svg: `
      ${persona({ x: 185, y: 270, expr: "enojado", camisa: "#2A6F97" })}
      ${persona({ x: 535, y: 265, expr: "neutro", camisa: "#1F2937", pelo: "#6B7280", lentes: true, corbata: true })}
      <rect x="36" y="425" width="648" height="205" fill="#8D6E63"/><line x1="36" y1="425" x2="684" y2="425" stroke="#182026" stroke-width="6"/>
      <g transform="translate(360,365)">
        <rect x="-92" y="-68" width="184" height="118" rx="12" fill="#1E293B" stroke="#182026" stroke-width="5"/>
        <rect x="-78" y="-54" width="156" height="90" rx="6" fill="#FEF2F2"/>
        <text x="0" y="-18" text-anchor="middle" font-size="16" font-weight="900" fill="#182026">CONTRATO #408</text>
        <rect x="-60" y="-4" width="120" height="30" rx="6" fill="#D63031"/>
        <text x="0" y="16" text-anchor="middle" font-size="16" font-weight="900" fill="#FFF">[X] CODUEÑO</text>
        <rect x="-14" y="50" width="28" height="28" fill="#475569" stroke="#182026" stroke-width="4"/>
      </g>
    `,
  },
  {
    n: 5, tag: "BEAT 05 · ESA SOLA CASILLA", tit: `ESA SOLA <span class="rojo">CASILLA</span>`,
    sub: `«USTED FIRMÓ QUE ÉL <span class="hl">TAMBIÉN ES DUEÑO</span>»`,
    bg: "#EFE8DC",
    svg: `
      ${persona({ x: 535, y: 255, expr: "neutro", camisa: "#1F2937", pelo: "#6B7280", lentes: true, corbata: true })}
      <rect x="36" y="425" width="648" height="205" fill="#8D6E63"/><line x1="36" y1="425" x2="684" y2="425" stroke="#182026" stroke-width="6"/>
      <g transform="translate(268,390) rotate(-3)">
        <rect x="-195" y="-175" width="390" height="350" rx="16" fill="#FFFFFF" stroke="#182026" stroke-width="6"/>
        <text x="0" y="-128" text-anchor="middle" font-size="22" font-weight="900" fill="#182026">CONTRATO BANCARIO</text>
        <line x1="-155" y1="-108" x2="155" y2="-108" stroke="#CBD5E0" stroke-width="4"/>
        <rect x="-148" y="-82" width="36" height="36" rx="6" fill="#F8FAFC" stroke="#182026" stroke-width="4"/>
        <text x="-96" y="-56" font-size="22" font-weight="800" fill="#64748B">Solo autorizado</text>
        <rect x="-162" y="-18" width="324" height="84" rx="12" fill="#FEE2E2" stroke="#D63031" stroke-width="5"/>
        <rect x="-148" y="4" width="40" height="40" rx="6" fill="#D63031" stroke="#182026" stroke-width="4"/>
        <text x="-128" y="34" text-anchor="middle" font-size="28" font-weight="900" fill="#FFF">X</text>
        <text x="-96" y="20" font-size="22" font-weight="900" fill="#991B1B">TAMBIÉN ES DUEÑO</text>
        <text x="-96" y="48" font-size="17" font-weight="800" fill="#B91C1C">(Codueño / Cotitular)</text>
        <rect x="-148" y="92" width="36" height="36" rx="6" fill="#F8FAFC" stroke="#182026" stroke-width="4"/>
        <text x="-96" y="118" font-size="22" font-weight="800" fill="#64748B">Beneficiario directo</text>
      </g>
    `,
  },
  {
    n: 6, tag: "BEAT 06 · SOLO PERMISO", tit: `SOLO <span class="verde">PERMISO</span>`,
    sub: `TARJETA ADICIONAL: EL DINERO SIGUE SIENDO <span class="hl">100% TUYO</span>`,
    bg: "#E6F4EC",
    svg: `
      <g transform="translate(220,335)">
        <rect x="-135" y="-85" width="270" height="170" rx="18" fill="#1E3A5F" stroke="#182026" stroke-width="6"/>
        <rect x="-108" y="-32" width="54" height="38" rx="6" fill="#FFE04A" stroke="#182026" stroke-width="3"/>
        <text x="0" y="54" text-anchor="middle" font-size="20" font-weight="900" fill="#FFFFFF">TARJETA ADICIONAL</text>
      </g>
      <g transform="translate(505,335)">
        <path d="M0,-125 L110,-80 L110,18 C110,88 0,135 0,135 C0,135 -110,88 -110,18 L-110,-80 Z" fill="#1B8A5A" stroke="#182026" stroke-width="6"/>
        <text x="0" y="-6" text-anchor="middle" font-size="44" font-weight="900" fill="#FFFFFF">100%</text>
        <text x="0" y="34" text-anchor="middle" font-size="22" font-weight="900" fill="#FFE04A">TUYO</text>
        <text x="0" y="68" text-anchor="middle" font-size="16" font-weight="800" fill="#D1FAE5">DEUDAS AJENAS NO ENTRAN</text>
      </g>
    `,
  },
  {
    n: 7, tag: "BEAT 07 · EL PERMISO MUERE", tit: `EL PERMISO <span class="rojo">MUERE</span>`,
    sub: `SACAR DESPUÉS DEJA <span class="hl">HORA GRABADA</span> Y DEMANDA`,
    bg: "#FDECE8",
    svg: `
      <g transform="translate(360,235)">
        <rect x="-220" y="-70" width="440" height="140" rx="20" fill="#182026" stroke="#D63031" stroke-width="6"/>
        <text x="0" y="-22" text-anchor="middle" font-size="20" font-weight="800" fill="#FCA5A5">REGISTRO DE CAJERO AUTOMÁTICO</text>
        <text x="0" y="38" text-anchor="middle" font-size="56" font-weight="900" fill="#FFE04A">03:14:22 PM</text>
      </g>
      <g transform="translate(360,445)">
        <rect x="-150" y="-70" width="300" height="140" rx="16" fill="#52606D" stroke="#182026" stroke-width="5"/>
        <line x1="-175" y1="-75" x2="175" y2="75" stroke="#D63031" stroke-width="12" stroke-linecap="round"/>
        <text x="0" y="10" text-anchor="middle" font-size="26" font-weight="900" fill="#FFF">PERMISO APAGADO</text>
      </g>
      ${sello({ x: 360, y: 555, texto: "POSIBLE DEMANDA", rot: -4, w: 320, fs: 26 })}
    `,
  },
  {
    n: 8, tag: "BEAT 08 · LETRA Y (DOS FIRMAS)", tit: `CUENTA LETRA <span class="azul">Y</span>`,
    sub: `CON <span class="hl">Y</span> NINGÚN BILLETE SALE SIN LAS DOS FIRMAS`,
    bg: "#E3EEF9",
    svg: `
      <rect x="76" y="75" width="130" height="130" rx="22" fill="#1E5AA8" stroke="#182026" stroke-width="6"/>
      <text x="141" y="168" text-anchor="middle" font-size="90" font-weight="900" fill="#FFF">Y</text>
      <text x="234" y="128" font-size="38" font-weight="900" fill="#182026">TÚ  +  TU FAMILIAR</text>
      <text x="234" y="172" font-size="24" font-weight="800" fill="#1E5AA8">EXIGE LAS 2 LLAVES JUNTAS</text>
      ${llave({ x: 165, y: 365, s: 1.15, color: "#FFE04A" })}
      <text x="275" y="378" text-anchor="middle" font-size="48" font-weight="900" fill="#182026">+</text>
      ${llave({ x: 375, y: 365, s: 1.15, color: "#FFE04A" })}
      <text x="480" y="378" text-anchor="middle" font-size="44" font-weight="900" fill="#182026">=</text>
      <g transform="translate(575,365)">
        <rect x="-74" y="-66" width="148" height="132" rx="18" fill="#1B8A5A" stroke="#182026" stroke-width="5"/>
        <text x="0" y="12" text-anchor="middle" font-size="30" font-weight="900" fill="#FFF">ABRE</text>
      </g>
      <text x="360" y="545" text-anchor="middle" font-size="26" font-weight="900" fill="#1E3A5F">NINGUNO PUEDE SACAR PLATA SOLO</text>
    `,
  },
  {
    n: 9, tag: "BEAT 09 · BLOQUEO TOTAL EN Y", tit: `BLOQUEO <span class="rojo">TOTAL</span>`,
    sub: `SI FALTA UNA FIRMA EL BANCO <span class="hl">CONGELA TODO</span>`,
    bg: "#D8EBF8",
    svg: `
      ${llave({ x: 165, y: 210, s: 1.1, color: "#94A3B8", tachada: true })}
      <text x="165" y="280" text-anchor="middle" font-size="20" font-weight="900" fill="#D63031">FALTA 1 FIRMA</text>
      ${llave({ x: 525, y: 210, s: 1.1, color: "#FFE04A" })}
      <text x="525" y="280" text-anchor="middle" font-size="20" font-weight="900" fill="#182026">NO ALCANZA SOLA</text>
      <g transform="translate(360,445)">
        <rect x="-185" y="-115" width="370" height="230" rx="26" fill="#7DD3FC" stroke="#1E5AA8" stroke-width="7"/>
        <rect x="-140" y="-75" width="280" height="150" rx="16" fill="#1E3A5F" stroke="#182026" stroke-width="5"/>
        <text x="0" y="-14" text-anchor="middle" font-size="34" font-weight="900" fill="#FFFFFF">CONGELADA</text>
        <text x="0" y="34" text-anchor="middle" font-size="26" font-weight="900" fill="#FFE04A">MESES O AÑOS</text>
      </g>
    `,
  },
  {
    n: 10, tag: "BEAT 10 · LETRA O (SACA SOLO)", tit: `CUENTA LETRA <span class="rojo">O</span>`,
    sub: `CON <span class="hl">O</span> CUALQUIERA VACÍA EL 100% SIN AVISAR`,
    bg: "#FDECE8",
    svg: `
      <rect x="76" y="75" width="130" height="130" rx="22" fill="#D63031" stroke="#182026" stroke-width="6"/>
      <text x="141" y="168" text-anchor="middle" font-size="90" font-weight="900" fill="#FFF">O</text>
      <text x="234" y="128" font-size="38" font-weight="900" fill="#182026">TÚ  «O»  TU FAMILIAR</text>
      <text x="234" y="172" font-size="24" font-weight="800" fill="#D63031">1 SOLA LLAVE SACA EL 100%</text>
      ${llave({ x: 175, y: 370, s: 1.25, color: "#FFE04A" })}
      <text x="310" y="384" text-anchor="middle" font-size="54" font-weight="900" fill="#182026">→</text>
      <g transform="translate(500,370)">
        <rect x="-142" y="-88" width="284" height="176" rx="20" fill="#182026" stroke="#D63031" stroke-width="6"/>
        <text x="0" y="-16" text-anchor="middle" font-size="40" font-weight="900" fill="#FFE04A">100% FUERA</text>
        <text x="0" y="34" text-anchor="middle" font-size="22" font-weight="800" fill="#FCA5A5">SIN PEDIR PERMISO</text>
      </g>
      <text x="360" y="555" text-anchor="middle" font-size="26" font-weight="900" fill="#991B1B">AQUÍ EXPLOTAN LOS PLEITOS FAMILIARES</text>
    `,
  },
  {
    n: 11, tag: "BEAT 11 · PARTE DE LA HERENCIA", tit: `ENTRA A <span class="azul">HERENCIA</span>`,
    sub: `SACAR EL EFECTIVO NO TE VUELVE <span class="hl">DUEÑO DE TODO</span>`,
    bg: "#EFE8DC",
    svg: `
      <g transform="translate(360,210)">
        <rect x="-150" y="-65" width="300" height="130" rx="16" fill="#1B8A5A" stroke="#182026" stroke-width="6"/>
        <text x="0" y="14" text-anchor="middle" font-size="46" font-weight="900" fill="#FFFFFF">$20,000</text>
        <line x1="0" y1="-82" x2="0" y2="82" stroke="#D63031" stroke-width="8" stroke-dasharray="14 10"/>
      </g>
      <g transform="translate(195,465)">
        <rect x="-125" y="-75" width="250" height="150" rx="18" fill="#FFFFFF" stroke="#182026" stroke-width="5"/>
        <text x="0" y="-12" text-anchor="middle" font-size="24" font-weight="900" fill="#182026">TU PARTE</text>
        <text x="0" y="34" text-anchor="middle" font-size="34" font-weight="900" fill="#1B8A5A">50%</text>
      </g>
      <g transform="translate(525,465)">
        <rect x="-125" y="-75" width="250" height="150" rx="18" fill="#FEE2E2" stroke="#D63031" stroke-width="5"/>
        <text x="0" y="-12" text-anchor="middle" font-size="24" font-weight="900" fill="#991B1B">HERENCIA</text>
        <text x="0" y="34" text-anchor="middle" font-size="34" font-weight="900" fill="#D63031">RECLAMABLE</text>
      </g>
    `,
  },
  {
    n: 12, tag: "BEAT 12 · DISPARADOR FAMILIAR", tit: `FAMILIAS <span class="rojo">ROTAS</span>`,
    sub: `LOS HERMANOS QUE NUNCA LLAMARON <span class="hl">LLEGAN CON ABOGADO</span>`,
    bg: "#FDECE8",
    svg: `
      <rect x="36" y="475" width="648" height="155" fill="#D4C2A8"/><line x1="36" y1="475" x2="684" y2="475" stroke="#182026" stroke-width="5"/>
      ${persona({ x: 165, y: 315, expr: "preocupado", camisa: "#2A6F97" })}
      <text x="165" y="545" text-anchor="middle" font-size="22" font-weight="900" fill="#182026">QUIEN LA CUIDÓ</text>
      <line x1="325" y1="75" x2="325" y2="600" stroke="#D63031" stroke-width="7" stroke-dasharray="18 12"/>
      ${persona({ x: 445, y: 315, s: 0.9, expr: "enojado", camisa: "#6B7280", pelo: "#4A2C2A" })}
      ${persona({ x: 575, y: 310, s: 0.95, expr: "neutro", camisa: "#1F2937", pelo: "#374151", lentes: true, corbata: true })}
      <text x="510" y="545" text-anchor="middle" font-size="22" font-weight="900" fill="#D63031">HERMANOS + ABOGADO</text>
      ${sello({ x: 510, y: 135, texto: "DEMANDA", rot: 6, w: 230, fs: 28 })}
    `,
  },
  {
    n: 13, tag: "BEAT 13 · EMBARGO EN VIDA", tit: `EMBARGO <span class="rojo">EN VIDA</span>`,
    sub: `ESTANDO LOS DOS VIVOS SE PRESUME <span class="hl">50% DE ÉL</span>`,
    bg: "#EFE8DC",
    svg: `
      ${persona({ x: 175, y: 235, s: 0.85, expr: "preocupado", camisa: "#2A6F97" })}
      ${persona({ x: 545, y: 235, s: 0.85, expr: "neutro", camisa: "#4A7C59", pelo: "#5D4037" })}
      <line x1="255" y1="265" x2="465" y2="265" stroke="#D63031" stroke-width="12"/>
      <rect x="278" y="232" width="164" height="66" rx="12" fill="#D63031" stroke="#182026" stroke-width="5"/>
      <text x="360" y="274" text-anchor="middle" font-size="26" font-weight="900" fill="#FFF">50% / 50%</text>
      <g transform="translate(360,485)">
        <rect x="-210" y="-82" width="420" height="164" rx="20" fill="#1E3A5F" stroke="#182026" stroke-width="6"/>
        <text x="0" y="-18" text-anchor="middle" font-size="24" font-weight="800" fill="#BAE6FD">ANTE ACREEDORES Y JUECES</text>
        <text x="0" y="34" text-anchor="middle" font-size="34" font-weight="900" fill="#FFE04A">TU PLATA = SU PLATA</text>
      </g>
    `,
  },
  {
    n: 14, tag: "BEAT 14 · DEUDAS AJENAS", tit: `DEUDAS <span class="rojo">AJENAS</span>`,
    sub: `FISCO · DEMANDA · DIVORCIO → <span class="hl">RETENCIÓN TOTAL</span>`,
    bg: "#222B36",
    svg: `
      <g transform="translate(150,185)"><rect x="-92" y="-52" width="184" height="104" rx="14" fill="#D63031" stroke="#182026" stroke-width="5"/><text x="0" y="10" text-anchor="middle" font-size="28" font-weight="900" fill="#FFF">FISCO</text></g>
      <g transform="translate(360,185)"><rect x="-92" y="-52" width="184" height="104" rx="14" fill="#D63031" stroke="#182026" stroke-width="5"/><text x="0" y="10" text-anchor="middle" font-size="26" font-weight="900" fill="#FFF">DEMANDA</text></g>
      <g transform="translate(570,185)"><rect x="-92" y="-52" width="184" height="104" rx="14" fill="#D63031" stroke="#182026" stroke-width="5"/><text x="0" y="10" text-anchor="middle" font-size="26" font-weight="900" fill="#FFF">DIVORCIO</text></g>
      <text x="360" y="315" text-anchor="middle" font-size="54" font-weight="900" fill="#FFE04A">↓</text>
      <g transform="translate(360,465)">
        <rect x="-220" y="-105" width="440" height="210" rx="22" fill="#1E3A5F" stroke="#D63031" stroke-width="6"/>
        <text x="0" y="-20" text-anchor="middle" font-size="38" font-weight="900" fill="#FFFFFF">TUS AHORROS</text>
        <text x="0" y="34" text-anchor="middle" font-size="28" font-weight="900" fill="#FFE04A">RETENIDOS POR JUEZ</text>
        <line x1="-160" y1="-105" x2="-160" y2="105" stroke="#94A3B8" stroke-width="10" opacity="0.55"/>
        <line x1="-80" y1="-105" x2="-80" y2="105" stroke="#94A3B8" stroke-width="10" opacity="0.55"/>
        <line x1="0" y1="-105" x2="0" y2="105" stroke="#94A3B8" stroke-width="10" opacity="0.55"/>
        <line x1="80" y1="-105" x2="80" y2="105" stroke="#94A3B8" stroke-width="10" opacity="0.55"/>
        <line x1="160" y1="-105" x2="160" y2="105" stroke="#94A3B8" stroke-width="10" opacity="0.55"/>
      </g>
    `,
  },
  {
    n: 15, tag: "BEAT 15 · PROBAR TU PLATA", tit: `PROBAR TU <span class="azul">PLATA</span>`,
    sub: `ABOGADO + ROLES DE PAGO + FACTURAS <span class="hl">DE AÑOS ATRÁS</span>`,
    bg: "#EFE8DC",
    svg: `
      ${persona({ x: 185, y: 365, expr: "preocupado", camisa: "#2A6F97" })}
      <g transform="translate(475,380)">
        <rect x="-145" y="-210" width="290" height="90" rx="12" fill="#FFF" stroke="#182026" stroke-width="5" transform="rotate(-4)"/>
        <text x="0" y="-156" text-anchor="middle" font-size="24" font-weight="900" fill="#182026" transform="rotate(-4)">ROLES DE PAGO</text>
        <rect x="-145" y="-95" width="290" height="90" rx="12" fill="#FEF9C3" stroke="#182026" stroke-width="5" transform="rotate(3)"/>
        <text x="0" y="-42" text-anchor="middle" font-size="24" font-weight="900" fill="#182026" transform="rotate(3)">FACTURAS</text>
        <rect x="-145" y="25" width="290" height="95" rx="12" fill="#E0F2FE" stroke="#182026" stroke-width="5" transform="rotate(-2)"/>
        <text x="0" y="80" text-anchor="middle" font-size="23" font-weight="900" fill="#182026" transform="rotate(-2)">ESTADOS DE CUENTA</text>
      </g>
    `,
  },
  {
    n: 16, tag: "BEAT 16 · BENEFICIARIO DIRECTO", tit: `<span class="verde">BENEFICIARIO</span> DIRECTO`,
    sub: `EN VIDA <span class="hl">NO TOCA NADA</span> · AL FALTAR COBRA DIRECTO`,
    bg: "#E6F4EC",
    svg: `
      <g transform="translate(360,335)">
        <rect x="-245" y="-225" width="490" height="450" rx="24" fill="#FFFFFF" stroke="#1B8A5A" stroke-width="7"/>
        <rect x="-245" y="-225" width="490" height="86" rx="18" fill="#1B8A5A"/>
        <text x="0" y="-170" text-anchor="middle" font-size="30" font-weight="900" fill="#FFFFFF">BENEFICIARIO DIRECTO</text>
        <rect x="-200" y="-102" width="400" height="120" rx="16" fill="#E6F4EC" stroke="#1B8A5A" stroke-width="4"/>
        <text x="0" y="-50" text-anchor="middle" font-size="26" font-weight="900" fill="#14532D">EN VIDA: 0% ACCESO</text>
        <text x="0" y="-12" text-anchor="middle" font-size="21" font-weight="800" fill="#1B8A5A">SUS DEUDAS NO TE TOCAN</text>
        <rect x="-200" y="46" width="400" height="120" rx="16" fill="#FEF9C3" stroke="#182026" stroke-width="4"/>
        <text x="0" y="98" text-anchor="middle" font-size="26" font-weight="900" fill="#182026">SI FALTAS: COBRA DIRECTO</text>
        <text x="0" y="136" text-anchor="middle" font-size="20" font-weight="800" fill="#92400E">(SEGÚN LEY DE TU REGIÓN)</text>
      </g>
    `,
  },
  {
    n: 17, tag: "BEAT 17 · REGLA 90 / 10", tit: `REGLA <span class="verde">90 / 10</span>`,
    sub: `<span class="hl">90%</span> SOLO A TU NOMBRE Y <span class="hl">10%</span> PARA EMERGENCIAS`,
    bg: "#E6F4EC",
    svg: `
      <g transform="translate(238,330)">
        <rect x="-175" y="-215" width="350" height="410" rx="24" fill="#1B8A5A" stroke="#182026" stroke-width="6"/>
        <circle cx="0" cy="-70" r="82" fill="#E6F4EC" stroke="#182026" stroke-width="6"/>
        <text x="0" y="-50" text-anchor="middle" font-size="58" font-weight="900" fill="#1B8A5A">90%</text>
        <text x="0" y="65" text-anchor="middle" font-size="26" font-weight="900" fill="#FFFFFF">SOLO A TU NOMBRE</text>
        <rect x="-132" y="95" width="264" height="62" rx="12" fill="#14532D"/>
        <text x="0" y="124" text-anchor="middle" font-size="20" font-weight="800" fill="#FFE04A">BENEFICIARIO DIRECTO</text>
        <text x="0" y="148" text-anchor="middle" font-size="18" font-weight="700" fill="#D1FAE5">O TESTAMENTO</text>
      </g>
      <g transform="translate(556,430)">
        <rect x="-102" y="-115" width="204" height="210" rx="20" fill="#2A6F97" stroke="#182026" stroke-width="6"/>
        <text x="0" y="-32" text-anchor="middle" font-size="56" font-weight="900" fill="#FFE04A">10%</text>
        <text x="0" y="22" text-anchor="middle" font-size="24" font-weight="900" fill="#FFFFFF">CUENTA CHICA</text>
        <text x="0" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#BAE6FD">EMERGENCIAS</text>
      </g>
    `,
  },
  {
    n: 18, tag: "BEAT 18 · HOJA DE FIRMAS", tit: `HOJA DE <span class="azul">FIRMAS</span>`,
    sub: `PIDE TU COPIA Y GUARDA <span class="hl">COMPROBANTES DE INGRESOS</span>`,
    bg: "#E3EEF9",
    svg: `
      <g transform="translate(270,340)">
        <rect x="-175" y="-205" width="350" height="410" rx="18" fill="#FFF" stroke="#182026" stroke-width="6"/>
        <text x="0" y="-145" text-anchor="middle" font-size="26" font-weight="900" fill="#182026">HOJA DE FIRMAS</text>
        <line x1="-130" y1="-120" x2="130" y2="-120" stroke="#CBD5E0" stroke-width="5"/>
        <rect x="-130" y="-85" width="260" height="58" rx="10" fill="#E6F4EC" stroke="#1B8A5A" stroke-width="4"/>
        <text x="0" y="-48" text-anchor="middle" font-size="22" font-weight="900" fill="#14532D">✓ TIPO DE CUENTA</text>
        <rect x="-130" y="0" width="260" height="58" rx="10" fill="#E6F4EC" stroke="#1B8A5A" stroke-width="4"/>
        <text x="0" y="37" text-anchor="middle" font-size="22" font-weight="900" fill="#14532D">✓ COMPROBANTES</text>
        <rect x="-130" y="85" width="260" height="58" rx="10" fill="#E6F4EC" stroke="#1B8A5A" stroke-width="4"/>
        <text x="0" y="122" text-anchor="middle" font-size="22" font-weight="900" fill="#14532D">✓ BENEFICIARIOS</text>
      </g>
      <g transform="translate(520,275)">
        <circle cx="0" cy="0" r="84" fill="#BAE6FD" fill-opacity="0.55" stroke="#182026" stroke-width="10"/>
        <line x1="60" y1="60" x2="128" y2="128" stroke="#182026" stroke-width="18" stroke-linecap="round"/>
      </g>
    `,
  },
  {
    n: 19, tag: "BEAT 19 · DISPARADOR COMPARTIDOS", tit: `ENVÍALO <span class="azul">HOY</span>`,
    sub: `MÁNDALO A QUIEN <span class="hl">COMPARTE CUENTA CONTIGO</span>`,
    bg: "#EFE8DC",
    svg: `
      ${persona({ x: 175, y: 340, expr: "feliz", camisa: "#2A6F97" })}
      ${persona({ x: 545, y: 340, expr: "feliz", camisa: "#E07A5F", piel: "#EBB48A", pelo: "#4A2C2A", peloLargo: true })}
      <g transform="translate(360,210)">
        <polygon points="-70,20 80,-35 20,65 -10,25" fill="#1E5AA8" stroke="#182026" stroke-width="5"/>
        <line x1="-115" y1="45" x2="-75" y2="28" stroke="#1E5AA8" stroke-width="6" stroke-dasharray="12 10"/>
      </g>
      ${sello({ x: 360, y: 545, texto: "GUARDA Y COMPARTE", color: "#1E5AA8", rot: 0, w: 380, fs: 28 })}
    `,
  },
  {
    n: 20, tag: "BEAT 20 · CIERRE RITUAL", tit: `AHORROS <span class="verde">BLINDADOS</span>`,
    sub: `FELICIDADES YA PUEDES <span class="hl">BLINDAR TU CUENTA HOY</span>`,
    bg: "#E6F4EC",
    svg: `
      ${persona({ x: 360, y: 295, s: 1.05, expr: "feliz", camisa: "#2A6F97" })}
      <g transform="translate(175,515)">
        <rect x="-85" y="-55" width="170" height="110" rx="16" fill="#1B8A5A" stroke="#182026" stroke-width="5"/>
        <text x="0" y="10" text-anchor="middle" font-size="24" font-weight="900" fill="#FFF">1. CONTRATO</text>
      </g>
      <g transform="translate(360,515)">
        <rect x="-85" y="-55" width="170" height="110" rx="16" fill="#1B8A5A" stroke="#182026" stroke-width="5"/>
        <text x="0" y="10" text-anchor="middle" font-size="24" font-weight="900" fill="#FFF">2. 90 / 10</text>
      </g>
      <g transform="translate(545,515)">
        <rect x="-85" y="-55" width="170" height="110" rx="16" fill="#1B8A5A" stroke="#182026" stroke-width="5"/>
        <text x="0" y="10" text-anchor="middle" font-size="24" font-weight="900" fill="#FFF">3. RECIBOS</text>
      </g>
      ${sello({ x: 360, y: 120, texto: "✓ AHORROS PROTEGIDOS", color: "#1B8A5A", rot: -3, w: 420, fs: 28 })}
    `,
  },
];

const bodyHtml = PANELS.map((p) => `
<div class="frame" id="fm${p.n}">
  <div class="grano"></div>
  <div class="tag">${p.tag}</div>
  <div class="tit">${p.tit}</div>
  <svg class="esc" viewBox="0 0 720 680">
    <rect x="36" y="40" width="648" height="590" rx="28" fill="${p.bg}" stroke="#182026" stroke-width="5"/>
    ${p.svg}
  </svg>
  <div class="sub">${p.sub}</div>
</div>`).join("\n");

const html = `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"/><style>
* { box-sizing:border-box; margin:0; padding:0; }
body { background:#111; font-family:'DejaVu Sans',system-ui,sans-serif; }
.frame { position:relative; width:720px; height:1280px; overflow:hidden; background:#F4EFE6; }
.grano { position:absolute; inset:0; opacity:0.06; background-image:radial-gradient(#2c2218 1px,transparent 1px); background-size:16px 16px; }
.tag { position:absolute; top:24px; left:28px; background:#182026; color:#F4EFE6; font-weight:800; font-size:18px; padding:6px 14px; border-radius:999px; }
.tit { position:absolute; top:76px; left:42px; right:42px; text-align:center; font-weight:900; font-size:48px; line-height:1.05; color:#182026; text-transform:uppercase; }
.tit .rojo { color:#D63031; } .tit .verde { color:#1B8A5A; } .tit .azul { color:#1E5AA8; }
svg.esc { position:absolute; left:0; top:190px; width:720px; height:680px; }
.sub { position:absolute; top:898px; left:48px; right:48px; text-align:center; font-weight:900; font-size:31px; line-height:1.18; color:#FFF;
  text-shadow:-2px -2px 0 #14191F, 2px -2px 0 #14191F, -2px 2px 0 #14191F, 2px 2px 0 #14191F, 0 4px 10px rgba(0,0,0,0.45); }
.sub .hl { color:#FFE04A; }
</style></head><body>${bodyHtml}</body></html>`;

fs.writeFileSync(HTML_OUT, html, "utf8");

const exe = ["/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/google-chrome"].find((p) => fs.existsSync(p));
const browser = await chromium.launch({ headless: true, executablePath: exe || undefined });
const page = await browser.newPage({ viewport: { width: 720, height: 1280 }, deviceScaleFactor: 1 });
await page.goto("file://" + HTML_OUT, { waitUntil: "load" });
for (let i = 1; i <= 20; i++) {
  const num = String(i).padStart(2, "0");
  await page.locator(`#fm${i}`).screenshot({ path: path.join(OUT_DIR, `fm_${num}.png`) });
}
await browser.close();
console.log("COMIC_20_MAESTROS_OK");
