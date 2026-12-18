/**
 * G1.6 y G1.7 — Personajes SVG planos reutilizables (viewBox 0 0 200 300).
 * Estilo: 2–3 tonos planos, sin rostro detallado, grupos .cabeza, .brazo, .prop.
 */
(function (global) {
  'use strict';

  function baseSilueta({ traje, trajeOscuro, corbata = '#EF4444', piel = '#E2A878', extraCabeza = '', extraTorso = '', prop = '' }) {
    return (
      '<svg viewBox="0 0 200 300" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<g class="cuerpo">' +
      '<path d="M52 290 L58 145 Q60 116 100 116 Q140 116 142 145 L148 290 Z" fill="' + traje + '"/>' +
      '<path d="M100 116 Q140 116 142 145 L148 290 L100 290 Z" fill="' + trajeOscuro + '" opacity="0.45"/>' +
      '<polygon points="88,120 112,120 106,190 100,202 94,190" fill="' + corbata + '"/>' +
      extraTorso +
      '</g>' +
      '<g class="brazo">' +
      '<path d="M56 138 Q30 175 38 228 L58 225 Q54 185 70 155 Z" fill="' + traje + '"/>' +
      '<path d="M144 138 Q170 175 162 228 L142 225 Q146 185 130 155 Z" fill="' + trajeOscuro + '"/>' +
      '</g>' +
      '<g class="cabeza">' +
      '<rect x="86" y="96" width="28" height="24" rx="8" fill="' + piel + '"/>' +
      '<circle cx="100" cy="70" r="34" fill="' + piel + '"/>' +
      '<path d="M68 62 Q74 30 104 32 Q132 34 132 62 Q115 48 86 50 Z" fill="#1E293B"/>' +
      extraCabeza +
      '</g>' +
      '<g class="prop">' + prop + '</g>' +
      '</svg>'
    );
  }

  const PERSONAJES = {
    presidente: () =>
      baseSilueta({
        traje: '#1E293B',
        trajeOscuro: '#0F172A',
        corbata: '#38BDF8',
        extraTorso:
          '<polygon points="62,122 82,122 146,246 136,262" fill="#FACC15"/>' +
          '<polygon points="74,122 86,122 144,234 138,244" fill="#38BDF8"/>' +
          '<polygon points="84,122 92,122 142,222 138,228" fill="#EF4444"/>',
      }),
    ministroInterior: () =>
      baseSilueta({
        traje: '#1D4ED8',
        trajeOscuro: '#1E3A8A',
        corbata: '#FACC15',
        extraCabeza: '<path d="M64 46 H136 L128 32 H72 Z" fill="#0F172A"/><rect x="60" y="46" width="80" height="8" rx="3" fill="#FACC15"/>',
        prop: '<path d="M144 176 L174 186 V210 C174 226 159 236 144 240 C129 236 114 226 114 210 V186 Z" fill="#38BDF8" stroke="#F8FAFC" stroke-width="3"/>',
      }),
    ministroSalud: () =>
      baseSilueta({
        traje: '#F8FAFC',
        trajeOscuro: '#CBD5E1',
        corbata: '#EF4444',
        extraTorso: '<rect x="114" y="156" width="22" height="22" rx="4" fill="#EF4444"/><path d="M125 161 v12 M119 167 h12" stroke="#F8FAFC" stroke-width="3"/>',
      }),
    ministroFinanzas: () =>
      baseSilueta({
        traje: '#334155',
        trajeOscuro: '#0F172A',
        corbata: '#22C55E',
        prop: '<rect x="134" y="214" width="52" height="38" rx="6" fill="#FACC15" stroke="#0F172A" stroke-width="3"/><rect x="150" y="204" width="20" height="10" rx="3" stroke="#FACC15" stroke-width="3"/>',
      }),
    directorHospital: () =>
      baseSilueta({
        traje: '#E2E8F0',
        trajeOscuro: '#94A3B8',
        corbata: '#38BDF8',
        extraTorso: '<rect x="66" y="154" width="28" height="36" rx="4" fill="#38BDF8"/><rect x="70" y="160" width="20" height="8" rx="2" fill="#F8FAFC"/>',
        prop: '<circle cx="156" cy="196" r="18" stroke="#FACC15" stroke-width="5" fill="rgba(56,189,248,0.25)"/><path d="M168 208 L184 226" stroke="#FACC15" stroke-width="6" stroke-linecap="round"/>',
      }),
    alcalde: () =>
      baseSilueta({
        traje: '#0284C7',
        trajeOscuro: '#0369A1',
        corbata: '#FACC15',
        prop: '<rect x="138" y="182" width="44" height="58" rx="4" fill="#1E293B" stroke="#FACC15" stroke-width="3"/><path d="M146 196 H174 M146 208 H174 M146 220 H166" stroke="#38BDF8" stroke-width="3"/>',
      }),
    prefecto: () =>
      baseSilueta({
        traje: '#475569',
        trajeOscuro: '#334155',
        corbata: '#22C55E',
        extraCabeza: '<path d="M62 46 Q100 18 138 46 Z" fill="#FACC15"/><rect x="56" y="44" width="88" height="8" rx="4" fill="#EAB308"/>',
      }),
    gobernador: () =>
      baseSilueta({
        traje: '#1E293B',
        trajeOscuro: '#0F172A',
        corbata: '#FACC15',
        extraTorso: '<circle cx="124" cy="154" r="12" fill="#FACC15"/><circle cx="124" cy="154" r="6" fill="#0F172A"/>',
      }),
    juez: () =>
      baseSilueta({
        traje: '#0F172A',
        trajeOscuro: '#020617',
        corbata: '#F8FAFC',
        extraTorso: '<polygon points="84,120 116,120 100,152" fill="#F8FAFC"/>',
        prop: '<rect x="140" y="176" width="38" height="20" rx="4" fill="#EF4444"/><path d="M159 196 V236" stroke="#FACC15" stroke-width="6" stroke-linecap="round"/>',
      }),
    asambleista: () =>
      baseSilueta({
        traje: '#334155',
        trajeOscuro: '#1E293B',
        corbata: '#38BDF8',
        prop: '<rect x="138" y="182" width="40" height="52" rx="4" fill="#F8FAFC"/><path d="M146 196 H170 M146 208 H170 M146 220 H164" stroke="#0F172A" stroke-width="3"/>',
      }),
    ciudadano: (colorCamisa = '#38BDF8') =>
      baseSilueta({
        traje: colorCamisa,
        trajeOscuro: '#0F172A',
        corbata: colorCamisa,
      }),
  };

  global.PERSONAJES = PERSONAJES;
})(window);
