/**
 * Escenarios SVG reutilizables del piloto HyperFrames de buffett_rose_blumkin.
 * calleD(): la calle de las dos tiendas en viewBox 720x1280 (slice a pantalla
 * completa). El cartel rojo es un grupo .cartel-rojo con brillo .cartel-brillo
 * y relleno .cartel-relleno para que cada beat lo encienda o lo haga caer.
 * scooterSVG(): scooter de perfil listo para recibir a Rose sentada.
 */
(function (global) {
  'use strict';

  const TINTA = '#241a12';

  function calleD() {
    return (
      '<svg viewBox="0 0 720 1280" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<defs>' +
      '<linearGradient id="cieloRose" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#F6D9A8"/><stop offset="0.45" stop-color="#FBE9BE"/><stop offset="0.75" stop-color="#EFB877"/><stop offset="1" stop-color="#E89B6A"/>' +
      '</linearGradient>' +
      '<linearGradient id="cristalRose" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#A8CBDC"/><stop offset="1" stop-color="#52798E"/>' +
      '</linearGradient>' +
      '<linearGradient id="calleRose" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#C99B66"/><stop offset="1" stop-color="#8F6238"/>' +
      '</linearGradient>' +
      '<radialGradient id="solBrilloRose" cx="0.5" cy="0.5" r="0.5">' +
      '<stop offset="0" stop-color="#FFE9B0" stop-opacity="0.85"/><stop offset="1" stop-color="#FFE9B0" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<pattern id="ladrilloRose" width="18" height="12" patternUnits="userSpaceOnUse">' +
      '<path d="M0 0 H18 M0 6 H18 M9 0 V6 M0 6 V12 M18 6 V12" stroke="rgba(90,60,30,0.16)" stroke-width="1"/>' +
      '</pattern>' +
      '<pattern id="maderaRose" width="14" height="42" patternUnits="userSpaceOnUse">' +
      '<path d="M2 0 C6 12 3 28 5 42 M9 0 C12 14 8 26 10 42" stroke="rgba(50,32,16,0.22)" stroke-width="1.4" fill="none"/>' +
      '</pattern>' +
      '</defs>' +
      '<rect x="0" y="0" width="720" height="1280" fill="url(#cieloRose)"/>' +
      '<circle class="sol-brillo" cx="565" cy="295" r="130" fill="url(#solBrilloRose)"/>' +
      '<circle cx="565" cy="295" r="58" fill="#FFF3C4" stroke="#E8A54B" stroke-width="3"/>' +
      '<g class="nube nube-1" fill="#FFF7E6" opacity="0.88">' +
      '<ellipse cx="150" cy="175" rx="72" ry="26"/><ellipse cx="205" cy="160" rx="46" ry="20"/>' +
      '</g>' +
      '<g class="nube nube-2" fill="#FFF7E6" opacity="0.8">' +
      '<ellipse cx="500" cy="115" rx="56" ry="20"/><ellipse cx="545" cy="104" rx="36" ry="15"/>' +
      '</g>' +
      '<path d="M170 255 q10 -9 20 0 q10 -9 20 0" stroke="' + TINTA + '" stroke-width="2.5" fill="none" opacity="0.45"/>' +
      '<path d="M410 205 q9 -8 18 0 q9 -8 18 0" stroke="' + TINTA + '" stroke-width="2.5" fill="none" opacity="0.4"/>' +
      '<rect x="330" y="470" width="90" height="85" fill="#C98F66" opacity="0.75"/>' +
      // Tienda grande (izquierda)
      '<g>' +
      '<rect x="-30" y="330" width="340" height="340" fill="#EFE0C2" stroke="' + TINTA + '" stroke-width="4"/>' +
      '<rect x="-30" y="330" width="340" height="340" fill="url(#ladrilloRose)"/>' +
      '<polygon points="-42,332 140,260 322,332" fill="#AE7760" stroke="' + TINTA + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<rect x="25" y="372" width="240" height="54" fill="#8C6A48" stroke="' + TINTA + '" stroke-width="3"/>' +
      '<rect x="35" y="382" width="220" height="34" fill="none" stroke="#EFE0C2" stroke-width="2" opacity="0.6"/>' +
      '<rect x="35" y="455" width="205" height="150" fill="url(#cristalRose)" stroke="' + TINTA + '" stroke-width="4"/>' +
      '<path d="M103 455 V605 M172 455 V605" stroke="' + TINTA + '" stroke-width="3"/>' +
      '<polygon points="62,605 138,455 182,455 112,605" fill="#FFFFFF" opacity="0.16"/>' +
      '<rect x="252" y="492" width="64" height="178" fill="#7A5636" stroke="' + TINTA + '" stroke-width="3.5"/>' +
      '<rect x="252" y="492" width="64" height="178" fill="url(#maderaRose)"/>' +
      '<circle cx="300" cy="585" r="5" fill="#D9A21B" stroke="' + TINTA + '" stroke-width="1.5"/>' +
      '<path d="M28 448 L248 448 L232 476 L44 476 Z" fill="#BE7A52" stroke="' + TINTA + '" stroke-width="3"/>' +
      '<path d="M70 450 L64 474 M115 450 L112 475 M160 450 L160 475 M205 450 L208 474" stroke="#F1E9DA" stroke-width="7" opacity="0.75"/>' +
      '</g>' +
      // Tienda de Rose (derecha) con su cartel rojo
      '<g>' +
      '<rect x="415" y="380" width="340" height="290" fill="#EAD9B4" stroke="' + TINTA + '" stroke-width="4"/>' +
      '<rect x="415" y="380" width="340" height="290" fill="url(#ladrilloRose)"/>' +
      '<polygon points="405,382 585,312 765,382" fill="#AE7760" stroke="' + TINTA + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<rect x="460" y="418" width="240" height="56" fill="#8C6A48" stroke="' + TINTA + '" stroke-width="3"/>' +
      '<g class="cartel-rojo">' +
      '<rect class="cartel-brillo" x="445" y="398" width="280" height="92" rx="10" fill="#FF7A4D" opacity="0"/>' +
      '<rect class="cartel-relleno" x="455" y="408" width="250" height="62" fill="#D2402E" stroke="#7C2418" stroke-width="3"/>' +
      '</g>' +
      '<rect x="465" y="498" width="200" height="138" fill="url(#cristalRose)" stroke="' + TINTA + '" stroke-width="4"/>' +
      '<path d="M532 498 V636 M598 498 V636" stroke="' + TINTA + '" stroke-width="3"/>' +
      '<polygon points="490,636 552,498 592,498 536,636" fill="#FFFFFF" opacity="0.16"/>' +
      '<rect x="672" y="518" width="58" height="152" fill="#7A5636" stroke="' + TINTA + '" stroke-width="3.5"/>' +
      '<rect x="672" y="518" width="58" height="152" fill="url(#maderaRose)"/>' +
      '<circle cx="684" cy="600" r="5" fill="#D9A21B" stroke="' + TINTA + '" stroke-width="1.5"/>' +
      '<path d="M458 492 L672 492 L658 518 L472 518 Z" fill="#BE7A52" stroke="' + TINTA + '" stroke-width="3"/>' +
      '<path d="M500 494 L496 516 M545 494 L544 517 M590 494 L592 516 M632 494 L638 515" stroke="#F1E9DA" stroke-width="7" opacity="0.75"/>' +
      '</g>' +
      // Calle y acera
      '<rect x="0" y="648" width="720" height="40" fill="#DCC7A2"/>' +
      '<rect x="0" y="648" width="720" height="6" fill="rgba(60,35,15,0.35)"/>' +
      '<rect x="0" y="688" width="720" height="592" fill="url(#calleRose)"/>' +
      '<path d="M360 688 L60 1280 M360 688 L660 1280" stroke="rgba(70,45,20,0.28)" stroke-width="3"/>' +
      '<path d="M150 900 q40 18 78 4 M430 1050 q55 -14 96 8 M230 1150 q30 12 62 2" stroke="rgba(70,45,20,0.22)" stroke-width="3" fill="none"/>' +
      '</svg>'
    );
  }

  function scooterSVG() {
    return (
      '<svg viewBox="0 0 280 200" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<circle cx="62" cy="160" r="30" fill="#26202A" stroke="' + TINTA + '" stroke-width="3"/>' +
      '<circle cx="62" cy="160" r="11" fill="#D8CDB4" stroke="' + TINTA + '" stroke-width="2"/>' +
      '<circle cx="218" cy="160" r="30" fill="#26202A" stroke="' + TINTA + '" stroke-width="3"/>' +
      '<circle cx="218" cy="160" r="11" fill="#D8CDB4" stroke="' + TINTA + '" stroke-width="2"/>' +
      '<rect x="66" y="150" width="138" height="12" rx="6" fill="#A63A2E" stroke="' + TINTA + '" stroke-width="2.5"/>' +
      '<path d="M70 152 L64 104 Q64 88 86 88 L128 88 L122 152 Z" fill="#A63A2E" stroke="' + TINTA + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<rect x="18" y="84" width="44" height="38" rx="8" fill="#A63A2E" stroke="' + TINTA + '" stroke-width="2.5"/>' +
      '<rect x="78" y="76" width="74" height="16" rx="8" fill="#4A3826" stroke="' + TINTA + '" stroke-width="2.5"/>' +
      '<path d="M196 152 L214 94 Q218 78 204 74 L188 80 L178 152 Z" fill="#BE7A52" stroke="' + TINTA + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M204 76 L196 42" stroke="#B9B2A4" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M172 42 L222 42" stroke="#33291F" stroke-width="8" stroke-linecap="round"/>' +
      '<circle cx="206" cy="72" r="9" fill="#FFE9A8" stroke="' + TINTA + '" stroke-width="2.5"/>' +
      '</svg>'
    );
  }

  global.ESCENAS_ROSE = { calleD, scooterSVG };
})(window);
