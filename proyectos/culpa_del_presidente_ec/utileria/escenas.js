/**
 * G1.8 — Escenas y props SVG planos reutilizables (caben en 560x420).
 * Cada escena incluye grupos con clases para animación determinista con GSAP.
 */
(function (global) {
  'use strict';

  const ESCENAS = {
    ciudadNocturna: () =>
      '<svg viewBox="0 0 560 360" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<rect x="0" y="0" width="560" height="360" rx="18" fill="#0B1120"/>' +
      '<g class="edificios">' +
      '<rect x="24" y="90" width="84" height="210" fill="#1E293B"/>' +
      '<rect x="122" y="54" width="96" height="246" fill="#0F172A" stroke="#334155" stroke-width="2"/>' +
      '<rect x="234" y="110" width="90" height="190" fill="#1E293B"/>' +
      '<rect x="340" y="68" width="96" height="232" fill="#0F172A" stroke="#334155" stroke-width="2"/>' +
      '<rect x="452" y="120" width="84" height="180" fill="#1E293B"/>' +
      '</g>' +
      '<rect x="0" y="295" width="560" height="65" fill="#1E293B"/>' +
      '<path d="M24 328 H536" stroke="#FACC15" stroke-width="4" stroke-dasharray="28 20"/>' +
      '<g class="luces">' +
      '<circle cx="150" cy="110" r="14" fill="#EF4444" opacity="0.85"/>' +
      '<circle cx="186" cy="110" r="14" fill="#38BDF8" opacity="0.85"/>' +
      '</g>' +
      '</svg>',

    hospitalFachada: () =>
      '<svg viewBox="0 0 560 360" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<rect x="90" y="64" width="380" height="256" rx="14" fill="#1E293B" stroke="#38BDF8" stroke-width="3"/>' +
      '<rect x="230" y="24" width="100" height="52" rx="10" fill="#EF4444"/>' +
      '<path d="M280 34 V66 M264 50 H296" stroke="#F8FAFC" stroke-width="8" stroke-linecap="round"/>' +
      '<g class="puertas">' +
      '<rect x="230" y="220" width="100" height="100" rx="6" fill="#0F172A" stroke="#38BDF8" stroke-width="3"/>' +
      '<path d="M280 220 V320" stroke="#38BDF8" stroke-width="2"/>' +
      '</g>' +
      '<g class="ventanas">' +
      '<rect x="122" y="110" width="60" height="44" rx="6" fill="#0F172A" stroke="#475569" stroke-width="2"/>' +
      '<rect x="378" y="110" width="60" height="44" rx="6" fill="#0F172A" stroke="#475569" stroke-width="2"/>' +
      '</g>' +
      '</svg>',

    estanteriaVacia: () =>
      '<svg viewBox="0 0 560 320" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<rect x="40" y="24" width="480" height="270" rx="14" fill="#1E293B" stroke="#EF4444" stroke-width="3"/>' +
      '<rect x="68" y="106" width="424" height="10" rx="4" fill="#475569"/>' +
      '<rect x="68" y="196" width="424" height="10" rx="4" fill="#475569"/>' +
      '<rect x="68" y="276" width="424" height="10" rx="4" fill="#475569"/>' +
      '</svg>',

    carreteraConBache: () =>
      '<svg viewBox="0 0 560 220" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<rect x="0" y="40" width="560" height="150" rx="14" fill="#1E293B"/>' +
      '<path d="M20 115 H540" stroke="#FACC15" stroke-width="5" stroke-dasharray="30 18"/>' +
      '<ellipse cx="280" cy="135" rx="58" ry="20" fill="#0F172A" stroke="#EF4444" stroke-width="4"/>' +
      '</svg>',

    caminoRural: () =>
      '<svg viewBox="0 0 560 300" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<rect x="0" y="0" width="560" height="300" rx="16" fill="#0B1B33"/>' +
      '<path d="M0 200 Q140 140 280 185 T560 175 V300 H0 Z" fill="#1E293B"/>' +
      '<path d="M180 300 Q250 220 290 180 L330 180 Q350 225 420 300 Z" fill="#78350F"/>' +
      '<ellipse cx="290" cy="246" rx="52" ry="16" fill="#451A03" stroke="#EF4444" stroke-width="3"/>' +
      '</svg>',

    grifoSeco: () =>
      '<svg viewBox="0 0 260 240" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M40 90 H150 Q190 90 190 130 V155 H158 V126 Q158 120 148 120 H40 Z" fill="#94A3B8"/>' +
      '<rect x="92" y="48" width="22" height="42" fill="#64748B"/>' +
      '<rect x="66" y="40" width="74" height="14" rx="6" fill="#EF4444"/>' +
      '<path class="gota" d="M174 176 Q190 198 190 210 A16 16 0 1 1 158 210 Q158 198 174 176 Z" fill="#38BDF8"/>' +
      '</svg>',

    puertaGiratoria: () =>
      '<svg viewBox="0 0 520 300" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<rect x="40" y="30" width="440" height="240" rx="18" fill="#1E293B" stroke="#38BDF8" stroke-width="3"/>' +
      '<circle cx="260" cy="150" r="82" fill="#0F172A" stroke="#FACC15" stroke-width="5"/>' +
      '<g class="aspas">' +
      '<path d="M260 72 V228 M182 150 H338" stroke="#38BDF8" stroke-width="6" stroke-linecap="round"/>' +
      '</g>' +
      '</svg>',

    hemiciclo: () =>
      '<svg viewBox="0 0 560 320" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<rect x="20" y="20" width="520" height="280" rx="18" fill="#0F172A" stroke="#38BDF8" stroke-width="3"/>' +
      '<path d="M80 250 A200 170 0 0 1 480 250" stroke="#334155" stroke-width="20" stroke-linecap="round"/>' +
      '<path d="M135 250 A145 120 0 0 1 425 250" stroke="#1E293B" stroke-width="18" stroke-linecap="round"/>' +
      '<rect x="220" y="236" width="120" height="44" rx="8" fill="#38BDF8"/>' +
      '</svg>',

    fachadaCarondelet: () =>
      '<svg viewBox="0 0 560 300" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<rect x="60" y="90" width="440" height="190" rx="8" fill="#1E293B" stroke="#FACC15" stroke-width="3"/>' +
      '<polygon points="44,92 280,26 516,92" fill="#334155" stroke="#FACC15" stroke-width="3"/>' +
      '<g class="columnas">' +
      '<rect x="104" y="106" width="22" height="164" fill="#CBD5E1"/>' +
      '<rect x="176" y="106" width="22" height="164" fill="#CBD5E1"/>' +
      '<rect x="269" y="106" width="22" height="164" fill="#CBD5E1"/>' +
      '<rect x="362" y="106" width="22" height="164" fill="#CBD5E1"/>' +
      '<rect x="434" y="106" width="22" height="164" fill="#CBD5E1"/>' +
      '</g>' +
      '</svg>',
  };

  global.ESCENAS = ESCENAS;
})(window);
