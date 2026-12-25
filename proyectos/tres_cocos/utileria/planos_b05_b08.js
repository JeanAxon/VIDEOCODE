// Tanda 2 de tres_cocos: beats 05 a 08. Cada acción cae en su palabra; nada va en segundos sueltos.
import { DEFS, actor, az, f, lim, suave, sale, en, sombra, palabra, campana, tiembla, tramos, camara, fondo, mesa, rotulo, pon, deLado, abraza, puntoDe } from './base.js';
import { HEROE } from './piezas.js';
import { frascoCapas, FRASCO_CREMA, VIDRIO_FRASCO, CUCHARA, trapoAbajo } from './proceso.js';
import { DEFS_RECETAS, ladoTrapo, puntaTrapo, nudoTrapo, pulpa, PUNADO, BANDEJA, GRANDE, dora, PALMA, bolArriba, BOL, huevoCrudo, monton, MANTEQUILLA, tazaMedida, CASCARA_HUEVO, HUEVO, nevera, BALDA, hornoDentro, bandeja, CUCHARA_PERFIL, MANGO_PERFIL, BLOQUE_CREMA } from './recetas.js';

const D = DEFS + DEFS_RECETAS;
const rect = (c, o) => `<rect x="-900" y="-900" width="2600" height="3200" fill="${c}" opacity="${o.toFixed(3)}"/>`;
const bota = (t, t0, k = 0.1) => { const d = t - t0; return d > 0 ? Math.exp(-d * 11) * Math.cos(d * 28) * k : 0; };
/** Frasco del video en la balda del refrigerador: misma escala y sitio en 05, 08 y el arranque del 09. */
export const FRASCO_BALDA = { x: 360, y: BALDA, e: 1.65 };
const frascoEn = (datos, dx = 0, dy = 0, r = 0) => en(frascoCapas(datos), FRASCO_BALDA.x + dx, FRASCO_BALDA.y + dy, FRASCO_BALDA.e, r);

/* ================================================================== 05 · dos caminos */
function caminos(t, v) {
  const tD = v.s('dos'), tL = v.s('líquido'), tDu = v.s('duerme'), tR = v.s('refrigerador'), tP = v.s('pulpa'), tG = v.s('galletas'), tN = v.s('noche');
  const abre = suave(t, 0.06, tD - 0.04), parte = sale(t, tD - 0.06, tD + 0.3), crece = suave(t, tP - 0.12, tP + 0.34), corte = 505 * parte - 165 * crece;
  // Abajo, el camino cálido: el trapo se abre y queda la pulpa.
  const X = 360, Yt = 640, q = 1 - abre, toma = suave(t, tP - 0.3, tP + 0.06), alza = suave(t, tP, tP + 0.34) * (1 - suave(t, tN + 0.12, tN + 0.42)), suelta = suave(t, tN + 0.06, tN + 0.3);
  const aprieta = toma * (1 - suelta) * (1 + 0.16 * campana(t, tP + 0.36, 0.26) + 0.16 * campana(t, tP + 0.62, 0.24)), forma = suave(t, tG - 0.22, tG + 0.06) * (1 - suave(t, tN - 0.06, tN + 0.16)), cuaja = suave(t, tG - 0.04, tG + 0.2) * (1 - suave(t, tN - 0.1, tN + 0.1));
  const C = { ...Object.fromEntries(['x', 'y', 'z'].map((k, i) => [k, tramos(t, [[0, 360, 590, 1.22], [tD - 0.06, 360, 600, 1.06], [tD + 0.3, 360, 566, 0.98], [tP - 0.12, 360, 560, 1.02], [tP + 0.36, 360, 600, 1.12], [v.dur, 360, 604, 1.2]])[i]])), t, tiembla: tiembla(t, tG, 5) };
  const rx = 178 - 58 * Math.min(1, aprieta) - 26 * (aprieta > 1 ? aprieta - 1 : 0) * 4, ry = 118 + 2 * forma, py = 768 - 84 * alza - 30 * alza * forma, base = 0.35 + 0.65 * Math.max(forma, 0.55 * alza);
  const cuerpo = cuaja >= 1 ? '' : en(pulpa(rx, ry, { base, desorden: 0.07 - 0.045 * forma, liso: 0.5 * forma, dorado: 0.5 * forma, id: 'C' }), X, py);
  const hecha = cuaja > 0 ? `<ellipse cx="${X}" cy="${f(py)}" rx="250" ry="230" fill="url(#tcLuz)" opacity="${cuaja.toFixed(2)}"/>${en(HEROE, X, py, 1.15 * (1 + 0.1 * campana(t, tG, 0.3)), 0, cuaja)}` : '';
  const ab = en(sombra(250, 38), X, Yt + 138 + 54 * abre) + en(`${en(trapoAbajo(0), 0, 122 * q, 1 - 0.62 * q)}${ladoTrapo(1, q)}${ladoTrapo(-1, q)}`, X, Yt - 60, 0.86);
  // Mientras se abre, la tela de atrás queda bajo la pulpa y los dos lados por delante.
  const atrasT = en(sombra(250, 38), X, Yt + 138 + 54 * abre) + en(trapoAbajo(0), X, Yt - 60 + 105 * q, 0.86 * (1 - 0.62 * q)), atras = ab, cerca = q > 0.2, lados = cerca ? en(`${ladoTrapo(1, q)}${ladoTrapo(-1, q)}`, X, Yt - 60, 0.86) + en(nudoTrapo(1 - suave(t, 0.02, 0.18)), X, Yt - 60, 0.86) : '';
  let manos = ['', ''];
  if (toma > 0 && suelta < 1) { const g = (capa) => [-1, 1].map((d) => pon({ ...deLado(d, { codoY: 60, sube: 0.12, cierre: 0.24, abre: 0.3 }), objeto: { svg: '', capa, agarre: 'pinza' } }, X + d * (rx - 14 + 400 * (1 - toma) + 380 * suelta), py + 12 + 60 * (1 - toma), 2.85)).join(''); manos = [actor('dibujo_manos', g('atras')), actor('dibujo_manos', g('delante'))]; }
  if (abre < 1 && t < tD) manos[1] += actor('dibujo_manos', [-1, 1].map((d) => { const [px, yy] = puntaTrapo(d, q), van = suave(t, tD - 0.2, tD); return pon({ ...deLado(d, { codoY: 60, sube: 0.3, cierre: 0.45, abre: 0.15 }), objeto: { svg: '', agarre: 'pinza' } }, X + px * 0.86 + d * 300 * van, Yt - 60 + yy * 0.86, 2.6); }).join(''));
  const sombraP = en(sombra(190 * (1 - 0.35 * alza), 26), X, 808, 1, 0, 1 - 0.3 * alza);
  // El frasco sale hacia el camino frío.
  const sube = Math.pow(lim((t - 0.3) / (tD - 0.16)), 2), fr = sube < 1 ? en(sombra(110, 20), 590, 668, 1, 0, 1 - sube) + actor('dibujo_frasco', en(frascoCapas({ nivel: 0.76, t }), 590, 668 - 900 * sube, 0.86)) : '';
  // Primer término cálido: lo que espera la pulpa para el beat 06.
  const espera = en(sombra(64, 14), 120, 1096) + en(HUEVO, 122, 1036, 1.02, -10) + en(sombra(60, 13), 226, 1104) + en(HUEVO, 226, 1052, 0.96, 14) + en(sombra(120, 18), 562, 1092) + en(`<ellipse cy="34" rx="104" ry="24" fill="#EFE6D0" stroke="#7E6F50" stroke-width="3"/>${en(MANTEQUILLA, -28, 6, 0.95)}${en(MANTEQUILLA, 34, 10, 0.95)}`, 562, 1054);
  const calido = camara(fondo(t, { luz: 1, y: 640 }) + rect('#F0A04B', 0.1 * parte), C, 0.35) + camara(mesa(t, { y: 600, adorno: false }) + espera + fr + (cerca ? actor('dibujo_trapo', atrasT) + actor('dibujo_pulpa', en(cuerpo, X * 0.5 * q, 690 * 0.5 * q, 1 - 0.5 * q)) + actor('dibujo_trapo', lados) : actor('dibujo_trapo', atras) + sombraP + manos[0] + actor('dibujo_pulpa', cuerpo + hecha)) + manos[1], C);
  if (parte <= 0) return D + calido;
  // Arriba, el camino frío, visto desde dentro del refrigerador.
  const puerta = sale(t, tR - 0.12, tR + 0.3), llega = sale(t, tD - 0.02, tL + 0.04), posa = suave(t, tL - 0.16, tL + 0.04), fuera = suave(t, tDu - 0.05, tDu + 0.3), e = (corte - 78) / 600, dy = -26 * (1 - posa) - 40 * (1 - suave(t, tD + 0.2, tL - 0.1)) - 20 * bota(t, tL + 0.04, 1), dx = 60 * (1 - llega);
  const datos = { nivel: 0.78, t }, [mx, my] = [FRASCO_BALDA.x + 176 + dx, FRASCO_BALDA.y - 250 + dy], mano = (capa) => (fuera < 1 ? pon({ ...deLado(1, { codoY: 40, sube: 0.1, cierre: 0.3, abre: 0.35 }), objeto: { svg: '', capa, agarre: 'pinza' } }, mx - 10 + 460 * fuera, my, 4.4) : '');
  const sobre = en(sombra(210, 30), FRASCO_BALDA.x, BALDA + 2, 1, 0, posa) + actor('dibujo_manos', mano('atras')) + actor('dibujo_frasco', frascoEn(datos, dx, dy)) + actor('dibujo_manos', mano('delante'));
  const frio = nevera(t, { puerta, cocina: fondo(t, { luz: 0.5 }), sobre });
  const yB = corte - 46 * e - 14;
  return `${D}${calido}<clipPath id="tcFrA"><rect x="-10" y="-10" width="740" height="${f(corte + 10)}"/></clipPath><g clip-path="url(#tcFrA)">${actor('dibujo_refrigerador', `<g transform="translate(${f(360 - 360 * e)} ${f(yB - BALDA * e)}) scale(${e.toFixed(4)})">${frio}</g>`)}</g><rect x="-10" y="${f(corte - 7)}" width="740" height="7" fill="#BDEBF0"/><rect x="-10" y="${f(corte)}" width="740" height="7" fill="#F5BE45"/>`;
}

/* ================================================================== 06 · la mezcla, desde arriba */
const B6 = Object.fromEntries(['Mézclala', 'huevo', 'azúcar', 'maicena', 'mantequilla'].map((p) => [p, palabra('beat_06', p)]));
const MESA_ARRIBA = (() => {
  let s = '<rect x="-900" y="-900" width="2600" height="3200" fill="#1F5446"/><ellipse cx="300" cy="560" rx="760" ry="820" fill="url(#tcLuz)" opacity=".42"/>';
  s += [150, 420, 690, 980, 1240].map((y, i) => `<path d="M-300 ${y}Q360 ${y + 16 + i * 3} 1020 ${y - 6}" stroke="#123A30" stroke-width="5" fill="none" opacity=".8"/>`).join('');
  s += Array.from({ length: 70 }, (_, i) => `<circle cx="${f(az(i) * 720)}" cy="${f(900 + az(i * 3) * 360)}" r="${f(1.5 + az(i * 5) * 4)}" fill="#FFF8E4" opacity="${(0.35 + az(i * 7) * 0.5).toFixed(2)}"/>`).join('');
  s += en(sombra(90, 40), 128, 1100) + en(CASCARA_HUEVO, 104, 1066, 1.2, -24) + en(CASCARA_HUEVO, 226, 1110, 1.12, 160);
  return s + `<g transform="translate(560 1096) rotate(-8)"><path d="M-130 -58L118 -70L136 56L-118 70Z" fill="#F4EBD6" stroke="#A8966C" stroke-width="4" stroke-linejoin="round"/><path d="M-130 -58L-96 6L-118 70M118 -70L92 0L136 56" stroke="#C7B78F" stroke-width="4" fill="none"/><path d="M-60 -30L52 -36L58 30L-54 36Z" fill="url(#tcMant)" stroke="#C99A2C" stroke-width="4" stroke-linejoin="round"/><path d="M-20 -32L-15 34M18 -34L24 32" stroke="#C99A2C" stroke-width="3"/></g>`;
})();
/** El bol en el segundo t del beat 06; el 07 lo sigue un instante (t > duración) para que la lista se pueda leer. */
export function bol(t) {
  const X = 360, Y = 640, { Mézclala: tP, huevo: tH, azúcar: tA, maicena: tZ, mantequilla: tM } = B6, giraDe = tM + 0.26, mezcla = suave(t, giraDe + 0.04, giraDe + 0.62), giro = 5.2 * Math.pow(lim((t - giraDe) / 1.0), 1.5);
  const golpe = [tP + 0.16, tH, tA, tZ, tM].reduce((n, g) => n + tiembla(t, g, 5, 16), 0), C = { x: 360, y: 520, z: 1.0 + 0.025 * suave(t, 0, 3.4), t, tiembla: golpe };
  // Lecho de pulpa: cae a puñados y se extiende.
  const lecho = sale(t, 0.02, tP + 0.3), dentro = [];
  let sobre = '';
  PUNADO.forEach((p, k) => { const q = lim((t + 0.1 - k * 0.07) / 0.2); if (q < 1) sobre += en(p, 300 + k * 60, -80 + (Y + 80) * q * q, 1.5, k * 60 + t * 200); });
  dentro.push(en(pulpa(212, 176, { base: 1, desorden: 0.06, liso: mezcla, dorado: 0.9 * mezcla, giro: giro * 0.6, id: 'L' }), 0, 6, 0.55 + 0.45 * lecho));
  const queda = 1 - mezcla, pone = (svg, t0, x, y, e, r = 0) => (t > t0 && queda > 0 ? en(svg, x, y, e * (0.55 + 0.45 * sale(t, t0, t0 + 0.14)) * (1 + bota(t, t0 + 0.06)), r, queda) : '');
  const ing = pone(huevoCrudo(5), tH, -112, -52, 1.12) + pone(huevoCrudo(9), tH + 0.14, -34, -112, 1.06, 40) + pone(monton(82, true, t), tA + 0.04, 104, -40, 1.05) + pone(monton(80, false), tZ + 0.04, -78, 84, 1.05) + pone(MANTEQUILLA, tM, 62, 74, 1.12, -8) + pone(MANTEQUILLA, tM + 0.1, 132, 52, 1.05, 22);
  dentro.push(`<g transform="scale(1 .84) rotate(${f(giro * 57.3)}) scale(1 1.19)">${ing}</g>`);
  if (mezcla > 0) dentro.push(`<g transform="scale(1 .83) rotate(${f(giro * 57.3)})" fill="none" stroke-linecap="round" opacity="${(mezcla * 0.9).toFixed(2)}">${[176, 134, 92, 50].map((r, i) => `<circle r="${r}" stroke="${i % 2 ? '#FFF7DC' : '#C79B4E'}" stroke-width="${11 - i}" pathLength="100" stroke-dasharray="${22 + i * 5} ${28 - i * 2}" stroke-dashoffset="${i * 17}"/>`).join('')}</g>`);
  // Cada taza entra por su lado, se inclina en su palabra y sale.
  const taza = (s, t0, color, cae) => { const ent = suave(t, t0 - 0.3, t0 - 0.12), sal = suave(t, t0 + 0.26, t0 + 0.44); if (ent <= 0 || sal >= 1) return ''; const x = s > 0 ? 128 : 592, y = 486, r = s * (62 * suave(t, t0 - 0.16, t0 - 0.02)); return cae + en(tazaMedida(s, color), x - s * 330 * (1 - ent) - s * 330 * sal, y, 1.0, r); };
  const lluvia = (x0, y0, x1, y1, t0, n, fn) => { let o = ''; for (let i = 0; i < n; i += 1) { const q = (t - t0 + 0.06 - az(i) * 0.24) / 0.15; if (q < 0 || q > 1) continue; o += fn(x0 + (x1 - x0) * q + (az(i * 3) - 0.5) * (20 + 70 * q), y0 + (y1 - y0) * q * q + (az(i * 7) - 0.5) * 20, i, q); } return o; };
  const huevosCaen = [0, 1].map((k) => { const q = lim((t - tH + 0.14 - k * 0.14) / 0.14); return q > 0 && q < 1 ? en(huevoCrudo(5 + k * 4), 150 + (k ? 176 : 98) * q, 500 + (k ? 28 : 88) * q * q, 0.75 + 0.25 * q, 80 * q) : ''; }).join('');
  sobre += actor('dibujo_huevos', taza(1, tH, '#FFE9A8', huevosCaen));
  sobre += actor('dibujo_azucar', taza(-1, tA, '#F4F8FA', lluvia(584, 500, 466, 600, tA, 90, (x, y, i) => `<rect x="${f(x)}" y="${f(y)}" width="8" height="8" fill="${i % 3 ? '#FFFFFF' : '#CDE4EE'}" stroke="#9DBBC8" stroke-width="1" transform="rotate(${i * 31} ${f(x)} ${f(y)})"/>`)));
  const nube = lim((t - tZ) / 0.6); if (nube > 0 && nube < 1) sobre += [0, 1, 2, 3, 4, 5].map((i) => `<ellipse cx="${f(282 + Math.cos(i * 1.05) * 130 * nube)}" cy="${f(716 - 60 * nube + Math.sin(i * 1.05) * 70 * nube)}" rx="${f(60 + 60 * nube)}" ry="${f(44 + 40 * nube)}" fill="url(#tcVapor)" opacity="${((1 - nube) * 0.85).toFixed(2)}"/>`).join('');
  sobre += actor('dibujo_maicena', taza(1, tZ, '#FFFDF6', lluvia(136, 500, 280, 716, tZ, 60, (x, y, i, q) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(6 + az(i) * 12 + 6 * q)}" fill="#FFFDF6" opacity=".8"/>`)));
  // La mantequilla resbala desde la derecha: dos cucharadas.
  [0, 1].forEach((k) => { const q = lim((t - tM + 0.2 - k * 0.1) / 0.2); if (q > 0 && q < 1) sobre += en(MANTEQUILLA, 760 - (k ? 268 : 338) * q, 380 + (k ? 312 : 334) * q * q, 1.15, -90 * (1 - q)); });
  // La cuchara da la vuelta que une todo.
  const entra = suave(t, giraDe - 0.12, giraDe + 0.08);
  if (entra > 0) { const a = giro - 0.9, x = X + Math.cos(a) * 96 + 300 * (1 - entra), y = Y + 10 + Math.sin(a) * 74 - 260 * (1 - entra), r = 46 + Math.cos(a) * 7, [mx, my] = puntoDe(x, y, r, 0, -330); sobre += actor('dibujo_cuchara', abraza(deLado(1, { codoY: 20, sube: 0, cierre: 0.3 }), mx, my, 2.9, en(CUCHARA, x, y, 1, r))); }
  const R = (n, txt, x, y, t0, o = {}) => rotulo(n, txt, x, y, t, t0, { letra: 34, ...o });
  return D + camara(MESA_ARRIBA + en(bolArriba, X, Y) + `<clipPath id="tcBo6"><ellipse cx="${X}" cy="${Y}" rx="${f(BOL.rx * 0.9)}" ry="${f(BOL.ry * 0.89)}"/></clipPath><g clip-path="url(#tcBo6)">${actor('dibujo_bol', en(dentro.join(''), X, Y))}</g>${sobre}`, C)
    + R('rotulo_pulpa', ['2 TAZAS', 'DE PULPA'], 186, 160, tP + 0.06, { color: '#F5BE45' }) + R('rotulo_huevo', '2 HUEVOS', 534, 160, tH - 0.12) + R('rotulo_azucar', ['½ TAZA', 'DE AZÚCAR'], 186, 274, tA - 0.1) + R('rotulo_maicena', ['½ TAZA', 'DE MAICENA'], 534, 274, tZ - 0.14) + R('rotulo_mantequilla', '2 CUCHARADAS DE MANTEQUILLA', 360, 372, tM - 0.24, { color: '#F5BE45', letra: 32 });
}

/* ================================================================== 07 · bolita, palma y horno */
function aplasta(t, v) {
  const tA = v.s('aplástalas'), hit = tA + 0.14, X = 360, Y = 812, llega = sale(t, 0, 0.42), baja = Math.pow(lim((t - hit + 0.2) / 0.2), 2), pisa = suave(t, hit, hit + 0.17), alza = suave(t, hit + 0.34, hit + 0.62), visto = alza > 0.02;
  const [cx, cy, z] = tramos(t, [[0, 380, 610, 1.3], [hit - 0.1, 360, 640, 1.24], [hit + 0.2, 360, 660, 1.36], [hit + 0.4, 360, 650, 1.3], [hit + 0.78, 360, 610, 0.98], [v.dur, 360, 612, 1.02]]), C = { x: cx, y: cy, z, t, tiembla: tiembla(t, hit, 13) };
  const r0 = 150, alto = 2 * r0 * (1 - pisa) + 86 * pisa, ancho = r0 + 96 * pisa, xB = X + 620 * (1 - llega), g = ((xB - X) / r0);
  // La bandeja ya está debajo: la bolita se aplasta donde se va a hornear.
  let s = en(bandeja(520, 700, 430), X, 610);
  const otros = suave(t, hit + 0.3, hit + 0.4) > 0 ? [[-272, -92, 1.36, 1], [272, -92, 1.36, 2], [0, -150, 1.2, 3]].map(([dx, dy, e, k], i) => { const p = sale(t, hit + 0.36 + i * 0.07, hit + 0.56 + i * 0.07); return en(sombra(150, 26), X + dx, Y + dy + 4, e, 0, p) + en(BANDEJA[k].cruda, X + dx, Y + dy - 30, e * (0.7 + 0.3 * p) * (1 + bota(t, hit + 0.5 + i * 0.07, 0.06)), 0, lim(p * 3)); }) : [];
  if (otros.length) s += otros[2] + otros[0] + otros[1];
  s += en(sombra(ancho * 1.12, 30), xB, Y + 6);
  if (!visto) s += en(pulpa(ancho, alto / 2, { base: 1, liso: 1, dorado: 0.4, giro: g, desorden: 0.015 + 0.03 * pisa, id: 'B' }), xB, Y - alto / 2);
  else s += en(BANDEJA[0].cruda, X, Y - 62, 2.02 - 0.42 * suave(t, hit + 0.4, hit + 0.78));
  const yM = pisa > 0 ? Y - alto + 26 * pisa + 6 : Y - alto - 420 * (1 - baja);
  const mano = t > hit - 0.2 && alza < 1 ? actor('dibujo_manos', en(PALMA, xB + 30, yM - 520 * alza - 0, 1.12, -3 * pisa)) : '';
  const contacto = pisa > 0 && !visto ? `<ellipse cx="${xB}" cy="${f(Y - alto + 34)}" rx="${f(ancho * 0.8 * pisa)}" ry="${f(22 * pisa)}" fill="#6E4B1E" opacity="${(0.4 * pisa).toFixed(2)}"/>` : '';
  const migas = t > hit + 0.08 && t < hit + 0.7 ? Array.from({ length: 16 }, (_, i) => { const d = t - hit - 0.08, l = i % 2 ? 1 : -1, x = X + l * (ancho + 60 * az(i) + 260 * az(i * 3) * d), y = Y - 20 - 260 * az(i * 5) * d + 700 * d * d; return y < Y + 30 ? `<circle cx="${f(x)}" cy="${f(y)}" r="${f(3 + az(i * 7) * 5)}" fill="#FFF3D0" stroke="#C6A868" stroke-width="1.5"/>` : ''; }).join('') : '';
  // Primer término: las bolitas que faltan.
  const faltan = [[96, 1130, 74, 3], [246, 1156, 66, 5], [640, 1140, 80, 7]].map(([x, y, r, k]) => en(sombra(r * 1.1, 16), x, y + r - 4) + en(pulpa(r, r, { base: 1, liso: 1, dorado: 0.4, giro: k, desorden: 0.02, semilla: k, id: `F${k}` }), x, y)).join('');
  return D + camara(fondo(t, { y: 480 }), C, 0.35) + camara(mesa(t, { y: 560, adorno: false }) + actor('dibujo_masa', s + contacto) + mano + migas + faltan, C);
}
const SITIOS = [[-166, 44, 0.62, 1], [0, 44, 0.62, 2], [166, 44, 0.62, 3], [-204, 140, 0.77, 0], [0, 140, 0.77, 3], [204, 140, 0.77, 1]];
const ROT_HORNO = (t, t0) => rotulo('rotulo_horno', ['180 °C', 'MÍRALAS DESDE LOS 15 MIN'], 360, 196, t, t0, { color: '#F0A04B', letra: 36 });
function horno(t, v) {
  const p = sale(t, 0, 0.5), C = { x: 360, y: 560, z: 1.0 + 0.26 * suave(t, 0.4, v.dur + 0.1), t }, e = 1.7 - 0.62 * p, y = 640 + 420 * (1 - p);
  const lleva = en(sombra(330, 40), 360, y + 250 * e, 1, 0, 0.6 * p) + en(bandeja(286, 352, 214, 1) + SITIOS.map(([x, yy, k, i]) => en(sombra(112, 20), x, yy + 24, k) + en(dora(BANDEJA[i], 0.12 * suave(t, 0.4, v.dur), `h${x}_${yy}`.replace(/-/g, 'n')), x, yy, k)).join(''), 360, y, e);
  return D + camara(actor('dibujo_horno', hornoDentro(t, lleva)), C) + ROT_HORNO(t, 0.12);
}
function dorado(t, v) {
  const tB = v.s('bordes'), p = suave(t, 0, v.dur - 0.14), C = { x: 360 + 70 * suave(t, tB - 0.1, tB + 0.35), y: 560 + 30 * suave(t, tB - 0.1, tB + 0.35), z: 1.0 + 0.06 * suave(t, 0, tB) + 0.2 * suave(t, tB - 0.1, tB + 0.4), t };
  const calor = Array.from({ length: 9 }, (_, i) => { const q = (t * (0.7 + az(i) * 0.5) + az(i * 3)) % 1; return `<ellipse cx="${f(70 + az(i * 5) * 580 + Math.sin(t * 4 + i) * 14)}" cy="${f(620 - q * 420)}" rx="${f(26 + 40 * q)}" ry="${f(60 + 50 * q)}" fill="url(#tcVapor)" opacity="${(Math.sin(q * Math.PI) * 0.22).toFixed(2)}"/>`; }).join('');
  const atras = [[70, 456, 1.2, 1], [376, 438, 1.12, 2], [684, 460, 1.2, 3]].map(([x, y, e, i]) => en(sombra(130, 24), x, y + 30, e) + en(dora(BANDEJA[i], 0.85 * p, `d${i}`), x, y, e)).join('');
  const delante = en(sombra(150, 26), 40, 1110, 1.9) + en(dora(BANDEJA[2], p, 'd9'), 40, 1066, 2.0) + en(sombra(150, 26), 660, 1120, 1.9) + en(dora(BANDEJA[1], p, 'd8'), 664, 1078, 2.0);
  const s = `<rect x="-900" y="-900" width="2600" height="3200" fill="url(#tcHorno)"/><ellipse cx="360" cy="260" rx="620" ry="330" fill="url(#tcBrasa)"/><path d="M-60 250L780 250" stroke="#FF7A1E" stroke-width="30" opacity=".45"/><path d="M-60 250L780 250" stroke="#FFD98C" stroke-width="12"/>${en(bandeja(620, 1100, 1200, 1), 360, 372)}${atras}${en(sombra(330, 52), 360, 742)}${actor('dibujo_galletas', en(dora(GRANDE, p, 'gr', GRANDE.rx, GRANDE.ry), 360, 640))}${delante}${calor}`;
  return D + camara(actor('dibujo_horno', s), C) + ROT_HORNO(t + 1, 0);
}

/* ================================================================== 08 · la crema subió */
const crema8 = (t, tF, tS) => ({ nivel: FRASCO_CREMA.nivel, t, aclara: suave(t, tF - 0.5, tS + 0.75), crema: 0.05 + 0.27 * suave(t, tF - 0.3, tS) + 0.68 * suave(t, tS - 0.16, tS + 0.6), firmeza: suave(t, tS + 0.3, tS + 0.7) });
function amanece(t, v) {
  const tM = v.s('mañana'), tF = v.s('frasco'), tS = v.s('subió'), puerta = 1 - suave(t, tM - 0.06, tM + 0.42), sol = suave(t, tM - 0.02, tM + 0.4);
  const [cy, z] = tramos(t, [[0, 640, 0.94], [tM, 640, 0.96], [tF - 0.16, 640, 1.0], [tF + 0.3, 640, 1.2], [tS - 0.2, 630, 1.26], [tS + 0.4, 600, 1.42], [v.dur, 596, 1.46]]), C = { x: 360, y: cy, z, t };
  const sobre = en(sombra(210, 30), 360, BALDA + 2) + actor('dibujo_frasco', frascoEn(crema8(t, tF, tS)));
  return D + camara(actor('dibujo_refrigerador', nevera(t, { puerta, sol, cocina: fondo(t, { luz: 1 }), sobre })), C) + (t > tS - 0.05 ? actor('dibujo_crema', '<g/>') : '');
}
/** Detalle del final: la cuchara golpea dos veces la crema, no se hunde y levanta un bloque. */
function firme(t, v) {
  const tF = v.s('firme'), g1 = 0.12, g2 = tF + 0.02, hunde = suave(t, g2 + 0.1, g2 + 0.2), lev = suave(t, g2 + 0.2, v.dur - 0.06), E = FRASCO_BALDA.e, yS = BALDA - (14 + 250 * FRASCO_CREMA.nivel) * E;
  const rebote = (g) => (t < g ? Math.pow(lim((g - t) / 0.13), 1) : Math.sin(lim((t - g) / 0.16) * Math.PI) * 0.45), alto = t < (g1 + g2) / 2 ? rebote(g1) : t < g2 + 0.1 ? rebote(g2) : 0;
  const x = 352, y = yS - 74 * alto + 8 + 54 * hunde - 306 * lev, eC = 1.42, giro = -4 * hunde + 3 * lev, golpe = tiembla(t, g1, 6, 16) + tiembla(t, g2, 10, 16), [cy, z] = tramos(t, [[0, 536, 1.28], [g2 + 0.12, 536, 1.33], [v.dur - 0.05, 492, 1.12], [v.dur + 0.2, 492, 1.12]]), C = { x: 372, y: cy, z, t, tiembla: golpe };
  const [mx, my] = puntoDe(x, y, giro, ...MANGO_PERFIL, eC), cuchara = actor('dibujo_cuchara', abraza(deLado(1, { codoY: 0, sube: 0, cierre: 0.32, abre: 0.2 }), mx, my, 3.1, en(CUCHARA_PERFIL, x, y, eC, giro)));
  const bloque = hunde > 0.5 ? en(BLOQUE_CREMA, x - 6, y - 26, 1.42, giro) : '', hueco = hunde > 0.5 ? 1 : 0;
  const ondas = [g1, g2].map((g) => { const q = (t - g) / 0.24; return q > 0 && q < 1 ? `<g stroke="#FFFFFF" stroke-width="7" stroke-linecap="round" opacity="${(1 - q).toFixed(2)}"><path d="M${f(x - 90 - 40 * q)} ${f(yS - 20)}l-26 -12M${f(x - 76 - 30 * q)} ${f(yS - 54 - 12 * q)}l-20 -22"/></g>` : ''; }).join('');
  // Bajo la superficie, la crema tapa la cuchara; el vidrio va siempre por delante mientras está dentro.
  const frasco = actor('dibujo_frasco', frascoEn({ ...FRASCO_CREMA, t, hueco })), pieza = cuchara + actor('dibujo_crema', bloque);
  const metida = hunde > 0 && y > yS - 6, corteC = `<clipPath id="tcMet"><path d="M-400 -900L1100 -900L1100 ${f(yS)}L${f(360 + 80)} ${f(yS)}Q360 ${f(yS + 30)} ${f(360 - 80)} ${f(yS)}L-400 ${f(yS)}Z"/></clipPath>`;
  const sobre = en(sombra(210, 30), 360, BALDA + 2) + frasco + (metida ? `${corteC}<g clip-path="url(#tcMet)">${pieza}</g>` : pieza) + (lev < 0.75 ? en(VIDRIO_FRASCO, FRASCO_BALDA.x, FRASCO_BALDA.y, E) : '') + ondas;
  return D + camara(actor('dibujo_refrigerador', nevera(t + 3, { puerta: 0, sol: 1, cocina: fondo(t, { luz: 1 }), sobre })), C);
}

export const PLANOS_B05_B08 = {
  beat_05: [{ en: 'inicio', quieta: true, svg: caminos }],
  beat_06: [{ en: 'inicio', quieta: true, svg: (t) => bol(t) }],
  // El bol sigue hasta «bolitas» para dar tiempo a leer la lista (son 0,3 s: no llega a plano propio).
  beat_07: [{ en: 'inicio', quieta: true, svg: (t, v) => { const c = v.s('bolitas'); return t < c ? bol(t + 3.7) : aplasta(t - c, { s: (x) => v.s(x) - c, dur: v.dur - c }); } }, { en: 'horno', quieta: true, svg: horno }, { en: 'doren', quieta: true, svg: dorado }],
  beat_08: [{ en: 'inicio', quieta: true, svg: amanece }, { en: 'quedó', quieta: true, svg: firme }],
};
