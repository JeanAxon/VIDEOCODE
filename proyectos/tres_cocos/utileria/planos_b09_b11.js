// Tanda 3 de tres_cocos: beats 09 a 11. Cada acción cae en su palabra; nada va en segundos sueltos.
import { DEFS, actor, az, f, lim, suave, sale, en, sombra, palabra, campana, tiembla, tramos, camara, fondo, mesa, rotulo, pon, deLado, deArriba, abraza, puntoDe } from './base.js';
import { cerrada, mancha, aceite, leche, chorro, PILA, HEROE, R_HEROE } from './piezas.js';
import { CUCHARA, CASCARA_VACIA, frascoCapas, FRASCO, FRASCO_DENTRO } from './proceso.js';
import { DEFS_RECETAS, BLOQUE_CREMA, nevera, BALDA } from './recetas.js';
import { DEFS_ACEITE, enCrema, cremaRasante, burbuja, claroAceite, perlas } from './aceite_real.js';
import { dibujarGancho, TIEMPOS_GANCHO } from './planos_b01_b04.js';

const D = DEFS + DEFS_RECETAS + DEFS_ACEITE;
const CIELO = (c, o) => `<rect x="-900" y="-900" width="2600" height="3200" fill="${c}" opacity="${o.toFixed(3)}"/>`;

/* ================================================================== 09 · la crema se vuelve aceite */
/** Llama azul: base en (0,0), alto h. */
const llama = (h, t, i) => { const m = Math.sin(t * 17 + i * 2.1) * h * 0.09; return `<path d="M${f(-h * 0.3)} 0Q${f(-h * 0.36)} ${f(-h * 0.5)} ${f(m)} ${f(-h)}Q${f(h * 0.36)} ${f(-h * 0.5)} ${f(h * 0.3)} 0Z" fill="#2F8FF0" stroke="#A8E2FF" stroke-width="2"/><path d="M${f(-h * 0.14)} 0Q${f(-h * 0.14)} ${f(-h * 0.35)} ${f(m * 0.5)} ${f(-h * 0.6)}Q${f(h * 0.16)} ${f(-h * 0.35)} ${f(h * 0.14)} 0Z" fill="#DDF6FF"/>`; };
const PERILLA = '<circle cy="7" r="66" fill="#08150F" opacity=".6"/><circle r="62" fill="url(#tcAcero)" stroke="#1D282B" stroke-width="4"/><circle r="47" fill="#323E42" stroke="#0F1719" stroke-width="3"/><path d="M-14 -58L14 -58L11 50L-11 50Z" fill="#DCE5EA" stroke="#1D282B" stroke-width="3"/><path d="M0 -52L0 -18" stroke="#E8622C" stroke-width="9" stroke-linecap="round"/>';
/** Desde arriba: tres trozos caen en la olla, la perilla baja la llama, todo se derrite y la cuchara gira. */
function funde(t, v) {
  const tP = v.s('Ponla'), tF = v.s('fuego'), tB = v.s('bajito'), tSin = v.s('sin'), tR = v.s('revolver'), X = 360, Y = 440, RX = 268, RY = 212;
  const baja = suave(t, tF - 0.02, tB + 0.2), h = 78 - 46 * baja, m = suave(t, tB - 0.2, tR - 0.05), C = { x: 360, y: 520, z: 1.03 + 0.09 * suave(t, tSin, v.dur), t, tiembla: tiembla(t, tP + 0.12, 7) };
  let s = '<rect x="-900" y="-900" width="2600" height="1910" fill="url(#tcEsmalte)"/><ellipse cx="300" cy="300" rx="620" ry="520" fill="url(#tcLuz)" opacity=".5"/>';
  // Parrilla de hierro, brillo de la llama y olla.
  s += `<g stroke-linecap="round"><path d="M-60 330L780 330M-60 640L780 640M60 100L60 830M660 100L660 830" stroke="#050B0A" stroke-width="30"/><path d="M-60 324L780 324M-60 634L780 634M55 100L55 830M655 100L655 830" stroke="#4B5B5B" stroke-width="7"/></g><ellipse cx="${X}" cy="${Y + 190}" rx="${f(350)}" ry="${f(150)}" fill="url(#tcFuego)" opacity="${(0.95 - 0.35 * baja).toFixed(2)}"/>`;
  for (const d of [-1, 1]) s += `<path d="M${X + d * (RX - 8)} ${Y - 30}Q${X + d * (RX + 62)} ${Y - 34} ${X + d * (RX + 60)} ${Y + 16}Q${X + d * (RX + 58)} ${Y + 62} ${X + d * (RX - 14)} ${Y + 58}" stroke="#1D282B" stroke-width="32" fill="none"/><path d="M${X + d * (RX - 8)} ${Y - 30}Q${X + d * (RX + 62)} ${Y - 34} ${X + d * (RX + 60)} ${Y + 16}Q${X + d * (RX + 58)} ${Y + 62} ${X + d * (RX - 14)} ${Y + 58}" stroke="#93A2A4" stroke-width="20" fill="none"/>`;
  s += `<path d="M${X - RX} ${Y}L${X - RX * 0.93} ${Y + 84}A${f(RX * 0.93)} ${f(RY * 0.93)} 0 0 0 ${f(X + RX * 0.93)} ${Y + 84}L${X + RX} ${Y}Z" fill="url(#tcOlla)" stroke="#161F22" stroke-width="4"/>`;
  s += Array.from({ length: 17 }, (_, i) => { const a = 0.3 + (i / 16) * 2.54; return en(llama(h * (0.85 + 0.3 * az(i)), t, i), X + Math.cos(a) * RX * 0.95, Y + 92 + Math.sin(a) * RY * 0.95); }).join('');
  s += `<ellipse cx="${X}" cy="${Y}" rx="${RX}" ry="${RY}" fill="#C8D5D7" stroke="#161F22" stroke-width="4"/><ellipse cx="${X}" cy="${Y + 3}" rx="${RX - 15}" ry="${RY - 14}" fill="#39464B"/><path d="M${X - RX + 16} ${Y + 6}A${RX - 16} ${RY - 14} 0 0 1 ${X + RX - 16} ${Y + 6}A${RX - 30} ${RY - 40} 0 0 0 ${X - RX + 16} ${Y + 6}Z" fill="#222C30"/><ellipse cx="${X}" cy="${Y + 22}" rx="${RX - 32}" ry="${RY - 38}" fill="#7F8E92"/>${[0.4, 0.62, 0.84].map((k) => `<ellipse cx="${X}" cy="${Y + 22}" rx="${f((RX - 32) * k)}" ry="${f((RY - 38) * k)}" fill="none" stroke="#B8C6C9" stroke-width="3" opacity=".5"/>`).join('')}`;
  // Charco que crece, con canto.
  const k = 0.42 * suave(t, tP + 0.25, tB + 0.3) + 0.59 * m, charco = (dy, kk = 1) => cerrada(Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * 6.2832, r = k * kk * (1 + (1 - m * 0.85) * (0.13 * Math.sin(3 * a + 1) + 0.08 * Math.sin(5 * a + t * 2))); return [X + Math.cos(a) * (RX - 34) * r, Y + 24 + Math.sin(a) * (RY - 40) * r + dy]; }));
  const gira = suave(t, tSin + 0.05, tSin + 0.35), th = -0.6 + Math.max(0, t - tSin - 0.12) * 6.4, tx = X + Math.cos(th) * 128, ty = Y + 46 + Math.sin(th) * 80;
  let cr = '';
  if (k > 0.02) {
    cr += `<path d="${charco(9)}" fill="#A98B50"/><path d="${charco(0)}" fill="url(#tcCremaArriba)" stroke="#FFFBEC" stroke-width="4"/><clipPath id="tcCh"><path d="${charco(0, 0.97)}"/></clipPath><g clip-path="url(#tcCh)">`;
    if (gira > 0) for (let i = 0; i < 6; i += 1) { const q = 0.95 - i * 0.155, a0 = (-th * 180) / Math.PI; cr += `<g fill="none" stroke-linecap="round" opacity="${(gira * 0.85).toFixed(2)}"><ellipse cx="${X}" cy="${Y + 28}" rx="${f((RX - 34) * q)}" ry="${f((RY - 40) * q)}" stroke="#CFAF6C" stroke-width="${f(9 - i * 0.6)}" pathLength="360" stroke-dasharray="${150 - i * 12} ${210 + i * 12}" stroke-dashoffset="${f(a0 + 150 - i * 34)}"/><ellipse cx="${X}" cy="${Y + 22}" rx="${f((RX - 34) * q)}" ry="${f((RY - 40) * q)}" stroke="#FFFFFF" stroke-width="${f(8 - i * 0.6)}" pathLength="360" stroke-dasharray="${130 - i * 12} ${230 + i * 12}" stroke-dashoffset="${f(a0 + 140 - i * 34)}"/></g>`; }
    cr += `<path d="M${X - 170} ${Y - 10}Q${X - 130} ${Y - 78} ${X - 40} ${Y - 92}" stroke="#FFFFFF" stroke-width="13" fill="none" stroke-linecap="round" opacity="${(0.9 * m).toFixed(2)}"/></g>`;
  }
  // El primer trozo es el que levantó la cuchara al final del 08.
  [[-64, 30, tP + 0.12, 0], [70, 14, tP + 0.3, 1], [6, 84, tP + 0.46, 2]].forEach(([dx, dy, cae, i]) => {
    const p = lim((t - (i ? cae - 0.24 : -0.02)) / (i ? 0.24 : cae + 0.02)); if (p <= 0) return;
    const mm = lim((m * 1.25 - i * 0.12) / 1), d = t - cae, reb = d > 0 ? Math.exp(-d * 11) * Math.cos(d * 28) * 0.18 : 0, x0 = i ? X + dx + 40 : 346, y0 = i ? -120 : 252, q = p * p;
    if (mm < 1) cr += (p >= 1 ? en(sombra(82, 20), X + dx, Y + dy + 2, 1, 0, lim(1 - mm * 2)) : '') + en(BLOQUE_CREMA, x0 + (X + dx - x0) * p, y0 + (Y + dy - y0) * q, 1.55 * (1 + reb + 0.3 * mm), (1 - p) * (i ? 80 : -14) + dx * 0.08, lim((0.85 - mm) * 2.6), 1.55 * (1 - reb) * (1 - 0.88 * mm));
  });
  s += actor('dibujo_olla', '<g/>') + actor('dibujo_crema', cr);
  if (gira > 0) {
    const e = 0.98, x = tx + 250 * (1 - gira), y = ty - 330 * (1 - gira), r = 30 + 7 * Math.cos(th), [mx, my] = puntoDe(x, y, r, 0, -330, e);
    s += actor('dibujo_cuchara', abraza(deLado(1, { codoY: -50, sube: -0.2, cierre: 0.3 }), mx, my, 2.9, en(CUCHARA, x, y, e, r)) + (gira > 0.85 ? `<path d="${mancha(66, 30, 0.08, 5, 14, x + 12, y - 8)}" fill="#FBEECB"/><path d="M${f(x - 50)} ${f(y - 14)}Q${f(x + 12)} ${f(y - 52)} ${f(x + 72)} ${f(y - 16)}" stroke="#FFFFFF" stroke-width="8" fill="none" stroke-linecap="round"/>` : ''));
  }
  for (let i = 0; i < 7; i += 1) { const w = (t * 0.55 + az(i)) % 1; s += `<ellipse cx="${f(X - 160 + az(i * 3) * 320)}" cy="${f(Y - 20 - w * 330)}" rx="${f(50 + 50 * w)}" ry="${f(70 + 50 * w)}" fill="url(#tcVapor)" opacity="${(0.32 * m * Math.sin(Math.PI * w)).toFixed(2)}"/>`; }
  // Frente de la estufa: la mano gira la perilla hacia la llama chica.
  const KX = 360, KY = 1112, ang = 74 - 144 * baja, mano = suave(t, tF - 0.4, tF - 0.08) * (1 - suave(t, tB + 0.24, tB + 0.5));
  s += `<rect x="-900" y="1000" width="2600" height="1300" fill="#2B6856"/><rect x="-900" y="1000" width="2600" height="16" fill="#8FD3BD"/><rect x="-900" y="1212" width="2600" height="1100" fill="#0E2A22"/>${[80, 640].map((x) => en(PERILLA, x, KY, 0.72, 0)).join('')}${en(llama(30, t, 1), KX - 110, KY + 16)}${en(llama(58, t, 2), KX + 114, KY + 30)}<path d="M${KX - 80} ${KY - 48}A92 92 0 0 1 ${KX + 80} ${KY - 48}" stroke="#BFE6D9" stroke-width="5" fill="none" stroke-dasharray="3 15" stroke-linecap="round"/>`;
  const per = en(PERILLA, KX, KY, 1, ang);
  s += mano > 0.01 ? actor('dibujo_manos', abraza(deLado(1, { codoY: 40, sube: 0.1, cierre: 0.3, abre: 0.25 }), KX + 44 + 420 * (1 - mano), KY + 4 + 60 * (1 - mano), 2.9, per)) : per;
  return D + camara(s, C);
}

/** Burbujas gordas: [retraso del estallido desde «burbujea», u, d, radio]. */
const GORDAS = [[0.04, -0.12, 0.36, 158], [0.24, 0.46, 0.44, 122], [0.42, -0.52, 0.5, 128], [0.6, 0.12, 0.52, 136], [0.76, 0.5, 0.3, 104], [0.9, -0.3, 0.32, 112]];
/** A ras de la crema: burbujea, se calma y el aceite se abre paso. */
function rasante(t, v) {
  const tB = v.s('burbujea'), tE = v.s('Entonces'), tS = v.s('suelta'), tA = v.s('aceite'), calma = tE - 0.2;
  const abre = 0.5 * sale(t, tS - 0.03, tS + 0.24) + 0.5 * suave(t, tS + 0.02, tA + 0.06), [cy, z] = tramos(t, [[0, 560, 1.0], [tB, 570, 1.08], [calma, 580, 1.1], [tS - 0.02, 590, 1.24], [tS + 0.3, 590, 1.12], [tA + 0.2, 590, 1.2]]);
  const pops = GORDAS.reduce((n, g) => n + tiembla(t, tB + g[0], 6, 18), 0), C = { x: 360, y: cy, z, t, tiembla: pops + tiembla(t, tS, 5) };
  const corre = 0.3 * Math.min(t, calma) + 0.03 * suave(t, calma, tE) + 0.4;
  let s = cremaRasante(corre, suave(t, tB, tS)), bu = '';
  const lista = [];
  for (let i = 0; i < 54; i += 1) { const pop = -0.1 + az(i * 3 + 1) * (calma + 0.08), nace = 0.26 + az(i * 5) * 0.2; lista.push([pop, (az(i * 7 + 2) - 0.5) * 2.1, 0.05 + 0.8 * az(i * 11 + 3), 15 + 34 * az(i * 13), nace, i]); }
  GORDAS.forEach(([dt, u, d, r], i) => lista.push([tB + dt, u, d, r, 0.46, 90 + i]));
  lista.sort((a, b) => a[2] - b[2]);
  for (const [pop, u, d, r, nace, i] of lista) { if (i < 90 && d < 0.3 && u > 0.1) continue; const p = lim((t - pop + nace) / nace), q = (t - pop) / 0.24; if (p <= 0 || q >= 1) continue; const [x, y, e] = enCrema(u, d); bu += en(burbuja(r * (i >= 90 ? 1 : e * 1.15), 1 - Math.pow(1 - p, 1.7), Math.max(0, q), i), x, y, 1 + (p >= 0.8 && q < 0 ? 0.02 * Math.sin(t * 40) : 0)); }
  // La cuchara no para hasta «Entonces»; ahí se levanta y sale.
  const sube = suave(t, calma - 0.02, tE + 0.1); let cu = '';
  if (sube < 1) { const x = 560 + 74 * Math.sin(t * 5.4 + 0.6), y = 452 + 20 * Math.cos(t * 5.4 + 0.6) - 520 * sube, r = 16 + 5 * Math.sin(t * 5.4); cu = en(CUCHARA, x, y, 1.05, r); if (sube < 0.06) cu += `<ellipse cx="${f(x + 6)}" cy="${f(y - 6)}" rx="70" ry="24" fill="#F7E6BD"/><path d="M${f(x - 56)} ${f(y - 12)}Q${f(x + 8)} ${f(y - 44)} ${f(x + 70)} ${f(y - 12)}" stroke="#FFFFFF" stroke-width="7" fill="none" stroke-linecap="round"/>`; cu = actor('dibujo_cuchara', cu); }
  s += cu + (t < tE ? actor('dibujo_burbujas', bu) : '');
  s += perlas(lim((t - tE + 0.05) / 0.3), [[352, 588, 17], [300, 560, 10], [424, 612, 12], [470, 548, 8], [250, 622, 9]]) + claroAceite(abre, t, (t - tA + 0.12) / 0.36);
  s = actor('dibujo_crema', s) + (t > tS ? actor('dibujo_aceite', '<g/>') : '');
  // Borde cercano de la olla.
  s += '<path d="M-400 1064Q360 1172 1120 1064L1120 1500L-400 1500Z" fill="url(#tcOlla)"/><path d="M-400 1064Q360 1172 1120 1064" stroke="#F2FAF9" stroke-width="13" fill="none"/><path d="M-400 1086Q360 1194 1120 1086" stroke="#1E282B" stroke-width="7" fill="none" opacity=".7"/>';
  return D + camara(fondo(t, { luz: 0.8 }), C, 0.35) + camara(s, C) + `<ellipse cx="360" cy="560" rx="460" ry="420" fill="url(#tcLuz)" opacity="${(0.4 * abre).toFixed(2)}"/>`;
}
const TERCIO = (t, t0, hasta) => rotulo('rotulo_tercio', ['MÁS O MENOS', '⅓ DE TAZA'], 196, 236, t, t0, { color: '#F5BE45', letra: 40, hasta });

/* ------------------------------------------------- mesa del aceite y la leche: une el final del 09 con el 10 */
const FR = { x: 226, y: 850, e: 1.3 }, FQ = { x: 548, y: 850, e: 0.61 };
const CACEROLA = '<path d="M0 0L330 0L314 158Q306 182 274 182L56 182Q24 182 16 158Z" fill="url(#tcOlla)" stroke="#161F22" stroke-width="5" stroke-linejoin="round"/><path d="M-8 0L338 0" stroke="#EAF4F2" stroke-width="13" stroke-linecap="round"/>';
const RESTO_CREMA = '<path d="M-95 -207Q0 -190 95 -207" stroke="#FFF3D0" stroke-width="7" fill="none" opacity=".75"/><path d="M-95 -196Q-50 -184 -10 -183M20 -183Q60 -186 95 -196" stroke="#FFF3D0" stroke-width="4" fill="none" stroke-linecap="round" opacity=".5"/><path d="M-70 -176l6 0M52 -174l9 0M8 -170l5 0" stroke="#FFF3D0" stroke-width="6" stroke-linecap="round" opacity=".55"/>';
/** `T` = segundos desde que empieza el chorro de aceite. */
function mesaAceite(T, C, luzLeche = 0) {
  const nivel = 0.1 + 0.74 * suave(T, 0.02, 0.82), corta = suave(T, 0.74, 0.86), yL = 512, giro = -52 + 26 * suave(T, 0.76, 1.1);
  const ch = corta < 1 ? en(chorro((yL - FQ.y) / FQ.e + 6, -20 - 300 * nivel, 13, T, '#FFCF52', '#D48A14'), 0, 0, 1, 0, 1 - corta) : '';
  const frasco = actor('dibujo_frasco', en(sombra(160, 28), FR.x, FR.y) + en(frascoCapas({ nivel: 0.5, t: T }) + RESTO_CREMA, FR.x, FR.y - 6 * luzLeche, FR.e * (1 + 0.025 * luzLeche)));
  const s = en(sombra(130, 18), 214, 1072) + en(CUCHARA, 60, 1060, 0.84, 82) + en(sombra(120, 20), 590, 1090) + en(PILA[1], 590, 1056, 0.92) + frasco
    + actor('dibujo_aceite', en(sombra(74, 16), FQ.x, FQ.y) + en(ch + aceite({ nivel, t: T, agita: 0.7 * (1 - suave(T, 0.8, 1.4)) }), FQ.x, FQ.y, FQ.e)) + en(CACEROLA, FQ.x + 6 + 260 * suave(T, 0.9, 1.25), yL - 200 * suave(T, 0.9, 1.25), 0.95, giro);
  return D + camara(fondo(T, { luz: 1 }), C, 0.35) + camara(mesa(T, { y: 690, adorno: false }) + s, C);
}
const CAM_ACEITE = [470, 728, 1.95], TARDA_CORTE = 0.16;
const tFrasquito = (T) => { const [x, y, z] = CAM_ACEITE; return { x, y, z: z + 0.08 * Math.min(T, 1), t: T }; };
/** Tiempo del chorro que ya pasó cuando empieza el 10. */
const PASADO = 6.266667 - palabra('beat_09', 'aceite') - TARDA_CORTE;

/* ================================================================== 10 · la leche */
function abajo(t, v) {
  const tQ = v.s('quedó'), tAb = v.s('abajo'), T = t + PASADO, c0 = tFrasquito(T), [x, y, z] = tramos(t, [[0, c0.x, c0.y, c0.z], [tQ - 0.12, c0.x, c0.y, c0.z], [tAb - 0.06, 262, 610, 1.62], [v.dur + 0.04, 232, 770, 1.86]]);
  return mesaAceite(T, { x, y, z, t }, campana(t, tAb, 0.32)) + TERCIO(t + 1, 0, 1 + tAb - 0.12);
}
/** Chorro con volumen que sale de (x0, y0) hacia la derecha y cae hasta (x1, y1). */
function chorroCurvo(x0, y0, x1, y1, w, t, largo = 1) {
  const n = 20, I = [], R = [], S = [], L = [];
  for (let i = 0; i <= n; i += 1) { const k = (i / n) * largo, x = x0 + (x1 - x0) * Math.pow(k, 0.46), y = y0 + (y1 - y0) * k, dx = k < 0.02 ? 1 : (x1 - x0) * 0.46 * Math.pow(k, -0.54), dy = y1 - y0, l = Math.hypot(dx, dy), nx = dy / l, ny = -dx / l, a = w * (1.15 - 0.4 * k) * (1 + 0.08 * Math.sin(k * 15 - t * 24)); I.push(`${f(x - nx * a)} ${f(y - ny * a)}`); R.unshift(`${f(x + nx * a)} ${f(y + ny * a)}`); S.push(`${f(x + nx * a * 0.35)} ${f(y + ny * a * 0.35)}`); L.push(`${f(x - nx * a * 0.45)} ${f(y - ny * a * 0.45)}`); }
  return `<path d="M${I.join('L')}L${R.join('L')}Z" fill="#FFFDF6" stroke="#CFC3AD" stroke-width="3" stroke-linejoin="round"/><path d="M${S.join('L')}L${R.join('L')}Z" fill="#D9CDB6" opacity=".7"/><path d="M${L.join('L')}" stroke="#FFFFFF" stroke-width="${f(w * 0.32)}" fill="none" stroke-linecap="round"/>`;
}
/** Frasco inclinado: el líquido queda siempre horizontal, a la altura del labio. */
function frascoVierte(x, y, e, r, lleno) {
  const [, ly] = puntoDe(x, y, r, 78, -322, e), T = `translate(${f(x)} ${f(y)}) rotate(${f(r)}) scale(${e})`, nivel = ly + (1 - lleno) * 60;
  return `<g transform="${T}"><path d="${FRASCO}" fill="#BFE8DA" fill-opacity=".15"/></g><clipPath id="tcFv"><path d="${FRASCO_DENTRO}" transform="${T}"/></clipPath><g clip-path="url(#tcFv)"><rect x="-500" y="${f(nivel)}" width="1500" height="900" fill="#F6EFE1"/><rect x="-500" y="${f(nivel + 70 * e)}" width="1500" height="900" fill="#CFC3AD" opacity=".55"/><rect x="-500" y="${f(nivel)}" width="1500" height="13" fill="#FFFFFF"/></g><g transform="${T}"><path d="${FRASCO}" fill="none" stroke="#EFFFFA" stroke-opacity=".88" stroke-width="5" stroke-linejoin="round"/><path d="M-84 -300Q0 -290 84 -300M-84 -284Q0 -274 84 -284" stroke="#EFFFFA" stroke-width="4" fill="none" opacity=".6"/><rect x="-85" y="-334" width="170" height="17" rx="8" fill="#CFEFE3" fill-opacity=".5" stroke="#F2FFFA" stroke-width="4"/><path d="M-82 -36L-82 -212" stroke="#FFFFFF" stroke-width="12" opacity=".8" stroke-linecap="round"/></g>`;
}
function sirve(t, v) {
  const tL = v.s('leche'), JX = 432, JY = 850, eJ = 1.28, r = 58 + 14 * suave(t, 0, 0.2) + 17 * suave(t, 0.2, v.dur), e = 1.12, cae = suave(t, 0.02, 0.2), nivel = 0.06 + 0.8 * suave(t, 0.14, v.dur + 0.1), LX = 352, LY = 322;
  const [ox, oy] = puntoDe(0, 0, r, 78, -330, e), X = LX - ox, Y = LY - oy, [cy, z] = tramos(t, [[0, 500, 1.04], [tL, 530, 1.08], [v.dur, 580, 1.2]]), C = { x: 372, y: cy, z, t };
  const yS = JY - (20 + 206 * nivel) * eJ, [mx, my] = puntoDe(X, Y, r, -98, -205, e);
  const jarra = actor('dibujo_leche', en(sombra(170, 28), JX, JY) + en(leche({ t, nivel, vierte: cae >= 1 ? 1 : 0, desde: -20 - 206 * nivel + 1, agita: 0.35 }), JX, JY, eJ * (1 + 0.02 * campana(t, tL, 0.3))));
  const chorroS = cae > 0.02 ? chorroCurvo(LX - 4, LY - 2, JX, yS + 2, 21, t, cae) : '';
  const s = en(sombra(130, 20), 150, 1086) + en(PILA[2], 150, 1052, 0.9) + en(sombra(60, 12), 640, 1080) + en(aceite({ nivel: 0.84, t }), 640, 1080, 0.36)
    + jarra + actor('dibujo_frasco', frascoVierte(X, Y, e, r, 1)) + chorroS + actor('dibujo_manos', pon(deArriba(-1, { cierre: 0.42, abre: 0.75, codoX: 120 }), mx, my, 3.0));
  return D + camara(fondo(t, { luz: 1 }), C, 0.35) + camara(mesa(t, { y: 640, adorno: false }) + s, C);
}
const SOLECITO = (p, k) => { const c = p > 0 ? '#FFC93C' : '#8FB4C8', o = p > 0 ? 1 : 0.55; return `<g opacity="${o}"><g stroke="${c}" stroke-width="7" stroke-linecap="round">${Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * 6.283; return `<path d="M${f(Math.cos(a) * 31)} ${f(Math.sin(a) * 31)}L${f(Math.cos(a) * (36 + 7 * p))} ${f(Math.sin(a) * (36 + 7 * p))}"/>`; }).join('')}</g><circle r="${f(21 * k)}" fill="${c}" stroke="#121216" stroke-width="3.5"/></g>`; };
/** En frío: noche y día pasan por la ventana de la cocina y la jarra baja cada día. */
function dias(t, v) {
  const tDos = v.s('dos'), tTres = v.s('tres'), d1 = 0.3, N = [[d1, 1], [tDos + 0.04, 1], [tTres + 0.06, 0.74]];
  const sol = Math.max(...N.map(([c, k], i) => k * suave(t, c - 0.16, c) * (i < 2 ? 1 - suave(t, c + 0.14, c + 0.3) : 1))), nivel = 0.86 - 0.24 * suave(t, d1, d1 + 0.2) - 0.24 * suave(t, tDos, tDos + 0.22) - 0.1 * suave(t, tTres, tTres + 0.3);
  const C = { x: 366, y: 612, z: tramos(t, [[0, 1.12], [v.dur, 1.02]])[0], t };
  // Ventana de la cocina: el sol cruza en arco cada día; de noche, la luna.
  const paso = N.reduce((m, [c], i) => (t > c - 0.2 ? { p: lim((t - c + 0.2) / (i < 2 ? 0.5 : 1.2)), i } : m), { p: 0, i: 0 }), ax = 130 + 460 * paso.p * (paso.i === 2 ? 0.62 : 1), ay = 330 - 150 * Math.sin(Math.PI * paso.p * (paso.i === 2 ? 0.62 : 1));
  const ventana = `<rect x="96" y="150" width="528" height="400" fill="#0B2347"/><rect x="96" y="150" width="528" height="400" fill="#FFD98A" opacity="${sol.toFixed(2)}"/><clipPath id="tcVe"><rect x="96" y="150" width="528" height="400"/></clipPath><g clip-path="url(#tcVe)"><g opacity="${lim(1 - 1.7 * sol).toFixed(2)}"><circle cx="540" cy="216" r="34" fill="#F2F6FF"/><circle cx="554" cy="208" r="30" fill="#0B2347"/>${[[170, 200], [260, 260], [420, 190], [350, 330], [200, 400], [560, 340]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#F2F6FF"/>`).join('')}</g><circle cx="${f(ax)}" cy="${f(ay)}" r="46" fill="#FFF6C9" opacity="${sol.toFixed(2)}"/></g><path d="M96 150L624 150L624 550L96 550ZM360 150L360 550M96 350L624 350" fill="none" stroke="#0E2A22" stroke-width="22"/><path d="M96 150L624 150L624 550L96 550Z" fill="none" stroke="#C98A4A" stroke-width="10"/>`;
  const jarra = actor('dibujo_leche', en(sombra(190, 30), 330, BALDA + 2) + en(leche({ t, nivel, agita: 0.5 * Math.max(campana(t, 0, 0.3), campana(t, d1, 0.35), campana(t, tDos, 0.35)) }), 330, BALDA + 4 - 26 * (1 - sale(t, 0, 0.12)), 1.36));
  // Cajón de verduras: tercio inferior propio.
  const cajon = `<rect x="-900" y="1000" width="2600" height="1400" fill="#3E7C9C"/><path d="M-20 1024L740 1024L712 1300L8 1300Z" fill="#CFEBF5" stroke="#F2FBFE" stroke-width="7"/><g>${[[110, 1130, 66, '#6FA63A'], [236, 1150, 58, '#E9724C'], [354, 1132, 66, '#8FBF3F'], [486, 1150, 60, '#D9502F'], [610, 1132, 66, '#5B8F2E']].map(([x, y, q, c]) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${c}" opacity=".75"/><path d="M${x - q * 0.6} ${y - q * 0.2}Q${x - q * 0.45} ${y - q * 0.68} ${x} ${y - q * 0.72}" stroke="#FFFFFF" stroke-width="9" fill="none" stroke-linecap="round" opacity=".6"/><path d="M${x} ${y - q * 0.95}q4 -16 16 -20" stroke="#2F5A1C" stroke-width="7" fill="none" stroke-linecap="round"/>`).join('')}</g><path d="M-20 1024L740 1024L712 1300L8 1300Z" fill="#DFF3FA" opacity=".42"/><rect x="250" y="1040" width="220" height="26" rx="13" fill="#7FB2CB" stroke="#F2FBFE" stroke-width="4"/>${CIELO('#061A3A', 0.0)}`;
  const soles = N.map(([c, k], i) => { const on = suave(t, c - 0.1, c + 0.06); return en(SOLECITO(on * (i === 2 ? 0.6 : 1), 1 + 0.35 * campana(t, c - 0.04, 0.3)), 250 + i * 110, 274, 1, 0, i === 2 ? 0.82 : 1); }).join('');
  const s = nevera(t, { puerta: 0, sol, cocina: fondo(t, { luz: sol }) + ventana, sobre: `<g>${cajon}</g>` + jarra });
  return D + camara(actor('dibujo_refrigerador', s) + CIELO('#04143A', 0.3 * (1 - sol)), C) + soles + rotulo('rotulo_dias', 'EN FRÍO, 2 O 3 DÍAS', 360, 176, t, 0.02, { color: '#BDEBF0', letra: 44 });
}

/* ================================================================== 11 · resumen, pregunta y vuelta al principio */
/** Vaso ancho con leche: capas de atrás y de delante para que la galleta entre de verdad. */
const VASO = 'M-70 0L-95 -210L95 -210L70 0Q0 14 -70 0Z';
const ySup = (nivel) => -12 - 165 * nivel, wSup = (nivel) => 71 + 19.6 * nivel;
const vasoAtras = (n) => `<path d="${VASO}" fill="#D6F3EE" fill-opacity=".13"/><ellipse cy="-210" rx="95" ry="17" fill="none" stroke="#F0FFFA" stroke-width="3" opacity=".7"/><path d="M${f(-wSup(n))} ${f(ySup(n))}L-64 -9Q0 5 64 -9L${f(wSup(n))} ${f(ySup(n))}Z" fill="url(#tcLeche)"/><ellipse cy="${f(ySup(n))}" rx="${f(wSup(n))}" ry="15" fill="#FFFFFF" stroke="#DDD3C0" stroke-width="2.5"/>`;
const vasoDelante = '<path d="M-70 0L-95 -210M95 -210L70 0Q0 14 -70 0" fill="none" stroke="#F0FFFA" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M-95 -210A95 17 0 0 0 95 -210" fill="none" stroke="#F0FFFA" stroke-width="4.5"/><path d="M-78 -180L-62 -36" stroke="#FFFFFF" stroke-width="9" opacity=".85" stroke-linecap="round"/><path d="M80 -150L70 -50" stroke="#FFFFFF" stroke-width="4" opacity=".55" stroke-linecap="round"/>';
const pilaEn = (x, y, e, n = 4) => PILA.slice(0, n).map((g, k) => en(g, x + [0, 7, -6, 4][k] * e, y - (14 + k * 29) * e, e)).join('');
function resumen(t, v) {
  const tT = v.s('Tres'), tC = v.s('cocos'), tT2 = palabra('beat_11', 'tres', 2), tR = v.s('recetas'), C = { x: 360, y: 590 - 20 * suave(t, 0, v.dur), z: 0.86 + 0.1 * suave(t, 0, tR + 0.3) + 0.03 * suave(t, tR, v.dur), t };
  const pul = (k) => campana(t, tT2 + k * 0.17, 0.32), foco = (x, y, k) => `<ellipse cx="${x}" cy="${y}" rx="220" ry="270" fill="url(#tcLuz)" opacity="${(0.9 * pul(k)).toFixed(2)}"/>`;
  const alza = (svg, x, y, k) => en(svg, 0, 0, 1 + 0.1 * pul(k)).replace('translate(0.0 0.0)', `translate(${f(x)} ${f(y - 26 * pul(k))})`);
  let s = foco(92, 700, 0) + foco(520, 620, 1) + foco(300, 660, 2);
  s += en(sombra(190, 32), 300, 790) + en(sombra(76, 16), 92, 792) + en(sombra(160, 30), 520, 790) + en(sombra(70, 14), 440, 836);
  s += alza(en(leche({ t, nivel: 0.42 }), 0, 0, 1.14), 520, 788, 1) + alza(pilaEn(0, 0, 1.2) + en(HEROE, 4, -240, 1.15, -7), 300, 788, 2) + alza(en(aceite({ nivel: 0.84, t }), 0, 0, 0.55), 92, 790, 0) + en(vasoAtras(0.78) + vasoDelante, 440, 836, 0.66);
  // Tres cocos: tres pares de cáscaras que caen, un par por coco.
  [tT - 0.02, (tT + tC) / 2 + 0.03, tC + 0.06].forEach((c, k) => [-1, 1].forEach((d) => { const q = t - c + 0.2; if (q < 0) return; const p = lim(q / 0.2), r = t > c ? Math.exp(-(t - c) * 11) * Math.cos((t - c) * 28) * 0.14 : 0, x = 122 + k * 238 + d * 56, y = 1100 + (d > 0 ? 24 : 0); s += en(sombra(80 * p, 14), x, y + 84) + en(CASCARA_VACIA, x, y - 420 * (1 - p * p), 0.31 * (1 + r), d * 7 + (1 - p) * d * 50, 1, 0.31 * (1 - r)); }));
  return D + camara(fondo(t, { luz: 1, y: 560 }), C, 0.35) + camara(en(mesa(t, { y: 365, adorno: false }), 0, 145) + actor('dibujo_mesa_final', s), C);
}
const PAIS = (t, t0, hasta) => rotulo('rotulo_pais', ['¿DESDE QUÉ PAÍS', 'ME VES?'], 262, 138, t, t0, { color: '#D7F04A', letra: 42, hasta });
function moja(t, v) {
  const tDe = v.s('desde'), tP = v.s('país'), tY = v.s('y#2'), E = 1.75, VX = 292, VY = 852, N = 0.74 + 0.05 * suave(t, tP, tP + 0.2), yS = VY + ySup(N) * E, eG = 0.96, R = R_HEROE * eG;
  const [gx, gy, giro] = tramos(t, [[0, 566, 604, -6], [0.1, 566, 604, -6], [tDe, 400, 366, 5], [tP - 0.16, VX + 4, yS - R - 40, 2], [tP + 0.02, VX + 2, yS - R + 6, 0], [tP + 0.24, VX, yS - 22, -3], [tY - 0.04, VX - 8, yS - 14, 3], [tY + 0.24, VX, yS - R - 46, 0], [v.dur, VX, yS - R - 54, -2]]);
  const C = { x: 344, y: tramos(t, [[0, 560], [tP, 560], [v.dur, 570]])[0], z: tramos(t, [[0, 1.0], [tP - 0.1, 1.06], [tP + 0.3, 1.24], [v.dur, 1.2]])[0], t, tiembla: tiembla(t, tP, 4) };
  const honda = gy + R - yS, dentro = honda > 0 && Math.abs(gx - VX) < 60, w = dentro ? Math.sqrt(Math.max(0, R * R - (yS - gy) * (yS - gy))) : 0, mojada = t > tP + 0.05, linea = 26;
  let g = en(HEROE, gx, gy, eG, giro);
  // Tras el baño, la parte de abajo sale empapada: más oscura, con película de leche y gotas.
  if (mojada) g += en(`<clipPath id="tcMj"><circle r="${f(R_HEROE * 1.03)}"/></clipPath><g clip-path="url(#tcMj)"><path d="M-130 ${linea}Q-60 ${linea - 12} -20 ${linea + 4}T60 ${linea - 4}T130 ${linea + 2}L130 140L-130 140Z" fill="#8A4A10" opacity=".34"/><path d="M-130 ${linea + 34}Q-70 ${linea + 14} -34 ${linea + 40}T34 ${linea + 30}T130 ${linea + 26}L130 140L-130 140Z" fill="#FFFDF6" opacity=".86"/></g><path d="M-42 92L-42 110M16 100L16 124M54 86L54 98" stroke="#D3C7B2" stroke-width="15" stroke-linecap="round"/><path d="M-42 88L-42 110M16 94L16 124M54 80L54 98" stroke="#FFFDF6" stroke-width="11.5" stroke-linecap="round"/>`, gx, gy, eG, giro);
  if (dentro) g = `<clipPath id="tcSe"><path d="M-400 -900L1200 -900L1200 ${f(yS)}L${f(gx + w)} ${f(yS)}Q${f(gx)} ${f(yS + 17)} ${f(gx - w)} ${f(yS)}L-400 ${f(yS)}Z"/></clipPath><g clip-path="url(#tcSe)">${g}</g>`;
  // La mano toma la galleta por arriba, con los dedos detrás y el pulgar delante.
  const llega = suave(t, -0.12, 0.08), [mx, my] = puntoDe(gx, gy, giro, 40, -R_HEROE + 20, eG), hx = mx + 260 * (1 - llega), hy = my - 260 * (1 - llega), q = deArriba(1, { cierre: 0.2, abre: 0.22, codoX: 190 });
  const capa = (c) => pon({ ...q, objeto: { svg: '', capa: c, agarre: 'pinza' } }, hx, hy, 3.0);
  let s = en(sombra(210, 32), 590, 852) + pilaEn(590, 852, 1.3) + en(sombra(150, 26), VX, VY + 2) + en(vasoAtras(N), VX, VY, E) + actor('dibujo_manos', capa('atras')) + actor('dibujo_galletas', g) + actor('dibujo_manos', capa('delante'));
  if (dentro) { const k = lim((t - tP) * 6); s += `<path d="M${f(gx - w - 7)} ${f(yS - 2)}Q${f(gx)} ${f(yS + 25)} ${f(gx + w + 7)} ${f(yS - 2)}" stroke="#FFFFFF" stroke-width="10" fill="none" stroke-linecap="round" opacity="${k.toFixed(2)}"/><path d="M${f(gx - w - 2)} ${f(yS + 7)}Q${f(gx)} ${f(yS + 33)} ${f(gx + w + 2)} ${f(yS + 7)}" stroke="#CFC3AD" stroke-width="3" fill="none" opacity="${k.toFixed(2)}"/>`; }
  for (const c of [tP, tY + 0.1, tY + 0.34]) { const o = (t - c) / 0.5; if (o > 0 && o < 1) s += `<ellipse cx="${VX}" cy="${f(yS)}" rx="${f((c === tP ? w * 0.6 + 40 : 14) + 70 * o)}" ry="${f((c === tP ? 12 : 4) + 11 * o)}" fill="none" stroke="#CFC3AD" stroke-width="3" opacity="${(1 - o).toFixed(2)}"/>`; }
  for (let i = 0; i < 12; i += 1) { const d = t - tP - 0.02 - az(i) * 0.05; if (d < 0 || d > 0.42) continue; const dir = i % 2 ? 1 : -1, x = VX + dir * (70 + az(i * 3) * 150 * d), y = yS - (260 + 260 * az(i * 5)) * d + 1300 * d * d, r = 4 + az(i * 7) * 7; if (y < yS + 4) s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(r * 1.2)}" fill="#FFFDF6" stroke="#CBBFA9" stroke-width="2"/>`; }
  for (let i = 0; i < 4; i += 1) { const d = t - tY - 0.16 - i * 0.11, y = gy + R + 24 + 1100 * d * d; if (d > 0 && y < yS) s += `<ellipse cx="${f(gx + [14, -40, 52, 8][i])}" cy="${f(y)}" rx="6" ry="10" fill="#FFFDF6" stroke="#CBBFA9" stroke-width="2"/>`; }
  s += en(vasoDelante, VX, VY, E);
  // Primer término: galleta suelta y migas.
  const migas = Array.from({ length: 24 }, (_, i) => { const x = 250 + az(i * 3) * 440, y = 1020 + az(i * 7) * 74, r = 3 + az(i) * 6; return `<path d="M${f(x - r)} ${f(y)}L${f(x - r * 0.3)} ${f(y - r)}L${f(x + r)} ${f(y - r * 0.4)}L${f(x + r * 0.6)} ${f(y + r * 0.7)}Z" fill="${i % 3 ? '#E2A44C' : '#FFF4D6'}"/>`; }).join('');
  s += en(sombra(130, 20), 140, 1086) + en(PILA[3], 140, 1050, 0.92) + migas;
  return D + camara(fondo(t, { luz: 1 }), C, 0.35) + camara(mesa(t, { y: 700, adorno: false }) + s, C);
}
/** El gancho al revés: las mitades encierran los productos, el coco sana y el martillo se levanta. Acaba en dibujarGancho(0). */
function vuelve(t, v) {
  const G = TIEMPOS_GANCHO, tC = v.s('coco'), tCa = v.s('casa'), g = t >= tCa + 0.32 ? 0 : tramosRectos(t, [[0, G.aceite - 0.14], [0.08, G.aceite - 0.16], [tC, G.abre], [tCa, G.golpe + 0.02], [tCa + 0.32, 0]]);
  return actor('dibujo_coco_final', dibujarGancho(g, 4.4333, { efectos: false }));
}
function tramosRectos(t, P) { let i = 0; while (i < P.length - 2 && t >= P[i + 1][0]) i += 1; const [a, b] = [P[i], P[i + 1]]; return a[1] + (b[1] - a[1]) * lim((t - a[0]) / (b[0] - a[0])); }

const conRotulo = (svg, r) => svg + r;
export const PLANOS_B09_B11 = {
  beat_09: [{ en: 'inicio', quieta: true, svg: funde }, { en: 'Primero', quieta: true, svg: (t, v) => { const tA = v.s('aceite'), c = tA + TARDA_CORTE; return conRotulo(t < c ? rasante(t, v) : mesaAceite(t - c, tFrasquito(t - c)), TERCIO(t, tA, 99)); } }],
  beat_10: [{ en: 'inicio', quieta: true, svg: abajo }, { en: 'es', quieta: true, svg: sirve }, { en: 'Bébela', quieta: true, svg: dias }],
  beat_11: [{ en: 'inicio', quieta: true, svg: resumen }, { en: 'Dime', quieta: true, svg: (t, v) => conRotulo(moja(t, v), PAIS(t, 0.06, 99)) }, { en: 'preparan', quieta: true, svg: (t, v) => conRotulo(vuelve(t, v), PAIS(t + 1, 0, 1 + v.s('el') - 0.06)) }],
};
