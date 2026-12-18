// utileria/tintaPersonajes.js
// Personajes editoriales de "tinta sobre papel" con:
// - Vista dual real: 'perfil' (cabeza con nariz/mentón, ojo único, boca lateral, oreja,
//   torso de perfil, hombros superpuestos y piernas anatómicas) + 'frente' (cámara directa).
// - Cinemática directa (FK) exacta que ancla suelas planas al suelo mediante tobillos
//   articulados sin anular saltos reales (`saltoY`) ni desfasar la respiración (`escalaY` en torso).
// - Ángulos 100 % anatómicos en codos y rodillas (cero hiperextensión hacia atrás).
// - Catálogo completo de 16 expresiones faciales y mezcla determinista sin estado acumulado.

const NS = 'http://www.w3.org/2000/svg';

function svg(tag, atributos = {}) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(atributos)) el.setAttribute(k, String(v));
  return el;
}

function path(d, { relleno = 'none', grosor = 3, color = '#231811', extra = {} } = {}) {
  return svg('path', {
    d,
    fill: relleno,
    stroke: color,
    'stroke-width': grosor,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    ...extra,
  });
}

function elipse(cx, cy, rx, ry, { relleno = 'none', grosor = 3, color = '#231811', extra = {} } = {}) {
  return svg('ellipse', {
    cx,
    cy,
    rx,
    ry,
    fill: relleno,
    stroke: color,
    'stroke-width': grosor,
    ...extra,
  });
}

function lim(v, a, b) {
  const n = Number(v);
  if (!Number.isFinite(n)) return a;
  return Math.max(a, Math.min(b, n));
}

function mezcla(a, b, k) {
  return a + (b - a) * lim(k, 0, 1);
}

function smoothstep(x) {
  const u = lim(x, 0, 1);
  return u * u * (3 - 2 * u);
}

function semillaDesdeTexto(texto = '') {
  let h = 2166136261;
  const s = String(texto);
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}

function calcularParpadeoDeterminista(t, faseSemilla) {
  const periodo = 3.7;
  const ciclo = (((t + faseSemilla * periodo) % periodo) + periodo) % periodo;
  if (ciclo < 0.15) return Math.sin((ciclo / 0.15) * Math.PI);
  const idx = Math.floor((t + faseSemilla * periodo) / periodo);
  if (idx % 3 === 1 && ciclo >= 0.24 && ciclo < 0.37) {
    return Math.sin(((ciclo - 0.24) / 0.13) * Math.PI);
  }
  return 0;
}

function oscurecerHex(hex, factor = 0.86) {
  const limpio = String(hex || '').replace('#', '');
  if (limpio.length !== 6) return '#d9cfb8';
  const r = Math.max(0, Math.min(255, Math.round(parseInt(limpio.slice(0, 2), 16) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(parseInt(limpio.slice(2, 4), 16) * factor)));
  const b = Math.max(0, Math.min(255, Math.round(parseInt(limpio.slice(4, 6), 16) * factor)));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

const ROPA = '#fff8ea';
const PIEL = '#f7d5b0';
const PIEL_SOMBRA = '#e7ba8c';
const TINTA = '#231811';
const TINTA_SUAVE = '#5e4936';
const ACENTO = '#d14b2a';
const ACENTO_AZUL = '#2f6ea8';
const ORO = '#f0b835';
const RUBOR = '#e56f59';

// ---------------------------------------------------------------------------
// Catálogo completo de 16 expresiones faciales (paridad 1:1 con EXPRESIONES_3D)
// ---------------------------------------------------------------------------

export const EXPRESIONES_TINTA = Object.freeze({
  neutral: Object.freeze({
    cejaIzq: { y: 0, ang: 0 },
    cejaDer: { y: 0, ang: 0 },
    ojoApertura: 1.0,
    parpadoSup: 0.06,
    parpadoInf: 0.0,
    pupilaEscala: 1.0,
    boca: 'neutral',
    rubor: 0.12,
    extra: null,
  }),
  feliz: Object.freeze({
    cejaIzq: { y: -2.6, ang: -6 },
    cejaDer: { y: -2.6, ang: 6 },
    ojoApertura: 0.94,
    parpadoSup: 0.0,
    parpadoInf: 0.26,
    pupilaEscala: 1.08,
    boca: 'sonrisa',
    rubor: 0.36,
    extra: null,
  }),
  risa: Object.freeze({
    cejaIzq: { y: -3.8, ang: -10 },
    cejaDer: { y: -3.8, ang: 10 },
    ojoApertura: 0.16,
    parpadoSup: 0.0,
    parpadoInf: 0.75,
    pupilaEscala: 1.05,
    boca: 'carcajada',
    rubor: 0.48,
    extra: 'arcos_risa',
  }),
  orgulloso: Object.freeze({
    cejaIzq: { y: -2.8, ang: -7 },
    cejaDer: { y: -2.8, ang: 7 },
    ojoApertura: 0.66,
    parpadoSup: 0.3,
    parpadoInf: 0.2,
    pupilaEscala: 0.96,
    boca: 'sonrisa_ancha',
    rubor: 0.28,
    extra: 'brillo',
  }),
  malvado: Object.freeze({
    cejaIzq: { y: 2.6, ang: 22 },
    cejaDer: { y: 2.6, ang: -22 },
    ojoApertura: 0.76,
    parpadoSup: 0.38,
    parpadoInf: 0.14,
    pupilaEscala: 0.82,
    boca: 'malvada',
    rubor: 0.06,
    extra: 'sombra_ojos',
  }),
  smug: Object.freeze({
    cejaIzq: { y: -3.2, ang: -10 },
    cejaDer: { y: 1.6, ang: -8 },
    ojoApertura: 0.7,
    parpadoSup: 0.36,
    parpadoInf: 0.14,
    pupilaEscala: 0.94,
    boca: 'ladina',
    rubor: 0.18,
    extra: null,
  }),
  esfuerzo: Object.freeze({
    cejaIzq: { y: 2.4, ang: 18 },
    cejaDer: { y: 2.4, ang: -18 },
    ojoApertura: 0.34,
    parpadoSup: 0.42,
    parpadoInf: 0.42,
    pupilaEscala: 0.9,
    boca: 'apretada',
    rubor: 0.42,
    extra: 'sudor',
  }),
  panico: Object.freeze({
    cejaIzq: { y: -4.8, ang: -20 },
    cejaDer: { y: -4.8, ang: 20 },
    ojoApertura: 1.24,
    parpadoSup: 0.0,
    parpadoInf: 0.0,
    pupilaEscala: 0.56,
    boca: 'grito_zigzag',
    rubor: 0.04,
    extra: 'sudor_doble',
  }),
  sorpresa: Object.freeze({
    cejaIzq: { y: -5.0, ang: -8 },
    cejaDer: { y: -5.0, ang: 8 },
    ojoApertura: 1.2,
    parpadoSup: 0.0,
    parpadoInf: 0.0,
    pupilaEscala: 0.76,
    boca: 'o_sorpresa',
    rubor: 0.18,
    extra: null,
  }),
  triste: Object.freeze({
    cejaIzq: { y: -1.4, ang: -20 },
    cejaDer: { y: -1.4, ang: 20 },
    ojoApertura: 0.86,
    parpadoSup: 0.24,
    parpadoInf: 0.16,
    pupilaEscala: 1.12,
    boca: 'triste',
    rubor: 0.14,
    extra: 'lagrima',
  }),
  decepcion: Object.freeze({
    cejaIzq: { y: 1.2, ang: -10 },
    cejaDer: { y: 1.2, ang: 10 },
    ojoApertura: 0.58,
    parpadoSup: 0.46,
    parpadoInf: 0.06,
    pupilaEscala: 0.94,
    boca: 'decepcion',
    rubor: 0.08,
    extra: null,
  }),
  confundido: Object.freeze({
    cejaIzq: { y: -3.4, ang: -12 },
    cejaDer: { y: 2.0, ang: -14 },
    ojoApertura: 0.96,
    parpadoSup: 0.1,
    parpadoInf: 0.0,
    pupilaEscala: 0.9,
    boca: 'onda',
    rubor: 0.12,
    extra: null,
  }),
  determinado: Object.freeze({
    cejaIzq: { y: 1.8, ang: 15 },
    cejaDer: { y: 1.8, ang: -15 },
    ojoApertura: 0.84,
    parpadoSup: 0.22,
    parpadoInf: 0.16,
    pupilaEscala: 0.98,
    boca: 'firme',
    rubor: 0.18,
    extra: null,
  }),
  dormido: Object.freeze({
    cejaIzq: { y: 1.2, ang: -4 },
    cejaDer: { y: 1.2, ang: 4 },
    ojoApertura: 0.0,
    parpadoSup: 1.0,
    parpadoInf: 0.0,
    pupilaEscala: 1.0,
    boca: 'dormido',
    rubor: 0.24,
    extra: 'zzz',
  }),
  alivio: Object.freeze({
    cejaIzq: { y: -2.0, ang: -12 },
    cejaDer: { y: -2.0, ang: 12 },
    ojoApertura: 0.2,
    parpadoSup: 0.72,
    parpadoInf: 0.2,
    pupilaEscala: 1.0,
    boca: 'suspiro_feliz',
    rubor: 0.34,
    extra: 'sudor',
  }),
  enojo: Object.freeze({
    cejaIzq: { y: 3.4, ang: 25 },
    cejaDer: { y: 3.4, ang: -25 },
    ojoApertura: 0.8,
    parpadoSup: 0.34,
    parpadoInf: 0.22,
    pupilaEscala: 0.86,
    boca: 'gruno',
    rubor: 0.44,
    extra: 'vena',
  }),
});

export const EXPRESION_POR_ACCION = Object.freeze({
  reposo: 'neutral',
  dePie: 'neutral',
  caminar: 'determinado',
  sentarse: 'neutral',
  acostarse: 'alivio',
  arrodillado: 'triste',
  escribir: 'esfuerzo',
  escribirSentado: 'esfuerzo',
  senalar: 'determinado',
  entregar: 'feliz',
  recibir: 'sorpresa',
  hablar: 'neutral',
  festejar: 'feliz',
  risa: 'risa',
  decepcion: 'decepcion',
  encogido: 'triste',
  erguido: 'orgulloso',
  dormir: 'dormido',
});

// ---------------------------------------------------------------------------
// Medidas anatómicas
// ---------------------------------------------------------------------------

const MEDIDAS = {
  caderaY: 208,
  caderaSepFrente: 11.5,
  caderaSepPerfil: 3.2,
  hombroY: 96,
  hombroXFrente: 23,
  hombroXPerfilTras: 4,
  hombroXPerfilFrente: -2,
  muslo: 44,
  pierna: 40,
  pieAlto: 8,
  sueloLocalY: 300,
};

const idSeguro = (txt) => String(txt || 'pj').replace(/[^a-zA-Z0-9_-]/g, '_');

// ---------------------------------------------------------------------------
// Miembros articulados (piernas con tobillo real, brazos con casquillo de hombro)
// ---------------------------------------------------------------------------

function dibujarPierna(lado, esPosterior = false) {
  const tonoPierna = esPosterior ? '#3f3225' : TINTA;
  const grupo = svg('g', { class: `pierna-${lado}` });

  // Muslo con articulación redondeada arriba
  grupo.appendChild(elipse(0, 0, 7.0, 6.2, { relleno: tonoPierna, grosor: 1.6, color: TINTA }));
  grupo.appendChild(path(
    `M -7 0 L 7 0 L 5.8 ${MEDIDAS.muslo} L -5.8 ${MEDIDAS.muslo} Z`,
    { relleno: tonoPierna, grosor: 2.1, color: TINTA }
  ));

  // Rodilla + pantorrilla
  const rodilla = svg('g', { transform: `translate(0 ${MEDIDAS.muslo})` });
  rodilla.appendChild(elipse(0, 0, 5.6, 5.4, { relleno: tonoPierna, grosor: 1.4, color: TINTA }));
  rodilla.appendChild(path(
    `M -5.4 0 L 5.4 0 L 4.2 ${MEDIDAS.pierna} L -4.2 ${MEDIDAS.pierna} Z`,
    { relleno: tonoPierna, grosor: 2.1, color: TINTA }
  ));
  rodilla.appendChild(path('M -3.0 0 Q 0 2.2 3.0 0', { grosor: 1.1, color: '#6b5a44' }));

  // Tobillo articulado: contiene zapato perfil (+X) y zapato frontal (sutilmente abierto)
  const pie = svg('g', { transform: `translate(0 ${MEDIDAS.pierna})` });
  const zapatoPerfil = svg('g');
  zapatoPerfil.appendChild(path(
    'M -5.5 -1 L 6.5 -1 Q 14.5 1.2 15 6.6 L -6.8 7.4 Q -8.2 3.8 -5.5 -1 Z',
    { relleno: TINTA, grosor: 2.0, color: TINTA }
  ));
  zapatoPerfil.appendChild(path('M -6.2 7.4 L 14.6 6.8', { grosor: 1.5, color: '#8a765c' }));

  const dirFrente = lado === 'izq' ? -1 : 1;
  const zapatoFrente = svg('g', { opacity: 0 });
  zapatoFrente.appendChild(path(
    `M ${-5.5 * dirFrente} -1 L ${6.2 * dirFrente} -1 Q ${12.2 * dirFrente} 1.4 ${12.6 * dirFrente} 6.6 L ${-6.2 * dirFrente} 7.4 Q ${-7.4 * dirFrente} 3.6 ${-5.5 * dirFrente} -1 Z`,
    { relleno: TINTA, grosor: 2.0, color: TINTA }
  ));
  zapatoFrente.appendChild(path(`M ${-5.8 * dirFrente} 7.4 L ${12.2 * dirFrente} 6.8`, { grosor: 1.5, color: '#8a765c' }));

  pie.append(zapatoPerfil, zapatoFrente);
  rodilla.appendChild(pie);
  grupo.appendChild(rodilla);

  return { grupo, rodilla, pie, zapatoPerfil, zapatoFrente };
}

function dibujarBrazo(lado, relleno, esTrasero = false) {
  const colorManga = esTrasero ? oscurecerHex(relleno, 0.88) : relleno;
  const colorPiel = esTrasero ? PIEL_SOMBRA : PIEL;
  const grupo = svg('g', { class: `brazo-${lado}` });

  // Casquillo redondeado de hombro para evitar huecos al levantar el brazo
  grupo.appendChild(elipse(0, 0, 8.6, 8.6, { relleno: colorManga, grosor: 2.5, color: TINTA }));

  // Brazo superior recto con leve curvatura natural
  const dSup = 'M 0 2 L 0 38';
  grupo.appendChild(path(dSup, { grosor: 16.5, color: TINTA }));
  grupo.appendChild(path(dSup, { grosor: 11.4, color: colorManga }));
  // Cubre la línea interna del hombro para fusión limpia
  grupo.appendChild(elipse(0, 1, 5.8, 5.8, { relleno: colorManga, grosor: 0 }));

  // Codo redondeado + antebrazo
  const codo = svg('g', { transform: 'translate(0 38)' });
  const dAnt = 'M 0 0 L 0 34';
  codo.appendChild(path(dAnt, { grosor: 14.0, color: TINTA }));
  codo.appendChild(path(dAnt, { grosor: 9.2, color: colorManga }));
  codo.appendChild(elipse(0, 0, 4.8, 4.8, { relleno: colorManga, grosor: 0 }));

  // Puño dorado y mano cálida con pulgar hacia +X (adelante)
  codo.appendChild(path('M -4.2 28 L 4.2 28', { grosor: 1.6, color: ORO }));
  codo.appendChild(elipse(0.4, 37.5, 5.2, 5.6, { relleno: colorPiel, grosor: 2.2 }));
  codo.appendChild(elipse(4.0, 35.8, 2.2, 3.0, { relleno: colorPiel, grosor: 1.7 }));

  grupo.appendChild(codo);
  return { grupo, codo };
}

// ---------------------------------------------------------------------------
// Peinados, barbas, vestuario y accesorios (FRENTE + PERFIL)
// ---------------------------------------------------------------------------

function dibujarPeloFrente(tipo, cx, cy) {
  const g = svg('g');
  if (tipo === 'corto') {
    g.appendChild(path(
      `M ${cx - 26} ${cy - 7} Q ${cx - 24} ${cy - 31} ${cx} ${cy - 31} Q ${cx + 24} ${cy - 31} ${cx + 26} ${cy - 7} Q ${cx + 15} ${cy - 21} ${cx} ${cy - 19} Q ${cx - 15} ${cy - 21} ${cx - 26} ${cy - 7} Z`,
      { relleno: TINTA, grosor: 2.2 }
    ));
    g.appendChild(path(`M ${cx - 12} ${cy - 24} Q ${cx} ${cy - 28} ${cx + 10} ${cy - 23}`, { grosor: 1.4, color: TINTA_SUAVE }));
  } else if (tipo === 'rizado') {
    g.appendChild(path(
      `M ${cx - 27} ${cy - 5} Q ${cx - 33} ${cy - 35} ${cx} ${cy - 35} Q ${cx + 33} ${cy - 35} ${cx + 27} ${cy - 5} Q ${cx + 20} ${cy - 21} ${cx + 8} ${cy - 17} Q ${cx} ${cy - 31} ${cx - 8} ${cy - 17} Q ${cx - 20} ${cy - 21} ${cx - 27} ${cy - 5} Z`,
      { relleno: TINTA, grosor: 2.2 }
    ));
    for (const [dx, dy, r] of [[-22, cy - 17, 7.5], [22, cy - 17, 7.5], [0, cy - 27, 8.5]]) {
      g.appendChild(elipse(dx, dy, r, r, { relleno: TINTA, grosor: 1.6 }));
    }
  } else if (tipo === 'turbante') {
    g.appendChild(path(
      `M ${cx - 28} ${cy - 10} Q ${cx} ${cy - 45} ${cx + 28} ${cy - 10} Q ${cx} ${cy - 21} ${cx - 28} ${cy - 10} Z`,
      { relleno: ROPA, grosor: 2.6 }
    ));
    g.appendChild(path(`M ${cx - 25} ${cy - 11} Q ${cx} ${cy - 5} ${cx + 25} ${cy - 11}`, { grosor: 2.2 }));
    g.appendChild(elipse(cx + 2, cy - 22, 4, 5, { relleno: ACENTO, grosor: 1.8 }));
  } else if (tipo === 'calvo') {
    g.appendChild(path(`M ${cx - 13} ${cy - 21} Q ${cx - 4} ${cy - 27} ${cx + 6} ${cy - 24}`, { grosor: 1.8, color: TINTA_SUAVE }));
    g.appendChild(path(`M ${cx - 25} ${cy - 4} Q ${cx - 28} ${cy - 12} ${cx - 22} ${cy - 14}`, { grosor: 2.4, color: TINTA_SUAVE }));
    g.appendChild(path(`M ${cx + 25} ${cy - 4} Q ${cx + 28} ${cy - 12} ${cx + 22} ${cy - 14}`, { grosor: 2.4, color: TINTA_SUAVE }));
  } else if (tipo === 'coleta') {
    g.appendChild(path(
      `M ${cx - 26} ${cy - 7} Q ${cx - 24} ${cy - 31} ${cx} ${cy - 31} Q ${cx + 24} ${cy - 31} ${cx + 26} ${cy - 7} Q ${cx + 15} ${cy - 21} ${cx} ${cy - 19} Q ${cx - 15} ${cy - 21} ${cx - 26} ${cy - 7} Z`,
      { relleno: TINTA, grosor: 2.2 }
    ));
    g.appendChild(elipse(cx - 28, cy + 2, 7.5, 10, { relleno: TINTA, grosor: 2 }));
  } else if (tipo === 'rapado') {
    g.appendChild(path(
      `M ${cx - 24} ${cy - 10} Q ${cx} ${cy - 27} ${cx + 24} ${cy - 10} Q ${cx} ${cy - 17} ${cx - 24} ${cy - 10} Z`,
      { relleno: TINTA, grosor: 2 }
    ));
  }
  return g;
}

function dibujarPeloPerfil(tipo, cx, cy) {
  const g = svg('g');
  // Perfil mirando hacia +X: frente en +20, nuca en -24, oreja en (-7, cy+2)
  if (tipo === 'corto') {
    g.appendChild(path(
      `M ${cx - 11} ${cy + 15} Q ${cx - 26} ${cy + 9} ${cx - 25} ${cy - 8} Q ${cx - 24} ${cy - 31} ${cx + 2} ${cy - 31} Q ${cx + 21} ${cy - 30} ${cx + 22} ${cy - 15} Q ${cx + 10} ${cy - 21} ${cx - 2} ${cy - 14} Q ${cx - 9} ${cy - 9} ${cx - 12} ${cy + 4} Z`,
      { relleno: TINTA, grosor: 2.2 }
    ));
    g.appendChild(path(`M ${cx - 16} ${cy - 19} Q ${cx - 2} ${cy - 26} ${cx + 12} ${cy - 22}`, { grosor: 1.4, color: TINTA_SUAVE }));
  } else if (tipo === 'rizado') {
    g.appendChild(path(
      `M ${cx - 14} ${cy + 16} Q ${cx - 32} ${cy + 6} ${cx - 30} ${cy - 14} Q ${cx - 24} ${cy - 36} ${cx + 4} ${cy - 35} Q ${cx + 23} ${cy - 30} ${cx + 22} ${cy - 14} Q ${cx + 8} ${cy - 20} ${cx - 6} ${cy - 10} Q ${cx - 12} ${cy + 2} ${cx - 14} ${cy + 16} Z`,
      { relleno: TINTA, grosor: 2.2 }
    ));
    for (const [dx, dy, r] of [[-23, cy - 12, 8], [-16, cy - 26, 8.5], [2, cy - 29, 8]]) {
      g.appendChild(elipse(dx, dy, r, r, { relleno: TINTA, grosor: 1.5 }));
    }
  } else if (tipo === 'turbante') {
    g.appendChild(path(
      `M ${cx - 26} ${cy - 8} Q ${cx - 14} ${cy - 44} ${cx + 12} ${cy - 36} Q ${cx + 27} ${cy - 26} ${cx + 22} ${cy - 12} Q ${cx} ${cy - 19} ${cx - 26} ${cy - 8} Z`,
      { relleno: ROPA, grosor: 2.5 }
    ));
    g.appendChild(path(`M ${cx - 24} ${cy - 11} Q ${cx + 2} ${cy - 10} ${cx + 21} ${cy - 13}`, { grosor: 2.0 }));
    g.appendChild(elipse(cx + 16, cy - 22, 3.8, 4.8, { relleno: ACENTO, grosor: 1.6 }));
  } else if (tipo === 'calvo') {
    // Corona despejada con fleco lateral noble detrás de la oreja y en la nuca
    g.appendChild(path(`M ${cx - 4} ${cy - 23} Q ${cx + 6} ${cy - 26} ${cx + 13} ${cy - 20}`, { grosor: 1.7, color: TINTA_SUAVE }));
    g.appendChild(path(
      `M ${cx - 11} ${cy + 12} Q ${cx - 25} ${cy + 7} ${cx - 24} ${cy - 7} Q ${cx - 18} ${cy - 10} ${cx - 13} ${cy - 5} Q ${cx - 16} ${cy + 4} ${cx - 11} ${cy + 12} Z`,
      { relleno: TINTA_SUAVE, grosor: 1.8 }
    ));
  } else if (tipo === 'coleta') {
    g.appendChild(path(
      `M ${cx - 11} ${cy + 12} Q ${cx - 25} ${cy + 6} ${cx - 24} ${cy - 10} Q ${cx - 22} ${cy - 31} ${cx + 4} ${cy - 30} Q ${cx + 22} ${cy - 28} ${cx + 21} ${cy - 15} Q ${cx + 8} ${cy - 20} ${cx - 5} ${cy - 12} Q ${cx - 11} ${cy - 2} ${cx - 11} ${cy + 12} Z`,
      { relleno: TINTA, grosor: 2.2 }
    ));
    g.appendChild(path(`M ${cx - 23} ${cy - 2} Q ${cx - 38} ${cy + 4} ${cx - 34} ${cy + 20} Q ${cx - 23} ${cy + 14} ${cx - 22} ${cy + 3} Z`, { relleno: TINTA, grosor: 2.0 }));
  } else if (tipo === 'rapado') {
    g.appendChild(path(
      `M ${cx - 12} ${cy + 10} Q ${cx - 24} ${cy + 2} ${cx - 23} ${cy - 12} Q ${cx - 18} ${cy - 28} ${cx + 6} ${cy - 27} Q ${cx + 20} ${cy - 24} ${cx + 20} ${cy - 16} Q ${cx + 4} ${cy - 18} ${cx - 10} ${cy - 8} Z`,
      { relleno: TINTA, grosor: 2.0 }
    ));
  }
  return g;
}

function dibujarBarbaFrente(tipo, cx, cy) {
  const g = svg('g');
  if (tipo === 'corta') {
    g.appendChild(path(
      `M ${cx - 18} ${cy + 11} Q ${cx - 16} ${cy + 29} ${cx} ${cy + 31} Q ${cx + 16} ${cy + 29} ${cx + 18} ${cy + 11} Q ${cx + 10} ${cy + 22} ${cx} ${cy + 22} Q ${cx - 10} ${cy + 22} ${cx - 18} ${cy + 11} Z`,
      { relleno: TINTA, grosor: 2 }
    ));
  } else if (tipo === 'larga') {
    g.appendChild(path(
      `M ${cx - 18} ${cy + 11} Q ${cx - 16} ${cy + 34} ${cx} ${cy + 39} Q ${cx + 16} ${cy + 34} ${cx + 18} ${cy + 11} Q ${cx + 9} ${cy + 23} ${cx} ${cy + 23} Q ${cx - 9} ${cy + 23} ${cx - 18} ${cy + 11} Z`,
      { relleno: TINTA, grosor: 2 }
    ));
    g.appendChild(path(`M ${cx - 6} ${cy + 25} L ${cx - 4} ${cy + 35} M ${cx + 6} ${cy + 25} L ${cx + 4} ${cy + 35}`, { grosor: 1.3, color: TINTA_SUAVE }));
  } else if (tipo === 'perilla') {
    g.appendChild(path(
      `M ${cx - 7} ${cy + 22} Q ${cx} ${cy + 34} ${cx + 7} ${cy + 22} Q ${cx} ${cy + 26} ${cx - 7} ${cy + 22} Z`,
      { relleno: TINTA, grosor: 2 }
    ));
  }
  return g;
}

function dibujarBarbaPerfil(tipo, cx, cy) {
  const g = svg('g');
  // Sigue la mandíbula desde debajo de la oreja (-5) hasta el mentón (+21) sin tapar la boca (+21, cy+13)
  if (tipo === 'corta') {
    g.appendChild(path(
      `M ${cx - 4} ${cy + 10} Q ${cx - 2} ${cy + 27} ${cx + 14} ${cy + 29} Q ${cx + 23} ${cy + 27} ${cx + 22} ${cy + 17} Q ${cx + 14} ${cy + 20} ${cx + 5} ${cy + 16} Q ${cx} ${cy + 13} ${cx - 4} ${cy + 10} Z`,
      { relleno: TINTA, grosor: 2 }
    ));
  } else if (tipo === 'larga') {
    g.appendChild(path(
      `M ${cx - 5} ${cy + 8} Q ${cx - 3} ${cy + 32} ${cx + 14} ${cy + 40} Q ${cx + 25} ${cy + 35} ${cx + 22} ${cy + 17} Q ${cx + 14} ${cy + 20} ${cx + 5} ${cy + 16} Q ${cx - 1} ${cy + 12} ${cx - 5} ${cy + 8} Z`,
      { relleno: TINTA, grosor: 2 }
    ));
    g.appendChild(path(`M ${cx + 8} ${cy + 23} L ${cx + 10} ${cy + 35} M ${cx + 15} ${cy + 23} L ${cx + 16} ${cy + 34}`, { grosor: 1.3, color: TINTA_SUAVE }));
  } else if (tipo === 'perilla') {
    g.appendChild(path(
      `M ${cx + 12} ${cy + 21} Q ${cx + 18} ${cy + 33} ${cx + 23} ${cy + 21} Z`,
      { relleno: TINTA, grosor: 1.9 }
    ));
  }
  return g;
}

function resolverColorManga(vestuario, tono) {
  if (vestuario === 'manto') return tono === '#dfe7ee' ? '#8eb5d8' : tono;
  return tono || ROPA;
}

function dibujarVestuarioFrente(tipo, tono) {
  const g = svg('g');
  g.appendChild(path('M -25 -99 L -11 -102 L -13 6 L -29 4 Z', {
    relleno: '#231811', grosor: 0, extra: { opacity: 0.085 },
  }));
  if (tipo === 'tunica') {
    g.appendChild(path('M -28 -10 Q 0 -2 28 -10 L 29 3 Q 0 11 -29 3 Z', { relleno: ACENTO_AZUL, grosor: 2.0 }));
    g.appendChild(path('M -28 -9 Q 0 -1 28 -9 M -29 2 Q 0 10 29 2', { grosor: 1.6, color: ORO }));
    g.appendChild(elipse(0, -1, 4.2, 4.2, { relleno: ORO, grosor: 1.6 }));
    g.appendChild(path('M -14 -98 L 0 -85 L 14 -98', { grosor: 2.4, color: ACENTO_AZUL }));
    g.appendChild(path('M -10 -48 L -14 -14 M 12 -46 L 15 -13', { grosor: 1.3, color: TINTA_SUAVE }));
  } else if (tipo === 'manto') {
    const tonoManto = resolverColorManga('manto', tono);
    g.appendChild(path('M -30 -96 Q -40 -42 -33 6 L 33 6 Q 40 -42 30 -96 Q 0 -84 -30 -96 Z', { relleno: tonoManto, grosor: 2.6 }));
    g.appendChild(path('M -33 3 Q 0 10 33 3', { grosor: 3.2, color: ORO }));
    g.appendChild(path('M -14 -98 L 0 -84 L 14 -98', { grosor: 2.6, color: ORO }));
    g.appendChild(elipse(0, -83, 4.5, 4.5, { relleno: ORO, grosor: 1.6 }));
    g.appendChild(path('M -30 -54 Q 0 -44 30 -54', { grosor: 2.0, color: TINTA_SUAVE }));
    g.appendChild(path('M -16 -38 L -18 -2 M 16 -38 L 18 -2', { grosor: 1.4, color: TINTA_SUAVE }));
  } else if (tipo === 'delantal') {
    g.appendChild(path('M -19 -72 L 19 -72 L 22 6 L -22 6 Z', { relleno: '#d9a45b', grosor: 2.4 }));
    g.appendChild(path('M -18 -72 L -25 -95 M 18 -72 L 25 -95', { grosor: 2.2 }));
    g.appendChild(path('M -20 -26 L 20 -26', { grosor: 1.8, color: TINTA_SUAVE }));
    g.appendChild(svg('rect', { x: -11, y: -52, width: 22, height: 15, rx: 2, fill: '#c48b42', stroke: TINTA, 'stroke-width': 1.6 }));
  } else if (tipo === 'traje') {
    g.appendChild(path('M -16 -100 L 0 -70 L 16 -100', { relleno: '#e89d7c', grosor: 2.4 }));
    g.appendChild(path('M -28 -8 Q 0 0 28 -8 L 29 2 Q 0 10 -29 2 Z', { relleno: ACENTO, grosor: 2.0 }));
    g.appendChild(svg('rect', { x: -5, y: -68, width: 10, height: 9, rx: 2, fill: ORO, stroke: TINTA, 'stroke-width': 1.5 }));
  }
  return g;
}

function dibujarVestuarioPerfil(tipo, tono) {
  const g = svg('g');
  // Sombra editorial en la espalda (-X)
  g.appendChild(path('M -19 -96 L -8 -100 L -11 5 L -22 4 Z', {
    relleno: '#231811', grosor: 0, extra: { opacity: 0.09 },
  }));
  if (tipo === 'tunica') {
    g.appendChild(path('M -22 -10 Q 0 -3 22 -10 L 23 3 Q 0 10 -23 3 Z', { relleno: ACENTO_AZUL, grosor: 2.0 }));
    g.appendChild(path('M -22 -9 Q 0 -2 22 -9 M -23 2 Q 0 9 23 2', { grosor: 1.5, color: ORO }));
    g.appendChild(elipse(12, -2, 3.6, 3.6, { relleno: ORO, grosor: 1.4 }));
    g.appendChild(path('M 4 -99 Q 12 -90 18 -86', { grosor: 2.3, color: ACENTO_AZUL }));
    g.appendChild(path('M -8 -50 L -11 -14 M 7 -48 L 10 -14', { grosor: 1.3, color: TINTA_SUAVE }));
  } else if (tipo === 'manto') {
    const tonoManto = resolverColorManga('manto', tono);
    g.appendChild(path('M -21 -96 Q -31 -46 -26 6 L 24 6 Q 29 -44 19 -96 Q 0 -88 -21 -96 Z', { relleno: tonoManto, grosor: 2.6 }));
    g.appendChild(path('M -26 3 Q 0 9 24 3', { grosor: 3.1, color: ORO }));
    g.appendChild(path('M 2 -96 Q 11 -86 19 -84', { grosor: 2.5, color: ORO }));
    g.appendChild(elipse(13, -84, 4.2, 4.2, { relleno: ORO, grosor: 1.5 }));
    g.appendChild(path('M -22 -52 Q 0 -44 22 -50', { grosor: 1.9, color: TINTA_SUAVE }));
    g.appendChild(path('M -12 -38 L -14 -2 M 6 -36 L 8 -2', { grosor: 1.3, color: TINTA_SUAVE }));
  } else if (tipo === 'delantal') {
    // Delantal cubriendo el pecho (+X) con correa atada en la espalda (-X)
    g.appendChild(path('M -2 -74 L 21 -72 L 24 6 L -4 6 Z', { relleno: '#d9a45b', grosor: 2.3 }));
    g.appendChild(path('M 3 -74 L 1 -98', { grosor: 2.2 }));
    g.appendChild(path('M -21 -26 L 22 -26', { grosor: 2.1, color: TINTA }));
    g.appendChild(path('M -21 -26 L -28 -18 M -21 -26 L -27 -29', { grosor: 1.9, color: TINTA_SUAVE }));
    g.appendChild(svg('rect', { x: 4, y: -52, width: 14, height: 14, rx: 2, fill: '#c48b42', stroke: TINTA, 'stroke-width': 1.5 }));
  } else if (tipo === 'traje') {
    g.appendChild(path('M 4 -98 L 19 -72 L 19 -94 Z', { relleno: '#e89d7c', grosor: 2.2 }));
    g.appendChild(path('M -22 -8 Q 0 -1 22 -8 L 23 2 Q 0 9 -23 2 Z', { relleno: ACENTO, grosor: 2.0 }));
  }
  return g;
}

function dibujarAccesorio(tipo, esPerfil = false) {
  const g = svg('g');
  if (tipo === 'sello') {
    if (esPerfil) {
      g.appendChild(path('M 6 -94 L 15 -74', { grosor: 1.6, color: TINTA_SUAVE }));
      g.appendChild(elipse(16, -70, 3.6, 5.0, { relleno: ACENTO, grosor: 1.5 }));
    } else {
      g.appendChild(path('M -10 -88 L 0 -74 L 10 -88', { grosor: 1.6, color: TINTA_SUAVE }));
      g.appendChild(elipse(0, -70, 4, 5.5, { relleno: ACENTO, grosor: 1.6 }));
    }
  } else if (tipo === 'bolso') {
    // Bolsa de cuero ceñida con cinturón (ya no genera recorte claro sobre el manto azul)
    if (esPerfil) {
      g.appendChild(path('M -23 -16 Q 0 -11 23 -16', { grosor: 2.4, color: '#6b4222' }));
      g.appendChild(path('M 7 -15 Q 19 -14 18 -1 Q 17 7 8 6 Q 3 5 4 -8 Z', { relleno: '#9e6232', grosor: 2.0 }));
      g.appendChild(path('M 6 -10 Q 12 -7 17 -10', { grosor: 1.4, color: ORO }));
    } else {
      g.appendChild(path('M -31 -16 Q 0 -10 31 -16', { grosor: 2.4, color: '#6b4222' }));
      g.appendChild(path('M 16 -15 Q 29 -14 28 -1 Q 27 7 18 6 Q 13 5 14 -8 Z', { relleno: '#9e6232', grosor: 2.0 }));
      g.appendChild(path('M 16 -10 Q 22 -7 27 -10', { grosor: 1.4, color: ORO }));
    }
  } else if (tipo === 'martillo') {
    const mx = esPerfil ? -14 : 30;
    g.appendChild(path(`M ${mx} -22 L ${mx} 16`, { grosor: 3.4, color: '#6b4222' }));
    g.appendChild(svg('rect', { x: mx - 7, y: -28, width: 14, height: 9, rx: 2, fill: TINTA }));
  }
  return g;
}

// ---------------------------------------------------------------------------
// Cinemática directa (FK): altura real de piernas sin cancelar `saltoY`
// ---------------------------------------------------------------------------

function calcularYPuntoMasBajoLocal(pose) {
  const rad = Math.PI / 180;
  const cadY = MEDIDAS.caderaY + (pose.caderaY || 0);
  const cadRot = (pose.caderaRot || 0) * rad;

  const yPierna = (mDeg, rDeg) => {
    const a1 = cadRot + mDeg * rad;
    const a2 = a1 + rDeg * rad;
    const rodillaY = cadY + Math.cos(a1) * MEDIDAS.muslo;
    const tobilloY = rodillaY + Math.cos(a2) * MEDIDAS.pierna;
    const suelaY = tobilloY + MEDIDAS.pieAlto;
    return Math.max(rodillaY + 6, suelaY);
  };

  return Math.max(
    yPierna(pose.musloIzq || 0, pose.rodillaIzq || 0),
    yPierna(pose.musloDer || 0, pose.rodillaDer || 0),
  );
}

// ---------------------------------------------------------------------------
// Fábrica principal: crearPersonajeTinta
// ---------------------------------------------------------------------------

export function crearPersonajeTinta(escena, id, {
  escala = 1,
  pelo = 'corto',
  barba = 'ninguna',
  vestuario = 'tunica',
  tono = ROPA,
  accesorios = [],
  complexion = 'media',
  hombros = 'medios',
  orientacion = 'der', // 'izq' | 'frente' | 'der'
  vista = 'auto', // 'auto' | 'perfil' | 'frente'
  expresion = 'neutral',
} = {}) {
  const faseSemilla = semillaDesdeTexto(id);
  const g = svg('g', { class: 'personaje-tinta', 'data-id': id });
  const ancho = complexion === 'fornida' ? 1.12 : complexion === 'delgada' ? 0.93 : 1;
  const anchoHombro = hombros === 'anchos' ? 1.14 : hombros === 'estrechos' ? 0.92 : 1;
  const colorManga = resolverColorManga(vestuario, tono);

  const pivoteEscena = svg('g');
  const cadera = svg('g', { transform: `translate(60 ${MEDIDAS.caderaY}) scale(${ancho} 1)` });

  // Piernas separadas con tobillo articulado
  const pi = dibujarPierna('izq', true);
  const pd = dibujarPierna('der', false);
  const pelvis = elipse(0, -1, 18, 9, { relleno: TINTA, grosor: 2 });

  // Brazos (trasero levemente sombreado para lectura 3D/cómic clara en perfil)
  const bi = dibujarBrazo('izq', colorManga, true);
  const bd = dibujarBrazo('der', colorManga, false);

  // Torso (la respiración `escalaY` se aplica aquí, pivote en cadera, sin despegar pies)
  const torso = svg('g');

  // --- Subgrupo Torso FRENTE ---
  const torsoFrente = svg('g');
  torsoFrente.append(
    path('M -25 -100 Q 0 -110 25 -100 L 29 4 Q 0 11 -29 4 Z', { relleno: tono, grosor: 3 }),
    dibujarVestuarioFrente(vestuario, tono),
  );
  for (const acc of accesorios) torsoFrente.appendChild(dibujarAccesorio(acc, false));

  // --- Subgrupo Torso PERFIL (mirando hacia +X) ---
  const torsoPerfil = svg('g');
  torsoPerfil.append(
    path('M -19 -98 Q 0 -108 18 -96 Q 23 -50 22 4 Q 0 10 -22 4 Q -25 -48 -19 -98 Z', { relleno: tono, grosor: 3 }),
    dibujarVestuarioPerfil(vestuario, tono),
  );
  for (const acc of accesorios) torsoPerfil.appendChild(dibujarAccesorio(acc, true));

  const cuello = path('M -5.5 -100 L -5.5 -114 L 5.5 -114 L 5.5 -100', { relleno: PIEL_SOMBRA, grosor: 2.5 });
  const cabeza = svg('g', { transform: 'translate(0 -104)' });

  const defs = svg('defs');
  cabeza.appendChild(defs);

  function crearOjoExpresivo(dx, dy, sufijo, rx = 5.8, ry = 5.2) {
    const clipId = `clip-ojo-${idSeguro(id)}-${sufijo}`;
    const clip = svg('clipPath', { id: clipId });
    const clipForma = svg('ellipse', { cx: 0, cy: 0, rx, ry });
    clip.appendChild(clipForma);
    defs.appendChild(clip);

    const grupo = svg('g', { transform: `translate(${dx} ${dy})` });
    const abierto = svg('g');
    const interior = svg('g', { 'clip-path': `url(#${clipId})` });
    const blanco = elipse(0, 0, rx, ry, { relleno: '#fffdf6', grosor: 0 });
    const iris = svg('circle', { cx: 0, cy: 0, r: 2.6, fill: TINTA });
    const brillo = svg('circle', { cx: -0.9, cy: -1.0, r: 0.95, fill: '#ffffff' });
    const parpadoSup = svg('polygon', { points: '-8,-8 8,-8 8,-8 -8,-8', fill: PIEL_SOMBRA });
    const lineaParpSup = path('M -6 -6 L 6 -6', { grosor: 2.0, color: TINTA });
    const parpadoInf = svg('rect', { x: -8, y: 6, width: 16, height: 8, fill: PIEL });
    const lineaParpInf = path('M -6 6 L 6 6', { grosor: 1.2, color: TINTA_SUAVE });
    interior.append(blanco, iris, brillo, parpadoSup, lineaParpSup, parpadoInf, lineaParpInf);

    const contorno = elipse(0, 0, rx, ry, { relleno: 'none', grosor: 1.9, color: TINTA });
    const pestana = path(`M ${-rx} -0.6 Q 0 ${-ry - 1.2} ${rx} -0.6`, { grosor: 2.3, color: TINTA });
    abierto.append(interior, contorno, pestana);

    const cerrado = path(`M ${(-rx + 0.3).toFixed(1)} 0 Q 0 3.2 ${(rx - 0.3).toFixed(1)} 0`, { grosor: 2.4, color: TINTA });
    cerrado.setAttribute('opacity', '0');

    grupo.append(abierto, cerrado);
    return {
      grupo, abierto, cerrado, clipForma, blanco, contorno, pestana,
      iris, brillo, parpadoSup, lineaParpSup, parpadoInf, lineaParpInf, rxBase: rx, ryBase: ry,
    };
  }

  // ==================== CABEZA FRENTE ====================
  const cabezaFrente = svg('g');
  const orejaIzq = elipse(-25.5, -24, 4.2, 6.2, { relleno: PIEL_SOMBRA, grosor: 2.2 });
  const orejaDer = elipse(25.5, -24, 4.2, 6.2, { relleno: PIEL, grosor: 2.2 });
  const craneoFrente = elipse(0, -26, 26, 28, { relleno: PIEL, grosor: 3 });
  const capaPeloFrente = dibujarPeloFrente(pelo, 0, -26);
  const capaBarbaFrente = dibujarBarbaFrente(barba, 0, -26);

  const caraFrente = svg('g', { transform: 'translate(0 -26)' });
  const ruborIzq = elipse(-13, 5, 5.5, 3.2, { relleno: RUBOR, grosor: 0, extra: { opacity: 0.14 } });
  const ruborDer = elipse(13, 5, 5.5, 3.2, { relleno: RUBOR, grosor: 0, extra: { opacity: 0.14 } });
  const sombraOjoIzq = elipse(-9.5, -3.5, 7.2, 6.2, { relleno: TINTA, grosor: 0, extra: { opacity: 0 } });
  const sombraOjoDer = elipse(9.5, -3.5, 7.2, 6.2, { relleno: TINTA, grosor: 0, extra: { opacity: 0 } });
  const ojoIzq = crearOjoExpresivo(-9.5, -4, 'izq', 5.8, 5.2);
  const ojoDer = crearOjoExpresivo(9.5, -4, 'der', 5.8, 5.2);
  const narizFrente = path('M 0 -1 Q 2.6 3.5 0.4 5.2', { grosor: 1.8, color: TINTA_SUAVE });

  const cejaIzqGrupo = svg('g', { transform: 'translate(-9.5 -13.5)' });
  cejaIzqGrupo.appendChild(path('M -5.8 0.8 Q -0.5 -2.4 5.8 0.2', { grosor: 2.2, color: TINTA }));
  const cejaDerGrupo = svg('g', { transform: 'translate(9.5 -13.5)' });
  cejaDerGrupo.appendChild(path('M -5.8 0.2 Q 0.5 -2.4 5.8 0.8', { grosor: 2.2, color: TINTA }));

  const bocaGrupoFrente = svg('g', { transform: 'translate(0 11.5)' });
  const bocaRellenoFrente = path('M -5 0 Q 0 2 5 0', { relleno: 'none', grosor: 2.1, color: TINTA });
  const bocaDientesFrente = svg('path', { d: '', fill: '#fffdf6', stroke: 'none' });
  const bocaLenguaFrente = svg('ellipse', { cx: 0, cy: 3.5, rx: 3.4, ry: 1.8, fill: '#d6786a', opacity: 0 });
  bocaGrupoFrente.append(bocaRellenoFrente, bocaDientesFrente, bocaLenguaFrente);

  const crearExtras = (esP) => {
    const capa = svg('g');
    const sudor1 = path(esP ? 'M -2 -18 Q 2 -12 -2 -8 Q -6 -12 -2 -18 Z' : 'M 20 -18 Q 24 -12 20 -8 Q 16 -12 20 -18 Z',
      { relleno: '#b8d7e6', grosor: 1.5, color: TINTA, extra: { opacity: 0 } });
    const sudor2 = path(esP ? 'M -10 -12 Q -7 -7 -10 -4 Q -13 -7 -10 -12 Z' : 'M -20 -14 Q -17 -9 -20 -6 Q -23 -9 -20 -14 Z',
      { relleno: '#b8d7e6', grosor: 1.4, color: TINTA, extra: { opacity: 0 } });
    const lagrima = path(esP ? 'M 14 2 Q 16.5 7 14 10 Q 11.5 7 14 2 Z' : 'M -13 2 Q -10.5 7 -13 10 Q -15.5 7 -13 2 Z',
      { relleno: '#b8d7e6', grosor: 1.3, color: TINTA_SUAVE, extra: { opacity: 0 } });
    const vena = path(esP ? 'M -1 -19 Q 2 -18 2 -22 M 6 -15 Q 3 -16 3 -12' : 'M 14 -19 Q 17 -18 17 -22 M 21 -15 Q 18 -16 18 -12',
      { grosor: 1.9, color: ACENTO, extra: { opacity: 0 } });
    const brillo = path(esP ? 'M 22 -24 L 23.4 -20.4 L 27 -19 L 23.4 -17.6 L 22 -14 L 20.6 -17.6 L 17 -19 L 20.6 -20.4 Z' : 'M 21 -22 L 22.4 -18.4 L 26 -17 L 22.4 -15.6 L 21 -12 L 19.6 -15.6 L 16 -17 L 19.6 -18.4 Z',
      { relleno: '#f2c94c', grosor: 1.3, color: TINTA, extra: { opacity: 0 } });
    const zzz = svg('text', {
      x: esP ? 22 : 17, y: -17, fill: TINTA_SUAVE, 'font-family': '"Georgia", serif',
      'font-size': 11, 'font-weight': 700, opacity: 0,
    });
    zzz.textContent = 'zZ';
    capa.append(sudor1, sudor2, lagrima, vena, brillo, zzz);
    return { capa, sudor1, sudor2, lagrima, vena, brillo, zzz };
  };

  const extrasFrente = crearExtras(false);
  caraFrente.append(
    ruborIzq, ruborDer, sombraOjoIzq, sombraOjoDer,
    ojoIzq.grupo, ojoDer.grupo, narizFrente,
    cejaIzqGrupo, cejaDerGrupo, bocaGrupoFrente, extrasFrente.capa,
  );
  cabezaFrente.append(orejaIzq, orejaDer, craneoFrente, capaBarbaFrente, caraFrente, capaPeloFrente);

  // ==================== CABEZA PERFIL (mirando hacia +X) ====================
  const cabezaPerfil = svg('g');
  // Silueta real de perfil con frente, puente nasal, nariz cómic, labio y mentón
  const craneoPerfil = path(
    'M -7 1 C -21 -2 -25 -16 -24 -29 C -23 -47 -10 -55 4 -54 C 17 -53 23 -44 22 -32 L 29 -22 Q 29 -18 22 -18 L 24 -13 Q 21 -11 23 -8 Q 22 0 13 2 C 5 4 -2 3 -7 1 Z',
    { relleno: PIEL, grosor: 2.9 }
  );
  // Sombra suave bajo la mandíbula y nuca en perfil
  const sombraPerfil = path(
    'M -7 1 C -19 -2 -23 -13 -22 -24 C -19 -14 -13 -6 1 -3 Z',
    { relleno: PIEL_SOMBRA, grosor: 0, extra: { opacity: 0.7 } }
  );
  const orejaPerfil = svg('g');
  orejaPerfil.append(
    elipse(-7.5, -24, 4.4, 6.4, { relleno: PIEL, grosor: 2.2 }),
    path('M -9 -26 Q -5.5 -24 -8 -21', { grosor: 1.4, color: TINTA_SUAVE }),
  );
  const capaBarbaPerfil = dibujarBarbaPerfil(barba, 0, -26);
  const capaPeloPerfil = dibujarPeloPerfil(pelo, 0, -26);

  const caraPerfil = svg('g', { transform: 'translate(0 -26)' });
  const ruborPerfil = elipse(7, 4.5, 5.2, 3.0, { relleno: RUBOR, grosor: 0, extra: { opacity: 0.16 } });
  const sombraOjoPerfil = elipse(12.5, -4, 6.5, 5.8, { relleno: TINTA, grosor: 0, extra: { opacity: 0 } });
  const ojoPerfil = crearOjoExpresivo(12.5, -4.5, 'perfil', 4.9, 5.2);
  const cejaPerfilGrupo = svg('g', { transform: 'translate(12.5 -14)' });
  cejaPerfilGrupo.appendChild(path('M -5.5 0.6 Q 0 -2.4 5.2 0.4', { grosor: 2.2, color: TINTA }));

  const bocaGrupoPerfil = svg('g', { transform: 'translate(21 13)' });
  const bocaRellenoPerfil = path('M 1 0 Q -4 1.5 -8 0', { relleno: 'none', grosor: 2.1, color: TINTA });
  const bocaDientesPerfil = svg('path', { d: '', fill: '#fffdf6', stroke: 'none' });
  const bocaLenguaPerfil = svg('ellipse', { cx: -3.5, cy: 3.0, rx: 2.6, ry: 1.4, fill: '#d6786a', opacity: 0 });
  bocaGrupoPerfil.append(bocaRellenoPerfil, bocaDientesPerfil, bocaLenguaPerfil);

  const extrasPerfil = crearExtras(true);
  caraPerfil.append(
    ruborPerfil, sombraOjoPerfil, ojoPerfil.grupo, cejaPerfilGrupo,
    bocaGrupoPerfil, extrasPerfil.capa,
  );
  cabezaPerfil.append(craneoPerfil, sombraPerfil, capaBarbaPerfil, caraPerfil, capaPeloPerfil, orejaPerfil);

  cabeza.append(cabezaFrente, cabezaPerfil);

  // Orden de apilado en torso: brazo trasero -> torsoFrente/torsoPerfil -> cuello -> cabeza -> brazo delantero
  torso.append(bi.grupo, torsoFrente, torsoPerfil, cuello, cabeza, bd.grupo);
  cadera.append(pi.grupo, pelvis, pd.grupo, torso);
  pivoteEscena.appendChild(cadera);
  g.appendChild(pivoteEscena);
  escena.capaPersonajes.appendChild(g);

  // -------------------------------------------------------------------------
  // Poses 100 % anatómicas diferenciadas para PERFIL vs FRENTE
  // Convención SVG (+X derecha, +Y abajo):
  //   - rotate(-θ) gira hacia +X (adelante en perfil)
  //   - rotate(+θ) gira hacia -X (atrás en perfil)
  // En PERFIL: codoIzq <= 0, codoDer <= 0 (doblan hacia +X); rodillas >= 0 (doblan hacia -X).
  // -------------------------------------------------------------------------

  const BASE = Object.freeze({
    caderaY: 0,
    saltoY: 0,
    caderaRot: 0,
    torsoRot: 0,
    cabezaRot: 0,
    brazoIzq: 8,
    brazoDer: -8,
    codoIzq: -12,
    codoDer: -12,
    musloIzq: 0,
    musloDer: 0,
    rodillaIzq: 0,
    rodillaDer: 0,
    tobilloIzqExtra: 0,
    tobilloDerExtra: 0,
    escalaY: 1,
  });

  function poseObjetivo(accion, t = 0, vistaActual = 'perfil', extra = {}) {
    const esPerfil = vistaActual !== 'frente';
    const p = { ...BASE };
    const tFase = t + faseSemilla * 4.0;
    const resp = Math.sin(tFase * 2.1);
    const respLenta = Math.sin(tFase * 1.15);

    p.torsoRot = respLenta * 1.1;
    p.cabezaRot = Math.sin(tFase * 1.8 - 0.35) * 1.35;
    p.escalaY = 1 + resp * 0.013;

    if (esPerfil) {
      // Reposo natural de perfil: ambos brazos caen relajados y codos ligeramente flexionados hacia adelante (-θ)
      p.brazoIzq = 6 + resp * 1.5;
      p.codoIzq = -14;
      p.brazoDer = -5 - resp * 1.5;
      p.codoDer = -16;
      p.musloIzq = 5;
      p.musloDer = -5;
    } else {
      // Reposo frontal simétrico: codo izq (-θ hacia dentro), codo der (+θ hacia dentro)
      p.brazoIzq = 9 + resp * 1.8;
      p.codoIzq = -10;
      p.brazoDer = -9 - resp * 1.8;
      p.codoDer = 10;
    }

    switch (accion) {
      case 'caminar': {
        const w = t * 6.4;
        const paso = Math.sin(w);
        const faseCos = Math.cos(w);
        p.musloIzq = paso * 26;
        p.musloDer = -paso * 26;
        // Rodillas SIEMPRE doblan hacia atrás (+θ) durante el avance del pie
        p.rodillaIzq = Math.max(0, -faseCos) * 34 + 4;
        p.rodillaDer = Math.max(0, faseCos) * 34 + 4;
        // Balanceo natural del tobillo (talón en apoyo, punta en despegue)
        p.tobilloIzqExtra = faseCos < 0 ? Math.max(-10, faseCos * 12) : Math.min(16, paso * 14);
        p.tobilloDerExtra = faseCos > 0 ? Math.max(-10, -faseCos * 12) : Math.min(16, -paso * 14);
        // Brazos en contrafase con codos SIEMPRE flexionados hacia adelante (-θ) en perfil
        p.brazoIzq = -paso * 24;
        p.brazoDer = paso * 24;
        p.codoIzq = -14 - Math.max(0, paso) * 20;
        p.codoDer = esPerfil ? -14 - Math.max(0, -paso) * 20 : 14 + Math.max(0, -paso) * 16;
        p.saltoY = -Math.abs(faseCos) * 4.2;
        p.torsoRot = 4.2 + paso * 1.4;
        p.cabezaRot = -2.2 + Math.cos(w * 2) * 1.4;
        break;
      }
      case 'sentarse': {
        p.musloIzq = -78;
        p.musloDer = -72;
        p.rodillaIzq = 78;
        p.rodillaDer = 72;
        p.caderaY = 38;
        p.torsoRot = 5 + resp * 1.1;
        p.brazoIzq = -10 + resp * 1.4;
        p.codoIzq = -52;
        p.brazoDer = -16 - resp * 1.4;
        p.codoDer = esPerfil ? -58 : 34;
        break;
      }
      case 'acostarse': {
        p.musloIzq = -84;
        p.musloDer = -80;
        p.rodillaIzq = 12;
        p.rodillaDer = 16;
        p.caderaRot = -8;
        p.caderaY = 74;
        p.torsoRot = 4 + resp * 1.2;
        break;
      }
      case 'arrodillado': {
        p.musloIzq = -56;
        p.musloDer = -42;
        p.rodillaIzq = 108;
        p.rodillaDer = 96;
        p.tobilloIzqExtra = 26;
        p.caderaY = 44;
        p.torsoRot = 14 + resp * 1.6;
        p.cabezaRot = 11 + resp * 1.4;
        p.brazoIzq = -14;
        p.codoIzq = -36;
        p.brazoDer = -24;
        p.codoDer = esPerfil ? -42 : 22;
        break;
      }
      case 'escribirSentado': {
        const trazo = Math.sin(t * 7.4);
        p.musloIzq = -78;
        p.musloDer = -72;
        p.rodillaIzq = 78;
        p.rodillaDer = 72;
        p.caderaY = 38;
        p.torsoRot = 13 + resp * 1.2;
        p.cabezaRot = 10 + trazo * 1.5;
        p.brazoIzq = -26;
        p.codoIzq = -48;
        p.brazoDer = -38 + trazo * 5.2;
        p.codoDer = -46 - trazo * 6.0;
        break;
      }
      case 'escribir': {
        const trazo = Math.sin(t * 7.6);
        p.torsoRot = 11 + resp * 1.2;
        p.cabezaRot = 9 + trazo * 1.4;
        p.brazoIzq = -26;
        p.codoIzq = -48;
        p.brazoDer = -38 + trazo * 5.2;
        p.codoDer = -46 - trazo * 6.0;
        break;
      }
      case 'senalar': {
        const pulso = Math.sin(t * 3.8);
        p.torsoRot = 4 + pulso * 1.4;
        p.cabezaRot = -2.5 + pulso * 1.2;
        p.brazoIzq = 10 + resp * 2;
        p.codoIzq = -26;
        p.brazoDer = -82 + pulso * 4.0;
        p.codoDer = -8 + pulso * 2;
        break;
      }
      case 'entregar': {
        const pulso = Math.sin(t * 2.8);
        p.torsoRot = 5 + pulso * 1.4;
        p.cabezaRot = -2.5 + pulso * 1.1;
        p.brazoIzq = -20;
        p.codoIzq = -32;
        p.brazoDer = -64 + pulso * 4;
        p.codoDer = -16 + pulso * 3;
        break;
      }
      case 'recibir': {
        const pulso = Math.sin(t * 2.6);
        p.torsoRot = 5 + pulso * 1.2;
        p.cabezaRot = 3 + pulso * 1.3;
        p.brazoIzq = -24 + pulso * 3;
        p.brazoDer = -46 - pulso * 3;
        p.codoIzq = -42;
        p.codoDer = -34;
        break;
      }
      case 'hablar': {
        const g1 = Math.sin(t * 4.2 + faseSemilla * 5);
        const g2 = Math.sin(t * 2.9 + faseSemilla * 3 + 1.1);
        p.torsoRot = (esPerfil ? 3 : 0) + g2 * 2.0;
        p.cabezaRot = g1 * 2.8;
        if (esPerfil) {
          p.brazoIzq = -8 + g2 * 7;
          p.codoIzq = -44 - Math.abs(g2) * 12;
          p.brazoDer = -34 - g1 * 12;
          p.codoDer = -52 - Math.abs(g1) * 16;
        } else {
          p.brazoIzq = 18 + g2 * 8;
          p.codoIzq = -48 - Math.abs(g2) * 12;
          p.brazoDer = -28 - g1 * 10;
          p.codoDer = 48 + Math.abs(g1) * 14;
        }
        break;
      }
      case 'festejar': {
        const ritmo = Math.sin(t * 6.8);
        p.saltoY = -Math.max(0, ritmo) * 12;
        p.torsoRot = -3 + Math.sin(t * 3.4) * 3.2;
        p.cabezaRot = -6 + Math.sin(t * 3.4 - 0.3) * 3.8;
        if (esPerfil) {
          p.brazoIzq = -126 - ritmo * 10;
          p.codoIzq = -22;
          p.brazoDer = -146 + ritmo * 12;
          p.codoDer = -16;
        } else {
          p.brazoIzq = 138 - ritmo * 12;
          p.codoIzq = 14;
          p.brazoDer = -142 + ritmo * 12;
          p.codoDer = -14;
        }
        p.escalaY = 1 + (ritmo > 0 ? ritmo * 0.045 : -0.025);
        break;
      }
      case 'risa': {
        const carcajada = Math.sin(t * 12.2);
        p.torsoRot = -6 + carcajada * 2.6;
        p.cabezaRot = -9 + carcajada * 3.8;
        if (esPerfil) {
          p.brazoIzq = -14 + carcajada * 5;
          p.codoIzq = -78;
          p.brazoDer = -24 - carcajada * 6;
          p.codoDer = -86;
        } else {
          p.brazoIzq = 20 + carcajada * 4;
          p.codoIzq = -88;
          p.brazoDer = -20 - carcajada * 4;
          p.codoDer = 88;
        }
        p.escalaY = 1 + carcajada * 0.028;
        break;
      }
      case 'decepcion': {
        p.torsoRot = (esPerfil ? 8 : 4) + resp * 1.3;
        p.cabezaRot = 11 + resp * 1.5;
        if (esPerfil) {
          p.brazoIzq = 4;
          p.codoIzq = -16;
          p.brazoDer = -6;
          p.codoDer = -18;
        } else {
          p.brazoIzq = 14;
          p.codoIzq = -16;
          p.brazoDer = -14;
          p.codoDer = 16;
        }
        p.escalaY = 0.985 + resp * 0.01;
        break;
      }
      case 'encogido': {
        const temblor = Math.sin(t * 4.6) * 1.6;
        p.torsoRot = (esPerfil ? 10 : 5) + resp * 1.3;
        p.cabezaRot = 13 + temblor;
        if (esPerfil) {
          p.brazoIzq = -12 + resp * 3;
          p.codoIzq = -86;
          p.brazoDer = -20 - resp * 3;
          p.codoDer = -94;
        } else {
          p.brazoIzq = 16 + resp * 3;
          p.codoIzq = -92;
          p.brazoDer = -16 - resp * 3;
          p.codoDer = 92;
        }
        p.escalaY = 0.97 + resp * 0.012;
        break;
      }
      case 'erguido': {
        p.torsoRot = -3.5 + resp * 0.9;
        p.cabezaRot = -5 + resp * 1.0;
        if (esPerfil) {
          p.brazoIzq = 8 + resp * 2;
          p.codoIzq = -22;
          p.brazoDer = -10 - resp * 2;
          p.codoDer = -28;
        } else {
          p.brazoIzq = 14 + resp * 2;
          p.codoIzq = -16;
          p.brazoDer = -14 - resp * 2;
          p.codoDer = 16;
        }
        p.escalaY = 1.02 + resp * 0.012;
        break;
      }
      case 'dormir': {
        p.musloIzq = -84;
        p.musloDer = -80;
        p.rodillaIzq = 12;
        p.rodillaDer = 16;
        p.caderaY = 74;
        p.torsoRot = 5 + respLenta * 2;
        p.cabezaRot = 9 + respLenta * 2.5;
        break;
      }
      default:
        break;
    }

    return { ...p, ...extra };
  }

  function mezclarPoses(a, b, k) {
    const f = smoothstep(k);
    const out = {};
    for (const clave of Object.keys(BASE)) {
      const va = a[clave] ?? BASE[clave];
      const vb = b[clave] ?? BASE[clave];
      out[clave] = va + (vb - va) * f;
    }
    return out;
  }

  function mezclarExpresiones(expA, expB, k) {
    const f = smoothstep(k);
    const a = EXPRESIONES_TINTA[expA] || EXPRESIONES_TINTA.neutral;
    const b = EXPRESIONES_TINTA[expB] || EXPRESIONES_TINTA.neutral;
    if (!expA || f >= 0.999) return { ...b, nombre: expB || 'neutral' };
    if (f <= 0.001) return { ...a, nombre: expA };
    return {
      nombre: f >= 0.5 ? (expB || 'neutral') : expA,
      cejaIzq: { y: mezcla(a.cejaIzq.y, b.cejaIzq.y, f), ang: mezcla(a.cejaIzq.ang, b.cejaIzq.ang, f) },
      cejaDer: { y: mezcla(a.cejaDer.y, b.cejaDer.y, f), ang: mezcla(a.cejaDer.ang, b.cejaDer.ang, f) },
      ojoApertura: mezcla(a.ojoApertura, b.ojoApertura, f),
      parpadoSup: mezcla(a.parpadoSup, b.parpadoSup, f),
      parpadoInf: mezcla(a.parpadoInf, b.parpadoInf, f),
      pupilaEscala: mezcla(a.pupilaEscala, b.pupilaEscala, f),
      boca: f >= 0.5 ? b.boca : a.boca,
      rubor: mezcla(a.rubor, b.rubor, f),
      extra: f >= 0.5 ? b.extra : a.extra,
    };
  }

  const estadoVisual = {
    pose: poseObjetivo('reposo', 0, vista === 'frente' || orientacion === 'frente' ? 'frente' : 'perfil'),
    expresion: expresion && EXPRESIONES_TINTA[expresion] ? expresion : 'neutral',
    expresionAnterior: null,
    mezclaExpresion: 1,
    habla: 0,
    miradaX: 0,
    miradaY: 0,
    orientacionActual: orientacion,
    vistaForzada: vista,
    vistaActual: vista === 'frente' || orientacion === 'frente' ? 'frente' : 'perfil',
    t: 0,
    posX: 0,
    yPies: 845,
    anclarPiesFK: true,
    escalaActual: escala,
  };

  function actualizarOjo(ojo, cejaCfg, ladoSigno, cfg, parpadeo, mx, my) {
    const aperturaBase = lim(cfg.ojoApertura * (1 - parpadeo * 0.96), 0, 1.25);
    const esArcoRisa = cfg.extra === 'arcos_risa' && parpadeo < 0.5;
    if (aperturaBase <= 0.17 || esArcoRisa) {
      ojo.abierto.setAttribute('opacity', '0');
      ojo.cerrado.setAttribute('opacity', '1');
      const w = ojo.rxBase - 0.3;
      if (esArcoRisa) {
        ojo.cerrado.setAttribute('d', `M ${-w} 2 Q 0 -4.8 ${w} 2`);
      } else if (cfg.nombre === 'alivio') {
        ojo.cerrado.setAttribute('d', `M ${-w} -0.5 Q 0 3.6 ${w} -0.5`);
      } else {
        ojo.cerrado.setAttribute('d', `M ${-w} 0.4 Q 0 2.6 ${w} 0.4`);
      }
      return;
    }

    ojo.abierto.setAttribute('opacity', '1');
    ojo.cerrado.setAttribute('opacity', '0');

    const ry = ojo.ryBase * Math.min(1.16, Math.max(0.45, aperturaBase));
    const rx = ojo.rxBase * (aperturaBase > 1.1 ? 1.06 : 1.0);
    ojo.clipForma.setAttribute('rx', rx.toFixed(2));
    ojo.clipForma.setAttribute('ry', ry.toFixed(2));
    ojo.blanco.setAttribute('rx', rx.toFixed(2));
    ojo.blanco.setAttribute('ry', ry.toFixed(2));
    ojo.contorno.setAttribute('rx', rx.toFixed(2));
    ojo.contorno.setAttribute('ry', ry.toFixed(2));
    ojo.pestana.setAttribute('d', `M ${(-rx).toFixed(2)} -0.6 Q 0 ${(-ry - 1.2).toFixed(2)} ${rx.toFixed(2)} -0.6`);

    const px = lim(mx, -1, 1) * (rx * 0.42);
    const py = lim(my, -1, 1) * (ry * 0.36);
    const rPupila = 2.6 * lim(cfg.pupilaEscala || 1, 0.5, 1.25);
    ojo.iris.setAttribute('cx', px.toFixed(2));
    ojo.iris.setAttribute('cy', py.toFixed(2));
    ojo.iris.setAttribute('r', rPupila.toFixed(2));
    ojo.brillo.setAttribute('cx', (px - rPupila * 0.32).toFixed(2));
    ojo.brillo.setAttribute('cy', (py - rPupila * 0.36).toFixed(2));
    ojo.brillo.setAttribute('r', Math.max(0.65, rPupila * 0.34).toFixed(2));

    const pSup = lim(cfg.parpadoSup || 0, 0, 0.9);
    if (pSup > 0.02) {
      const yCorte = -ry + ry * 2 * pSup;
      const incl = ((cejaCfg?.ang || 0) * Math.PI) / 180;
      const dy = Math.sin(incl) * 4.0 * ladoSigno;
      ojo.parpadoSup.setAttribute(
        'points',
        `-9,-9 9,-9 9,${(yCorte + dy).toFixed(2)} -9,${(yCorte - dy).toFixed(2)}`
      );
      ojo.parpadoSup.setAttribute('opacity', '1');
      ojo.lineaParpSup.setAttribute(
        'd',
        `M ${(-rx - 0.4).toFixed(1)} ${(yCorte - dy).toFixed(2)} Q 0 ${(yCorte - 0.8).toFixed(2)} ${(rx + 0.4).toFixed(1)} ${(yCorte + dy).toFixed(2)}`
      );
      ojo.lineaParpSup.setAttribute('opacity', '1');
    } else {
      ojo.parpadoSup.setAttribute('opacity', '0');
      ojo.lineaParpSup.setAttribute('opacity', '0');
    }

    const pInf = lim(cfg.parpadoInf || 0, 0, 0.8);
    if (pInf > 0.02) {
      const yInf = ry - ry * 2 * pInf;
      ojo.parpadoInf.setAttribute('y', yInf.toFixed(2));
      ojo.parpadoInf.setAttribute('opacity', '1');
      ojo.lineaParpInf.setAttribute('d', `M ${-rx} ${yInf.toFixed(2)} Q 0 ${(yInf - 1.2).toFixed(2)} ${rx} ${yInf.toFixed(2)}`);
      ojo.lineaParpInf.setAttribute('opacity', '0.75');
    } else {
      ojo.parpadoInf.setAttribute('opacity', '0');
      ojo.lineaParpInf.setAttribute('opacity', '0');
    }
  }

  function aplicarExtras(ext, cfg) {
    ext.sudor1.setAttribute('opacity', cfg.extra === 'sudor' || cfg.extra === 'sudor_doble' ? '0.92' : '0');
    ext.sudor2.setAttribute('opacity', cfg.extra === 'sudor_doble' ? '0.88' : '0');
    ext.lagrima.setAttribute('opacity', cfg.extra === 'lagrima' ? '0.9' : '0');
    ext.vena.setAttribute('opacity', cfg.extra === 'vena' ? '0.92' : '0');
    ext.brillo.setAttribute('opacity', cfg.extra === 'brillo' ? '0.95' : '0');
    ext.zzz.setAttribute('opacity', cfg.extra === 'zzz' ? '0.82' : '0');
  }

  function aplicarExpresionFrente(cfg, parpadeo, habla, mx, my) {
    const opRubor = lim(cfg.rubor || 0, 0, 0.65);
    ruborIzq.setAttribute('opacity', opRubor.toFixed(3));
    ruborDer.setAttribute('opacity', opRubor.toFixed(3));
    const opSombra = cfg.extra === 'sombra_ojos' ? 0.24 : 0;
    sombraOjoIzq.setAttribute('opacity', opSombra.toFixed(3));
    sombraOjoDer.setAttribute('opacity', opSombra.toFixed(3));

    actualizarOjo(ojoIzq, cfg.cejaIzq, -1, cfg, parpadeo, mx, my);
    actualizarOjo(ojoDer, cfg.cejaDer, 1, cfg, parpadeo, mx, my);

    cejaIzqGrupo.setAttribute(
      'transform',
      `translate(-9.5 ${(-13.2 + (cfg.cejaIzq?.y || 0)).toFixed(2)}) rotate(${(cfg.cejaIzq?.ang || 0).toFixed(2)})`
    );
    cejaDerGrupo.setAttribute(
      'transform',
      `translate(9.5 ${(-13.2 + (cfg.cejaDer?.y || 0)).toFixed(2)}) rotate(${(cfg.cejaDer?.ang || 0).toFixed(2)})`
    );

    const nivHabla = lim(habla, 0, 1);
    bocaDientesFrente.setAttribute('d', '');
    bocaLenguaFrente.setAttribute('opacity', '0');

    if (nivHabla > 0.16 && cfg.nombre !== 'dormido') {
      const esPos = ['feliz', 'risa', 'orgulloso', 'alivio', 'smug'].includes(cfg.nombre);
      const esNeg = ['enojo', 'malvado', 'triste', 'decepcion', 'esfuerzo'].includes(cfg.nombre);
      const wB = 5.4 + nivHabla * 3.8;
      const hB = 2.6 + nivHabla * 6.4;
      bocaRellenoFrente.setAttribute('fill', '#4a2026');
      if (esPos) {
        bocaRellenoFrente.setAttribute('d', `M ${-wB} -1.4 Q 0 -0.4 ${wB} -1.4 Q 0 ${hB * 1.45} ${-wB} -1.4 Z`);
      } else if (esNeg) {
        bocaRellenoFrente.setAttribute('d', `M ${-wB} ${hB * 0.45} Q 0 ${-hB * 0.85} ${wB} ${hB * 0.45} Q 0 ${hB * 0.25} ${-wB} ${hB * 0.45} Z`);
      } else {
        bocaRellenoFrente.setAttribute('d', `M ${-wB} 0 Q 0 ${-hB * 0.55} ${wB} 0 Q 0 ${hB * 1.15} ${-wB} 0 Z`);
      }
      if (nivHabla > 0.35) {
        bocaDientesFrente.setAttribute('d', `M ${(-wB * 0.65).toFixed(2)} -0.8 L ${(wB * 0.65).toFixed(2)} -0.8 L ${(wB * 0.52).toFixed(2)} 1.4 L ${(-wB * 0.52).toFixed(2)} 1.4 Z`);
        bocaLenguaFrente.setAttribute('cy', (hB * 0.52).toFixed(2));
        bocaLenguaFrente.setAttribute('opacity', '0.9');
      }
    } else {
      switch (cfg.boca) {
        case 'sonrisa':
          bocaRellenoFrente.setAttribute('fill', 'none');
          bocaRellenoFrente.setAttribute('d', 'M -7 -1 Q 0 5.6 7 -1');
          break;
        case 'sonrisa_ancha':
          bocaRellenoFrente.setAttribute('fill', '#fffdf6');
          bocaRellenoFrente.setAttribute('d', 'M -8.5 -1.8 Q 0 7.2 8.5 -1.8 Z');
          break;
        case 'carcajada':
          bocaRellenoFrente.setAttribute('fill', '#4a2026');
          bocaRellenoFrente.setAttribute('d', 'M -9 -2.2 Q 0 10.5 9 -2.2 Z');
          bocaDientesFrente.setAttribute('d', 'M -6.8 -1.6 L 6.8 -1.6 L 5.8 0.8 L -5.8 0.8 Z');
          bocaLenguaFrente.setAttribute('cy', '3.8');
          bocaLenguaFrente.setAttribute('opacity', '0.92');
          break;
        case 'malvada':
          bocaRellenoFrente.setAttribute('fill', '#fffdf6');
          bocaRellenoFrente.setAttribute('d', 'M -8.5 -1.5 Q 0 6.2 9 -3.2 Q 0 1.8 -8.5 -1.5 Z');
          break;
        case 'ladina':
          bocaRellenoFrente.setAttribute('fill', 'none');
          bocaRellenoFrente.setAttribute('d', 'M -6 1.2 Q 2 2.4 8 -2.6');
          break;
        case 'apretada':
          bocaRellenoFrente.setAttribute('fill', '#fffdf6');
          bocaRellenoFrente.setAttribute('d', 'M -7.5 -2 L 7.5 -2 Q 8.5 0.5 7.5 3 L -7.5 3 Q -8.5 0.5 -7.5 -2 Z');
          break;
        case 'grito_zigzag':
          bocaRellenoFrente.setAttribute('fill', '#4a2026');
          bocaRellenoFrente.setAttribute('d', 'M -7 -4.5 Q 0 -6 7 -4.5 Q 8.5 1 7 6.5 Q 0 8 -7 6.5 Q -8.5 1 -7 -4.5 Z');
          bocaDientesFrente.setAttribute('d', 'M -5.2 -3.6 L 5.2 -3.6 L 4.8 -1.4 L -4.8 -1.4 Z');
          break;
        case 'o_sorpresa':
          bocaRellenoFrente.setAttribute('fill', '#4a2026');
          bocaRellenoFrente.setAttribute('d', 'M -4.2 0.8 A 4.2 5.2 0 1 0 4.2 0.8 A 4.2 5.2 0 1 0 -4.2 0.8 Z');
          break;
        case 'triste':
          bocaRellenoFrente.setAttribute('fill', 'none');
          bocaRellenoFrente.setAttribute('d', 'M -6.8 3.6 Q 0 -3.2 6.8 3.6');
          break;
        case 'decepcion':
          bocaRellenoFrente.setAttribute('fill', 'none');
          bocaRellenoFrente.setAttribute('d', 'M -6.5 1.8 Q 0 0.2 6.8 2.8');
          break;
        case 'onda':
          bocaRellenoFrente.setAttribute('fill', 'none');
          bocaRellenoFrente.setAttribute('d', 'M -7 1 C -3 -2.6 3 4.2 7 0.2');
          break;
        case 'firme':
          bocaRellenoFrente.setAttribute('fill', 'none');
          bocaRellenoFrente.setAttribute('d', 'M -6.2 1.2 L 6.2 0.2');
          break;
        case 'dormido':
          bocaRellenoFrente.setAttribute('fill', '#4a2026');
          bocaRellenoFrente.setAttribute('d', 'M -2.6 1 A 2.6 1.8 0 1 0 2.6 1 A 2.6 1.8 0 1 0 -2.6 1 Z');
          break;
        case 'suspiro_feliz':
          bocaRellenoFrente.setAttribute('fill', 'none');
          bocaRellenoFrente.setAttribute('d', 'M -5.8 0.5 Q 0 4.2 5.8 0.5');
          break;
        case 'gruno':
          bocaRellenoFrente.setAttribute('fill', '#4a2026');
          bocaRellenoFrente.setAttribute('d', 'M -7.5 3 Q 0 -4.2 7.5 3 Z');
          break;
        default:
          bocaRellenoFrente.setAttribute('fill', 'none');
          bocaRellenoFrente.setAttribute('d', 'M -5.2 0.4 Q 0 2.6 5.2 0.4');
          break;
      }
    }
    aplicarExtras(extrasFrente, cfg);
  }

  function aplicarExpresionPerfil(cfg, parpadeo, habla, mx, my) {
    const opRubor = lim(cfg.rubor || 0, 0, 0.65);
    ruborPerfil.setAttribute('opacity', opRubor.toFixed(3));
    sombraOjoPerfil.setAttribute('opacity', (cfg.extra === 'sombra_ojos' ? 0.24 : 0).toFixed(3));

    // En perfil la mirada natural apunta ligeramente hacia adelante (+0.35) + ajuste de mirada
    const mxPerfil = lim(0.32 + mx * 0.55, -0.5, 0.95);
    actualizarOjo(ojoPerfil, cfg.cejaDer, -1, cfg, parpadeo, mxPerfil, my);

    // Ceja única en perfil (en espejo de cejaDer: ángulo positivo baja hacia la nariz +X en enojo)
    const angCejaP = -(cfg.cejaDer?.ang || 0);
    cejaPerfilGrupo.setAttribute(
      'transform',
      `translate(12.5 ${(-13.6 + (cfg.cejaDer?.y || 0)).toFixed(2)}) rotate(${angCejaP.toFixed(2)})`
    );

    // Boca de perfil anclada al borde del labio (x = 0 es el labio exterior, -X entra hacia la mejilla)
    const nivHabla = lim(habla, 0, 1);
    bocaDientesPerfil.setAttribute('d', '');
    bocaLenguaPerfil.setAttribute('opacity', '0');

    if (nivHabla > 0.16 && cfg.nombre !== 'dormido') {
      const hB = 2.4 + nivHabla * 6.0;
      const wB = 6.2 + nivHabla * 3.5;
      bocaRellenoPerfil.setAttribute('fill', '#4a2026');
      bocaRellenoPerfil.setAttribute('d', `M 1.5 ${(-hB * 0.42).toFixed(1)} Q ${(-wB).toFixed(1)} 0.2 1.2 ${(hB * 0.95).toFixed(1)} Q 2.6 ${(hB * 0.25).toFixed(1)} 1.5 ${(-hB * 0.42).toFixed(1)} Z`);
      if (nivHabla > 0.38) {
        bocaDientesPerfil.setAttribute('d', `M 1.2 ${(-hB * 0.34).toFixed(1)} L ${(-wB * 0.55).toFixed(1)} -0.4 L 1.0 0.9 Z`);
        bocaLenguaPerfil.setAttribute('cy', (hB * 0.48).toFixed(1));
        bocaLenguaPerfil.setAttribute('opacity', '0.9');
      }
    } else {
      switch (cfg.boca) {
        case 'sonrisa':
          bocaRellenoPerfil.setAttribute('fill', 'none');
          bocaRellenoPerfil.setAttribute('d', 'M 1.4 0.4 Q -4.2 3.2 -8.6 -1.6');
          break;
        case 'sonrisa_ancha':
          bocaRellenoPerfil.setAttribute('fill', '#fffdf6');
          bocaRellenoPerfil.setAttribute('d', 'M 1.6 -0.8 Q -6.8 -2.2 -9.4 -1.4 Q -4.8 5.2 1.4 2.2 Z');
          break;
        case 'carcajada':
          bocaRellenoPerfil.setAttribute('fill', '#4a2026');
          bocaRellenoPerfil.setAttribute('d', 'M 1.6 -1.4 Q -9.8 -1.2 -9.2 1.2 Q -5.2 8.2 1.4 5.4 Z');
          bocaDientesPerfil.setAttribute('d', 'M 1.2 -1.0 L -7.0 -0.8 L -5.4 1.1 L 1.1 1.0 Z');
          bocaLenguaPerfil.setAttribute('cy', '3.6');
          bocaLenguaPerfil.setAttribute('opacity', '0.92');
          break;
        case 'malvada':
          bocaRellenoPerfil.setAttribute('fill', '#fffdf6');
          bocaRellenoPerfil.setAttribute('d', 'M 1.5 0.6 Q -5.5 3.6 -9.6 -2.6 Q -3.8 0.2 1.5 0.6 Z');
          break;
        case 'ladina':
          bocaRellenoPerfil.setAttribute('fill', 'none');
          bocaRellenoPerfil.setAttribute('d', 'M 1.4 1.2 Q -3.6 1.8 -8.2 -2.2');
          break;
        case 'apretada':
          bocaRellenoPerfil.setAttribute('fill', '#fffdf6');
          bocaRellenoPerfil.setAttribute('d', 'M 1.2 -1.8 L -7.8 -1.4 Q -8.8 0.8 -7.8 2.6 L 1.2 2.4 Z');
          break;
        case 'grito_zigzag':
          bocaRellenoPerfil.setAttribute('fill', '#4a2026');
          bocaRellenoPerfil.setAttribute('d', 'M 1.8 -4.0 Q -8.8 -3.4 -8.2 1.2 Q -7.2 6.8 1.5 5.4 Z');
          bocaDientesPerfil.setAttribute('d', 'M 1.3 -3.2 L -6.0 -2.6 L -5.5 -0.8 L 1.2 -1.0 Z');
          break;
        case 'o_sorpresa':
          bocaRellenoPerfil.setAttribute('fill', '#4a2026');
          bocaRellenoPerfil.setAttribute('d', 'M 1.6 -2.8 A 3.4 4.6 0 1 0 1.6 5.2 A 2.0 4.2 0 1 0 1.6 -2.8 Z');
          break;
        case 'triste':
          bocaRellenoPerfil.setAttribute('fill', 'none');
          bocaRellenoPerfil.setAttribute('d', 'M 1.2 2.2 Q -4.2 -1.4 -8.4 3.4');
          break;
        case 'decepcion':
          bocaRellenoPerfil.setAttribute('fill', 'none');
          bocaRellenoPerfil.setAttribute('d', 'M 1.2 1.4 Q -4.0 0.4 -8.2 2.8');
          break;
        case 'onda':
          bocaRellenoPerfil.setAttribute('fill', 'none');
          bocaRellenoPerfil.setAttribute('d', 'M 1.2 0.8 C -1.8 -1.8 -5.2 3.2 -8.2 0.4');
          break;
        case 'firme':
          bocaRellenoPerfil.setAttribute('fill', 'none');
          bocaRellenoPerfil.setAttribute('d', 'M 1.4 0.8 L -7.6 0.4');
          break;
        case 'dormido':
          bocaRellenoPerfil.setAttribute('fill', '#4a2026');
          bocaRellenoPerfil.setAttribute('d', 'M 1.0 -0.4 A 2.2 1.8 0 1 0 1.0 2.8 A 1.4 1.6 0 1 0 1.0 -0.4 Z');
          break;
        case 'suspiro_feliz':
          bocaRellenoPerfil.setAttribute('fill', 'none');
          bocaRellenoPerfil.setAttribute('d', 'M 1.2 0.6 Q -3.6 3.4 -7.4 0.2');
          break;
        case 'gruno':
          bocaRellenoPerfil.setAttribute('fill', '#4a2026');
          bocaRellenoPerfil.setAttribute('d', 'M 1.4 2.4 Q -5.8 -3.4 -8.2 2.8 Z');
          break;
        default:
          bocaRellenoPerfil.setAttribute('fill', 'none');
          bocaRellenoPerfil.setAttribute('d', 'M 1.4 0.4 Q -3.6 1.8 -7.2 0.2');
          break;
      }
    }
    aplicarExtras(extrasPerfil, cfg);
  }

  function aplicarEstado() {
    const p = estadoVisual.pose;
    const esPerfil = estadoVisual.vistaActual !== 'frente';
    const espejo = esPerfil && estadoVisual.orientacionActual === 'izq' ? -1 : 1;

    // Alterna instantáneamente la geometría frente vs perfil sin destruir nodos
    torsoFrente.style.display = esPerfil ? 'none' : 'inline';
    cabezaFrente.style.display = esPerfil ? 'none' : 'inline';
    torsoPerfil.style.display = esPerfil ? 'inline' : 'none';
    cabezaPerfil.style.display = esPerfil ? 'inline' : 'none';

    pi.zapatoPerfil.setAttribute('opacity', esPerfil ? '1' : '0');
    pd.zapatoPerfil.setAttribute('opacity', esPerfil ? '1' : '0');
    pi.zapatoFrente.setAttribute('opacity', esPerfil ? '0' : '1');
    pd.zapatoFrente.setAttribute('opacity', esPerfil ? '0' : '1');

    // FK exacto sobre piernas (NO cancela `p.saltoY` para conservar saltos y rebotes reales)
    let compensacionSueloY = 0;
    if (estadoVisual.anclarPiesFK) {
      const yMasBajo = calcularYPuntoMasBajoLocal(p);
      compensacionSueloY = MEDIDAS.sueloLocalY - yMasBajo;
    }

    pivoteEscena.setAttribute(
      'transform',
      espejo < 0 ? 'translate(120 0) scale(-1 1)' : ''
    );

    const cadY = MEDIDAS.caderaY + (p.caderaY || 0) + compensacionSueloY + (p.saltoY || 0);
    const escalaAncho = esPerfil ? ancho * 0.94 : ancho;
    cadera.setAttribute(
      'transform',
      `translate(60 ${cadY.toFixed(2)}) scale(${escalaAncho.toFixed(3)} 1) rotate(${(p.caderaRot || 0).toFixed(2)})`
    );

    // La respiración `escalaY` se aplica al torso (pivote en cadera) sin despegar los pies del suelo
    torso.setAttribute(
      'transform',
      `rotate(${(p.torsoRot || 0).toFixed(2)} 0 0) scale(1 ${(p.escalaY || 1).toFixed(4)})`
    );
    cabeza.setAttribute('transform', `translate(0 -104) rotate(${(p.cabezaRot || 0).toFixed(2)})`);

    // Posición de hombros adaptada a perfil vs frente
    const xHombroIzq = esPerfil ? MEDIDAS.hombroXPerfilTras : -MEDIDAS.hombroXFrente * anchoHombro;
    const xHombroDer = esPerfil ? MEDIDAS.hombroXPerfilFrente : MEDIDAS.hombroXFrente * anchoHombro;
    const yHombro = -MEDIDAS.hombroY;

    bi.grupo.setAttribute(
      'transform',
      `translate(${xHombroIzq.toFixed(2)} ${yHombro}) rotate(${(p.brazoIzq || 0).toFixed(2)})`
    );
    bd.grupo.setAttribute(
      'transform',
      `translate(${xHombroDer.toFixed(2)} ${yHombro}) rotate(${(p.brazoDer || 0).toFixed(2)})`
    );
    bi.codo.setAttribute('transform', `translate(0 38) rotate(${(p.codoIzq || 0).toFixed(2)})`);
    bd.codo.setAttribute('transform', `translate(0 38) rotate(${(p.codoDer || 0).toFixed(2)})`);

    // Piernas + tobillos articulados (contrarrotan para pisar plano en el suelo)
    const sepCad = esPerfil ? MEDIDAS.caderaSepPerfil : MEDIDAS.caderaSepFrente;
    const mIzq = p.musloIzq || 0;
    const mDer = p.musloDer || 0;
    const rIzq = p.rodillaIzq || 0;
    const rDer = p.rodillaDer || 0;
    const cRot = p.caderaRot || 0;

    pi.grupo.setAttribute('transform', `translate(${-sepCad} 0) rotate(${mIzq.toFixed(2)})`);
    pd.grupo.setAttribute('transform', `translate(${sepCad} 0) rotate(${mDer.toFixed(2)})`);
    pi.rodilla.setAttribute('transform', `translate(0 ${MEDIDAS.muslo}) rotate(${rIzq.toFixed(2)})`);
    pd.rodilla.setAttribute('transform', `translate(0 ${MEDIDAS.muslo}) rotate(${rDer.toFixed(2)})`);

    const tobIzq = -(cRot + mIzq + rIzq) + (p.tobilloIzqExtra || 0);
    const tobDer = -(cRot + mDer + rDer) + (p.tobilloDerExtra || 0);
    pi.pie.setAttribute('transform', `translate(0 ${MEDIDAS.pierna}) rotate(${tobIzq.toFixed(2)})`);
    pd.pie.setAttribute('transform', `translate(0 ${MEDIDAS.pierna}) rotate(${tobDer.toFixed(2)})`);

    const cfgExp = mezclarExpresiones(
      estadoVisual.expresionAnterior,
      estadoVisual.expresion,
      estadoVisual.mezclaExpresion,
    );
    const parpadeo = cfgExp.nombre === 'dormido'
      ? 1
      : calcularParpadeoDeterminista(estadoVisual.t, faseSemilla);

    const mxLocal = (estadoVisual.miradaX || 0) * espejo;
    if (esPerfil) {
      aplicarExpresionPerfil(cfgExp, parpadeo, estadoVisual.habla, mxLocal, estadoVisual.miradaY || 0);
    } else {
      aplicarExpresionFrente(cfgExp, parpadeo, estadoVisual.habla, mxLocal, estadoVisual.miradaY || 0);
    }
  }

  function resolverVista(orientNueva, vistaNueva, accion) {
    const vForz = vistaNueva && vistaNueva !== 'auto' ? vistaNueva : estadoVisual.vistaForzada;
    if (vForz === 'perfil' || vForz === 'frente') return vForz;
    const orient = orientNueva || estadoVisual.orientacionActual;
    if (accion === 'caminar' || accion === 'escribirSentado' || accion === 'arrodillado') return 'perfil';
    return orient === 'frente' ? 'frente' : 'perfil';
  }

  /**
   * Actualización determinista pura (usa tiempo global continuo si se provee para 0 saltos).
   */
  function actualizar({
    accion = 'reposo',
    accionAnterior = null,
    mezclaAccion = 1,
    t = 0,
    expresion: expNueva = null,
    expresionAnterior = null,
    mezclaExpresion = 1,
    habla = 0,
    mirada = null,
    orientacion: orientNueva = null,
    vista: vistaNueva = null,
    sentado = false,
    anclarPiesFK = true,
  } = {}) {
    const tiempo = Number(t) || 0;
    if (orientNueva === 'izq' || orientNueva === 'der' || orientNueva === 'frente') {
      estadoVisual.orientacionActual = orientNueva;
    }
    const vistaResuelta = resolverVista(estadoVisual.orientacionActual, vistaNueva, accion);
    estadoVisual.vistaActual = vistaResuelta;

    const extraBase = sentado
      ? { musloIzq: -78, musloDer: -72, rodillaIzq: 78, rodillaDer: 72, caderaY: 38, saltoY: 0 }
      : {};
    const poseDest = poseObjetivo(accion, tiempo, vistaResuelta, extraBase);
    const kAccion = lim(Number(mezclaAccion ?? 1), 0, 1);
    const poseFinal =
      accionAnterior && accionAnterior !== accion && kAccion < 0.999
        ? mezclarPoses(poseObjetivo(accionAnterior, tiempo, vistaResuelta, extraBase), poseDest, kAccion)
        : poseDest;

    const expResuelta =
      expNueva && EXPRESIONES_TINTA[expNueva]
        ? expNueva
        : EXPRESION_POR_ACCION[accion] || 'neutral';

    estadoVisual.pose = poseFinal;
    estadoVisual.expresion = expResuelta;
    estadoVisual.expresionAnterior =
      expresionAnterior && EXPRESIONES_TINTA[expresionAnterior] ? expresionAnterior : null;
    estadoVisual.mezclaExpresion = lim(Number(mezclaExpresion ?? 1), 0, 1);
    estadoVisual.habla = lim(Number(habla) || 0, 0, 1);
    estadoVisual.t = tiempo;
    estadoVisual.anclarPiesFK = anclarPiesFK !== false;

    if (mirada && typeof mirada === 'object') {
      estadoVisual.miradaX = lim(Number(mirada.x) || 0, -1, 1);
      estadoVisual.miradaY = lim(Number(mirada.y) || 0, -1, 1);
    }

    aplicarEstado();
  }

  function animar(accion, t = 0) {
    actualizar({ accion, t });
  }

  function ponerPose(pose = {}) {
    estadoVisual.pose = { ...BASE, ...pose };
    aplicarEstado();
  }

  function posicionar(nx, ny, esc = estadoVisual.escalaActual) {
    estadoVisual.posX = nx;
    estadoVisual.escalaActual = esc;
    g.setAttribute('transform', `translate(${(nx - 60 * esc).toFixed(2)} ${ny.toFixed(2)}) scale(${esc.toFixed(4)})`);
  }

  function colocarPies(nx, yPies, esc = estadoVisual.escalaActual) {
    estadoVisual.posX = nx;
    estadoVisual.yPies = yPies;
    estadoVisual.escalaActual = esc;
    posicionar(nx, yPies - MEDIDAS.sueloLocalY * esc, esc);
  }

  function mostrar(visible = true, opacidad = 1) {
    const op = visible ? lim(opacidad, 0, 1) : 0;
    g.style.display = op > 0.002 ? 'inline' : 'none';
    g.setAttribute('opacity', op.toFixed(3));
  }

  function obtenerSaltoY() {
    return (estadoVisual.pose?.saltoY || 0) * estadoVisual.escalaActual;
  }

  function obtenerCajaEscena() {
    const esc = estadoVisual.escalaActual;
    const alto = MEDIDAS.sueloLocalY * esc;
    const anchoAprox = (estadoVisual.vistaActual === 'perfil' ? 76 : 96) * esc * ancho;
    return {
      xMin: estadoVisual.posX - anchoAprox * 0.5,
      xMax: estadoVisual.posX + anchoAprox * 0.5,
      yMin: estadoVisual.yPies - alto,
      yMax: estadoVisual.yPies,
      centroX: estadoVisual.posX,
      centroY: estadoVisual.yPies - alto * 0.52,
      cabezaY: estadoVisual.yPies - alto * 0.82,
    };
  }

  aplicarEstado();

  const personaje = {
    id,
    elemento: g,
    escala,
    actualizar,
    animar,
    ponerPose,
    posicionar,
    colocarPies,
    mostrar,
    obtenerSaltoY,
    obtenerCajaEscena,
    orientar(dir) {
      if (dir === 'izq' || dir === 'der' || dir === 'frente') {
        estadoVisual.orientacionActual = dir;
        estadoVisual.vistaActual = resolverVista(dir, null, 'reposo');
        aplicarEstado();
      }
    },
    mirar(x, y = 0) {
      estadoVisual.miradaX = lim(Number(x) || 0, -1, 1);
      estadoVisual.miradaY = lim(Number(y) || 0, -1, 1);
      aplicarEstado();
    },
    hablar(v) {
      estadoVisual.habla = lim(Number(v) || 0, 0, 1);
      aplicarEstado();
    },
    setExpresion(exp) {
      if (typeof exp === 'string' && EXPRESIONES_TINTA[exp]) {
        estadoVisual.expresion = exp;
      } else if (typeof exp === 'number') {
        estadoVisual.expresion = exp > 0.6 ? 'feliz' : exp < -0.1 ? 'decepcion' : 'neutral';
      }
      aplicarEstado();
    },
  };
  escena.registrarPersonaje(id, personaje);
  return personaje;
}
