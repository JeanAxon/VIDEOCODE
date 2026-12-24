// Base de los escenarios: luz según la hora, cámara en metros y trazos. Todo es función de sus datos y de `t`.
export const TINTA = '#0B0D18';
export const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mz = (a, b, p) => a + (b - a) * p;
export const n = (v) => (Math.round(v * 10) / 10).toString();
/** Azar repetible 0..1 a partir de números enteros. */
export const azar = (a, b = 0, c = 0) => { let h = (Math.round(a * 97) * 374761393 + Math.round(b * 89) * 668265263 + Math.round(c * 83) * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (v) => '#' + v.map((q) => Math.round(lim(q, 0, 255)).toString(16).padStart(2, '0')).join('');
export const mezcla = (a, b, p) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => mz(v, y[i], p))); };
export const oscuro = (c, p = 0.2) => mezcla(c, '#141636', p);
export const claro = (c, p = 0.2) => mezcla(c, '#FFFFFF', p);
/** Identificador por contenido: dos escenas en la misma página nunca chocan. */
export const idDe = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (Math.imul(h, 31) + s.charCodeAt(i)) | 0; return 'e' + (h >>> 0).toString(36); };
export const def = (hacer) => { const id = idDe(hacer('x')); return { id, url: `url(#${id})`, svg: `<defs>${hacer(id)}</defs>` }; };
export const degradado = (pasos, radial = false) => def((id) => (radial ? `<radialGradient id="${id}">` : `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">`) + pasos.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('') + (radial ? '</radialGradient>' : '</linearGradient>'));

const HORAS = {
  amanecer: { cielo: ['#4C5DB8', '#EE9AA6', '#FFDDA6'], luz: [1, 0.88, 0.86], niebla: '#F3C4B2', luces: 0.2, nube: '#FFE3D6', nubeS: '#D99AA8', astro: 'sol', altoSol: 0.86 },
  dia: { cielo: ['#2C86E2', '#7CC4FA', '#D8F1FF'], luz: [1, 1, 1], niebla: '#CDE7FA', luces: 0, nube: '#FFFFFF', nubeS: '#C3DAF1', astro: 'sol', altoSol: 0.2 },
  atardecer: { cielo: ['#3C2B7C', '#DF566C', '#FFB55F'], luz: [1, 0.77, 0.7], niebla: '#DC8272', luces: 0.45, nube: '#FFB08A', nubeS: '#A8487A', astro: 'sol', altoSol: 0.84 },
  noche: { cielo: ['#060919', '#141D4E', '#33428C'], luz: [0.44, 0.51, 0.84], niebla: '#232E6A', luces: 0.5, nube: '#3A4680', nubeS: '#232C5C', astro: 'luna', altoSol: 0.2 },
};
const CLIMAS = {
  despejado: {}, nublado: { gris: 0.62, baja: 0.86 }, lluvia: { gris: 0.72, baja: 0.74 }, tormenta: { gris: 0.85, baja: 0.56 }, nieve: { gris: 0.5, baja: 0.95 }, niebla: { gris: 0.55, baja: 0.92, vista: 22 },
};
/** Luz de la escena: tiñe todo color según la hora, el clima y la distancia. */
export function ambiente(hora = 'dia', clima = 'despejado') {
  const H = HORAS[hora], C = CLIMAS[clima]; if (!H) throw new Error(`hora desconocida: ${hora}`); if (!C) throw new Error(`clima desconocido: ${clima}`);
  const deNoche = hora === 'noche', G = deNoche ? '#1B2342' : hora === 'dia' ? '#93A6BC' : '#8A7C96', gris = C.gris || 0, baja = C.baja || 1;
  const cie = H.cielo.map((c, i) => mezcla(c, i === 2 ? claro(G, 0.2) : G, gris)), nie = mezcla(H.niebla, claro(G, 0.15), gris), luz = H.luz.map((v) => v * (deNoche ? mz(1, baja, 0.4) : baja)), vista = C.vista || (deNoche ? 150 : 210);
  const c = (color, z = 0) => mezcla(hex(rgb(color).map((v, i) => v * luz[i])), nie, Math.min(0.86, 1 - Math.exp(-Math.max(0, z - 4) / vista)));
  return { ...H, hora, clima, cielo: cie, niebla: nie, nube: mezcla(H.nube, G, gris * 0.8), nubeS: mezcla(H.nubeS, oscuro(G, 0.35), gris), luces: Math.max(H.luces, clima === 'tormenta' || clima === 'niebla' ? 0.35 : clima === 'lluvia' ? 0.25 : 0), deNoche, c, brilla: (color, z = 0) => mezcla(color, nie, Math.min(0.6, z / 500)), persona: luz.map((v) => mz(v, 1, 0.66)) };
}

/** Cámara en metros: x a la derecha, y hacia arriba, z alejándose. `horizonte` es su altura en pantalla. */
export function camara({ x = 0, alto = 1.5, z = 0, foco = 1000, horizonte = 690, ancho = 720, largo = 1280 } = {}) {
  const CERCA = 0.35, pto = ([a, b, c]) => { const e = foco / (c - z); return [ancho / 2 + (a - x) * e, horizonte + (alto - b) * e, e]; };
  const corta = (P) => { const s = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length], da = a[2] - z - CERCA, db = b[2] - z - CERCA; if (da >= 0) s.push(a); if ((da < 0) !== (db < 0)) { const k = da / (da - db); s.push(a.map((v, j) => mz(v, b[j], k))); } }); return s; };
  /** Ruta SVG de un polígono 3D, recortada por delante de la cámara. */
  const ruta = (P) => { const q = corta(P); return q.length < 3 ? '' : 'M' + q.map((v) => { const [a, b] = pto(v); return `${n(lim(a, -9e4, 9e4))} ${n(lim(b, -9e4, 9e4))}`; }).join('L') + 'Z'; };
  const grueso = (d) => lim((foco / Math.max(CERCA, d - z)) * 0.024, 0.7, 5.5);
  return { x, alto, z, foco, horizonte, ancho, largo, pto, ruta, grueso, escala: (d) => foco / (d - z), ve: (d) => d - z > CERCA, izquierda: (d) => x - (ancho / 2) * ((d - z) / foco), derecha: (d) => x + (ancho / 2) * ((d - z) / foco) };
}
export const trazo = (d, relleno, w = 0, c = TINTA, e = '') => (d ? `<path d="${d}" fill="${relleno}"${w ? ` stroke="${c}" stroke-width="${n(w)}" stroke-linejoin="round" stroke-linecap="round"` : ''} ${e}/>` : '');
