/**
 * Personajes SVG ilustrados de buffett_rose_blumkin (viewBox 0 0 220 360).
 * Tinta ciruela, tonos planos con sombra de un tono, rostros completos
 * (cejas, ojos con pupila, nariz y tres bocas por estado: neutral,
 * sorpresa y hablar). Grupos articulados con clase para GSAP:
 * .cabeza (tilts), .brazo-izq/.brazo-der (hombro), .pierna-izq/.pierna-der.
 * Todos son ilustraciones originales, sin parecido fotográfico.
 */
(function (global) {
  'use strict';

  const TINTA = '#241a12';

  function bocaTriplete() {
    return (
      '<path class="boca boca-neutral" d="M97 148 Q110 152 123 148" fill="none" stroke="' + TINTA + '" stroke-width="3.5" stroke-linecap="round"/>' +
      '<ellipse class="boca boca-sorpresa" cx="110" cy="152" rx="7" ry="9" fill="#5A1E28" stroke="' + TINTA + '" stroke-width="2" opacity="0"/>' +
      '<path class="boca boca-hablar" d="M96 146 Q110 160 124 146 Q110 152 96 146" fill="#5A1E28" stroke="' + TINTA + '" stroke-width="2" opacity="0"/>'
    );
  }

  function ojo(cx, clase) {
    return (
      '<g class="' + clase + '">' +
      '<ellipse cx="' + cx + '" cy="118" rx="8" ry="10" fill="#FFFFFF" stroke="' + TINTA + '" stroke-width="2"/>' +
      '<circle class="pupila" cx="' + cx + '" cy="119" r="3.6" fill="' + TINTA + '"/>' +
      '</g>'
    );
  }

  function rose({ sentada = false } = {}) {
    const piernas = sentada
      ? '<g class="pierna pierna-izq">' +
        '<path d="M92 256 L84 304" stroke="#F0C8A0" stroke-width="13" stroke-linecap="round" fill="none"/>' +
        '<ellipse cx="82" cy="310" rx="15" ry="7" fill="#2B2118" stroke="' + TINTA + '" stroke-width="2"/>' +
        '</g>' +
        '<g class="pierna pierna-der">' +
        '<path d="M128 256 L136 304" stroke="#F0C8A0" stroke-width="13" stroke-linecap="round" fill="none"/>' +
        '<ellipse cx="138" cy="310" rx="15" ry="7" fill="#2B2118" stroke="' + TINTA + '" stroke-width="2"/>' +
        '</g>'
      : '<g class="pierna pierna-izq">' +
        '<path d="M90 296 L88 334" stroke="#F0C8A0" stroke-width="13" stroke-linecap="round" fill="none"/>' +
        '<ellipse cx="88" cy="340" rx="16" ry="8" fill="#2B2118" stroke="' + TINTA + '" stroke-width="2"/>' +
        '</g>' +
        '<g class="pierna pierna-der">' +
        '<path d="M130 296 L132 334" stroke="#F0C8A0" stroke-width="13" stroke-linecap="round" fill="none"/>' +
        '<ellipse cx="132" cy="340" rx="16" ry="8" fill="#2B2118" stroke="' + TINTA + '" stroke-width="2"/>' +
        '</g>';

    const falda = sentada
      ? '<path d="M72 178 Q110 164 148 178 L156 252 Q110 268 64 252 Z" fill="#3A3340" stroke="' + TINTA + '" stroke-width="3" stroke-linejoin="round"/>'
      : '<path d="M72 178 Q110 164 148 178 L160 296 Q110 314 60 296 Z" fill="#3A3340" stroke="' + TINTA + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M62 292 Q110 308 158 292" fill="none" stroke="#57455F" stroke-width="6"/>';

    return (
      '<svg viewBox="0 0 220 360" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      piernas +
      falda +
      '<path d="M94 166 L110 188 L126 166 L117 156 L103 156 Z" fill="#F5EFE0" stroke="' + TINTA + '" stroke-width="2"/>' +
      '<circle cx="110" cy="206" r="3" fill="#E9DCC0"/>' +
      '<circle cx="110" cy="226" r="3" fill="#E9DCC0"/>' +
      '<g class="brazo brazo-izq">' +
      '<path d="M70 178 Q52 214 50 248" stroke="#3A3340" stroke-width="17" stroke-linecap="round" fill="none"/>' +
      '<path d="M50 248 L46 276" stroke="#F0C8A0" stroke-width="11" stroke-linecap="round" fill="none"/>' +
      '<circle cx="46" cy="282" r="9" fill="#F0C8A0" stroke="' + TINTA + '" stroke-width="2"/>' +
      '<g class="prop-bolso">' +
      '<path d="M32 286 Q46 264 60 286" fill="none" stroke="#6B4A2F" stroke-width="4"/>' +
      '<rect x="24" y="284" width="46" height="38" rx="8" fill="#8A5A33" stroke="#5D3B1E" stroke-width="2.5"/>' +
      '<rect x="24" y="284" width="46" height="15" rx="7" fill="#75502F"/>' +
      '<circle cx="47" cy="304" r="3.5" fill="#D9A21B" stroke="#5D3B1E" stroke-width="1.5"/>' +
      '</g>' +
      '</g>' +
      '<g class="brazo brazo-der">' +
      '<path d="M150 178 Q168 214 170 248" stroke="#3A3340" stroke-width="17" stroke-linecap="round" fill="none"/>' +
      '<path d="M170 248 L176 276" stroke="#F0C8A0" stroke-width="11" stroke-linecap="round" fill="none"/>' +
      '<circle cx="178" cy="282" r="9" fill="#F0C8A0" stroke="' + TINTA + '" stroke-width="2"/>' +
      '</g>' +
      '<g class="cabeza">' +
      '<rect x="100" y="146" width="20" height="26" rx="6" fill="#F0C8A0"/>' +
      '<circle cx="57" cy="110" r="9" fill="#F3CFA8" stroke="' + TINTA + '" stroke-width="2"/>' +
      '<circle cx="163" cy="110" r="9" fill="#F3CFA8" stroke="' + TINTA + '" stroke-width="2"/>' +
      '<ellipse cx="110" cy="104" rx="54" ry="58" fill="#F3CFA8" stroke="' + TINTA + '" stroke-width="3"/>' +
      '<path d="M56 96 Q58 38 110 34 Q162 38 164 96 Q150 58 110 56 Q70 58 56 96 Z" fill="#EDE6D6" stroke="' + TINTA + '" stroke-width="2.5"/>' +
      '<circle cx="110" cy="27" r="16" fill="#F5F0E6" stroke="' + TINTA + '" stroke-width="2.5"/>' +
      '<path d="M100 22 Q110 14 120 24" fill="none" stroke="#C9BFA8" stroke-width="2.5"/>' +
      '<path d="M70 102 Q82 94 94 100" fill="none" stroke="' + TINTA + '" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M126 100 Q138 94 150 102" fill="none" stroke="' + TINTA + '" stroke-width="4" stroke-linecap="round"/>' +
      ojo(84, 'ojo ojo-izq') +
      ojo(136, 'ojo ojo-der') +
      '<path d="M110 122 Q114 134 106 138" fill="none" stroke="' + TINTA + '" stroke-width="2.5" stroke-linecap="round"/>' +
      bocaTriplete() +
      '</g>' +
      '</svg>'
    );
  }

  function warren({ gafas = true, corbata = '#8C2F39', traje = '#6B7078', trajeOscuro = '#565B63' } = {}) {
    const gafasSvg = gafas
      ? '<g class="gafas">' +
        '<circle cx="86" cy="118" r="16" fill="rgba(255,255,255,0.12)" stroke="' + TINTA + '" stroke-width="3.5"/>' +
        '<circle cx="134" cy="118" r="16" fill="rgba(255,255,255,0.12)" stroke="' + TINTA + '" stroke-width="3.5"/>' +
        '<path d="M102 116 L118 116" stroke="' + TINTA + '" stroke-width="3.5" stroke-linecap="round"/>' +
        '<path d="M70 114 L58 110" stroke="' + TINTA + '" stroke-width="3.5" stroke-linecap="round"/>' +
        '<path d="M150 114 L162 110" stroke="' + TINTA + '" stroke-width="3.5" stroke-linecap="round"/>' +
        '</g>'
      : '';
    return (
      '<svg viewBox="0 0 220 360" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<g class="pierna pierna-izq">' +
      '<path d="M78 250 L80 336" stroke="' + trajeOscuro + '" stroke-width="21" stroke-linecap="round" fill="none"/>' +
      '<ellipse cx="88" cy="342" rx="17" ry="8" fill="#241A12" stroke="' + TINTA + '" stroke-width="2"/>' +
      '</g>' +
      '<g class="pierna pierna-der">' +
      '<path d="M132 250 L134 336" stroke="' + trajeOscuro + '" stroke-width="21" stroke-linecap="round" fill="none"/>' +
      '<ellipse cx="142" cy="342" rx="17" ry="8" fill="#241A12" stroke="' + TINTA + '" stroke-width="2"/>' +
      '</g>' +
      '<path d="M64 156 Q110 140 156 156 L162 256 Q110 268 58 256 Z" fill="' + traje + '" stroke="' + TINTA + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M110 146 L156 156 L162 256 Q136 264 110 260 Z" fill="#000000" opacity="0.14"/>' +
      '<polygon points="96,154 124,154 110,202" fill="#F7F2E4"/>' +
      '<path d="M110 160 L102 168 L107 208 L110 216 L113 208 L118 168 Z" fill="' + corbata + '" stroke="' + TINTA + '" stroke-width="2"/>' +
      '<g class="brazo brazo-izq">' +
      '<path d="M66 170 Q48 212 48 250" stroke="' + traje + '" stroke-width="17" stroke-linecap="round" fill="none"/>' +
      '<path d="M48 250 L46 278" stroke="' + trajeOscuro + '" stroke-width="12" stroke-linecap="round" fill="none"/>' +
      '<circle cx="46" cy="284" r="9" fill="#EBC49C" stroke="' + TINTA + '" stroke-width="2"/>' +
      '</g>' +
      '<g class="brazo brazo-der">' +
      '<path d="M154 170 Q172 212 172 250" stroke="' + trajeOscuro + '" stroke-width="17" stroke-linecap="round" fill="none"/>' +
      '<path d="M172 250 L176 278" stroke="' + trajeOscuro + '" stroke-width="12" stroke-linecap="round" fill="none"/>' +
      '<circle cx="178" cy="284" r="9" fill="#EBC49C" stroke="' + TINTA + '" stroke-width="2"/>' +
      '</g>' +
      '<g class="cabeza">' +
      '<rect x="100" y="146" width="20" height="26" rx="6" fill="#EBC49C"/>' +
      '<circle cx="59" cy="112" r="9" fill="#EBC49C" stroke="' + TINTA + '" stroke-width="2"/>' +
      '<circle cx="161" cy="112" r="9" fill="#EBC49C" stroke="' + TINTA + '" stroke-width="2"/>' +
      '<ellipse cx="110" cy="104" rx="52" ry="56" fill="#EBC49C" stroke="' + TINTA + '" stroke-width="3"/>' +
      '<path d="M58 94 Q62 40 112 38 Q144 40 154 64 Q160 80 158 94 Q130 60 98 62 Q66 64 58 94 Z" fill="#B9BDC4" stroke="' + TINTA + '" stroke-width="2.5"/>' +
      '<path d="M96 44 Q92 56 94 68" fill="none" stroke="#8B9098" stroke-width="2.5"/>' +
      '<path d="M70 104 Q84 96 98 102" fill="none" stroke="#3A3F46" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M122 102 Q136 96 150 104" fill="none" stroke="#3A3F46" stroke-width="5" stroke-linecap="round"/>' +
      ojo(86, 'ojo ojo-izq') +
      ojo(134, 'ojo ojo-der') +
      gafasSvg +
      '<path d="M110 122 Q114 134 106 138" fill="none" stroke="' + TINTA + '" stroke-width="2.5" stroke-linecap="round"/>' +
      bocaTriplete() +
      '</g>' +
      '</svg>'
    );
  }

  function secundario(colorTraje = '#7A6A58') {
    return warren({ gafas: false, corbata: '#3A3340', traje: colorTraje, trajeOscuro: '#5D5148' });
  }

  global.PERSONAJES_ROSE = { rose, warren, secundario };
})(window);
