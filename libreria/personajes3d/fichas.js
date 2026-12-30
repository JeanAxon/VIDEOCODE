// Las fichas del elenco. Un personaje nuevo es una línea: parte de otro y dice solo lo que cambia. Ver GUIA.md.
// Medidas del cuerpo en unidades propias (al crearlo se lleva a su estatura). torso: [medio ancho, altura].
const PIEL = '#df9670';
const FICHAS = {
  nino: {
    piel: PIEL, pelo: '#3a2114', R: 0.4, cara: { ancho: 1.02, alto: 1.05, fondo: 0.95, afina: 0.20, menton: 0, barba: 0 }, ojo: { x: 0.158, y: 0, r: 0.128 }, nariz: { r: 0.046, y: -0.098, ex: 1.08, ey: 0.86, ez: 0.9 }, ceja: 1, bocaY: -0.245,
    iris: { ext: '#1f6f86', med: '#5fc0c4', int: '#d49a4a', anillo: '#d9954e' }, dosPupilas: true,
    hombro: [0.185, 0.505, 0], cuello: 0.60, cabezaY: 0.98, brazo: [0.265, 0.27], pierna: [0.40, 0.46], cadera: 0.12, tobillo: 0.075, mano: 1.22,
    torso: [[0, -0.05], [0.2, -0.045], [0.25, 0.0], [0.262, 0.05], [0.246, 0.18], [0.226, 0.34], [0.213, 0.45], [0.175, 0.545], [0.11, 0.6], [0.08, 0.615]], hondo: 0.8,
    rBrazo: [0.05, 0.047, 0.041, 0.034], rManga: [0.078, 0.088, 0.092], rPierna: [0.066, 0.06, 0.05], rMuslo: [0.112, 0.105, 0.094], rCuello: 0.078,
  },
  papa: {
    piel: '#d98f69', pelo: '#2f1b11', R: 0.4, cara: { ancho: 0.98, alto: 1.16, fondo: 0.95, afina: 0.11, menton: 1, barba: 1 }, ojo: { x: 0.142, y: 0.012, r: 0.104 }, nariz: { r: 0.056, y: -0.105, ex: 1.0, ey: 1.12, ez: 1.12 }, ceja: 1.25, bocaY: -0.262,
    iris: { ext: '#3a1c0c', med: '#8a4e22', int: '#c98a3e', anillo: '#a8642c' }, dosPupilas: false,
    hombro: [0.29, 0.74, 0], cuello: 0.86, cabezaY: 1.27, brazo: [0.42, 0.40], pierna: [0.60, 0.64], cadera: 0.145, tobillo: 0.09, mano: 1.42,
    torso: [[0, -0.05], [0.22, -0.045], [0.275, 0.0], [0.288, 0.08], [0.285, 0.25], [0.30, 0.46], [0.312, 0.62], [0.27, 0.755], [0.15, 0.845], [0.10, 0.87]], hondo: 0.76,
    rBrazo: [0.066, 0.063, 0.055, 0.046], rManga: [0.098, 0.096, 0.086, 0.078, 0.076], rPierna: [0.106, 0.094, 0.082], rMuslo: [0.135, 0.126, 0.110], rCuello: 0.105,
  },
};
FICHAS.medico = { ...FICHAS.papa, piel: '#c98863', pelo: '#54402f', cara: { ...FICHAS.papa.cara, barba: 0, menton: 0.6 } };

FICHAS.otra = { ...FICHAS.papa, piel: '#c07c55', pelo: '#cfc8bf', rizos: true, cara: { ...FICHAS.papa.cara, barba: 0, menton: 0.35 }, ojo: { x: 0.150, y: 0.006, r: 0.116 }, ceja: 0.72, iris: { ext: '#4d565d', med: '#a9b3b8', int: '#c9c2a8', anillo: '#8f979b' }, dosPupilas: true, falsa: true };

// Adultos de este video: cabeza más chica que en los niños, ojos menores y cuello visible.
FICHAS.el = { ...FICHAS.papa, piel: '#c98a63', pelo: '#1c1210', rizos: true, esc: 0.8, cabezaY: 1.26, cara: { ancho: 0.95, alto: 1.16, fondo: 0.95, afina: 0.08, menton: 1, barba: 1.5 }, ojo: { x: 0.138, y: 0.012, r: 0.090 }, nariz: { r: 0.052, y: -0.098, ex: 1.02, ey: 0.82, ez: 1.05 }, nar: '#c98a63', ceja: 1.2,
  iris: { ext: '#1c0e08', med: '#4a2a16', int: '#7a4a26', anillo: '#5c3519' } };
FICHAS.ella = { ...FICHAS.papa, piel: '#b87650', pelo: '#2a1512', melena: true, pestanas: true, esc: 0.77, cabezaY: 1.17, cuello: 0.80, cara: { ancho: 0.93, alto: 1.09, fondo: 0.95, afina: 0.27, menton: 0.45, barba: 0 }, ojo: { x: 0.142, y: 0.004, r: 0.102 }, nariz: { r: 0.041, y: -0.10, ex: 0.98, ey: 0.80, ez: 1.0 }, nar: '#b87650', labio: '#9c2338', ceja: 0.74, bocaY: -0.25,
  iris: { ext: '#1c0e08', med: '#5a3216', int: '#8a5528', anillo: '#6a3d1c' },
  hombro: [0.225, 0.675, 0], brazo: [0.385, 0.365], pierna: [0.58, 0.62], cadera: 0.12, mano: 1.2, hondo: 0.76,
  torso: [[0, -0.05], [0.2, -0.045], [0.25, 0.0], [0.252, 0.06], [0.200, 0.25], [0.222, 0.42], [0.245, 0.54], [0.215, 0.68], [0.13, 0.765], [0.085, 0.79]],
  rBrazo: [0.054, 0.050, 0.043, 0.035], rManga: [0.075, 0.074, 0.070, 0.061, 0.057], rPierna: [0.080, 0.072, 0.052], rMuslo: [0.115, 0.102, 0.084], rCuello: 0.074 };

// La familia de esta historia. `escala` mantiene la proporción real de estaturas (novio 1,63 · hija 1,60 · hermano 1,79).
FICHAS.novio = { ...FICHAS.el, rizos: false, piel: '#d39a72', nar: '#d39a72', pelo: '#2b1812', bigote: true, cara: { ancho: 0.97, alto: 1.10, fondo: 0.95, afina: 0.12, menton: 0.7, barba: 0 }, ojo: { x: 0.142, y: 0.008, r: 0.098 }, ceja: 1.05 };
FICHAS.hermano = { ...FICHAS.el, piel: '#bd7f58', nar: '#bd7f58', cabezaY: 1.34, cuello: 0.865, cara: { ancho: 0.92, alto: 1.2, fondo: 0.95, afina: 0.08, menton: 1, barba: 0.5 } };
FICHAS.hija = { ...FICHAS.ella, rManga: [0.075, 0.074, 0.070, 0.061, 0.057], /* cinco medidas: lleva manga larga, y con tres la manga salía con NaN */ piel: '#c38660', nar: '#c38660', pelo: '#4a2417', labio: '#b23a48' };
FICHAS.suegra = { ...FICHAS.ella, rManga: [0.082, 0.080, 0.070, 0.062, 0.058], piel: '#bb7d57', nar: '#bb7d57', pelo: '#b9b4bb', ceja: 0.85, melena: false, mono: true, lentes: true, arrugas: true, labio: '#a3283c', cara: { ancho: 0.98, alto: 1.06, fondo: 0.95, afina: 0.14, menton: 0.5, barba: 0 }, nariz: { r: 0.050, y: -0.10, ex: 1.02, ey: 0.85, ez: 1.08 },
  torso: [[0, -0.05], [0.24, -0.045], [0.30, 0.0], [0.305, 0.08], [0.275, 0.25], [0.275, 0.42], [0.275, 0.54], [0.235, 0.68], [0.14, 0.765], [0.09, 0.79]] };
// Suegra: tronco y cabeza algo menores, para que también sentada se vea la más baja de los cuatro.
Object.assign(FICHAS.suegra, { esc: 0.72, cabezaY: 1.085, cuello: 0.745, hombro: [0.215, 0.628, 0], torso: FICHAS.suegra.torso.map(([x, y]) => [x * 0.96, y > 0 ? y * 0.93 : y]) });
/** La misma mujer con ocho años: mismos ojos, lentes, piel y listón morado; trenzas en vez de moño. */
FICHAS.nina = { ...FICHAS.nino, rManga: [0.078, 0.084, 0.076, 0.070, 0.066], rPierna: [0.098, 0.088, 0.076], infantil: true, trenzas: true, lentes: true, dosPupilas: false, piel: '#c08158', nar: '#c08158', pelo: '#2a1512', labio: '#a8473f', ceja: 0.85, iris: FICHAS.ella.iris, cara: { ancho: 1.0, alto: 1.04, fondo: 0.95, afina: 0.20, menton: 0, barba: 0 }, nariz: { r: 0.046, y: -0.10, ex: 1.05, ey: 0.86, ez: 1.0 } };
/** Los nietos que ella se imagina: niños con la cara, la camisa y el bigote del novio. */
FICHAS.nieto = { ...FICHAS.nino, rManga: [0.078, 0.084, 0.076, 0.070, 0.066], rPierna: [0.098, 0.088, 0.076], infantil: true, dosPupilas: false, sinPestanas: true, bigote: true, piel: FICHAS.novio.piel, nar: FICHAS.novio.nar, pelo: FICHAS.novio.pelo, iris: FICHAS.novio.iris, ceja: 1.25 };
// Esta historia: la madre de unos 60 (melena corta entrecana, sin lentes ni moño) y su hijo adulto.
FICHAS.madre = { ...FICHAS.suegra, esc: 0.76, cabezaY: 1.10, mono: false, melena: true, corta: true, lentes: false, piel: '#c98d68', nar: '#c98d68', pelo: '#6f625c', canas: '#a59b94', labio: '#b04a4a', ceja: 0.72, ojo: { x: 0.142, y: 0.004, r: 0.098 } };
FICHAS.oyente = { ...FICHAS.madre, piel: '#a9714c', nar: '#a9714c', pelo: '#33201a', canas: '#5a3b2c', arrugas: false, labio: '#a24a44', ceja: 0.85 }; // quien escucha en el experimento del 04
FICHAS.hijo = { ...FICHAS.novio, bigote: false, piel: '#c98d68', nar: '#c98d68', pelo: '#2a1a14', cara: { ancho: 0.95, alto: 1.14, fondo: 0.95, afina: 0.12, menton: 0.8, barba: 0.7 } };
// El que llama: cara en sombra bajo la capucha (utileria/desconocido.js se la pone). Sin rasgos que señalen a nadie.
FICHAS.desconocido = { ...FICHAS.novio, bigote: false, piel: '#b98a6c', nar: '#b98a6c', pelo: '#1c1512', calvo: true, cara: { ancho: 0.95, alto: 1.14, fondo: 0.95, afina: 0.10, menton: 0.9, barba: 0 } };
// La misma madre otra tarde (06 y 07), con suéter mostaza, y su nieto Carlitos, que solo sale en el retrato.
FICHAS.madreTarde = { ...FICHAS.madre }; FICHAS.carlitos = { ...FICHAS.nieto, bigote: false, piel: '#c98d68', nar: '#c98d68', pelo: '#2a1a14', ceja: 0.9 };
/** Altura natural de suelo a coronilla, sin contar moño ni rizos. */
// Papá, médico y la otra, con la cabeza en la misma proporción que el resto del elenco.
for (const q of ['papa', 'medico', 'otra']) Object.assign(FICHAS[q], { esc: FICHAS.el.esc, cabezaY: FICHAS.el.cabezaY });

FICHAS.suegraRizos = { ...FICHAS.suegra, mono: false, lentes: false, rizos: true, corto: true, aretes: true, pestanas: true, flores: true, mandil: '#2c5a49', piel: '#c58a62', nar: '#c58a62', pelo: '#8d878c', labio: '#b02a35', ceja: 0.95 };
FICHAS.nuera = { ...FICHAS.hija, melena: false, mono: true, cola: true, piel: '#cf9468', nar: '#cf9468', pelo: '#24140f', labio: '#c04a50', ceja: 0.9, rManga: [0.080, 0.078, 0.068, 0.060, 0.056] };
FICHAS.cientifica = { ...FICHAS.hija, melena: false, bob: true, lentes: true, cubrebocas: true, guantes: '#5fa9dc', piel: '#a8704a', nar: '#a8704a', pelo: '#6e3420', labio: '#a83a44', ceja: 0.85, rManga: [0.084, 0.082, 0.074, 0.068, 0.064], cara: { ancho: 0.94, alto: 1.12, fondo: 0.95, afina: 0.20, menton: 0.5, barba: 0 } };
FICHAS.otra = { ...FICHAS.suegraRizos, mandil: null, flores: false, aretes: false, piel: '#c07c55', nar: '#c07c55', pelo: '#cfc8bf', labio: '#a8483f', iris: FICHAS.otra.iris }; // tenía cuerpo y cara de hombre
FICHAS.mama = { ...FICHAS.suegraRizos, mandil: null, pelo: '#5b5358', labio: '#7d3a34', ceja: 1.1 };

// Los cuatro de siempre de la librería.
Object.assign(FICHAS, {
  el: { ...FICHAS.novio, bigote: false, piel: '#c98a63', nar: '#c98a63', pelo: '#241712', cara: { ancho: 0.95, alto: 1.10, fondo: 0.95, afina: 0.08, menton: 1, barba: 0 } },
  ella: { ...FICHAS.ella, pelo: '#33190f', labio: '#a3263c', ropa: 'vestido' },
});
FICHAS.amiga = { ...FICHAS.ella, piel: '#d69a72', nar: '#d69a72', pelo: '#4a2a18', labio: '#a8483f', ropa: 'camisa' };
FICHAS.vecino = { ...FICHAS.el, piel: '#d9a27e', nar: '#d9a27e', pelo: '#77716c', corto: true, complexion: 1.08, cara: { ...FICHAS.el.cara, alto: 1.16, barba: 1 } };
FICHAS.nino.infantil = true; FICHAS.nino.ropa = 'bata'; FICHAS.medico.ropa = 'medico'; FICHAS.medico.guantes = '#4f9fe0'; FICHAS.medico.rasgos = { gorro: '#3f9aa0', peinado: null };
FICHAS.suegra.zapato = 'mocasin'; FICHAS.suegraRizos.zapato = 'mocasin'; FICHAS.nuera.cuelloCorto = true; FICHAS.cientifica.ropa = 'laboratorio'; FICHAS.suegraRizos.ropa = FICHAS.mama.ropa = 'vestido';

FICHAS.valeria = { ...FICHAS.ella, piel: '#b97a55', nar: '#b97a55', pelo: '#130906', labio: '#9c1f33', aretes: true, ropa: 'vestido_noche', rasgos: { peinado: 'larga', aretes: 'largos' } }; // elegante, de gala

/** Color de la prenda de arriba de cada uno (`colores: { ropa }` al crearlo lo cambia). */
const COLOR = { desconocido: '#858a90', madre: '#2f5fa3', hijo: '#d2402f', nina: '#74409a', nieto: '#1f8f7c', novio: '#1f8f7c', hermano: '#c4472f', hija: '#e39a22', suegra: '#74409a', oyente: '#e0a23a', madreTarde: '#c08a1e', carlitos: '#2f9a6c', suegraRizos: '#b5363a', nuera: '#4f86bd', cientifica: '#f3f5f4', mama: '#8a5a4a', el: '#e6dccb', ella: '#b3173f', amiga: '#2f6b6a', valeria: '#004a38', vecino: '#b9822f' };
for (const [q, ropa] of Object.entries(COLOR)) if (FICHAS[q]) FICHAS[q].colores = { ropa };

/** El sexo manda sobre el cuerpo, la cara, las pestañas y los labios; el peinado, nunca. */
const MUJERES = ['ella', 'hija', 'amiga', 'nuera', 'cientifica', 'suegra', 'suegraRizos', 'mama', 'madre', 'madreTarde', 'oyente', 'nina', 'otra', 'valeria']; for (const q in FICHAS) FICHAS[q].sexo = MUJERES.includes(q) ? 'mujer' : 'hombre';
const PAREJA = { hombre: 'mujer', mujer: 'hombre', mayor: 'abuelo', abuelo: 'mayor', nina: 'nino', nino: 'nina' }; const LARGO = /^(melena|larga|media|mono|cola|trenzas)$/;
/** Ficha sin `base`: se deduce de lo que pide. Antes salía siempre un hombre, y con melena parecía una mujer mal hecha. */
const baseDe = (q) => { const r = { ...q, ...q.rasgos }; const s = q.sexo || (r.barba || r.bigote ? 'hombre' : LARGO.test(r.peinado) || r.aretes || r.labio || r.busto || q.pestanas || /^(vestido|vestido_noche|bano_dos_piezas)$/.test(q.ropa) ? 'mujer' : 'hombre'); return s; };
/** Cuerpos de partida para personajes nuevos: { base: 'hombre' | 'mujer' | 'mayor' | 'nina' | 'nino', … }. */
export const CUERPOS = { hombre: 'hijo', mujer: 'hija', mayor: 'suegra', abuelo: 'vecino', nina: 'nina', nino: 'nieto' };
/** Lo de la cara se puede escribir suelto en la ficha, sin meterlo en `rasgos`. */
const DE_LA_CARA = ['forma', 'peinado', 'gorro', 'cubrebocas', 'barba', 'bigote', 'lentes', 'pecas', 'aretes', 'canas', 'labio'];
/** Nombre del elenco o ficha propia → ficha completa. complexion: 0.88 delgado, 1 normal, 1.2 grueso. */
export function resolverFicha(quien, cambios = null) {
  const suya = typeof quien === 'string' ? {} : quien; let base = suya.base || baseDe(suya); const pide = cambios?.sexo ?? suya.sexo; if (pide && !/^(hombre|mujer)$/.test(pide)) throw new Error(`sexo «${pide}»: es 'hombre' o 'mujer'`); if (pide && PAREJA[base] && FICHAS[CUERPOS[base]].sexo !== pide) base = PAREJA[base]; const nombre = typeof quien === 'string' ? quien : CUERPOS[base] || base;
  if (!FICHAS[nombre]) throw new Error(`personaje «${nombre}»: hay ${Object.keys(FICHAS).join(', ')}; o una ficha { base: ${Object.keys(CUERPOS).join(' | ')} }`);
  const B = FICHAS[nombre]; const propia = typeof quien !== 'string'; /* una ficha nueva hereda el cuerpo, no el bigote ni los lentes de quien lo prestó */
  const limpio = propia ? { bigote: false, lentes: false, arrugas: /^(mayor|abuelo)$/.test(base), aretes: false, canas: null, infantil: B.infantil, trenzas: base === 'nina', melena: B.melena, mono: B.mono, corta: false, rizos: false } : {};
  const F = { ...B, ...limpio, ...suya, ...cambios, colores: { ...(propia ? {} : B.colores), ...suya.colores, ...cambios?.colores }, rasgos: { ...(propia ? {} : B.rasgos), ...suya.rasgos, ...cambios?.rasgos } }; if (suya.piel) F.nar = suya.piel;
  for (const k of DE_LA_CARA) { const v = cambios?.[k] ?? suya[k]; if (v !== undefined) F.rasgos[k] = v; }
  F.sexo = B.sexo; const hombre = F.sexo === 'hombre'; if (propia && hombre && !F.infantil && LARGO.test(F.rasgos.peinado) && F.rasgos.barba === undefined) F.rasgos.barba = 1.7; /* hombre de pelo largo: con sombra de barba no se confunde */
  F.musculo = F.infantil ? 0 : lim(cambios?.musculo ?? suya.musculo ?? B.medidas?.musculo ?? (hombre ? 0.3 : 0), 0, 1);
  F.estatura = cambios?.estatura || suya.estatura || (F.infantil ? 1.2 : hombre ? 1.75 : 1.63); // metros
  F.nombre = suya.nombre || nombre; const k = F.complexion || 1;
  if (k !== 1) { const e = (l, p = 1) => l.map((v) => v * (1 + (k - 1) * p)); F.torso = F.torso.map(([x, y]) => [x * (1 + (k - 1) * lim((0.80 * F.cuello - y) / (0.25 * F.cuello), 0.15, 1)), y]); F.rManga = e(F.rManga, 0.7); F.rBrazo = e(F.rBrazo, 0.6); F.rMuslo = e(F.rMuslo, 0.6); F.rPierna = e(F.rPierna, 0.5); }
  // medidas sueltas: 1 es lo normal de su base. Busto y barriga (0 a 1) son volumen hacia delante: molde.js
  const pedida = cambios?.cadera ?? suya.cadera ?? B.medidas?.cadera ?? 1; if (pedida > 0.5) F.cadera = B.cadera; /* dentro, `cadera` es la distancia a cada pierna; en la ficha, cuánto se ensancha */ const med = (v) => lim(v || 1, 0.75, 1.4) - 1; const ca = pedida > 0.5 ? med(pedida) : 0; const suelta = (q) => med(cambios?.[q] ?? suya[q] ?? B.medidas?.[q]); const ci = suelta('cintura'); const es = suelta('espalda'); const ba = lim(F.barriga || 0, 0, 1); const c = F.cuello; const campana = (d, a) => Math.exp(-((d / (a * c)) ** 2));
  if (ca || ci || es || ba) F.torso = F.torso.map(([x, y]) => [x * (1 + ca * campana(y - 0.05 * c, 0.20) + ci * campana(y - 0.31 * c, 0.17) + es * campana(y - 0.72 * c, 0.21) + 0.13 * ba * campana(y - 0.22 * c, 0.24)), y]);
  if (ca) { F.cadera *= 1 + ca * 0.7; F.rMuslo = F.rMuslo.map((v, i) => v * (1 + ca * [0.6, 0.4, 0.15][i])); } if (es) F.hombro = [F.hombro[0] * (1 + es), ...F.hombro.slice(1)];
  return F;
}
const lim = (x, a, b) => Math.max(a, Math.min(b, x));
// Las mujeres adultas del elenco llevan su volumen de serie; las niñas, nunca.
for (const [q, busto, cadera] of [['ella', 0.45, 1.05], ['hija', 0.45, 1.05], ['amiga', 0.45, 1.05], ['valeria', 0.45, 1.05], ['nuera', 0.42, 1.04], ['cientifica', 0.42, 1.04], ['suegra', 0.60, 1.08], ['suegraRizos', 0.65, 1.12], ['mama', 0.60, 1.10], ['madre', 0.55, 1.08], ['madreTarde', 0.55, 1.08], ['oyente', 0.52, 1.10], ['otra', 0.50, 1.08]]) Object.assign(FICHAS[q], { busto, medidas: { cadera, cintura: 0.94 }, rCuello: Math.min(FICHAS[q].rCuello, FICHAS[q].hombro[0] * 0.327) }); /* cuello más fino que el de un hombre, en relación con sus hombros */
// Los hombres adultos: espalda ancha y cintura recta. Los niños no llevan medidas de adulto.
for (const q in FICHAS) if (FICHAS[q].sexo === 'hombre' && !FICHAS[q].infantil) FICHAS[q].medidas = q === 'vecino' ? { espalda: 1.05, musculo: 0.1 } : { espalda: 1.07, cintura: 0.98, cadera: 0.93 };
export { FICHAS };
