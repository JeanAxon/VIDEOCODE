// Objetos cotidianos en centímetros: apoyo en (0,0), hacia arriba es −y. `d` trae los colores ya teñidos por la luz.
import { TINTA, azar, claro, def, degradado, lim, mezcla, n, oscuro } from './base.js';

/** Lápiz de un objeto: r rect, c círculo, e elipse, p ruta, l línea; todos con contorno parejo. */
function lapiz(A, z) {
  const T = A.c(TINTA, z * 1.2), k = (c) => (c === 'none' || c.startsWith('url') ? c : c[0] === '!' ? A.brilla(c.slice(1), z) : A.c(c, z)), st = (w) => (w ? `stroke="${T}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"` : '');
  return { T, k, z, nieva: A.clima === 'nieve', r: (x, y, w, h, f, rx = 0, b = 2.6, e = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${rx}" fill="${k(f)}" ${st(b)} ${e}/>`, c: (x, y, r, f, b = 2.6, e = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${k(f)}" ${st(b)} ${e}/>`, e: (x, y, a, h, f, b = 2.6, e = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(h)}" fill="${k(f)}" ${st(b)} ${e}/>`, p: (q, f, b = 2.6, e = '') => `<path d="${q}" fill="${k(f)}" ${st(b)} ${e}/>`, l: (q, c, w) => `<path d="${q}" fill="none" stroke="${k(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, t: (s, x, y, f, c) => `<text data-vc-ambiente="letrero" x="${x}" y="${y}" font-size="${f}" text-anchor="middle" fill="${k(c)}" font-family="'Bricolage Grotesque','Archivo',sans-serif" font-weight="800">${s}</text>` };
}
/** Masa de hojas: contorno común, sombra abajo y luz arriba a la izquierda. */
const copa = (d, B, c0, c = d.nieva ? mezcla(c0, '#F4F8FF', 0.6) : c0) => B.map(([x, y, r]) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r + 2.6)}" fill="${d.T}"/>`).join('') + B.map(([x, y, r]) => d.c(x, y, r, oscuro(c, 0.25), 0)).join('') + B.map(([x, y, r]) => d.c(x - r * 0.1, y - r * 0.13, r * 0.86, c, 0)).join('') + B.map(([x, y, r]) => d.c(x - r * 0.3, y - r * 0.38, r * 0.42, claro(c, 0.18), 0)).join('');
const mece = (t, s, k = 1) => (Math.sin(t * 1.3 + s) * 0.9 + Math.sin(t * 2.3 + s * 2) * 0.4) * k;
const rot = (a, x, y, s) => `<g transform="rotate(${n(a * 1)} ${x} ${y})">${s}</g>`;
const rueda = (d, x, y, r) => d.c(x, y, r, '#1B1F30') + d.c(x, y, r * 0.52, '#B4BDD6', 2) + d.c(x, y, r * 0.16, '#5B678F', 1.5);

export const OBJETOS = {
  // ——— Naturaleza
  arbol(d, { especie: tipo = 'frondoso', alto = 480, hoja, semilla: s = 1 }, t) {
    const E = alto / 480, H = -480, tron = (w, y, c = '#8A5A3C') => d.p(`M${-w} 0C${-w * 0.7} ${y * 0.4} ${-w * 0.6} ${y * 0.7} ${-w * 0.55} ${y}H${w * 0.55}C${w * 0.6} ${y * 0.7} ${w * 0.7} ${y * 0.4} ${w} 0Q0 -7 ${-w} 0Z`, c) + d.p(`M${w * 0.2} -4C${w * 0.3} ${y * 0.4} ${w * 0.2} ${y * 0.7} ${w * 0.2} ${y}H${w * 0.5}C${w * 0.55} ${y * 0.6} ${w * 0.6} ${y * 0.4} ${w * 0.9} -3Z`, oscuro(c, 0.28), 0); let q;
    if (tipo === 'pino') q = tron(13, -90) + [0, 1, 2, 3].map((i) => { const y = -70 - i * 95, w = 118 - i * 24, h = 150 - i * 8, c = d.nieva ? '#C9DCEB' : hoja || '#2F8A62'; return rot(mece(t, s + i, 0.5), 0, y, d.p(`M0 ${y - h}L${w} ${y}Q${w * 0.5} ${y + 16} 0 ${y + 4}Q${-w * 0.5} ${y + 16} ${-w} ${y}Z`, c) + d.p(`M0 ${y - h + 8}L${w - 8} ${y}Q${w * 0.5} ${y + 11} ${w * 0.18} ${y + 3}Z`, oscuro(c, 0.24), 0)); }).join('');
    else if (tipo === 'cipres') { const c = hoja || '#3B8059'; q = tron(10, -60) + rot(mece(t, s, 0.6), 0, 0, d.p('M0 -480C58 -330 66 -140 0 -34C-66 -140 -58 -330 0 -480Z', c) + d.p('M4 -468C54 -320 60 -140 4 -40C26 -160 26 -320 4 -468Z', oscuro(c, 0.24), 0)); }
    else if (tipo === 'palmera') { const c = hoja || '#3FA867', X = 34; q = d.p(`M-13 0C-8 -160 4 -290 ${X - 8} -400H${X + 9}C24 -290 14 -150 15 0Z`, '#B98A5A') + [1, 2, 3, 4, 5, 6].map((i) => d.l(`M${-11 + i * 4.4} ${-i * 60}q11 7 20 0`, '#8A6038', 2.6)).join('') + [-160, -20, -128, -52, -196, 16, -90].map((a, i) => rot(a + mece(t, s + i, 2.4), X, -402, d.p(`M${X} -402q80 -52 176 26q-54 -14 -84 -4q-34 -14 -92 -22Z`, i % 2 ? c : oscuro(c, 0.16)))).join('') + d.c(X - 9, -392, 10, '#7A4A2A') + d.c(X + 10, -390, 10, '#7A4A2A'); }
    else {
      const seco = tipo === 'seco', c = hoja || { florido: '#F29BC0', otono: '#E88A35' }[tipo] || '#4DA65A'; q = seco ? '' : tron(17, -230);
      if (seco) q = tron(16, -210, '#7A6355') + d.l('M-4 -200C-20 -270 -70 -300 -92 -372M4 -200C10 -290 0 -340 14 -440M6 -210C40 -270 76 -290 104 -352M-46 -290C-70 -300 -100 -296 -126 -312M8 -320C30 -350 44 -370 50 -404M60 -278C90 -276 110 -284 130 -296', TINTA, 14) + d.l('M-4 -200C-20 -270 -70 -300 -92 -372M4 -200C10 -290 0 -340 14 -440M6 -210C40 -270 76 -290 104 -352M-46 -290C-70 -300 -100 -296 -126 -312M8 -320C30 -350 44 -370 50 -404M60 -278C90 -276 110 -284 130 -296', '#7A6355', 8.5);
      else { const B = [[-78, -262, 58], [78, -268, 60], [0, -246, 62], [-62, -346, 62], [66, -352, 62], [0, -410, 66], [0, -326, 74]].map(([x, y, r], i) => [x + (azar(s, i) - 0.5) * 26, y + (azar(s, i, 2) - 0.5) * 22, r * (0.9 + azar(s, i, 3) * 0.2)]); q += d.l('M0 -200L-46 -290M0 -190L50 -286', '#8A5A3C', 11) + rot(mece(t, s, 0.9), 0, -160, copa(d, B, c) + (tipo === 'florido' ? B.map(([x, y], i) => d.c(x + 16, y + 12, 5, '#FFFFFF', 0) + d.c(x - 24, y + 20, 4, '#FFE1EE', 0)).join('') : tipo === 'frutal' ? B.map(([x, y]) => d.c(x + 14, y + 16, 10, '#EF4A3A', 2)).join('') : '')); }
    }
    return `<g transform="scale(${E})">${q}</g>`;
  },
  arbusto: (d, { ancho = 130, hoja = '#4DA65A', semilla: s = 1 }, t) => `<g transform="scale(${ancho / 130})">` + rot(mece(t, s, 0.5), 0, 0, copa(d, [[-42, -26, 27], [42, -26, 27], [-18, -44, 31], [20, -46, 30], [0, -24, 27]], hoja)) + '</g>',
  flores: (d, { colores = ['#F2552C', '#F5BE45', '#F29BC0'], cantidad = 7, semilla: s = 1 }, t) => Array.from({ length: cantidad }, (_, i) => { const x = (i - (cantidad - 1) / 2) * 15 + azar(s, i) * 8, h = 26 + azar(s, i, 2) * 20; return rot(mece(t, i + s, 2.5), x, 0, d.l(`M${x} 0Q${x + 3} ${-h / 2} ${x} ${-h}`, '#3B9455', 3.4) + d.e(x + 5, -h * 0.4, 6, 2.6, '#4DB56A', 1.4) + d.c(x, -h, 7.5, colores[i % colores.length], 2) + d.c(x, -h, 2.8, '#FFF2B8', 0)); }).join(''),
  roca: (d, { ancho = 90 }) => `<g transform="scale(${ancho / 90})">` + d.p('M-46 0Q-50 -28 -26 -42Q2 -58 28 -38Q50 -22 45 0Z', '#98A1B8') + d.p('M8 -46Q50 -30 45 0H20Q28 -24 8 -46Z', '#737D98', 0) + '</g>',
  // ——— Calle
  banca: (d, { color = '#B8733F', ancho = 170 }) => { const a = ancho / 2, pata = (x) => d.p(`M${x - 5} 0V-44H${x - 9}V-90H${x + 1}V-46H${x + 5}V0Z`, '#39426A'); return pata(-a + 24) + pata(a - 16) + [-90, -74, -58].map((y) => d.r(-a, y, ancho, 12, color, 3)).join('') + d.r(-a - 3, -45, ancho + 6, 8, claro(color, 0.18), 3) + d.r(-a - 3, -38, ancho + 6, 7, oscuro(color, 0.2), 3); },
  farola: (d, { alto = 430, doble = false }, t, A) => { const y = -alto, on = A.luces > 0, cab = (x) => d.p(`M${x - 15} ${y + 14}L${x - 22} ${y + 46}H${x + 22}L${x + 15} ${y + 14}Z`, on ? '!#FFE9A8' : '#DCE8F5') + d.p(`M${x - 20} ${y + 15}Q${x} ${y - 12} ${x + 20} ${y + 15}Z`, '#2B3358'); return d.p('M-14 0L-9 -24H9L14 0Z', '#2B3358') + d.r(-4.5, y + 44, 9, alto - 64, '#39426A') + (doble ? d.l(`M-46 ${y + 48}Q0 ${y + 80} 46 ${y + 48}`, '#39426A', 7) + cab(-46) + cab(46) : cab(0)); },
  semaforo: (d, { luz = 'rojo', alto = 330 }) => d.r(-5, -alto, 10, alto, '#4A5480') + d.r(-20, -alto - 92, 40, 100, '#232A48', 8) + [['rojo', '#FF4B3A'], ['amarillo', '#FFC93A'], ['verde', '#3BE08A']].map(([k, c], i) => d.c(0, -alto - 74 + i * 30, 11, k === luz ? '!' + c : oscuro(c, 0.72), 2)).join(''),
  basurero: (d, { color = '#3E9A6A' }) => d.p('M-25 -72L-20 0H20L25 -72Z', color) + d.p('M8 -72L6 0H20L25 -72Z', oscuro(color, 0.25), 0) + d.l('M-10 -58L-8 -14M4 -58L4 -14', oscuro(color, 0.35), 3) + d.p('M-29 -72H29Q26 -92 0 -92Q-26 -92 -29 -72Z', claro(color, 0.14)) + d.r(-11, -84, 22, 6, '#141830', 3, 0),
  hidrante: (d, { color = '#E8452F' }) => d.r(-18, -8, 36, 8, oscuro(color, 0.2), 2) + d.r(-13, -58, 26, 50, color, 4) + d.r(-25, -46, 50, 14, oscuro(color, 0.12), 5) + d.p('M-16 -58Q0 -84 16 -58Z', claro(color, 0.1)) + d.r(-4, -80, 8, 10, color, 2) + d.c(0, -39, 7, '#F5BE45', 2),
  buzon: (d, { color = '#3446E8' }) => d.r(-4, -78, 8, 78, '#6B4632') + d.p('M-26 -78V-104Q-26 -122 -8 -122H26V-78Z', color) + d.p('M-26 -78V-104Q-26 -122 -8 -122Q8 -120 8 -102V-78Z', claro(color, 0.16)) + d.r(-20, -104, 22, 5, '#141830', 2, 0) + d.p('M18 -108V-136H34V-126H22', '#F2552C', 2),
  senal: (d, { especie: tipo = 'alto', texto }) => d.r(-3.5, -230, 7, 230, '#8792B8') + (tipo === 'alto' ? d.p('M-15 -286H15L36 -265V-235L15 -214H-15L-36 -235V-265Z', '#E23B32') + d.t(texto || 'ALTO', 0, -242, 21, '#FFFFFF') : tipo === 'calle' ? d.r(-72, -262, 144, 36, '#1F8A5B', 6) + d.t(texto || 'Av. Central', 0, -237, 22, '#FFFFFF') : d.p('M0 -292L38 -224H-38Z', '#F5BE45') + d.t('!', 0, -232, 44, '#20274B')),
  poste: (d, { alto = 720 }) => d.r(-8, -alto, 16, alto, '#7A5A44') + d.r(-70, -alto + 40, 140, 10, '#6B4632') + [-60, -25, 25, 60].map((x) => d.r(x - 4, -alto + 24, 8, 16, '#C8D2EA', 2, 2)).join('') + d.r(12, -alto + 80, 30, 54, '#8792B8', 5),
  parada: (d, { letrero = 'BUS' }, t, A) => d.r(-150, -250, 300, 200, A.luces ? '!#8FB4E8' : '#BFE2F7', 0, 2.6, 'opacity=".45"') + d.r(-156, -262, 312, 16, '#3446E8', 4) + d.r(-154, -250, 9, 250, '#39426A') + d.r(145, -250, 9, 250, '#39426A') + d.r(-100, -48, 200, 9, '#B8733F', 3) + d.r(-84, -40, 8, 40, '#39426A') + d.r(76, -40, 8, 40, '#39426A') + d.r(84, -226, 52, 120, A.luces ? '!#FFE9A8' : '#F5BE45', 4) + d.t(letrero, 110, -160, 20, '#20274B'),
  cerca: (d, { ancho = 300, color = '#F7F5EF' }) => { const k = Math.round(ancho / 22), a = ancho / k; return d.r(-ancho / 2, -66, ancho, 8, oscuro(color, 0.12), 0) + d.r(-ancho / 2, -28, ancho, 8, oscuro(color, 0.12), 0) + Array.from({ length: k }, (_, i) => { const x = -ancho / 2 + a * i + 3; return d.p(`M${n(x)} 0V-80L${n(x + a / 2 - 3)} -92L${n(x + a - 6)} -80V0Z`, color, 2); }).join(''); },
  carro: (d, { color = '#E8452F', taxi = false, avanza = 0 }, t, A) => { const c = taxi ? '#F5BE45' : color; return d.p('M-205 -38Q-212 -84 -176 -92L-118 -100Q-84 -150 -52 -152H40Q76 -150 112 -98L180 -86Q208 -80 206 -38Z', c) + d.p('M-206 -56H206V-38H-205Z', oscuro(c, 0.28), 0) + d.p('M-102 -100Q-76 -138 -50 -139H-8V-98Z', A.deNoche ? '#33406E' : '#A9D8F5') + d.p('M4 -139H38Q66 -137 94 -97L4 -98Z', A.deNoche ? '#33406E' : '#A9D8F5') + d.l('M-2 -98V-44M20 -84H36M-88 -84H-72', TINTA, 2.6) + d.p('M184 -84Q206 -78 206 -62H190Q182 -72 184 -84Z', A.luces ? '!#FFF0B0' : '#FFF6D8', 2) + d.r(-207, -80, 14, 18, A.luces ? '!#FF5A48' : '#C22A22', 4, 2) + (taxi ? d.r(-30, -174, 60, 22, '#FFF6D8', 5) + d.t('TAXI', 0, -157, 17, '#20274B') : '') + [-122, 122].map((x) => d.p(`M${x - 43} -38A43 43 0 0 1 ${x + 43} -38Z`, '#141830', 0) + `<g transform="rotate(${n(avanza * 160)} ${x} -31)">` + rueda(d, x, -31, 32) + d.l(`M${x} -45V-17M${x - 14} -31H${x + 14}`, '#7F8AB0', 3) + '</g>').join(''); },
  bus: (d, { color = '#F5BE45', letrero = 'CENTRO' }, t, A) => d.r(-420, -300, 840, 262, color, 26) + d.r(-418, -110, 836, 26, oscuro(color, 0.3), 0, 0) + Array.from({ length: 5 }, (_, i) => d.r(-392 + i * 122, -262, 106, 96, A.luces ? '!#FFE9A8' : '#A9D8F5', 10)).join('') + d.r(228, -262, 84, 218, A.luces ? '!#FFE9A8' : '#A9D8F5', 8) + d.l('M270 -260V-46', TINTA, 3) + d.r(330, -262, 82, 120, A.luces ? '!#FFF3CF' : '#A9D8F5', 10) + d.r(-140, -296, 250, 28, '#141830', 5, 2) + d.t(letrero, -15, -275, 22, '!#FFC45A') + [-250, 170].map((x) => d.p(`M${x - 58} -38A58 58 0 0 1 ${x + 58} -38Z`, '#141830', 0) + rueda(d, x, -42, 44)).join(''),
  bicicleta: (d, { color = '#1FA2A0' }) => [-52, 52].map((x) => d.c(x, -34, 32, 'none', 5) + d.c(x, -34, 26, 'none', 0, `stroke="${d.k('#B4BDD6')}" stroke-width="2" stroke-dasharray="1.5 12"`)).join('') + ['M-52 -34L-20 -82H30L-2 -34ZM-20 -82L-2 -34M52 -34L26 -98'].map((q) => d.l(q, TINTA, 10) + d.l(q, color, 5.5)).join('') + d.l('M26 -98L20 -106H40', TINTA, 6) + d.l('M-20 -82L-23 -94', TINTA, 5) + d.r(-38, -101, 30, 8, '#20274B', 4) + d.c(-2, -34, 7, '#5B678F', 2),
  puesto: (d, { color = '#F2552C', letrero = 'FRUTAS' }, t, A) => { const k = 8, w = 240 / k; return d.r(-108, -210, 8, 210, '#6B4632') + d.r(100, -210, 8, 210, '#6B4632') + d.r(-112, -92, 224, 92, '#B8733F', 3) + [-60, -30].map((y) => d.l(`M-110 ${y}H110`, '#8A5230', 3)).join('') + [['#F2552C', -80], ['#F5BE45', -30], ['#5CB85C', 22], ['#C23A5A', 74]].map(([c, x]) => [0, 1, 2, 3, 4].map((i) => d.c(x + (i % 3) * 15 - 14 + (i > 2 ? 8 : 0), -100 - (i > 2 ? 13 : 0), 9.5, c, 2)).join('')).join('') + d.r(-104, -98, 208, 14, '#8A5230', 2) + Array.from({ length: k }, (_, i) => { const x = -120 + i * w; return d.p(`M${n(x + (4 - i) * 3)} -252H${n(x + w + (3 - i) * 3)}L${n(x + w)} -200Q${n(x + w / 2)} -182 ${n(x)} -200Z`, i % 2 ? '#F7F5EF' : color, 2.2); }).join('') + d.r(-62, -66, 124, 34, '#20274B', 5) + d.t(letrero, 0, -42, 21, '#FFF3C9'); },
  fuente: (d, {}, t) => d.e(0, -14, 150, 22, '#8792B8') + d.r(-150, -40, 300, 26, '#A9B4D2', 6) + d.e(0, -40, 142, 16, '#6FBCE8') + d.r(-10, -120, 20, 80, '#A9B4D2') + d.p('M-62 -122Q0 -84 62 -122Z', '#B9C4E0') + d.e(0, -122, 60, 8, '#8FD3FF') + [-1, 1].map((s) => [0, 1, 2].map((i) => { const f = (t * 0.9 + i / 3) % 1, w = 34 + i * 20; return d.l(`M0 -128Q${s * w * 0.5} ${-190 + i * 8} ${s * w} ${-122 + i * 4}`, '#CFEFFF', 3.4) + d.c(s * w * f, -128 - Math.sin(f * Math.PI) * 44, 3, '#FFFFFF', 0); }).join('')).join(''),
  maceta: (d, { hoja = '#3FA867', color = '#D9704A' }, t) => rot(mece(t, 2, 0.8), 0, -40, [-62, -34, -8, 20, 48].map((a, i) => rot(a, 0, -40, d.p('M0 -40C-20 -74 -14 -112 0 -132C14 -112 20 -74 0 -40Z', i % 2 ? hoja : oscuro(hoja, 0.15)) + d.l('M0 -46V-116', oscuro(hoja, 0.35), 2))).join('')) + d.p('M-26 -44L-19 0H19L26 -44Z', color) + d.r(-30, -54, 60, 13, claro(color, 0.12), 3),
  bolsas: (d) => d.p('M-34 0Q-44 -40 -16 -50L-20 -60H-4L-8 -50Q18 -40 10 0Z', '#2B3150') + d.p('M-6 0Q-10 -30 14 -38L10 -46H24L22 -38Q44 -28 38 0Z', '#3A4270') + d.l('M-24 -34Q-28 -20 -24 -10', '#5B678F', 3),
  // ——— Interior
  mesa: (d, { ancho = 150, color = '#B8733F' }) => { const a = ancho / 2; return d.r(-a + 10, -70, 9, 70, oscuro(color, 0.2)) + d.r(a - 19, -70, 9, 70, oscuro(color, 0.2)) + d.r(-a, -78, ancho, 10, color, 3); },
  silla: (d, { color = '#3F7FB8', lado = 1 }) => `<g transform="scale(${lado} 1)">` + d.r(-20, -46, 6, 46, '#6B4632') + d.r(16, -46, 6, 46, '#6B4632') + d.p('M-23 -46L-27 -98Q-26 -104 -20 -104Q-15 -104 -14 -98L-12 -46Z', color) + d.r(-23, -52, 48, 9, claro(color, 0.12), 4) + '</g>',
  sofa: (d, { color = '#3F7FB8', ancho = 210 }) => { const a = ancho / 2; return d.r(-a + 16, -10, 10, 10, '#6B4632') + d.r(a - 26, -10, 10, 10, '#6B4632') + d.r(-a + 12, -92, ancho - 24, 70, oscuro(color, 0.12), 16) + d.l(`M0 -88V-50`, oscuro(color, 0.4), 3) + d.r(-a + 22, -54, a - 22, 26, claro(color, 0.12), 8) + d.r(0, -54, a - 22, 26, claro(color, 0.12), 8) + d.r(-a, -66, 30, 58, color, 13) + d.r(a - 30, -66, 30, 58, color, 13) + d.r(-a + 20, -30, ancho - 40, 20, color, 5) + rot(-12, -a + 58, -66, d.r(-a + 38, -84, 38, 36, '#F5BE45', 7)); },
  cama: (d, { color = '#7A5BC4', ancho = 210 }) => { const a = ancho / 2; return d.r(-a, -104, 14, 104, '#8A5230', 5) + d.r(a - 12, -58, 12, 58, '#8A5230', 5) + d.r(-a + 10, -34, ancho - 20, 18, '#8A5230') + d.r(-a + 12, -56, ancho - 24, 24, '#F7F5EF', 8) + d.p(`M${-a + 66} -58Q${a - 40} -72 ${a - 12} -56V-26H${-a + 66}Z`, color) + d.r(-a + 54, -61, 22, 30, claro(color, 0.4), 6) + d.r(-a + 16, -72, 44, 20, '#FFFFFF', 9); },
  lampara: (d, { alto = 160, color = '#F5BE45' }, t, A) => d.r(-18, -6, 36, 6, '#39426A', 3) + d.r(-2.5, -alto + 36, 5, alto - 42, '#39426A') + d.p(`M-16 ${-alto}H16L28 ${-alto + 42}H-28Z`, A.luces ? '!#FFE29A' : color),
  televisor: (d, { encendido = true }, t) => d.r(-80, -46, 160, 46, '#8A5230', 4) + d.l('M0 -44V-4M-12 -24H-6M6 -24H12', TINTA, 2.6) + d.r(-12, -56, 24, 11, '#232A48') + d.r(-76, -146, 152, 92, '#141830', 6) + d.r(-69, -139, 138, 78, encendido ? '!#4F8FF0' : '#2B3358', 3, 0) + (encendido ? d.p('M-69 -139H-10L-52 -61H-69Z', '!#8FC0FF', 0, 'opacity=".5"') + d.p('M-10 -116L20 -100L-10 -84Z', '!#FFFFFF', 0) : ''),
  nevera: (d, { color = '#DCE4F2' }) => d.r(-36, -178, 72, 176, color, 7) + d.p('M16 -176H30Q36 -176 36 -170V-8Q36 -2 30 -2H16Z', oscuro(color, 0.16), 0) + d.l('M-36 -118H36', TINTA, 2.6) + d.r(-27, -156, 5, 28, '#8792B8', 2, 2) + d.r(-27, -108, 5, 44, '#8792B8', 2, 2) + d.r(-4, -158, 15, 15, '#F5BE45', 2, 1.6) + d.r(2, -98, 13, 17, '#F29BC0', 2, 1.6),
  estante: (d, { semilla: s = 1 }) => d.r(-52, -196, 104, 196, '#8A5230', 3) + [0, 1, 2, 3].map((i) => { const y = -146 + i * 46; let x = -44, q = d.r(-46, y - 40, 92, 41, '#5F3822', 0, 1.6); for (let k = 0; k < 8 && x < 34; k++) { const w = 7 + azar(s, i, k) * 6, h = 24 + azar(s, k, i) * 12; if (azar(s + 5, i, k) > 0.16) q += d.r(x, y - h, w, h, ['#E8452F', '#3F7FB8', '#F5BE45', '#3FA867', '#F7F5EF', '#7A5BC4'][Math.floor(azar(s, i * 9 + k) * 6)], 1, 1.6); x += w + 1.2; } return q; }).join(''),
  escritorio: (d, {}, t) => d.r(-84, -74, 168, 9, '#B8733F', 3) + d.r(-76, -65, 9, 65, '#8A5230') + d.r(28, -65, 48, 65, '#A5653A', 3) + d.l('M30 -44H74M30 -22H74M48 -54H56M48 -33H56M48 -11H56', TINTA, 2.2) + d.r(-46, -132, 78, 48, '#141830', 4) + d.r(-41, -127, 68, 38, '!#5C9BF5', 2, 0) + d.l('M-32 -116H4M-32 -106H14M-32 -97H-6', '!#DCEBFF', 3) + d.r(-12, -84, 10, 11, '#39426A', 0, 2) + d.p('M50 -74V-90H64V-74Z', '#F2552C') + d.l('M64 -87Q72 -85 64 -78', TINTA, 2.6),
  colgante: (d, { alto = 215, techo = 310, color = '#F5BE45' }, t, A) => d.r(-1.5, -techo, 3, techo - alto - 26, '#39426A', 0, 1.6) + d.p(`M-9 ${-alto - 28}H9L34 ${-alto}H-34Z`, color) + d.e(0, -alto, 34, 5, A.luces ? '!#FFF0C0' : '#FFF6D8', 2.2),
  cuadro: (d, { alto = 170, color = '#8FD3FF' }) => d.r(-38, -alto - 28, 76, 56, '#8A5230', 2) + d.r(-31, -alto - 21, 62, 42, color, 0, 2) + d.p(`M-31 ${-alto + 21}L-10 ${-alto - 6}L6 ${-alto + 10}L16 ${-alto}L31 ${-alto + 21}Z`, '#3FA867', 0) + d.c(17, -alto - 10, 6, '#FFD772', 0),
  reloj: (d, { alto = 200, hora = 10, minuto = 10 }) => { const m = (a, l) => `M0 ${-alto}L${n(Math.sin(a) * l)} ${n(-alto - Math.cos(a) * l)}`; return d.c(0, -alto, 22, '#F7F5EF', 4) + d.l(m(((hora % 12) + minuto / 60) * Math.PI / 6, 10), TINTA, 3.4) + d.l(m(minuto * Math.PI / 30, 15), TINTA, 2.4); },
  // ——— P1/P2 hábitos, interior y nutrición (cm, apoyo en 0,0)
  escalera_elevador(d, { abierto = 0, piso = '2', colorPared = '#F4EFE6', colorEscalon = '#DDD5C7' }) {
    const ab = lim(abierto, 0, 1), dx = ab * 39, cl = def((id) => `<clipPath id="${id}"><rect x="42" y="-190" width="90" height="190"/></clipPath>`);
    const pared = d.r(-162, -240, 318, 240, colorPared, 4, 2.4) + d.r(-162, -12, 318, 12, '#C9C1B4', 0, 1.8) + d.l('M22 -240V0', '#B8AE9E', 2.4);
    const macizo = d.p('M-160 0L20 -132V0Z', oscuro(colorEscalon, 0.14), 2.2);
    const peldanos = Array.from({ length: 6 }, (_, i) => {
      const x = -160 + i * 30, y = -(i + 1) * 22;
      return d.r(x, y, 30, 22, '#B8AE9E', 0, 2) + d.r(x - 2, y - 4, 34, 6, colorEscalon, 1.5, 2) + d.l(`M${x + 1} ${y - 2}H${x + 29}`, claro(colorEscalon, 0.45), 1.6);
    }).join('');
    const poste = (i) => { const x = -146 + i * 30, y = -(i + 1) * 22 - 4; return d.l(`M${x} ${y}V${y - 78}`, '#4A5A70', 5.2) + d.l(`M${x - 1} ${y - 2}V${y - 76}`, '#7487A0', 1.4); };
    const barandal = poste(0) + poste(2) + poste(5) + d.l('M-154 -96L12 -218', TINTA, 10) + d.l('M-154 -96L12 -218', '#4A5A70', 6.4) + d.l('M-153 -98L11 -220', '#8DA0B8', 1.8);
    const marco = d.r(34, -198, 106, 198, '#64748B', 3, 2.4) + d.r(42, -190, 90, 190, '#283449', 0, 2);
    const cabina = d.r(42, -190, 90, 190, '#E8E1D4', 0, 0) + d.r(42, -22, 90, 22, '#94A3B8', 0, 0) + d.r(56, -184, 62, 6, '!#FFF4D4', 2, 0) + d.l('M50 -90H124', '#CBD5E1', 4) + d.l('M50 -91H124', '#F8FAFC', 1.4);
    const hoja = (x) => d.r(x, -190, 45, 190, '#CBD5E1', 0, 2) + d.r(x + 6, -184, 14, 178, '#E2E8F0', 0, 0, 'opacity=".65"') + d.r(x + 34, -184, 9, 178, '#94A3B8', 0, 0, 'opacity=".45"');
    const puertas = cl.svg + `<g clip-path="${cl.url}">${cabina}${hoja(42 - dx)}${hoja(87 + dx)}${ab < 0.04 ? d.l('M87 -190V0', '#475569', 2.4) : ''}</g>` + d.p('M42 -190H132V0', 'none', 2.4);
    const panel = d.r(61, -226, 52, 22, '#283449', 4, 2) + d.t(piso, 80, -210, 14, '!#FFE29A') + d.p('M99 -219L105 -211H93Z', '#22C58B', 0);
    const botonera = d.r(142, -116, 10, 28, '#CBD5E1', 2, 1.8) + d.c(147, -106, 2.4, ab > 0.1 ? '!#22C58B' : '!#FFE29A', 1) + d.c(147, -96, 2.2, '#94A3B8', 1);
    return pared + macizo + peldanos + barandal + marco + puertas + panel + botonera;
  },
  espejo_cuerpo(d, { ancho = 65, alto = 175, color = '#C6925C', capa = 'todo' }) {
    const sx = ancho / 65, sy = alto / 175, brillo = d.p('M-22 -148L6 -160L-22 -74Z', '#F8FCFF', 0, 'opacity=".58"') + d.p('M2 -156L16 -156L-22 -42V-62Z', '#F8FCFF', 0, 'opacity=".36"') + d.l('M-19 -28L17 -136', '#F8FCFF', 3.2);
    if (capa === 'frente') return `<g transform="scale(${n(sx)} ${n(sy)})">${brillo}${d.r(-28, -169, 54, 152, 'none', 14, 2.8)}</g>`;
    const pie = d.p('M18 -134L33 -4H26L14 -128Z', oscuro(color, 0.25), 2.2) + d.l('M15 -34H29', oscuro(color, 0.3), 4) + d.r(-23, -15, 7, 15, oscuro(color, 0.18), 2.5, 2) + d.r(16, -15, 7, 15, oscuro(color, 0.18), 2.5, 2);
    const canto = d.r(-21, -173, 55, 160, oscuro(color, 0.22), 16, 2.6), marco = d.r(-31, -175, 60, 164, color, 16, 2.6) + d.r(-27, -171, 52, 156, claro(color, 0.15), 13, 0, 'opacity=".35"');
    const cristal = d.r(-24, -166, 46, 146, '#DDF0F8', 11, 2.2) + d.p('M-24 -152Q-24 -166 -10 -166H12Q22 -166 22 -156V-20H-12Z', '#EAF6FC', 0, 'opacity=".55"');
    return `<g transform="scale(${n(sx)} ${n(sy)})">${pie}${canto}${marco}${cristal}${capa === 'todo' ? brillo : ''}</g>`;
  },
  silla_oficina(d, { reclinada = 0, color = '#475569', lado = 1 }) {
    const rec = lim(reclinada, 0, 1), ang = -rec * 28, rda = (x) => d.c(x, -3.5, 3.5, '#283449', 1.6) + d.c(x, -3.5, 1.4, '#64748B', 0);
    const base = [[-28, -4], [-10, -7], [11, -7], [28, -4], [0, -2]].map(([x, y]) => d.l(`M0 -14L${x} ${y}`, '#2B3548', 5.2)).join('') + [-28, -10, 0, 11, 28].map(rda).join('') + d.r(-4.5, -28, 9, 16, '#2B3548', 2, 2) + d.r(-3, -46, 6, 19, '#94A3B8', 1, 1.8) + d.r(-12, -50, 24, 8, '#2B3548', 2.5, 2) + d.l('M6 -44L17 -41', '#2B3548', 3.4);
    const respaldo = rot(ang, -16, -50, d.p('M-16 -50Q-27 -56 -28 -78L-30 -106Q-29 -113 -21 -113H-14Q-10 -113 -11 -104L-13 -76Q-12 -58 -6 -50Z', '#2B3548', 2.4) + d.p('M-24 -58Q-29 -82 -26 -107H-16Q-13 -82 -16 -58Z', color, 1.8) + [-98, -88, -78, -68].map((y) => d.l(`M-25 ${y}H-15`, '#64748B', 1.4)).join('') + d.r(-29, -116, 18, 9, color, 4, 2));
    const asiento = d.r(-24, -58, 50, 12, color, 6, 2.4) + d.r(-21, -56, 44, 4, claro(color, 0.22), 2, 0) + d.r(-23, -49, 48, 4, '#2B3548', 2, 0);
    const brazo = rot(ang * 0.35, -16, -50, d.l('M-2 -54V-70', '#2B3548', 4.6) + d.r(-16, -74, 30, 6.5, '#334155', 3, 2) + d.l('M-13 -72H11', '#64748B', 1.5));
    return `<g transform="scale(${lado} 1)">${base}${respaldo}${asiento}${brazo}</g>`;
  },
  colchoneta_ejercicio(d, { enrollada = 0, color = '#2AA88D', largo = 185 }) {
    const e = lim(enrollada, 0, 1), canto = '#1B7E68', L = largo * (1 - e), x0 = -largo / 2, rx = x0 + L;
    const plana = L > 4 ? d.p(`M${n(x0 + 8)} -16H${n(rx + 6)}L${n(rx)} -4H${n(x0)}Z`, color, 2.2) + d.r(x0, -5, L, 5, canto, 2, 2) + d.l(`M${n(x0 + 12)} -10H${n(rx - 4)}`, claro(color, 0.28), 1.6) : '';
    const rad = 4.2 + e * 6.5, wR = rad * 2.4 + e * 38, cx = e > 0.99 ? -(wR - rad * 1.6) / 2 : rx, roll = e > 0.04 ? d.r(cx - rad * 0.8, -rad * 2, wR, rad * 2, color, rad, 2.2) + d.c(cx - rad * 0.2, -rad, rad, canto, 2.2) + d.c(cx - rad * 0.2, -rad, rad * 0.62, color, 1.5) + d.c(cx - rad * 0.2, -rad, rad * 0.26, '#145E4E', 1.2) + (e > 0.55 ? d.r(cx + e * 14, -rad * 2 - 0.5, 4.5, rad * 2 + 1, '#283449', 1.5, 1.2) : '') : '';
    return plana + roll;
  },
  mancuerna(d, { color = '#3B4659', centrada = false }) {
    const dy = centrada ? 7 : 0, cab = (x) => d.p(`M${x - 5} -13.5H${x + 5}L${x + 7} -7L${x + 5} -0.5H${x - 5}L${x - 7} -7Z`, color, 1.5) + d.p(`M${x - 4.2} -12.5H${x + 4.2}L${x + 5.6} -8H${x - 5.6}Z`, '#52617A', 0) + d.r(x - 5.5, -2.8, 11, 2, '#283449', 0.8, 0);
    return `<g transform="translate(0 ${dy})">` + d.r(-9.5, -8.8, 19, 3.6, '#CBD5E1', 1, 1.2) + d.l('M-4.5 -8.5V-5.5M-1.5 -8.5V-5.5M1.5 -8.5V-5.5M4.5 -8.5V-5.5', '#64748B', 0.9) + cab(-10) + cab(10) + '</g>';
  },
  cama_lateral(d, { colorManta = '#5E8CB8', colorMadera = '#BA8858', colorSabana = '#F4F1EA', capa = 'todo', bulto = 0.25 }) {
    const fondo = d.r(-101, -18, 12, 18, oscuro(colorMadera, 0.22), 2, 2.2) + d.r(89, -18, 12, 18, oscuro(colorMadera, 0.22), 2, 2.2) + d.r(-102, -95, 14, 95, colorMadera, 5, 2.6) + d.r(-98, -86, 6, 48, oscuro(colorMadera, 0.16), 2, 1.4) + d.r(90, -58, 13, 58, colorMadera, 4, 2.6) + d.r(-90, -32, 181, 18, oscuro(colorMadera, 0.12), 2, 2.4) + d.r(-89, -52, 180, 23, colorSabana, 7, 2.4) + d.l('M-84 -36H86', oscuro(colorSabana, 0.12), 2) + d.p('M-87 -52Q-88 -70 -68 -70Q-48 -69 -46 -51Z', '#FFFFFF', 2.2) + d.l('M-76 -62Q-66 -58 -56 -61', '#DFDBD2', 2);
    const h = 14 * lim(bulto, 0, 1.2), manta = d.p(`M-48 -52Q-12 ${n(-60 - h)} 44 ${n(-56 - h * 0.55)}Q78 -54 91 -50V-24H-48Z`, colorManta, 2.4) + d.p(`M-48 -52Q-40 -54 -34 -52V-24H-48Z`, colorSabana, 2.2) + d.l(`M-18 ${n(-51 - h * 0.45)}Q22 ${n(-46 - h * 0.35)} 74 -40`, claro(colorManta, 0.2), 2) + d.l('M-34 -28H90', oscuro(colorManta, 0.24), 2.8);
    return capa === 'fondo' ? fondo : capa === 'manta' ? manta : fondo + manta;
  },
  mesita_noche(d, { luz = 0, color = '#BA8858', colorPantalla = '#F4EFE6', conLampara = true }) {
    const l = lim(luz, 0, 1), halo = conLampara && l > 0.02 ? degradado([[0, '#FFE09E', 0.65 * l], [0.5, '#FFE09E', 0.2 * l], [1, '#FFE09E', 0]], true) : null;
    const mueble = d.r(-21, -12, 5, 12, oscuro(color, 0.22), 1.5, 2) + d.r(16, -12, 5, 12, oscuro(color, 0.22), 1.5, 2) + d.r(-24, -52, 48, 40, color, 3, 2.4) + d.r(-20, -47, 40, 14, claro(color, 0.14), 2, 1.8) + d.r(-20, -29, 40, 14, claro(color, 0.14), 2, 1.8) + d.c(0, -40, 2.2, '#E0A83E', 1.2) + d.c(0, -22, 2.2, '#E0A83E', 1.2) + d.r(-26, -58, 52, 6, claro(color, 0.1), 2, 2.2);
    const lampara = conLampara ? (halo ? halo.svg + `<circle cx="-2" cy="-84" r="34" fill="${halo.url}"/>` : '') + d.r(-10, -62, 16, 4, '#5E8CB8', 2, 1.6) + d.r(-4.5, -72, 5, 10, '#E0A83E', 1.5, 1.5) + d.p('M-11 -96H7L13 -72H-17Z', l > 0.05 ? '!#FFE09E' : colorPantalla, 2) + (l > 0.05 ? d.p('M-15 -72H11L24 -58H-26Z', '#FFE09E', 0, `opacity="${n(0.32 * l)}"`) : '') : '';
    return mueble + lampara;
  },
  barra_cocina(d, { ancho = 260, conEstufa = true, colorTablero = '#C9935B', colorAzulejo = '#E6EFF0' }) {
    const a = ancho / 2, cols = 10, rows = 4, dx = ancho / cols, dy = 54 / rows;
    const pared = d.r(-a, -156, ancho, 58, colorAzulejo, 0, 2.4) + Array.from({ length: rows }, (_, i) => d.l(`M${-a} ${n(-156 + i * dy)}H${a}`, '#CBD7DA', 1.2)).join('') + Array.from({ length: cols }, (_, i) => d.l(`M${n(-a + i * dx)} -156V-98`, '#CBD7DA', 1.2)).join('') + d.r(-a, -160, ancho, 5, colorTablero, 1, 1.8);
    const mueble = d.r(-a + 6, -10, ancho - 12, 10, '#CBD5E1', 0, 2) + d.r(-a, -92, ancho, 82, '#F7F4EE', 2, 2.4) + [-1, 0, 1].map((i) => { const cx = i * (ancho / 3.2), w = ancho / 3.45; return d.r(cx - w / 2, -84, w, 16, '#FFFFFF', 2, 1.6) + d.r(cx - 10, -77, 20, 2.5, '#64748B', 1, 0) + d.r(cx - w / 2, -64, w, 50, '#F1EEE7', 2, 1.6) + d.r(cx - w / 2 + 8, -46, 3, 14, '#64748B', 1, 0); }).join('');
    const tablero = d.r(-a - 4, -102, ancho + 8, 10, colorTablero, 3, 2.4) + d.l(`M${-a} -99H${a}`, claro(colorTablero, 0.28), 2) + d.l(`M${-a} -94H${a}`, oscuro(colorTablero, 0.22), 2);
    const ex = a - 68, estufa = conEstufa ? d.r(ex, -105, 58, 5, '#374151', 2, 1.8) + d.r(ex + 6, -108, 18, 3, '#1E2738', 1, 0) + d.r(ex + 32, -108, 20, 3, '#1E2738', 1, 0) + d.p(`M${ex + 22} -108L${ex + 25} -118H${ex + 59}L${ex + 62} -108Z`, '#374151', 2) + d.e(ex + 42, -118, 18, 3, '#475569', 1.6) + d.l(`M${ex + 59} -115L${ex + 78} -123`, colorTablero, 4.8) + d.l(`M${ex + 59} -115L${ex + 78} -123`, TINTA, 1.2) : '';
    return pared + mueble + tablero + estufa;
  },
  vaso_cafe_dulce(d, { variante = 'cafe', colorLiquido, popote = '#E05252', centrada = false }, t) {
    const dy = centrada ? 10 : 0, esRef = variante === 'refresco', liq = colorLiquido || (esRef ? '#7B2420' : '#8B5530');
    const pop = `<g transform="rotate(9 1 -16)">` + d.r(-0.7, -28, 2.4, 24, '#FFFFFF', 0.8, 0.9) + [-26, -22, -18, -14, -10].map((y) => d.l(`M-0.7 ${y}L1.7 ${y - 1.6}`, popote, 1.4)).join('') + '</g>';
    const cuerpo = d.p('M-3.4 0H3.4L5 -15H-5Z', liq, 1.2) + (esRef ? [0, 1, 2, 3, 4].map((i) => { const fy = -((t * 4 + i * 2.7) % 12) - 1.5; return d.c(-2.6 + (i % 3) * 2.4 + Math.sin(t * 2 + i) * 0.4, fy, 0.55 + (i % 2) * 0.25, '#FFE4D8', 0, 'opacity=".7"'); }).join('') : d.l('M-3.6 -9Q0 -6 3.5 -10M-3 -4Q0 -2 2.8 -5', '#B97B4A', 1.1));
    const hielo = d.r(-3.1, -13.6, 2.5, 2.4, '#D8F0FA', 0.5, 0.7) + d.r(0.4, -12.8, 2.4, 2.2, '#D8F0FA', 0.5, 0.7) + d.r(-1.2, -11.4, 2.1, 2, '#E8F7FC', 0.4, 0.6);
    const brillo = d.l('M-3.4 -13.5L-2.3 -1.8', '#FFFFFF', 0.9);
    const tapa = esRef ? d.r(-5.6, -16.4, 11.2, 1.8, '#E8F6FC', 0.8, 1) : d.p('M-4.3 -15Q0 -20.5 4.3 -15Z', '#FFF8EC', 0.9) + d.p('M-3.2 -16.8Q0 -21.2 3.2 -16.8Z', '#FFF8EC', 0.8) + d.p('M-5.4 -15A5.4 5.4 0 0 1 5.4 -15Z', '#E8F6FC', 1.1, 'opacity=".55"') + d.r(-5.7, -15.6, 11.4, 1.3, '#F4FBFF', 0.6, 0.9);
    return `<g transform="translate(0 ${dy})">${pop}${cuerpo}${hielo}${brillo}${tapa}</g>`;
  },
  vaso_agua_hielo(d, { nivel = 0.8, centrada = false }) {
    const dy = centrada ? 7 : 0, nv = lim(nivel, 0.15, 0.92), top = -13 * nv;
    return `<g transform="translate(0 ${dy})">` + d.p('M-3.4 0H3.4L4.6 -14H-4.6Z', '#E8F8FF', 1.1, 'opacity=".65"') + d.p(`M-3.2 -0.8H3.2L${n(3.4 + 1.1 * nv)} ${n(top)}H${n(-3.4 - 1.1 * nv)}Z`, '#BFEAFF', 0) + d.e(0, top, 3.4 + 1.1 * nv, 0.9, '#68C5EB', 0.8) + d.r(-2.6, top - 0.6, 2.4, 2.4, '#F0FBFF', 0.5, 0.7) + d.r(0.4, top - 0.2, 2.2, 2.2, '#DCF5FF', 0.5, 0.7) + d.l('M-3 -12.5L-2.1 -1.8', '#FFFFFF', 0.9) + [[-3.7, -5], [3.6, -8], [2.4, -3.5], [-1.8, -8.5], [3.9, -4.8]].map(([x, y]) => d.c(x, y, 0.45, '#FFFFFF', 0.4)).join('') + d.p('M-3.4 0H3.4L4.6 -14H-4.6Z', 'none', 1.1) + '</g>';
  },
  taza_cafe_negro(d, { color = '#F5F2EB', vapor = true, centrada = false }, t) {
    const dy = centrada ? 5 : 0;
    const asa = d.p('M4.2 -8.2Q7.8 -8.2 7.6 -4.8Q7.4 -1.8 3.9 -2.2', 'none', 2.4) + d.p('M4.2 -8.2Q7.8 -8.2 7.6 -4.8Q7.4 -1.8 3.9 -2.2', color, 1.3);
    const cuerpo = d.p('M-4.6 -9.4H4.6L4 -1.2Q3.8 0 2.5 0H-2.5Q-3.8 0 -4 -1.2Z', color, 1.1) + d.p('M1.8 -9H4.2L3.6 -1H1.4Z', oscuro(color, 0.14), 0, 'opacity=".65"') + d.e(0, -9.4, 4.6, 1.4, color, 1) + d.e(0, -9.4, 3.8, 0.95, '#3E271E', 0.6) + d.l('M-2.2 -9.6Q-1 -10 0.6 -9.6', '#6B4230', 0.6);
    const v = vapor ? [-2.1, 0, 2.1].map((x, i) => { const f = Math.sin(t * 2.4 + i * 2) * 0.9, up = ((t * 2.2 + i * 1.1) % 3) * 0.8; return `<g opacity="${n(0.75 - up * 0.18)}">${d.l(`M${n(x)} ${n(-11.5 - up)}Q${n(x + f)} ${n(-14 - up)} ${n(x - f * 0.6)} ${n(-16.5 - up)}T${n(x + f * 0.5)} ${n(-19.5 - up)}`, '#FFFFFF', 0.9)}</g>`; }).join('') : '';
    return `<g transform="translate(0 ${dy})">${asa}${cuerpo}${v}</g>`;
  },
  plato_vacio(d, { color = '#FAF8F4', diametro = 26 }) {
    const k = diametro / 26, migas = [[-4.5, -4.4], [-2.2, -3.5], [1.4, -4.9], [3.6, -3.8], [0.2, -3.1], [-1.3, -5.2]].map(([x, y], i) => d.c(x, y, i % 2 ? 0.38 : 0.5, i % 2 ? '#9A7443' : '#C9965B', 0)).join('');
    return `<g transform="scale(${n(k)})">` + d.e(0, -1.8, 8.6, 1.8, oscuro(color, 0.2), 1) + d.e(0, -4.5, 13, 4.4, color, 1.1) + d.e(0, -4.5, 9.5, 2.8, oscuro(color, 0.08), 0.7) + migas + d.p('M3.8 -4.4Q6.2 -7.2 8.2 -4.8Q6.2 -3.4 3.8 -4.4Z', '#4EA868', 0.6) + d.l('M4.2 -4.4L7.4 -4.8', '#2E7A45', 0.45) + '</g>';
  },
  plato_huevos(d, { color = '#FAF8F4', diametro = 26 }) {
    const k = diametro / 26, huevo = (x, y, a) => rot(a, x, y, d.e(x, y, 4.8, 3.1, '#FFFFFF', 0.9) + d.e(x, y + 0.5, 4.3, 1.9, '#E5E7EB', 0, 'opacity=".5"') + d.e(x, y - 0.3, 2.5, 1.9, '#F4A623', 0.7) + d.e(x + 0.5, y + 0.1, 1.8, 1.1, '#D48216', 0, 'opacity=".45"') + d.c(x - 0.8, y - 0.8, 0.5, '#FFE49E', 0) + d.c(x + 0.7, y - 0.2, 0.25, '#283449', 0) + d.c(x - 0.1, y - 0.9, 0.22, '#283449', 0) + d.c(x + 0.2, y + 0.4, 0.2, '#283449', 0));
    return `<g transform="scale(${n(k)})">` + d.e(0, -1.8, 8.6, 1.8, oscuro(color, 0.2), 1) + d.e(0, -4.5, 13, 4.4, color, 1.1) + d.e(0, -4.5, 9.5, 2.8, oscuro(color, 0.08), 0.7) + d.p('M-2.2 -6.2Q0 -8.8 2.4 -6.4Q0 -5.4 -2.2 -6.2Z', '#4EA868', 0.5) + huevo(-4.2, -5.2, -10) + huevo(4.1, -5, 12) + '</g>';
  },
  lata_atun(d, { colorEtiqueta = '#2E5F8A', tenedor = true }) {
    const tapa = rot(-24, 4.6, -5.8, d.e(3.2, -8.5, 4.2, 1.8, '#CBD5E1', 0.9) + d.e(2.2, -9.6, 2.4, 0.9, '#94A3B8', 0.6));
    const cuerpo = d.r(-5.5, -5.8, 11, 5.8, '#94A3B8', 1.1, 1) + d.r(-5.2, -4.8, 10.4, 3.6, colorEtiqueta, 0, 0.7) + d.p('M-2.4 -3Q0 -4.2 2.4 -3Q0 -1.8 -2.4 -3Z', '#F4EFE6', 0) + d.r(-4.2, -5.6, 1.8, 5.2, '#E2E8F0', 0, 0, 'opacity=".45"') + d.e(0, -5.8, 5.5, 1.8, '#CBD5E1', 0.9) + d.e(0, -5.8, 4.8, 1.3, '#C97E75', 0);
    const trozos = [[-2.2, -5.9, 1.7], [0.8, -6.2, 1.8], [2.4, -5.5, 1.4], [-0.4, -5.3, 1.5]].map(([x, y, r], i) => d.e(x, y, r, r * 0.56, i % 2 ? '#F4C4BD' : '#E8A69E', 0.45)).join('');
    const ten = tenedor ? rot(32, 3.8, -7, d.r(3.3, -12.6, 1, 6.8, '#CBD5E1', 0.4, 0.6) + d.r(2.4, -7.2, 2.8, 1.2, '#94A3B8', 0.3, 0.5) + d.l('M2.6 -6.2V-4.6M3.4 -6.2V-4.6M4.2 -6.2V-4.6M5 -6.2V-4.6', '#64748B', 0.45)) : '';
    return tapa + cuerpo + trozos + ten;
  },
  plato_pollo_legumbres(d, { color = '#FAF8F4', diametro = 26 }) {
    const k = diametro / 26;
    const pollo = d.p('M-9.5 -5.4Q-7 -9.6 -1.5 -8.8Q2.5 -8.1 2.8 -5.4Q2 -2.6 -4.2 -2.7Q-9 -3 -9.5 -5.4Z', '#D48A49', 0.95) + d.p('M-8.2 -6.4Q-4.5 -8.8 -0.6 -7.4Q-3.8 -5.2 -8.2 -6.4Z', '#E7A96C', 0) + d.l('M-6.8 -7.2L-5 -4.4M-4.6 -7.8L-2.8 -4.4M-2.2 -7.7L-0.6 -4.6M0 -7.2L1.2 -5', '#6F3B18', 0.85);
    const cuenco = d.p('M2.2 -6.2H11.6L10.4 -2.8Q6.9 -1.2 3.4 -2.8Z', '#F5F2EB', 0.9) + d.e(6.9, -6.2, 4.7, 1.7, '#2AA88D', 0.7) + d.e(6.9, -6.3, 4.1, 1.4, '#9A7443', 0) + [[5.1, -6.4, '#3B2F2F'], [6.8, -6.8, '#3B2F2F'], [8.6, -6.2, '#3B2F2F'], [6, -5.8, '#B89056'], [7.7, -5.7, '#5A4A4A'], [4.4, -6, '#B89056'], [9.1, -6.6, '#5A4A4A']].map(([x, y, c]) => d.e(x, y, 0.85, 0.52, c, 0)).join('') + d.p('M6.3 -6.8Q6.9 -8.6 7.8 -6.9Q7 -6.1 6.3 -6.8Z', '#3FA867', 0.45);
    return `<g transform="scale(${n(k)})">` + d.e(0, -1.8, 8.6, 1.8, oscuro(color, 0.2), 1) + d.e(0, -4.5, 13, 4.4, color, 1.1) + d.e(0, -4.5, 9.5, 2.8, oscuro(color, 0.08), 0.7) + pollo + cuenco + '</g>';
  },
  bolsa_botana(d, { color = '#E86F3A', acento = '#F7B733', migas = true }) {
    const papas = d.p('M-6.4 -21Q-8.2 -26.5 -3.6 -27.2Q-1 -26 -2 -21Z', '#F5C443', 1) + d.p('M-1.8 -21Q0 -28 3.6 -26.8Q5 -24.5 2.4 -21Z', '#F7D262', 1) + d.p('M2.6 -21Q6.2 -26.2 7.8 -24Q7.4 -21.2 4.8 -21Z', '#E8AE2F', 1);
    const bolsa = d.p('M-8.6 0L-7.4 -2H7.4L8.6 0Z', oscuro(color, 0.22), 1.1) + d.p('M-7.8 -2Q-9.6 -11 -7.6 -20.5L-5.2 -22.2L-2.8 -20.6L0 -22.8L3 -20.5L5.6 -22L7.8 -20.2Q9.6 -11 7.8 -2Z', color, 1.3) + d.p('M-7.4 -13.5Q0 -18.5 7.4 -13.5V-7.5Q0 -10.5 -7.4 -7.5Z', acento, 0.9) + d.c(0, -12, 3.4, '#FFF3C9', 0, 'opacity=".85"') + d.l('M-5.8 -19.5L-5 -3.5', '#FFFFFF', 1.4);
    const boca = d.p('M-7.6 -20.5L-5.2 -22.2L-2.8 -20.6L0 -22.8L3 -20.5L5.6 -22L7.8 -20.2L6.6 -19H-6.6Z', '#6B2C1A', 0.9);
    const m = migas ? d.p('M9.6 -0.8Q11.5 -2.4 13 -0.6Q11.4 0.4 9.6 -0.8Z', '#F5C443', 0.6) + d.c(-10.2, -0.6, 0.7, '#E8AE2F', 0.4) + d.c(14.2, -0.4, 0.5, '#D89A24', 0) : '';
    return papas + bolsa + boca + m;
  },
  ticket_caro(d, { arrugado = 0, tacha = false, total = '$$$$' }) {
    const a = lim(arrugado, 0, 1), sy = 1 - a * 0.24, dy = a * 2, ang = a * 9;
    const papel = d.p(`M-7 -31L-5 -32.2L-3 -31L-1 -32.2L1 -31L3 -32.2L5 -31L7 -32.2L${n(7 - a * 0.9)} -22L${n(7 + a * 0.7)} -11L7 -1L5 0L3 -1L1 0L-1 -1L-3 0L-5 -1L-7 0L${n(-7 - a * 0.6)} -12L${n(-7 + a * 0.9)} -23Z`, '#FCFBF7', 1.2);
    const renglones = [-26, -22.5, -19, -15.5].map((y, i) => d.l(`M-5 ${y}H${i % 2 ? 0.5 : 1.5}M3 ${y}H5`, '#64748B', 1.1)).join('') + d.l('M-5 -12H5', '#94A3B8', 0.8) + d.t('TOTAL', -0.4, -7.2, 3.1, '#283449') + d.t(total, 0, -2.8, 4.1, '#E05252');
    const pliegues = a > 0.08 ? d.l('M-6.4 -22L6.2 -17.5M-5.8 -11.5L6 -15M-4.6 -5L4.8 -9', '#D8D3C6', 0.7 + a * 0.6) : '';
    const x = tacha ? d.l('M-6.5 -27L6.5 -5M6.5 -27L-6.5 -5', '#FFFFFF', 3.4) + d.l('M-6.5 -27L6.5 -5M6.5 -27L-6.5 -5', '#E05252', 1.9) : '';
    return `<g transform="translate(0 ${n(-dy)}) rotate(${n(ang)}) scale(1 ${n(sy)})">${papel}${renglones}${pliegues}${x}</g>`;
  },
  tarjeta_gym(d, { tacha = false, texto = 'GYM VIP', precio = '$$$', centrada = false }) {
    const dy = centrada ? 7.5 : 0;
    const base = d.r(-12, -15, 24, 15, '#2E3F5E', 1.8, 1.2) + d.p('M-6 -15H10.2Q12 -15 12 -13.2V-1.8Q12 0 10.2 0H-2Z', '#3D5278', 0, 'opacity=".45"') + d.r(-12, -12.6, 24, 2.8, '#E0A83E', 0, 0) + d.r(-9.8, -8.6, 3.8, 2.8, '#F4D078', 0.6, 0.7) + d.t(texto, 1.8, -6.2, 3.2, '#FFFFFF') + d.t(precio, 1.8, -2.2, 3.4, '#F4D078') + d.r(-9.6, -4.4, 3.4, 1.2, '#CBD5E1', 0.4, 0) + d.c(-9.6, -3.8, 1, '#E0A83E', 0) + d.c(-6.2, -3.8, 1, '#E0A83E', 0);
    const x = tacha ? d.l('M-9.5 -12.5L9.5 -2.5M9.5 -12.5L-9.5 -2.5', '#FFFFFF', 3.4) + d.l('M-9.5 -12.5L9.5 -2.5M9.5 -12.5L-9.5 -2.5', '#E05252', 1.9) : '';
    return `<g transform="translate(0 ${dy})">${base}${x}</g>`;
  },
  papelera_interior(d, { color = '#64748B', papeles = false }) {
    const fondo = d.p('M-13.6 -35H13.6L10.4 0H-10.4Z', '#2B3548', 0, 'opacity=".82"');
    const hoja = papeles ? d.p('M-6 -33Q-2 -41 4 -37L6 -32Z', '#FCFBF7', 1.3) + d.p('M1 -33Q5 -39 9 -34L8 -30Z', '#E8E4DA', 1.1) : '';
    const malla = [-28, -21, -14, -7].map((y) => d.l(`M${n(-13.2 + (y + 35) * 0.085)} ${y}H${n(13.2 - (y + 35) * 0.085)}`, color, 1)).join('') + Array.from({ length: 5 }, (_, i) => { const x = -10 + i * 5; return d.l(`M${x * 1.28} -34L${x * 0.96} -2`, color, 1); }).join('') + [-1, 1].map((s) => Array.from({ length: 4 }, (_, i) => { const x0 = -12 + i * 5.8; return d.l(`M${n(x0)} -33L${n(x0 + s * 6)} -3`, '#475569', 0.9); }).join('')).join('');
    const aro = d.r(-10.5, -3.5, 21, 3.5, '#475569', 1.2, 1.8) + d.p('M-14 -35H14L10.5 0H-10.5Z', 'none', 2.2) + d.e(0, -35, 14, 3, '#94A3B8', 2) + d.e(0, -35, 12.2, 2, '#1E2738', 0);
    return fondo + hoja + malla + aro;
  },
  bateria_metabolica(d, { nivel = 0.8, encendida = true, etiqueta = '' }) {
    const nv = lim(nivel, 0, 1), llenas = encendida ? Math.round(nv * 5) : 0, col = !encendida ? '#94A3B8' : nv >= 0.5 ? '#22C58B' : '#F59E0B';
    const caja = d.r(-14, -14.5, 27, 14.5, '#283449', 2.8, 1.6) + d.r(13, -10, 2.6, 5.6, '#475569', 1, 1.3);
    const barras = Array.from({ length: 5 }, (_, i) => d.r(-11.4 + i * 4.7, -12, 3.6, 9.5, i < llenas ? col : '#475569', 0.9, 0.6)).join('');
    const llama = d.p('M-15.5 -12.5Q-19.5 -16 -16.8 -20.5Q-16.2 -17.5 -14.2 -19.2Q-12.6 -16 -15.5 -12.5Z', encendida && nv > 0 ? '#F59E0B' : '#94A3B8', 1) + (encendida && nv > 0 ? d.p('M-15.5 -13.6Q-17.2 -15.6 -15.6 -17.4Q-14.2 -15.6 -15.5 -13.6Z', '#FFE09E', 0) : '');
    const lbl = etiqueta ? d.t(etiqueta, 0, -17.2, 4.2, encendida ? col : '#94A3B8') : '';
    return caja + barras + llama + lbl;
  },
};
export const pinta = (tipo, q, A, z, t) => { if (!OBJETOS[tipo]) throw new Error(`objeto desconocido: ${tipo}. Hay: ${Object.keys(OBJETOS).join(' ')}`); return OBJETOS[tipo](lapiz(A, z), q, t, A); };
export const CUELGAN = ['cuadro', 'reloj', 'colgante'];
export const ANCHO_SOMBRA = { arbol: 60, banca: 92, carro: 205, bus: 410, bicicleta: 80, puesto: 125, fuente: 155, sofa: 108, cama: 108, mesa: 76, escritorio: 86, parada: 150, cerca: 0, nevera: 40, estante: 54, televisor: 84, arbusto: 66, flores: 50, roca: 48, escalera_elevador: 158, espejo_cuerpo: 38, silla_oficina: 34, colchoneta_ejercicio: 94, mancuerna: 18, cama_lateral: 104, mesita_noche: 27, barra_cocina: 132, vaso_cafe_dulce: 6, vaso_agua_hielo: 5, taza_cafe_negro: 6, plato_vacio: 13, plato_huevos: 13, lata_atun: 7, plato_pollo_legumbres: 14, bolsa_botana: 11, ticket_caro: 8, tarjeta_gym: 13, papelera_interior: 15, bateria_metabolica: 15 };
/** Halo y cono de una luz encendida, por delante del objeto. */
export function resplandor(tipo, q, A) {
  if (!A.luces || !['farola', 'lampara', 'colgante'].includes(tipo)) return '';
  const y = -(q.alto || { farola: 430, lampara: 160, colgante: 215 }[tipo]) + (tipo === 'colgante' ? 4 : 32), G = degradado([[0, '#FFE2A0', 0.75], [0.4, '#FFD98A', 0.22], [1, '#FFD98A', 0]], true), L = degradado([[0, '#FFE2A0', 0.34], [1, '#FFE2A0', 0]]), f = Math.min(1, 0.35 + A.luces), w = { farola: 150, lampara: 70, colgante: 130 }[tipo];
  return G.svg + L.svg + `<g opacity="${n(f)}">` + (q.doble ? [-46, 46] : [0]).map((x) => `<path d="M${x - 18} ${y + 12}H${x + 18}L${x + w} 0Q${x} 24 ${x - w} 0Z" fill="${L.url}"/><circle cx="${x}" cy="${y}" r="${tipo === 'farola' ? 120 : 80}" fill="${G.url}"/>`).join('') + '</g>';
}
