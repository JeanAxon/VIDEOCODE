// Plano de la casa, en metros: cuartos, muros, huecos, muebles, sitios donde alguien hace algo y caminos entre ellos.
// Solo datos y cuentas (sin Three.js): lo comprueba `npm run probar:casa`. El frente mira a +z; el suelo está en y = 0.

export const ALTO = 2.6; // del suelo al cielo raso
export const FUERA = 0.2, DENTRO = 0.12; // grosor de muros

/** [x0, z0, x1, z1] de cada cuarto. */
export const CUARTOS = {
  sala: [-5.2, 0, 0, 6], cocina: [-5.2, -6, 0, 0], pasillo: [0, -2.2, 1.25, 2.4],
  dormitorio: [0, 2.4, 5.2, 6], dormitorio2: [0, -6, 5.2, -2.2], bano: [1.25, -2.2, 5.2, 0.4], lavadero: [1.25, 0.4, 5.2, 2.4],
};
export const cuartoEn = (x, z) => Object.keys(CUARTOS).find((k) => { const [a, b, c, d] = CUARTOS[k]; return x >= a && x <= c && z >= b && z <= d; }) || null;

const puerta = (id, en, ancho, bisagra, hacia, alto = 2.08) => ({ tipo: 'puerta', id, en, ancho, y0: 0, y1: alto, bisagra, hacia });
const ventana = (id, en, ancho, y0 = 0.9, y1 = 2.2, cortina = true) => ({ tipo: 'ventana', id, en, ancho, y0, y1, cortina });
const arco = (en, ancho, y1 = 2.25) => ({ tipo: 'arco', en, ancho, y0: 0, y1 });
/** eje 'x': corre a lo largo de x en z = `en`; eje 'z': al revés. bisagra y hacia: -1 o 1 sobre el eje y a través de él. */
export const MUROS = [
  { id: 'frente', eje: 'x', en: 6, de: -5.2, a: 5.2, fuera: 1, huecos: [ventana('sala', -3.35, 1.9), puerta('entrada', -1, 0.95, 1, -1, 2.12), ventana('dormitorio', 2.8, 1.6)] },
  { id: 'atras', eje: 'x', en: -6, de: -5.2, a: 5.2, fuera: -1, huecos: [ventana('cocina', -3.2, 1.3, 1.16, 2.16, false), puerta('patio', -0.75, 0.9, 1, 1), ventana('dormitorio2', 2.6, 1.6)] },
  { id: 'izquierda', eje: 'z', en: -5.2, de: -6, a: 6, fuera: -1, huecos: [ventana('sala_lado', 3.6, 1.5)] },
  { id: 'derecha', eje: 'z', en: 5.2, de: -6, a: 6, fuera: 1, huecos: [ventana('bano', -0.12, 0.6, 1.5, 2.15, false), ventana('lavadero', 1.4, 0.8, 1.35, 2.15, false)] },
  { id: 'sala_cocina', eje: 'x', en: 0, de: -5.2, a: 0, huecos: [arco(-1.5, 2.4)] },
  { id: 'centro', eje: 'z', en: 0, de: -6, a: 6, huecos: [arco(1.1, 1.1, 2.15)] },
  { id: 'dormitorio', eje: 'x', en: 2.4, de: 0, a: 5.2, huecos: [puerta('dormitorio', 0.62, 0.85, -1, 1)] },
  { id: 'dormitorio2', eje: 'x', en: -2.2, de: 0, a: 5.2, huecos: [puerta('dormitorio2', 0.62, 0.85, -1, -1)] },
  { id: 'servicios', eje: 'z', en: 1.25, de: -2.2, a: 2.4, huecos: [puerta('bano', -1.1, 0.8, -1, 1), puerta('lavadero', 1.4, 0.8, 1, 1)] },
  { id: 'bano_lavadero', eje: 'x', en: 0.4, de: 1.25, a: 5.2, huecos: [] },
];

const PI = Math.PI;
/** x, z: centro · giro: hacia dónde mira el frente (0 = +z) · w, d: ancho y fondo · libre: no estorba al andar (alfombras, lámparas). */
export const MUEBLES = {
  sofa: { cuarto: 'sala', x: -3.7, z: 3.75, giro: PI, w: 2.1, d: 0.92 }, sillon: { cuarto: 'sala', x: -4.62, z: 1.95, giro: PI / 2, w: 0.9, d: 0.86 },
  mesaCentro: { cuarto: 'sala', x: -3.35, z: 2.3, giro: 0, w: 1, d: 0.56 }, muebleTv: { cuarto: 'sala', x: -3.95, z: 0.29, giro: 0, w: 1.8, d: 0.42 },
  librero: { cuarto: 'sala', x: -0.23, z: 4.2, giro: -PI / 2, w: 1.2, d: 0.32 }, lamparaPie: { cuarto: 'sala', x: -4.85, z: 4.75, giro: 0, w: 0.36, d: 0.36 }, planta: { cuarto: 'sala', x: -4.75, z: 5.5, giro: 0, w: 0.4, d: 0.4 },
  alfombraSala: { cuarto: 'sala', x: -3.45, z: 2.45, giro: 0, w: 2.7, d: 1.9, libre: true },
  mesa: { cuarto: 'cocina', x: -2.35, z: -2.1, giro: 0, w: 1.45, d: 0.86 },
  silla1: { cuarto: 'cocina', x: -2.72, z: -1.36, giro: PI, w: 0.44, d: 0.46 }, silla2: { cuarto: 'cocina', x: -1.98, z: -1.36, giro: PI, w: 0.44, d: 0.46 },
  silla3: { cuarto: 'cocina', x: -2.72, z: -2.84, giro: 0, w: 0.44, d: 0.46 }, silla4: { cuarto: 'cocina', x: -1.98, z: -2.84, giro: 0, w: 0.44, d: 0.46 },
  encimera: { cuarto: 'cocina', x: -3.66, z: -5.59, giro: 0, w: 2.88, d: 0.62 }, encimeraLado: { cuarto: 'cocina', x: -4.79, z: -3.99, giro: PI / 2, w: 2.58, d: 0.62 },
  refri: { cuarto: 'cocina', x: -1.76, z: -5.53, giro: 0, w: 0.8, d: 0.72 },
  cama: { cuarto: 'dormitorio', x: 4.02, z: 4.2, giro: -PI / 2, w: 1.7, d: 2.12 }, buro1: { cuarto: 'dormitorio', x: 4.86, z: 3.1, giro: -PI / 2, w: 0.44, d: 0.4 }, buro2: { cuarto: 'dormitorio', x: 4.86, z: 5.3, giro: -PI / 2, w: 0.44, d: 0.4 },
  closet: { cuarto: 'dormitorio', x: 2.1, z: 2.76, giro: 0, w: 1.6, d: 0.58 }, tocador: { cuarto: 'dormitorio', x: 0.31, z: 4.9, giro: PI / 2, w: 1.05, d: 0.44 },
  cama2: { cuarto: 'dormitorio2', x: 4.04, z: -5.3, giro: -PI / 2, w: 1.04, d: 2.08 }, buro3: { cuarto: 'dormitorio2', x: 4.86, z: -4.5, giro: -PI / 2, w: 0.44, d: 0.4 },
  escritorio: { cuarto: 'dormitorio2', x: 3.1, z: -2.56, giro: PI, w: 1.2, d: 0.58 }, sillaEstudio: { cuarto: 'dormitorio2', x: 3.1, z: -3.22, giro: 0, w: 0.44, d: 0.46 },
  librero2: { cuarto: 'dormitorio2', x: 0.23, z: -4.4, giro: PI / 2, w: 1, d: 0.32 }, closet2: { cuarto: 'dormitorio2', x: 4.8, z: -3.3, giro: -PI / 2, w: 1.1, d: 0.58 },
  alfombra2: { cuarto: 'dormitorio2', x: 2.1, z: -4.4, giro: 0, w: 1.5, d: 1.5, libre: true },
  ducha: { cuarto: 'bano', x: 4.62, z: -1.4, giro: -PI / 2, w: 1.48, d: 0.98 }, inodoro: { cuarto: 'bano', x: 3.2, z: -1.8, giro: 0, w: 0.4, d: 0.68 }, lavabo: { cuarto: 'bano', x: 3, z: 0.09, giro: PI, w: 0.95, d: 0.5 },
  toallero: { cuarto: 'bano', x: 4.86, z: -0.12, giro: -PI / 2, w: 0.5, d: 0.36 },
  lavadora: { cuarto: 'lavadero', x: 2.75, z: 0.79, giro: 0, w: 0.62, d: 0.62 }, pileta: { cuarto: 'lavadero', x: 3.6, z: 0.76, giro: 0, w: 0.9, d: 0.56 }, canasto: { cuarto: 'lavadero', x: 4.6, z: 0.8, giro: 0, w: 0.46, d: 0.4 },
};

const sentado = (mueble, dx, dz, alto, nodo) => ({ tipo: 'sentarse', mueble, local: [dx, dz], alto, nodo });
const parado = (mueble, dx, dz, nodo, extra = {}) => ({ tipo: 'pararse', mueble, local: [dx, dz], contra: true, nodo, ...extra });
/**
 * Sitios con nombre. local: [x, z] desde el centro del mueble, con su frente hacia +z.
 * sentarse: cadera ya sentada · acostarse: pies · pararse: de frente al mueble (`contra`). agarra: lo que toca la mano (ver AGARRES en casa.js).
 */
export const USOS = {
  sofa: sentado('sofa', 0, 0.12, 0.44, 'sala'), sofa_izquierda: sentado('sofa', 0.62, 0.12, 0.44, 'sala'), sofa_derecha: sentado('sofa', -0.62, 0.12, 0.44, 'sala'), sillon: sentado('sillon', 0, 0.12, 0.44, 'sala'),
  tv: parado('muebleTv', 0.6, 0.45, 'sala', { agarra: 'tv' }), librero: parado('librero', 0, 0.62, 'entrada', { agarra: 'librero' }),
  silla1: sentado('silla1', 0, 0, 0.46, 'comedor'), silla2: sentado('silla2', 0, 0, 0.46, 'comedor'), silla3: sentado('silla3', 0, 0, 0.46, 'cocina'), silla4: sentado('silla4', 0, 0, 0.46, 'cocina'),
  fregadero: parado('encimera', 0.46, 0.54, 'cocina', { agarra: 'aguaCocina' }), encimera: parado('encimera', -0.35, 0.6, 'cocina', { agarra: 'cajon' }), estufa: parado('encimeraLado', 0.04, 0.7, 'cocina', { agarra: 'olla' }), horno: parado('encimeraLado', 0.2, 1.0, 'cocina', { agarra: 'horno' }),
  alacena: parado('encimeraLado', -0.7, 0.7, 'cocina', { agarra: 'alacena' }), refri: parado('refri', 0.42, 1.0, 'cocina', { agarra: 'refri' }),
  inodoro: sentado('inodoro', 0, 0.06, 0.43, 'bano'), lavabo: parado('lavabo', 0, 0.48, 'bano', { agarra: 'aguaLavabo' }), ducha: { tipo: 'pararse', mueble: 'ducha', local: [0.1, -0.05], nodo: 'bano', agarra: 'llaveDucha', dentro: true },
  cama: sentado('cama', -0.62, 0.42, 0.54, 'dormitorio'), cama_acostado: { tipo: 'acostarse', mueble: 'cama', local: [-0.38, 0.86], alto: 0.56, nodo: 'dormitorio' }, cama_acostado2: { tipo: 'acostarse', mueble: 'cama', local: [0.38, 0.86], alto: 0.56, nodo: 'dormitorio' },
  closet: parado('closet', 0, 0.98, 'dormitorio', { agarra: 'closet' }), tocador: parado('tocador', 0, 0.62, 'dormitorio', { agarra: 'tocador' }),
  cama2: sentado('cama2', -0.3, 0.4, 0.5, 'dormitorio2'), cama2_acostado: { tipo: 'acostarse', mueble: 'cama2', local: [0, 0.84], alto: 0.52, nodo: 'dormitorio2' },
  escritorio: sentado('sillaEstudio', 0, 0, 0.46, 'dormitorio2'), closet2: parado('closet2', -0.12, 1.0, 'dormitorio2', { agarra: 'closet2' }), librero2: parado('librero2', 0, 0.6, 'dormitorio2', { agarra: 'librero2' }),
  lavadora: parado('lavadora', 0.1, 0.95, 'lavadero', { agarra: 'lavadora' }), pileta: parado('pileta', -0.1, 0.51, 'lavadero', { agarra: 'aguaPileta' }),
};
/** Al sentarse en la cama se mira hacia el lado, no hacia los pies. */
const MIRA = { cama: PI / 2, cama2: PI / 2 };

const gira = (x, z, a) => [x * Math.cos(a) + z * Math.sin(a), z * Math.cos(a) - x * Math.sin(a)];
export const aCasa = (mueble, x, z) => { const m = MUEBLES[mueble], [a, b] = gira(x, z, m.giro); return [m.x + a, m.z + b]; };
export const SACA = 0.38; // metros que una silla se aparta de la mesa para poder sentarse
/** Sitio en coordenadas de la casa: { tipo, en: [x, z], giro, alto, agarra, nodo }. */
export function sitio(nombre) {
  const u = USOS[nombre]; if (!u) throw new Error(`[casa3d] No hay sitio «${nombre}»: ${Object.keys(USOS).join(', ')}`);
  let [x, z] = u.local; if (MIRA[nombre] !== undefined) { const lado = MUEBLES[u.mueble]; x = lado.w / 2 - 0.2; }
  const giro = MUEBLES[u.mueble].giro + (MIRA[nombre] ?? 0) + (u.contra ? PI : 0) + (u.dentro ? PI : 0);
  return { tipo: u.tipo, en: aCasa(u.mueble, x, z), giro: Math.atan2(Math.sin(giro), Math.cos(giro)), alto: u.alto, agarra: u.agarra, nodo: u.nodo, mueble: u.mueble };
}

/** Por dónde se camina. Cada puerta tiene un punto antes y otro después, para cruzarla de frente. */
export const NODOS = {
  calle: [-1, 10.4], porche: [-1, 6.9], entrada: [-1, 5.1], sala: [-1.75, 2.95], sala_fondo: [-1, 1.3], pasa1: [-0.45, 1.1], pasillo: [0.62, 1.1], pasillo2: [0.62, -1.1],
  puerta_dormitorio: [0.62, 2], dormitorio0: [0.66, 3], dormitorio: [1.9, 3.95], puerta_dormitorio2: [0.62, -1.75], dormitorio20: [0.66, -2.8], dormitorio2: [1.9, -3.95],
  bano0: [1.75, -1.1], bano: [2.45, -0.95], puerta_lavadero: [0.78, 1.36], lavadero0: [1.9, 1.42], lavadero: [2.5, 1.64],
  arco: [-0.95, 0.1], comedor: [-0.85, -0.85], cocina0: [-0.8, -3.3], cocina: [-1.7, -4.05], patio0: [-0.75, -5.2], patio: [-0.75, -7.4],
};
const LAZOS = 'calle-porche porche-entrada entrada-sala entrada-sala_fondo sala-sala_fondo sala_fondo-pasa1 pasa1-pasillo pasillo-pasillo2 pasillo-puerta_dormitorio puerta_dormitorio-dormitorio0 dormitorio0-dormitorio pasillo2-puerta_dormitorio2 puerta_dormitorio2-dormitorio20 dormitorio20-dormitorio2 pasillo2-bano0 bano0-bano pasillo-puerta_lavadero puerta_lavadero-lavadero0 lavadero0-lavadero sala_fondo-arco sala-arco arco-comedor comedor-cocina0 cocina0-cocina cocina0-patio0 cocina-patio0 patio0-patio'.split(' ').map((l) => l.split('-'));
/** Para llegar a algunos sitios hay que rodear algo antes. */
const ACERCA = {
  sofa: [[-2.35, 2.92], [-3.1, 2.92]], sofa_izquierda: [[-2.35, 2.92], [-3.75, 2.92]], sofa_derecha: [[-2.35, 2.95]], sillon: [[-2.2, 1.5], [-3.3, 1.4]], tv: [[-2.4, 1.4]],
  silla2: [[-1.15, -1.36]], silla1: [[-2, -0.38], [-3, -0.4], [-3.42, -0.95]], silla4: [[-1.25, -2.8]], silla3: [[-2.3, -3.85], [-3.1, -3.8], [-3.45, -3.2]],
  fregadero: [[-2.7, -4.4]], estufa: [[-3, -4.2]], horno: [[-2.8, -4.2]], alacena: [[-3, -4.2]], cama: [[2.4, 5.3]], escritorio: [[2.35, -3.3]], ducha: [[3.6, -1]], closet2: [[3.5, -4.1]], pileta: [[3, 1.75]],
};
/** Camino de un sitio o cuarto a otro: { de, por, a, giro1 }, listo para `camina`. Los sitios para sentarse terminan delante del asiento. */
export function ruta(de, a) {
  const punta = (n) => {
    if (NODOS[n]) return { p: NODOS[n], nodo: n, extra: [] };
    const s = sitio(n), k = s.tipo === 'pararse' ? 0 : 0.42, junto = s.tipo === 'acostarse' ? sitio(s.mueble) : s;
    const silla = /^silla\d|^sillaE/.test(s.mueble) ? SACA : 0, k2 = k - silla, p = [junto.en[0] + Math.sin(junto.giro) * k2, junto.en[1] + Math.cos(junto.giro) * k2]; return { p, nodo: s.nodo, extra: ACERCA[s.tipo === 'acostarse' ? s.mueble : n] || [], giro: junto.giro };
  };
  const A = punta(de), B = punta(a), dist = { [A.nodo]: 0 }, antes = {}, falta = new Set(Object.keys(NODOS));
  while (falta.size) { let n = null; for (const k of falta) if (dist[k] !== undefined && (n === null || dist[k] < dist[n])) n = k; if (n === null) break; falta.delete(n);
    for (const [p, q] of LAZOS) { const o = p === n ? q : q === n ? p : null; if (!o) continue; const d = dist[n] + Math.hypot(NODOS[o][0] - NODOS[n][0], NODOS[o][1] - NODOS[n][1]); if (dist[o] === undefined || d < dist[o]) { dist[o] = d; antes[o] = n; } } }
  const nodos = [B.nodo]; while (nodos[0] !== A.nodo) nodos.unshift(antes[nodos[0]]);
  let l = [A.p, ...[...A.extra].reverse(), ...nodos.map((n) => NODOS[n]), ...B.extra, B.p]; l = l.filter((p, i) => !i || Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) > 0.05);
  return { de: l[0], por: l.slice(1, -1), a: l.at(-1), ...(B.giro !== undefined && { giro1: B.giro }), puertas: puertasDe(l) };
}
/** Puertas que cruza un camino, en orden: hay que abrirlas. */
function puertasDe(l) {
  const r = []; for (let i = 1; i < l.length; i += 1) for (const m of MUROS) { const k = m.eje === 'x' ? 1 : 0, a = l[i - 1], b = l[i]; if ((a[k] - m.en) * (b[k] - m.en) >= 0) continue; const f = (m.en - a[k]) / (b[k] - a[k]), s = a[1 - k] + (b[1 - k] - a[1 - k]) * f, h = m.huecos.find((q) => q.tipo === 'puerta' && Math.abs(q.en - s) < q.ancho / 2); if (h && !r.includes(`puerta_${h.id}`)) r.push(`puerta_${h.id}`); }
  return r;
}
