// Gancho «Dibujado en la servilleta»: la familia a color sobre papel; la pluma dibuja encima lo que se mide y lo que se teme.
import { crear, g, mz, sv, golpe, parpadea, actor, cuerpo, primerPlano as busto, rect, elipse, txt, centro, lin, caido, temblor, lim } from '@libreria/personajes2d/index.js';

const PLUMA = '#2447C8', ROJO = '#D8322B', PAPEL = '#FBF6E9';
const base = { piel: [217, 154, 108], pielOsc: [165, 98, 60], pielMed: [204, 139, 94], pielLuz: [235, 179, 134] };
const rojo = { piel: [228, 118, 92], pielOsc: [172, 68, 52], pielMed: [214, 102, 80], pielLuz: [242, 148, 118] };
const PELO = { pelo: '#2A1712', peloLuz: '#6B4334', ceja: '#2A1712' };
/** El novio en 7 grados de rubor: 0 tranquilo, 6 rojo. */
const NOVIOS = Array.from({ length: 7 }, (_, i) => crear({ base: 'hombre', nombre: 'novio', lentes: false, bigote: true, cabeza: 0.8, ojos: 0.92, hombros: 0.96, tronco: 0.95, piernas: 0.92, prenda: 'camiseta', mejillas: i > 1 ? '#E0402F' : '#E08A66',
  colores: { ...Object.fromEntries(Object.entries(base).map(([k, v]) => [k, `rgb(${v.map((c, j) => Math.round(mz(c, rojo[k][j], i / 6))).join(',')})`])), ...PELO, ropa: '#2FA58B', ropaOsc: '#1B7462', puno: '#278F78', pantalon: '#34406B', pantalonOsc: '#222B4C', zapato: '#7A4A2C', zapatoOsc: '#4F2D19', suela: '#2B170D' } }));
const novio = (k) => NOVIOS[Math.round(lim(k) * 6)];
const morena = { piel: '#C58A60', pielOsc: '#8E5838', pielMed: '#B87C53', pielLuz: '#DCA57C' };
const suegra = crear({ base: 'mujer', nombre: 'suegra', cabeza: 0.8, ojos: 0.86, nariz: 1.05, hombros: 0.92, barriga: 0.35, arrugas: true, lentes: true, peinado: 'mono', prenda: 'vestido', tronco: 0.9, piernas: 0.86,
  colores: { ...morena, pelo: '#8C8791', peloLuz: '#D6D2DA', ceja: '#5E5964', labio: '#A3213A', ropa: '#7A3FA0', ropaOsc: '#522670', puno: '#6A3390', pantalon: '#C58A60', pantalonOsc: '#8E5838' } });
const hija = crear({ base: 'mujer', nombre: 'hija', cabeza: 0.78, ojos: 0.95, peinado: 'largo', prenda: 'vestido', colores: { ...morena, pelo: '#3A1F1A', peloLuz: '#7A4636', labio: '#B8324A', ropa: '#F0A92E', ropaOsc: '#BD7812', puno: '#DC971F', pantalon: '#C58A60', pantalonOsc: '#8E5838' } });
const hermano = crear({ base: 'hombre', nombre: 'hermano', lentes: false, cabeza: 0.78, ojos: 0.84, nariz: 1.2, tronco: 1.12, hombros: 1.08, prenda: 'camiseta', colores: { ...morena, pelo: '#3A1F1A', peloLuz: '#7A4636', ceja: '#3A1F1A', ropa: '#D5482F', ropaOsc: '#9A2D1A', puno: '#BE3D26' } });
const nieto = novio(0); // los nietos que ella imagina: el mismo novio, a pluma

/* ---------------------------------------------------------------- papel y pluma */
const DEFS = `<defs><pattern id="svRel" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="13" cy="13" r="4" fill="#E9DFC6"/><circle cx="12" cy="12" r="3" fill="#FFFDF6"/></pattern>
<pattern id="svMantel" width="96" height="96" patternUnits="userSpaceOnUse"><rect width="96" height="96" fill="#B4372C"/><rect width="48" height="96" fill="#8E241D" opacity=".6"/><rect width="96" height="48" fill="#8E241D" opacity=".6"/></pattern>
<filter id="svTinta" x="-10%" y="-10%" width="120%" height="120%"><feColorMatrix values="0 0 0 0 .14  0 0 0 0 .28  0 0 0 0 .78  -.34 -.66 -.2 1.18 0"/></filter></defs>`;
const pliegue = (d) => `<path d="${d}" stroke="#DDD1B4" stroke-width="5" fill="none"/><path d="${d}" stroke="#FFFFFF" stroke-width="3" fill="none" transform="translate(4 4)"/>`;
/** Servilleta desdoblada sobre el mantel. */
const servilleta = DEFS + rect(-80, -80, 880, 1440, 'url(#svMantel)') + rect(-34, -64, 796, 962, '#3A0E0A', 'opacity=".4"') + rect(-46, -80, 812, 962, PAPEL)
  + rect(-46, 836, 812, 40, 'url(#svRel)') + rect(-46, -80, 60, 960, 'url(#svRel)') + rect(706, -80, 60, 960, 'url(#svRel)') + pliegue('M 360 -80 V 880') + pliegue('M -46 392 H 766');
const trazo = (d, p = 1, color = PLUMA, w = 8, e = '') => (p <= 0 ? '' : `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" pathLength="100" stroke-dasharray="${(100 * lim(p)).toFixed(1)} 200" ${e}/>`);
const letra = (s, x, y, fs, p, color = PLUMA, rot = -2) => (p <= 0 ? '' : g(x, y, mz(1.25, 1, lim(p)), txt(s, 0, 0, fs, color, `${centro} opacity="${lim(p * 2).toFixed(2)}"`), rot));
/** Regla de pared a pluma: rayas sin números (los centímetros llegan con la cuenta). */
const regla = (x, y0, y1, p) => trazo(`M ${x} ${y0} L ${x + 3} ${y1}`, p, PLUMA, 9) + Array.from({ length: 17 }, (_, i) => { const y = y0 + ((y1 - y0) * i) / 16; return trazo(`M ${x} ${y} h ${i % 4 ? 24 : 46}`, lim(p * 17 - i), PLUMA, i % 4 ? 5 : 8); }).join('');
const nivel = (x0, x1, y, p) => { let s = ''; const n = Math.floor((x1 - x0) / 34); for (let i = 0; i < n; i += 1) if (p * n > i) s += `<path d="M ${x0 + i * 34} ${y + Math.sin(i) * 1.5} h 20" stroke="${ROJO}" stroke-width="7" stroke-linecap="round"/>`; return s; };

function primerPlano(quien, gesto, op) {
  const { x, y, e } = op, w = 0.37 * e * (0.9 + 0.1 * (quien.ficha.hombros || 1)), y0 = y + 116 * e + 700 * w, C = quien.colores;
  return busto(quien, gesto, op) + rect(x - 320 * w, y0, 640 * w, 1400, C.ropa) + rect(x - 320 * w, y0, 190 * w, 1400, C.ropaOsc) + `<path d="M ${x - 320 * w} ${y0} v 1400 M ${x + 320 * w} ${y0} v 1400" ${lin}/>`;
}
/** Antebrazo que entra por la izquierda y señala: la yema del índice cae en (x, y). */
function senala(quien, x, y, e, sube = 0) {
  const q = { lado: -1, codo: [-118, 128 + sube, -10], muneca: [0, 0, 0], dir: [1, -0.08, 0.12], pulgar: [0.1, -1, 0.2], cierre: 0.85, abre: 0.05, senala: 1 };
  const [a, b] = quien.punto(q, 'indice'); return g(x - a * e, y - b * e, e, quien.antebrazo(q));
}

/* ---------------------------------------------------------------- la mesa */
const plato = (x, y, e, c) => g(x, y, e, elipse(0, 6, 92, 25, '#4A120D', 'opacity=".45"') + elipse(0, 0, 90, 24, '#FFFFFF', lin) + elipse(0, -1, 62, 15, '#E4E8F2') + c);
const guiso = elipse(-14, -9, 34, 13, '#C2602A', lin) + elipse(26, -7, 24, 10, '#F3D9A0', lin);
const vaso = (x, y, c) => `<path d="M ${x - 21} ${y - 64} L ${x - 16} ${y} Q ${x} ${y + 7} ${x + 16} ${y} L ${x + 21} ${y - 64} Z" fill="${c}" ${lin}/><path d="M ${x - 10} ${y - 52} l 3 38" stroke="#fff" stroke-width="5" opacity=".7" stroke-linecap="round"/>`;
const mesa = (y) => rect(-80, y, 880, 700, 'url(#svMantel)') + `<path d="M -80 ${y} H 800" ${lin}/>` + rect(-80, y + 3, 880, 14, '#fff', 'opacity=".16"');
/** Respaldo de silla detrás de quien se sienta. */
const silla = (x, y) => [-62, 50].map((d) => rect(x + d, y, 13, 260, '#8A5A34', lin)).join('') + rect(x - 70, y - 8, 141, 34, '#A06C40', `rx="12" ${lin}`) + rect(x - 54, y + 58, 108, 20, '#A06C40', lin);
const sobre = (l, x, y, dentro = 1) => ({ meta: [x, y, 60], polo: [l, 0.5, -0.2], mano: { dir: [-l * 0.8 * dentro, 0.15, 0.6], pulgar: [0, -1, 0], cierre: 0.45, abre: 0.1 } });

export const PLANOS = {
  beat_01: [
    { en: 'inicio', svg: (t, v) => {
      const a = golpe(t, 0.05, 0.3), b = golpe(t, v.s('bajito'), 0.3), k = sv(t, 0.9, 1.7);
      return servilleta + letra('«CON ESE BAJITO NO»', 360, 128, 58, sv(t, -0.2, 0.1), PLUMA, -2) + trazo('M 96 158 C 260 146 460 150 628 138', sv(t, 0.1, 0.5), ROJO, 9)
        + actor('novio', primerPlano(novio(0.35 * k), { gira: -26, cabecea: mz(0, 9, k), mx: -0.6, my: -0.1, ojo: parpadea(t, 1.15), ceja: mz(0.3, 0.9, k), boca: ['calma', 'seria', k] }, { x: 556, y: 590 + 14 * k, e: 1.02 }))
        + trazo('M 420 470 C 440 400 690 380 704 560 C 712 740 470 800 424 690 C 390 600 400 500 452 440', sv(t, 1.0, 1.6), PLUMA, 9)
        + actor('suegra', primerPlano(suegra, { gira: 24, cabecea: 4 + 3 * b, mx: 0.75, my: 0.25, ojo: 0.9 * parpadea(t, 0.75), parpado: 0.4, ceja: -0.9, boca: ['seria', 'abierta', 0.35 + 0.45 * Math.abs(Math.sin(t * 9))] }, { x: 206 + 14 * b, y: 430, e: 1.42, giro: mz(-2, 4, a) }))
        + senala(suegra, mz(330, 392, a) + 14 * b, 742, 1.5);
    } },
    { en: 'porque', svg: (t, v) => {
      const N = v.s('nietos'), I = v.s('iguales.'), y = 838, alto = 232;
      const copia = (i) => { const p = golpe(t, N - 0.12 + i * 0.13, 0.26); return p <= 0 ? '' : `<g filter="url(#svTinta)">${cuerpo(nieto, { guinada: 6, brazos: [caido(-1), caido(1)], cabeza: { gira: 8, mx: 0.1, ojo: parpadea(t, 1.6 + i * 0.2), ceja: 0.3, boca: 'calma' } }, { x: 362 + i * 134, y: y + 70 * (1 - Math.min(1, p)), e: 0.78 * p, t, fase: i, sombra: false })}</g>`; };
      return servilleta + letra('MIS NIETOS', 494, 132, 62, sv(t, N - 0.05, N + 0.2)) + trazo('M 306 202 C 306 166 480 202 494 166 C 508 202 682 166 682 202', sv(t, N + 0.1, N + 0.5), PLUMA, 8)
        + regla(34, 150, y, sv(t, 0, 0.45))
        + actor('novio', cuerpo(novio(0.3), { guinada: 10, incl: 2, brazos: [caido(-1), caido(1)], cabeza: { gira: 26, cabecea: 4, mx: 0.8, ojo: 0.95 * parpadea(t, 0.9), ceja: 0.8, boca: 'seria' } }, { x: 178, y, e: 0.78, t }))
        + actor('nietos', copia(0) + copia(1) + copia(2)) + nivel(40, 690, alto, sv(t, I - 0.05, I + 0.4));
    } },
    { en: 'Lo', svg: (t, v) => {
      const k = sv(t, 0.1, 0.8), S = golpe(t, v.s('suegra') - 0.1, 0.35), y = 690;
      return servilleta + regla(664, 120, y - 6, 1) + silla(306, 500) + silla(456, 500) + silla(612, 470)
        + actor('hermano', cuerpo(hermano, { guinada: -14, brazos: [caido(-1), caido(1)], cabeza: { gira: -28, cabecea: 10, mx: -0.7, my: 0.3, ojo: parpadea(t, 0.7), ceja: 0.6, boca: 'seria' } }, { x: 612, y: 1052, e: 0.96, t, sombra: false }))
        + actor('hija', cuerpo(hija, { guinada: -20, brazos: [caido(-1), caido(1)], cabeza: { gira: -34, cabecea: -2, mx: -0.8, ojo: 1.05, ceja: 0.3, boca: ['seria', 'abierta', 0.7] } }, { x: 306, y: 1034, e: 0.84, t, fase: 2, sombra: false }))
        + actor('novio', cuerpo(novio(0.3 + 0.5 * k), { guinada: -6, incl: 3, brazos: [caido(-1), caido(1)], cabeza: { gira: -14, cabecea: 14 * k, mx: -0.5, my: 0.4, ojo: 0.9 * parpadea(t, 1.0), ceja: 0.9, boca: 'seria' } }, { x: 456, y: 1044, e: 0.86, t, fase: 1, sombra: false }))
        + mesa(y) + plato(272, y + 70, 0.86, guiso) + plato(436, y + 78, 0.86, guiso) + plato(600, y + 70, 0.86, guiso) + vaso(350, y + 60, '#F6C55A') + vaso(520, y + 60, '#F6C55A')
        + actor('suegra', cuerpo(suegra, { guinada: 38, incl: 5 + 3 * S, brazos: [caido(-1), { meta: [118, -172 - 12 * S, 70], polo: [1, 0.7, -0.2], mano: { dir: [0.79, -0.12, 0.62], pulgar: [0.1, -1, 0.1], cierre: 0.85, abre: 0.05, senala: 1 } }], cabeza: { gira: 22, mx: 0.7, ojo: 0.9 * parpadea(t, 0.5), parpado: 0.4, ceja: -0.9, boca: ['seria', 'abierta', 0.5] } }, { x: 60, y: 1230, e: 1.32, t, fase: 3, sombra: false }));
    } },
    { en: 'con#2', svg: (t, v) => {
      const N = v.s('novio'), r = sv(t, 0.1, N + 0.7), k = sv(t, N, N + 0.4), M = sv(t, v.s('mesa.') - 0.2, v.s('mesa.') + 0.2);
      return servilleta
        + actor('hermano', primerPlano(hermano, { gira: -30, cabecea: 14, mx: -0.75, my: 0.6, ojo: 0.9 * parpadea(t, 1.3), ceja: 0.6, boca: 'seria' }, { x: 602, y: 262, e: 1.12 }))
        + actor('hija', primerPlano(hija, { gira: 30, cabecea: 2, mx: 0.8, ojo: parpadea(t, 0.6), ceja: 0.9, boca: 'seria' }, { x: 98, y: 440, e: 1.02 }))
        + actor('novio', primerPlano(novio(0.3 + 0.7 * r), { gira: mz(-10, 4, k), cabecea: mz(12, 3, M), mx: mz(-0.5, 0.05, M), my: mz(0.6, 0, M), ojo: 0.95 * parpadea(t, 0.45, 1.55), ceja: 1, sudor: r > 0.5, boca: 'seria' }, { x: 356 + temblor(t, 1.2 * r, 5), y: 580, e: 1.5 }));
    } },
  ],
};
