// Gancho «La voz dibujada»: la voz del teléfono dibuja a un hijo de líneas; el de carne y hueso entra por la puerta con el pan.
import { crear, g, mz, sv, golpe, parpadea, actor, cuerpo, primerPlano, rect, elipse, txt, centro, lin, caido, alOido, movil, fondoFijo, caminar, borroso, calido, temblor, lim, mezclar } from '@libreria/personajes2d/index.js';

const VOZ = '#FF9A3D', VOZ_LUZ = '#FFE0A8';
const piel = { piel: '#CF9468', pielOsc: '#976040', pielMed: '#C08558', pielLuz: '#E6B48A' };
const madre = crear({ base: 'mujer', nombre: 'madre', cabeza: 0.82, ojos: 0.92, nariz: 0.8, hombros: 0.9, cintura: 1.0, barriga: 0.2, arrugas: false, peinado: 'rizado', pestanas: true, prenda: 'chaqueta',
  colores: { ...piel, pelo: '#7F7672', peloLuz: '#C9C1BB', ceja: '#5F5753', labio: '#A8443F', ropa: '#2F63B0', ropaOsc: '#1E417C', puno: '#28559A', pantalon: '#2C3350', pantalonOsc: '#1C2138' } });
const hijo = crear({ base: 'hombre', nombre: 'hijo', lentes: false, cabeza: 0.8, ojos: 0.95, prenda: 'camiseta',
  colores: { ...piel, pelo: '#2A1712', peloLuz: '#6B4334', ceja: '#2A1712', ropa: '#D8402F', ropaOsc: '#9A2517', puno: '#BE3526', pantalon: '#34406B', pantalonOsc: '#222B4C', zapato: '#7A4A2C', zapatoOsc: '#4F2D19', suela: '#2B170D' } });

const DEFS = `<defs>
<filter id="vzLinea" color-interpolation-filters="sRGB" x="-20%" y="-10%" width="140%" height="120%"><feColorMatrix values="0 0 0 0 1  0 0 0 0 .72  0 0 0 0 .34  -6 -8 -2 1.95 0" result="l"/><feGaussianBlur in="l" stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="l"/></feMerge></filter>
<filter id="vzPlano" color-interpolation-filters="sRGB" x="-10%" y="-10%" width="120%" height="120%"><feColorMatrix values=".3 .4 .05 0 .30  .2 .28 .04 0 .08  .04 .08 .03 0 .02  0 0 0 1 0"/></filter>
<pattern id="vzRayas" width="20" height="13" patternUnits="userSpaceOnUse"><rect width="20" height="7" fill="#fff"/><rect y="7" width="20" height="6" fill="#4a4a4a"/></pattern>
<mask id="vzMascara" maskUnits="userSpaceOnUse" x="-200" y="-300" width="1200" height="1900"><rect x="-200" y="-300" width="1200" height="1900" fill="url(#vzRayas)"/></mask>
<linearGradient id="vzSol" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#FFE3A0" stop-opacity=".75"/><stop offset="1" stop-color="#FFE3A0" stop-opacity="0"/></linearGradient>
<linearGradient id="vzCielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FD3F5"/><stop offset="1" stop-color="#FFF0C4"/></linearGradient></defs>`;

/** El mismo dibujo del hijo, convertido en voz: relleno a rayas y contorno encendido. */
const deVoz = (c, o = 1) => `<g opacity="${o.toFixed(2)}"><g mask="url(#vzMascara)"><g filter="url(#vzPlano)" opacity=".85">${c}</g></g><g filter="url(#vzLinea)">${c}</g></g>`;
/** Onda de voz entre dos puntos: crece hacia la copia y vibra con el llanto. */
function onda(x0, y0, x1, y1, t, amp = 46, p = 1, arco = 0) {
  const n = 90, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L; const linea = (k, w, c, o) => { let d = ''; for (let i = 0; i <= n * lim(p); i += 1) { const u = i / n, e = Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.05)) * (0.35 + 0.65 * u), a = amp * e * k * (Math.sin(u * 34 - t * 17) * 0.65 + Math.sin(u * 61 - t * 23) * 0.35); d += `${i ? 'L' : 'M'} ${(x0 + dx * u + nx * a).toFixed(1)} ${(y0 + dy * u + ny * a - arco * 4 * u * (1 - u)).toFixed(1)} `; } return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`; };
  return linea(1, 22, VOZ, 0.25) + linea(-0.7, 6, VOZ, 0.8) + linea(1, 8, VOZ_LUZ, 1);
}
const rotulo = (s, y, p, fondo, color = '#FFFFFF', fs = 58) => { if (p <= 0) return ''; const f = s.split('|'), w = Math.max(...f.map((q) => q.length)) * fs * 0.56 + 48, h = f.length * fs * 1.08 + 36; return g(360, y, mz(0.8, 1, lim(p)), rect(-w / 2, -h / 2, w, h, fondo, 'rx="14"') + f.map((q, i) => txt(q, 0, (i - (f.length - 1) / 2) * fs * 1.08 + fs * 0.35, fs, color, centro)).join(''), 0, `opacity="${lim(p * 3).toFixed(2)}"`); };

/* ---------------------------------------------------------------- lugar */
const FICHA = { lugar: 'sala', hora: 'atardecer', suelo: { tipo: 'cuarto', pared: '#3E5C86', piso: '#8A5F48', alfombra: '#C9654A', ventana: null }, cosas: [{ tipo: 'sofa', x: -1.05, z: 4.3 }, { tipo: 'lampara', x: -0.02, z: 4.45 }] };
const sala = (velo = 0.28) => DEFS + fondoFijo(FICHA, velo);
/** Puerta de la calle en perspectiva sencilla: marco, tarde soleada detrás y hoja que abre hacia adentro. `k` 0..1. */
function puerta(x, y, w, h, k) {
  const a = mz(w, w * 0.20, k), s = h * 0.055 * k; const hoja = `<path d="M ${x + w} ${y - h} L ${x + w - a} ${y - h - s} V ${y + s * 1.2} L ${x + w} ${y} Z" fill="#E0A02E" ${lin}/>` + [[0.10, 0.42], [0.54, 0.38]].map(([q, r]) => `<path d="M ${x + w - a * 0.82} ${y - h + h * q} H ${x + w - a * 0.18} V ${y - h + h * (q + r)} H ${x + w - a * 0.82} Z" fill="#C98517" stroke="#9A6210" stroke-width="4"/>`).join('') + elipse(x + w - a * 0.9, y - h * 0.47, 8 * mz(1, 0.6, k), 9, '#FFF1C2', lin);
  return rect(x - 18, y - h - 20, w + 36, h + 20, '#F3E9D6', lin) + `<svg x="${x}" y="${y - h}" width="${w}" height="${h}" viewBox="0 0 200 480" preserveAspectRatio="xMidYMax slice">${rect(-50, 0, 300, 480, 'url(#vzCielo)')}${rect(-50, 190, 130, 230, '#F0A878')}${rect(80, 160, 170, 260, '#F6D68E')}${rect(-50, 178, 134, 14, '#C97A4B')}${rect(78, 148, 180, 14, '#D2A24A')}${rect(6, 230, 38, 60, '#5C89A6', 'stroke="#fff" stroke-width="5"')}${rect(118, 205, 42, 66, '#5C89A6', 'stroke="#fff" stroke-width="5"')}${rect(40, 300, 12, 120, '#7A5233')}${elipse(46, 270, 48, 54, '#4F9A55')}${elipse(28, 254, 26, 28, '#6FB86C')}${rect(-50, 418, 300, 70, '#E9DDC6')}</svg>` + rect(x, y - h, w, h, 'none', lin) + hoja;
}
const luzPuerta = (x, y, k) => `<path d="M ${x} ${y} L ${x + 190} ${y} L ${x - 60} ${y + 420} L ${x - 560} ${y + 420} Z" fill="url(#vzSol)" opacity="${(0.8 * k).toFixed(2)}"/>`;

/* ---------------------------------------------------------------- objetos en la mano */
const barra = (x, r, l = 74) => g(x, -2, 1, `<path d="M -13 0 C -17 ${-l * 0.6} -11 ${-l} 0 ${-l - 6} C 11 ${-l} 17 ${-l * 0.6} 13 0 Z" fill="#DB9440" ${lin}/>` + [0.3, 0.55, 0.8].map((q) => `<path d="M -7 ${-l * q + 5} L 7 ${-l * q - 5}" stroke="#FFE2AE" stroke-width="5" stroke-linecap="round"/>`).join(''), r);
/** Bolsa de papel colgada del asa: (0,0) es el asa. */
const bolsa = `<path d="M -22 26 C -22 -10 22 -10 22 26" fill="none" stroke="#7A4E22" stroke-width="7"/>` + g(0, 30, 1, barra(-24, -12) + barra(24, 13, 66) + barra(0, 2, 84)) + `<path d="M -50 26 L -42 18 L -34 26 L -26 18 L -18 26 L -10 18 L -2 26 L 6 18 L 14 26 L 22 18 L 30 26 L 38 18 L 50 26 L 46 142 H -46 Z" fill="#D3A062" ${lin}/><path d="M 26 26 L 38 18 L 50 26 L 46 142 H 28 Z" fill="#A97A42"/>` + txt('PAN', -6, 102, 34, '#6E3A14', centro);
const conPan = (l) => ({ meta: [l * 42, -122, 104], polo: [l, 0.9, -0.3], mano: { dir: [l * 0.1, 0.35, 1], pulgar: [-l, -0.3, 0.1], cierre: 0.9, abre: 0 }, objeto: { svg: bolsa, agarre: 'puno', plano: 'camara' } });
const alPecho = (l) => ({ meta: [l * 16, -178, 74], polo: [l * 0.45, 1, -0.2], mano: { dir: [-l * 0.8, -0.5, 0.1], pulgar: [0, -1, 0.3], cierre: 0.15, abre: 0.4 } });
/** Dedo en los labios: «no le cuentes a nadie». */
const silencio = (l) => ({ meta: [l * 10, -222, 104], polo: [l, 0.9, 0.1], mano: { dir: [-l * 0.12, -1, 0.05], pulgar: [-l, 0, -0.2], cierre: 0.95, abre: 0, senala: 1 } });
const TEL = g(0, 4, 0.82, movil(0));
const alOreja = () => ({ ...alOido(-1, TEL), meta: [-101, -290, 36] });
const lagrimas = (t, x, y, e) => [-1, 1].map((s) => [0, 0.5].map((f) => { const u = (t * 0.9 + f + (s > 0 ? 0.2 : 0)) % 1; return g(x + s * 27 * e, y + (14 + 62 * u) * e, e * 0.75 * (0.6 + 0.4 * u), `<path d="M 0 -14 C 9 0 10 9 0 11 C -10 9 -9 0 0 -14 Z" fill="${VOZ_LUZ}" stroke="${VOZ}" stroke-width="3"/>`, 0, `opacity="${(1 - u * u).toFixed(2)}"`); }).join('')).join('');
const LLANTO = (t) => ({ ceja: 1, ojo: 0.72, boca: ['seria', 'abierta', 0.55 + 0.35 * Math.abs(Math.sin(t * 8))], cabecea: 5 + 2 * Math.sin(t * 5) });

export const PLANOS = {
  beat_01: [
    { en: 'inicio', svg: (t, v) => { // la voz sale del teléfono y la golpea
      const k = golpe(t, 0.35, 0.4);
      return sala(0.16) + onda(206, 520, -60, 640, t, 74, sv(t, 0, 0.5))
        + actor('madre', cuerpo(madre, { guinada: 8, incl: 2, brazos: [alOreja(), alPecho(1)], cabeza: { gira: -6, cabecea: 2, mx: -0.35 * k, ojo: mz(1, 1.22, k) * parpadea(t, 0.3), ceja: 1, boca: ['seria', 'abierta', 0.55 * k] } }, { x: 392, y: 1700 + temblor(t, 1.5 * k, 6), e: 1.78, t, sombra: false }))
        + rotulo('TU HIJO LLORA|AL TELÉFONO', 140, 1, '#1F3F73');
    } },
    { en: 'porque', svg: (t, v) => { // la voz se vuelve hijo
      const k = sv(t, 0.0, 0.7), D = golpe(t, v.s('dinero'), 0.35);
      return sala(0.24) + onda(112, 452, 432, 452, t, 34, 1, 150)
        + actor('copia', deVoz(cuerpo(hijo, { guinada: -18, incl: 5, brazos: [mezclar(caido(-1), { meta: [-78, -170, 112], polo: [-1, 0.8, 0], mano: { dir: [-0.5, -0.3, 0.9], pulgar: [0, -1, 0], cierre: 0.1, abre: 0.7 } }, D), mezclar(caido(1), { meta: [96, -170, 112], polo: [1, 0.8, 0], mano: { dir: [0.4, -0.3, 0.9], pulgar: [0, -1, 0], cierre: 0.1, abre: 0.7 } }, D)], cabeza: { gira: -14, mx: -0.5, ...LLANTO(t) } }, { x: 512, y: 1300, e: 1.24 * mz(0.86, 1, k), sombra: false }), k) + lagrimas(t, 497, 462, 1.24))
        + actor('madre', cuerpo(madre, { guinada: 42, brazos: [alOreja(), alPecho(1)], cabeza: { gira: 18, cabecea: -6, mx: 0.6, my: -0.2, ojo: 1.15 * parpadea(t, 0.7), ceja: 1, boca: ['seria', 'abierta', 0.4] } }, { x: 178, y: 1330, e: 1.2, t, sombra: false }))
        + rotulo('TU HIJO LLORA|AL TELÉFONO', 140, 1, '#1F3F73');
    } },
    { en: 'Pero', svg: (t, v) => { // y el de verdad entra con el pan
      const a = sv(t, 0.05, 0.7), c = sv(t, 0.3, 2.6), k = golpe(t, 0.5, 0.4);
      return sala(0.08) + puerta(446, 985, 236, 640, a) + luzPuerta(456, 985, a) + calido(570, 600, 330, 0.7 * a) + onda(232, 340, 150, 330, t, 20, 1, 60)
        + actor('copia', deVoz(cuerpo(hijo, { guinada: 24, incl: 4, brazos: [caido(-1), caido(1)], cabeza: { gira: 12, mx: 0.5, ...LLANTO(t) } }, { x: 104, y: 1030, e: 0.95, sombra: false }), 0.95) + lagrimas(t, 114, 384, 0.95))
        + (a > 0.25 ? actor('hijo', cuerpo(hijo, { ...caminar(t * 1.15, { guinada: -34 }), brazos: [conPan(-1), caido(1)], cabeza: { gira: -8, mx: -0.4, ojo: parpadea(t, 1.0), ceja: 0.2, boca: 'sonrisa' } }, { x: mz(578, 566, c), y: mz(990, 1024, c), e: mz(0.90, 0.98, c), t })) : '')
        + actor('madre', cuerpo(madre, { guinada: mz(-10, 34, k), brazos: [alOreja(), alPecho(1)], cabeza: { gira: mz(-10, 24, k), mx: mz(-0.4, 0.8, k), ojo: mz(1, 1.25, k) * parpadea(t, 0.35), ceja: 1, boca: ['seria', 'abierta', 0.8 * k] } }, { x: 306, y: 1060, e: 1.0, t }))
        + rotulo('¿Y ESTE QUIÉN ES?', 132, golpe(t, v.s('entrar'), 0.3), '#FFC83D', '#23180A');
    } },
  ],
  beat_02: [
    { en: 'inicio', svg: (t, v) => { // dos caras iguales: una de voz, otra de verdad
      const I = golpe(t, v.s('igual'), 0.35);
      return sala(0.3) + calido(560, 520, 380, 0.7)
        + actor('hijo', primerPlano(hijo, { gira: -20, cabecea: 1, mx: -0.55, ojo: parpadea(t, 1.0, 2.7), ceja: 0.35, boca: 'sonrisa' }, { x: 536, y: 520, e: 1.72 }))
        + onda(0, 790, 180, 700, t, 44) + actor('copia', deVoz(primerPlano(hijo, { gira: 20, mx: 0.55, ...LLANTO(t) }, { x: 184 - 6 * I, y: 520, e: 1.72 })) + lagrimas(t, 236, 528, 1.9))
        + rotulo('¿CUÁL ES TU HIJO?', 132, sv(t, 0.1, 0.4), '#FFC83D', '#23180A');
    } },
    { en: 'pero', svg: (t, v) => { // la copia pide silencio; el de verdad no entiende nada
      const S = sv(t, 0.2, 0.8), k = sv(t, v.s('cuentes') - 0.1, v.s('cuentes') + 0.4);
      return sala(0.16) + puerta(456, 985, 236, 640, 1) + calido(600, 560, 300, 0.6)
        + actor('hijo', cuerpo(hijo, { guinada: -26, ladeo: 2, brazos: [conPan(-1), caido(1)], cabeza: { gira: -12, ladea: 7, mx: -0.6, ojo: 1.05 * parpadea(t, 0.9), ceja: 0.7, boca: 'seria' } }, { x: 606, y: 1160, e: 1.0, t, fase: 1 }))
        + actor('copia', deVoz(cuerpo(hijo, { guinada: 20, incl: 6, brazos: [mezclar(caido(-1), silencio(-1), S), caido(1)], cabeza: { gira: 12, mx: 0.6, ceja: 1, ojo: 0.85, boca: 'seria', cabecea: 4 } }, { x: 128, y: 1290, e: 1.2, sombra: false })))
        + actor('madre', cuerpo(madre, { guinada: 4, incl: 1, brazos: [alOreja(), alPecho(1)], cabeza: { gira: mz(-16, 14, k), mx: mz(-0.7, 0.8, k), ojo: 1.12 * parpadea(t, 1.0), ceja: 0.9, boca: ['seria', 'abierta', 0.25] } }, { x: 388, y: 1300, e: 1.18, t, sombra: false }))
        + rotulo('«NO LE DIGAS|A NADIE»', 140, golpe(t, v.s('ruega'), 0.3), '#B3261E');
    } },
  ],
};
void borroso;
