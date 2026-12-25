// Lo común de las tres tandas de tres_cocos: tiempos por palabra, luz, fondo, mesa, cámara, rótulos, manos y vapor.
import { actor, crear } from '@libreria/personajes2d/index.js';
import { ANCLAS } from './anclasPalabras.js';
import { az, f, lim, suave, sale, en, sombra, DEFS_COCO, palma, tinte } from './piezas.js';

/** Segundo del beat en que empieza a decirse una palabra (`n` = segunda vez, tercera…). */
export function palabra(beat, txt, n = 1) {
  const limpia = (x) => x.normalize('NFD').replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
  const hallada = ANCLAS[beat].palabras.filter((p) => limpia(p.txt) === limpia(txt))[n - 1];
  if (!hallada) throw new Error(`[tres_cocos] «${txt}» no se dice en ${beat}`);
  return hallada.t0;
}
export const campana = (t, a, dur) => { const q = (t - a) / dur; return q < 0 || q > 1 ? 0 : Math.sin(q * Math.PI); };
/** Vibración que se apaga: golpe en t0 con fuerza k. */
export const tiembla = (t, t0, k, freno = 12) => (t > t0 ? Math.exp(-(t - t0) * freno) * k : 0);
/** Valor por tramos suaves: [[segundo, valor], …]. */
export function tramos(t, puntos) { let i = 0; while (i < puntos.length - 2 && t >= puntos[i + 1][0]) i += 1; const a = puntos[i], b = puntos[i + 1], q = suave(t, a[0], b[0]); return a.slice(1).map((v, k) => v + (b[k + 1] - v) * q); }

export const DEFS = `${DEFS_COCO}<defs>
<linearGradient id="tcMesaClara" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#1D4E42"/><stop offset=".35" stop-color="#28614F"/><stop offset="1" stop-color="#1B4639"/></linearGradient>
<linearGradient id="tcMadera" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#D9954F"/><stop offset=".12" stop-color="#A9672F"/><stop offset="1" stop-color="#5E3415"/></linearGradient>
<linearGradient id="tcTela" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#FFFAEC"/><stop offset=".55" stop-color="#EBDFC5"/><stop offset="1" stop-color="#B7A686"/></linearGradient>
<linearGradient id="tcOlla" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#2B3438"/><stop offset=".18" stop-color="#7E8E92"/><stop offset=".45" stop-color="#46545A"/><stop offset=".8" stop-color="#90A0A2"/><stop offset="1" stop-color="#262E32"/></linearGradient>
<linearGradient id="tcAgua" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#BDEBF0"/><stop offset="1" stop-color="#3F8C9C"/></linearGradient>
<radialGradient id="tcVapor"><stop offset="0" stop-color="#F6FBF7" stop-opacity=".95"/><stop offset=".5" stop-color="#E7F2EC" stop-opacity=".5"/><stop offset="1" stop-color="#DDEBE4" stop-opacity="0"/></radialGradient>
<linearGradient id="tcCuchara" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#6F7C85"/><stop offset=".35" stop-color="#F4F8FA"/><stop offset=".7" stop-color="#9AA7AF"/><stop offset="1" stop-color="#4F5B64"/></linearGradient>
</defs>`;

/* ---------------------------------------------------------------- cámara, fondo y mesa */
/** Cámara de todo el video: (x, y) es el punto del mundo que queda en (360, 520). `par` < 1 = se mueve menos (fondo). */
export const camara = (svg, { x = 360, y = 520, z = 1, tiembla: g = 0, t = 0 }, par = 1) => `<g transform="translate(${f(360 + Math.sin(t * 91) * g)} ${f(520 + Math.cos(t * 77) * g)}) scale(${(1 + (z - 1) * par).toFixed(4)}) translate(${f(-360 - (x - 360) * par)} ${f(-520 - (y - 520) * par)})">${svg}</g>`;
const PALMAS = [palma(620, 3, '#1B5342', '#2A7159'), palma(560, 9, '#174838', '#25654F'), palma(480, 14, '#123A2E', '#1D5141')];
/** Noche verde con palmas y resplandor cálido detrás del protagonista. */
export const fondo = (t, { luz = 1, golpe = 0, y = 500 } = {}) => { const v = (k) => Math.sin(t * 1.3 + k) * 1.8 + golpe; return `<rect x="-900" y="-900" width="2600" height="3200" fill="url(#tcNoche)"/>${en(PALMAS[2], 330, -60, 1, 62 + v(2))}${en(PALMAS[0], -70, 40, 1, 14 + v(0))}${en(PALMAS[1], 790, 10, 1, 148 + v(1), 1, -1)}<ellipse cx="360" cy="${y}" rx="${f(470 + Math.sin(t * 3) * 12)}" ry="400" fill="url(#tcLuz)" opacity="${(luz * 0.8).toFixed(2)}"/>`; };
const hebras = (n, x0, x1, y0, y1, s) => Array.from({ length: n }, (_, i) => { const x = x0 + az(i * 3 + s) * (x1 - x0), y = y0 + az(i * 7 + s) * (y1 - y0), a = az(i * 5 + s) * 6.28, l = 9 + az(i + s) * 12; const d = `M${f(x)} ${f(y)}q${f(Math.cos(a) * l * 0.6)} ${f(Math.sin(a) * l * 0.2 - 4)} ${f(Math.cos(a) * l * 1.3)} ${f(Math.sin(a) * l * 0.5)}`; return `<path d="${d}" transform="translate(2 4)" stroke="#0B241D" stroke-width="5" opacity=".5"/><path d="${d}" stroke="${i % 4 ? '#FFFBEF' : '#EADDC0'}" stroke-width="4.6"/>`; }).join('');
/** Trozo de cáscara con su filo blanco. */
export const CASCO = '<path d="M-74 20Q-52 -46 22 -52Q72 -48 80 -4Q66 26 20 34Q-34 40 -74 20Z" fill="#5B3518" stroke="#2B1609" stroke-width="3"/><path d="M-74 20Q-52 -46 22 -52Q72 -48 80 -4Q40 -30 6 -24Q-44 -18 -74 20Z" fill="#FBF6E9" stroke="#C9B894" stroke-width="2.5"/><path d="M-40 24Q10 30 62 8M-20 4Q20 8 60 -8" stroke="#A8713D" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>';
/** Trapo de cocina doblado. */
export const TRAPO_DOBLADO = '<path d="M-168 34Q-186 -30 -128 -46L104 -58Q152 -56 160 -14L176 30Q168 58 118 58L-120 64Q-160 62 -168 34Z" fill="#0A211B" opacity=".45" transform="translate(6 12)"/><path d="M-168 34Q-186 -30 -128 -46L104 -58Q152 -56 160 -14L176 30Q168 58 118 58L-120 64Q-160 62 -168 34Z" fill="url(#tcTela)" stroke="#9C8B6B" stroke-width="3"/><path d="M-172 12Q0 34 168 6" stroke="#B9A987" stroke-width="5" fill="none"/><path d="M-96 -48Q-112 6 -98 62M-70 -50Q-86 6 -72 62" stroke="#3E8FA0" stroke-width="9" fill="none"/><path d="M96 -58Q118 0 110 58" stroke="#3E8FA0" stroke-width="9" fill="none"/>';
/** Mesa iluminada hasta abajo, con canto de madera y primer término. `y` = horizonte de la mesa. */
export function mesa(t, { y = 655, luz = 1, adorno = true } = {}) {
  const vetas = Array.from({ length: 9 }, (_, i) => `M${f(-300 + i * 160 + az(i) * 60)} ${f(1142 + az(i + 3) * 62)}q${f(60 + az(i + 6) * 50)} ${f((az(i + 9) - 0.5) * 14)} ${f(150 + az(i) * 60)} 0`).join('');
  return `<rect x="-900" y="${y}" width="2600" height="${1122 - y}" fill="url(#tcMesaClara)" data-vc-superficie="mesa"/><path d="M-900 ${y + 1}L1700 ${y + 1}" stroke="#5FB297" stroke-width="3" opacity=".7"/><ellipse cx="360" cy="${y + 190}" rx="560" ry="190" fill="url(#tcLuz)" opacity="${(luz * 0.6).toFixed(2)}"/>
<rect x="-900" y="1120" width="2600" height="100" fill="url(#tcMadera)"/><path d="M-900 1122L1700 1122" stroke="#FFD08A" stroke-width="5" opacity=".8"/><path d="${vetas}" stroke="#4A270D" stroke-width="3.5" fill="none" opacity=".55" stroke-linecap="round"/><rect x="-900" y="1218" width="2600" height="1200" fill="#0E2A22"/><rect x="-900" y="1218" width="2600" height="26" fill="#06120E" opacity=".7"/>
${adorno ? en(TRAPO_DOBLADO, 128, 1044, 0.92, -4) + en(sombra(84, 18), 590, 1072) + en(CASCO, 598, 1040, 0.95, 8) + en(sombra(50, 11), 470, 1092) + en(CASCO, 470, 1072, 0.56, 196) + `<g fill="none" stroke-linecap="round">${hebras(26, 300, 700, 996, 1104, 4)}</g>` : ''}`;
}

/* ---------------------------------------------------------------- rótulos */
/** Pastilla con texto (una o dos líneas). Entra con un salto en t0 y se va en t1. */
export function rotulo(nombre, txt, x, y, t, t0, { color = '#F7F5EF', hasta = 99, letra = 36, o = 1, icono = '' } = {}) {
  if (t < t0 || t > hasta + 0.15) return '';
  const lineas = [].concat(txt), p = lim((t - t0) / 0.16), e = p < 1 ? 0.5 + 0.62 * p : 1 + 0.12 * Math.exp(-(t - t0 - 0.16) * 14);
  const mayus = lineas[0] === lineas[0].toUpperCase(), w = Math.max(...lineas.map((l) => l.length)) * letra * (mayus ? 0.665 : 0.56) + 40 + (icono ? 74 : 0), h = lineas.length * letra * 1.14 + 22;
  return actor(nombre, en(`<rect x="${f(-w / 2)}" y="${f(-h / 2)}" width="${f(w)}" height="${f(h)}" rx="14" fill="${color}" stroke="#121216" stroke-width="3.5"/>${icono ? en(icono, -w / 2 + 48, 0) : ''}${lineas.map((l, i) => `<text x="${icono ? 37 : 0}" y="${f(-h / 2 + 11 + letra * 0.92 + i * letra * 1.14)}" text-anchor="middle" font-family="'Bricolage Grotesque','Montserrat',sans-serif" font-weight="800" font-size="${letra}" fill="#121216">${l}</text>`).join('')}`, x, y, e, 0, Math.min(1, p * 3) * o * lim((hasta + 0.15 - t) / 0.15)));
}

/* ---------------------------------------------------------------- manos: las de personajes2d (antebrazo), con la misma manga en todo el video */
export const COCINERA = crear({ base: 'mujer', colores: { piel: '#C98A5E', pielOsc: '#8A5434', pielMed: '#B87849', pielLuz: '#E0A67A', ropa: '#E9724C', ropaOsc: '#A8452A', puno: '#F6A27E' } });
/** El contorno de personajes2d es negro y crece con la escala: de cerca se afina y se vuelve café, como el resto de la comida. */
const contornoFino = (svg) => svg.replace(/stroke="#0B0D18" stroke-width="([\d.]+)"/g, (_, w) => `stroke="#4A2213" stroke-width="${(w * 0.46).toFixed(2)}"`).replace(/#0B0D18/g, '#4A2213');
/** Antebrazo con el punto de agarre en (x, y). */
export function pon(q, x, y, e) { const p = { muneca: [0, 0, 0], ...q }, [a, b] = COCINERA.punto(p, 'agarre'); return `<g transform="translate(${f(x - a * e)} ${f(y - b * e)}) scale(${e})">${contornoFino(COCINERA.antebrazo(p))}</g>`; }
/** Mano de lado: s = -1 entra por la izquierda, 1 por la derecha. Pulgar hacia la cámara. */
export const deLado = (s, { cierre = 0.2, abre = 0.2, codoX = 150, codoY = 60, sube = 0.25 } = {}) => ({ lado: -s, codo: [s * codoX, codoY, 40], dir: [-s * 0.92, -sube, 0], pulgar: [-s * 0.1, -0.6, 0.6], cierre, abre });
/** Mano que baja desde arriba. */
export const deArriba = (s, { cierre = 0.2, abre = 0.2, codoX = 90 } = {}) => ({ lado: s, codo: [s * codoX, -150, 40], dir: [-s * 0.45, 0.88, 0], pulgar: [-s * 0.7, -0.1, 0.6], cierre, abre });
/** Envuelve un objeto: dedos detrás, objeto, pulgar delante. `agarre`: 'pinza' o 'puno'. */
export const abraza = (q, x, y, e, objeto, agarre = 'pinza') => pon({ ...q, objeto: { svg: '', capa: 'atras', agarre } }, x, y, e) + objeto + pon({ ...q, objeto: { svg: '', capa: 'delante', agarre } }, x, y, e);
/** Dónde queda el punto local (lx, ly) de un objeto puesto en (x, y) con giro r y escala e. */
export const puntoDe = (x, y, r, lx, ly, e = 1) => { const a = (r * Math.PI) / 180; return [x + (lx * Math.cos(a) - ly * Math.sin(a)) * e, y + (lx * Math.sin(a) + ly * Math.cos(a)) * e]; };

/* ---------------------------------------------------------------- vapor */
/** `d` 0..1: de unas volutas a pantalla llena. Une el final del beat 02 con el principio del 03. */
export function vapor(t, d, { base = 1000, semilla = 0 } = {}) {
  if (d <= 0.01) return '';
  let s = '';
  for (let i = 0; i < 20; i += 1) { const v = (t * (0.32 + az(i + semilla) * 0.3) + az(i * 3 + semilla)) % 1, r = (90 + az(i * 5) * 120) * (0.6 + v) * (0.7 + 0.8 * d); s += `<ellipse cx="${f(60 + az(i * 7 + semilla) * 600 + Math.sin(t * 1.4 + i) * 30)}" cy="${f(base - v * (base + 60))}" rx="${f(r)}" ry="${f(r * 1.2)}" fill="url(#tcVapor)" opacity="${(Math.sin(Math.PI * lim(v * 1.05)) * Math.min(1, d * 1.3)).toFixed(2)}"/>`; }
  return `${s}<rect x="-900" y="-900" width="2600" height="3200" fill="#EAF3EE" opacity="${(Math.pow(lim((d - 0.35) / 0.65), 1.6) * 0.97).toFixed(3)}"/>`;
}
/** Destello corto de un golpe. */
export function destello(t, t0, x, y, k = 1) {
  const d = (t - t0) / 0.17; if (d < 0 || d > 1) return '';
  let r = ''; for (let j = 0; j < 14; j += 1) { const an = (j / 14) * 6.283 + 0.2, r0 = (50 + 150 * d) * k, r1 = r0 + 110 * k * (1 - d) * (0.6 + az(j) * 0.6); r += `M${f(Math.cos(an) * r0)} ${f(Math.sin(an) * r0)}L${f(Math.cos(an) * r1)} ${f(Math.sin(an) * r1)}`; }
  return en(`<circle r="${f(170 * k)}" fill="url(#tcLuzClara)"/><path d="${r}" stroke="#FFF1C9" stroke-width="${f(11 * k)}" stroke-linecap="round"/>`, x, y, 1, 0, 1 - d);
}
/** Astillas de cáscara y copos de coco que saltan de un golpe (nunca agua: el agua es del beat 02). */
export function astillas(t, t0, x0, y0, n, fuerza) {
  const d = t - t0; if (d < 0 || d > 0.95) return '';
  let s = '';
  for (let k = 0; k < n; k += 1) {
    const an = -Math.PI * (0.06 + 0.88 * az(k + n)), vel = (420 + 620 * az(k * 3 + n)) * fuerza, x = x0 + Math.cos(an) * vel * d, y = y0 + Math.sin(an) * vel * d + 1150 * d * d, r = 5 + az(k * 5) * 12, o = lim((0.95 - d) * 4), giro = d * 900 + k * 40;
    s += en(k % 2 ? `<path d="M${f(-r * 1.6)} ${f(r * 0.3)}Q0 ${f(-r * 1.3)} ${f(r * 1.6)} ${f(r * 0.2)}Q0 ${f(-r * 0.2)} ${f(-r * 1.6)} ${f(r * 0.3)}Z" fill="#FFFBEF" stroke="#CDBD99" stroke-width="2"/>` : `<path d="M${f(-r * 1.5)} 0L0 ${f(-r)}L${f(r * 1.7)} ${f(r * 0.2)}L${f(r * 0.2)} ${f(r * 0.9)}Z" fill="#7A4A25" stroke="#FFF8E6" stroke-width="3"/>`, x, y, 1, giro, o);
  }
  return s;
}
export { actor, az, f, lim, suave, sale, en, sombra, tinte };
