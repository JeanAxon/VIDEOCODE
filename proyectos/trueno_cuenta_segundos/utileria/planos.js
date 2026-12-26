// Los 21 planos del video (direccion.md). Cada plano: { en: palabra, svg(t, v) }. Actuación completa pendiente de afinar tras aprobar los fotogramas.
import { cam, g, K, mz, sv, ida, golpe, lim, parpadea, temblor, actor, cuerpo, primerPlano, borroso, brillo, calido, elipse, rect, alaCabeza, caido, llevar, caminar, mezclar, movil, celular, sostiene, dedo, txt, centro } from '@libreria/personajes2d/index.js';
import { ella, perro, vecino, RELAMPAGO, TRUENO, NARANJA, CREMA, destello, rayo, conteo, cifra, puntos, aro, salpica, conCorrea, correaSuelta, collarEn, manoEn, manoCuenta, sustoPerro, perroVivo, collarVivo, correr, galope, chapoteo, sobresalto, CUADRO } from './tormenta.js';
import * as L from './sitios.js';

const beat1 = 6.3; // el beat 02 continúa el reloj del 01 en su primer plano
const dePie = (nombre, quien, pose, lugar, op = {}) => actor(nombre, cuerpo(quien, pose, { ...lugar, ...op }));
const luzFria = (x, y, r, o) => brillo(x, y, r, o);
const casco = (l) => ({ meta: [l * 80, -384, 34], polo: [l, 0.2, 0.3], mano: { dir: [-l * 0.9, -0.12, 0.2], pulgar: [0, -0.3, 1], cierre: 0.12, abre: 0.3 } });

const alPecho = (l) => ({ meta: [l * 22, -186 - l * 10, 96], polo: [l, 0.7, 0.1], mano: { dir: [-l * 0.8, -0.5, 0.1], pulgar: [0, -0.6, 0.6], cierre: 0.3, abre: 0.2 } });
/** De la cabeza al pecho por fuera: las manos no pasan por delante de los ojos. */
const bajaManos = (l, p) => { const fuera = { ...alaCabeza(l), meta: [l * 138, -262, 58], polo: [l, 0.6, 0.1] }; return p < 0.5 ? mezclar(alaCabeza(l), fuera, sv(p, 0, 0.5)) : mezclar(fuera, alPecho(l), sv(p, 0.5, 1)); };
/* ---------- beat 01 y arranque del 02: los dos bajo el árbol, de cuerpo entero ---------- */
const ELLA = { x: 262, y: 1010, e: 0.8 }, PERRO = { x: 505, y: 1022, e: 0.86 };

const REFUGIO = 200; // x donde el perro queda tapado por las piernas de ella
/** Espera, trueno y susto. `tb` = segundo del beat 01 (el beat 02 sigue con 6,3 + t). */
function espera(tb) {
  const u = tb - TRUENO, s = golpe(tb, TRUENO, 0.22), k = lim(s) * (1 - sv(u, 0.1, 0.8)), salto = u > 0 ? Math.sin(lim(u / 0.34) * Math.PI) * 38 : 0, calma = sv(u, 1.0, 1.65), aguanta = sv(tb, 5.1, 5.7) * (1 - lim(s));
  const S = u > 0 ? sustoPerro(u, PERRO, REFUGIO) : null, pose = S ? S.pose : { guinada: 48, sentado: 0, patas: [{}, { balanceo: 20 * aguanta, dobla: 74 * aguanta }, {}, {}], cola: -0.2 + 0.05 * Math.sin(tb * 30) * aguanta, cabeza: { gira: 14, cabecea: -10 - 6 * aguanta, ojo: parpadea(tb, 5.35) + 0.12 * aguanta }, gesto: { sube: 0.22 * aguanta, pena: 0.6 * aguanta, pupila: 0.3 * aguanta } }, sitio = S ? S.sitio : PERRO, collar = collarVivo(pose, sitio);
  const rostro = { gira: mz(16, 0, lim(s)) + 26 * calma, cabecea: -4 * aguanta + 5 * lim(s) + 16 * calma, ojo: mz(1.02 + 0.12 * aguanta, 1.42, s) - 0.34 * calma, ceja: mz(0.35, 1, lim(s)), boca: ['seria', 'dientes', lim(s) * (1 - 0.75 * calma)], my: 0.5 * calma, mx: 0.25 * (1 - lim(s)) + 0.2 * calma };
  const deElla = u > 0
    ? cuerpo(ella, { guinada: mz(18, 2, lim(s)), incl: 4 * s + 3 * calma, brazos: [-1, 1].map((l) => (calma > 0 ? bajaManos(l, calma) : llevar(l, caido(l), alaCabeza(l), lim(s)))), piernas: [{ dobla: 4 + 26 * k, flex: 2 + 13 * k }, { dobla: 4 + 26 * k, flex: 2 + 13 * k }], cabeza: rostro }, { ...ELLA, y: ELLA.y - salto, t: tb })
    : conCorrea({ guinada: 18, brazos: [{ flex: 10, abd: 12, dobla: 24, mano: { cierre: 0.7 } }], cabeza: rostro }, ELLA, collar, { cuelga: 34, t: tb });
  const deP = actor('perro', perroVivo(pose, sitio)), detras = S && S.detras;
  // La correa se le escapa de la mano y queda arrastrando del collar.
  let correa = ''; if (S) { const c = lim(u / 0.38), fx = mz(372, 452, c) - sv(u, 0.7, 1.15) * 60, fy = mz(745, 1056, c * c), [a, b] = collar; correa = correaSuelta(`M${a.toFixed(1)} ${b.toFixed(1)}C${mz(a, fx, 0.3).toFixed(1)} ${mz(b + 40, 1062, c).toFixed(1)} ${mz(a, fx, 0.65).toFixed(1)} ${mz(fy + 30, 1066, c).toFixed(1)} ${fx.toFixed(1)} ${fy.toFixed(1)}`); }
  const baja = sv(u, 0.12, 0.56), agua = S ? chapoteo(u, PERRO, REFUGIO) : '';
  return cam(L.conDestello(0) + L.mojado(tb) + L.goteo(tb) + (detras ? correa + deP : '') + actor('ella', deElla) + (detras ? '' : correa + deP) + agua + (S ? sobresalto(sitio.x + 74, sitio.y - sitio.sube - 205, 84, (u - 0.06) / 0.4) : '') + L.matas(), 1 + 0.05 * k + 0.13 * baja, 360, 700, temblor(tb, 11 * k) + 34 * baja, temblor(tb + 3, 9 * k) - 104 * baja) + L.lluvia(tb);
}

/* ---------- paisaje medido ---------- */
const M = L.MEDIDA, FIG = { x: M.ellos - 26, y: M.suelo + 14, e: 0.44 }, FIGP = { x: M.ellos + 66, y: M.suelo + 18, e: 0.46 };
/** `r` radio del aro · `n` segundos pasados · luces de las estacas · `linea` 0..1 del rayo a ella. */
function medido(t, { r = 0, n = 0, l1 = 0, l2 = 0, linea = 0, marca = 0, relleno = 0, recoge = 0, recibe = 0 }) {
  const [x, y] = M.rayo, posP = { guinada: 62, sentado: 0, patas: Array(4).fill({ dobla: 34 * recibe }), cola: mz(0.3, -0.9, recibe), cabeza: { cabecea: mz(-6, 14, recibe), ojo: mz(1, 1.25, recibe) } };
  return L.paisajeMedido(t) + (relleno ? `<circle cx="${x}" cy="${y}" r="${r.toFixed(1)}" fill="${NARANJA}" opacity="${relleno.toFixed(3)}"/>` : '')
    + actor('rayo', (marca ? luzFria(x, 560, 230 * marca, 0.7) : '') + rayo(x - 8, 290, x, y, 15, { semilla: 5, borde: K.tinta, color: marca ? '#FFFFFF' : '#DCE6FF' }) + elipse(x, y, 34, 8, '#FFFFFF', 'opacity=".8"')) + L.nubeMedida()
    + actor('kilometro', L.estaca('1 KM', M.km1, y + 6, l1, 1, 300)) + actor('distancia', L.estaca('2 KM', M.ellos, y + 2, l2, 1, 440))
    + (linea ? [[K.tinta, 18], [K.ambar, 9]].map(([c, w]) => `<path d="M${x} ${y + 26}H${mz(x, M.ellos, linea).toFixed(1)}M${x} ${y + 12}V${y + 40}${linea > 0.5 ? `M${M.km1} ${y + 14}V${y + 38}` : ''}${linea > 0.98 ? `M${M.ellos} ${y + 12}V${y + 40}` : ''}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`).join('') : '')
    + (r > 0 ? actor('sonido', aro(x, y, r, { color: relleno ? '#FFB38A' : CREMA, w: 12, marco: CUADRO })) : '')
    + actor('ella', conCorrea({ guinada: 34, cabeza: { gira: 20, ojo: mz(1.1, 0.5, recibe), ceja: 1, boca: ['seria', 'dientes', recibe] } }, FIG, collarEn(posP, FIGP), { cuelga: mz(60, 8, recoge), t }))
    + actor('perro', cuerpo(perro, posP, FIGP)) + L.matas() + L.lluvia(t);
}
const SALE = 1.96; // segundo del beat 02 en que nace el aro
const losPuntos = (tb) => actor('segundos', puntos(tb - SALE, 96, 150, { r: 27 }));
const radio = (tb) => Math.max(0, tb - SALE) * M.porSegundo;

export const PLANOS = {
  beat_01: [
    { en: 'inicio', svg: (t, v) => { // el rayo cae lejos y les ilumina la cara
      const f = destello(v.tBeat), ve = sv(t, RELAMPAGO, RELAMPAGO + 0.3), enc = ida(t, 0.2, 0.36, 0.7, 1.4), posP = { guinada: 48, sentado: 1, cola: Math.sin(t * 9) * 0.6 * (1 - 0.5 * ve), cabeza: { gira: 12 * ve, cabecea: mz(12, -14, ve), ojo: mz(1, 1.25, ve) * parpadea(t, 1.5) }, gesto: { sube: 0.45 * ida(t, 0.24, 0.36, 0.6, 1.1), pena: 0.7 * ve } }, lug = { x: 490, y: 1024, e: 0.86 };
      return L.conDestello(f) + (f > 0.02 ? `<g opacity="${Math.min(1, f * 1.3).toFixed(3)}">${brillo(610, 380, 330, 0.9)}</g>` : '') + `<g opacity="${lim(Math.max(f * 1.3, 0)).toFixed(3)}">${actor('rayo', rayo(612, 70, 664, 520, 19))}</g>` + L.mojado(t, { claroDia: f }) + L.goteo(t)
        + actor('ella', conCorrea({ guinada: 26 + 10 * ve, incl: 5 * enc, brazos: [{ flex: 6 + 26 * enc, abd: 12, dobla: 20 + 60 * enc, mano: { cierre: 0.6 } }], piernas: [{ dobla: 4 + 16 * enc, flex: 2 + 8 * enc }, { dobla: 4 + 16 * enc, flex: 2 + 8 * enc }], cabeza: { gira: 20 * ve, cabecea: -6 * ve + 8 * enc, ojo: mz(1, 1.28, ve) * parpadea(t, 1.5), ceja: 0.9 * ve, boca: ['calma', 'abierta', ve * 0.5] } }, ELLA, collarVivo(posP, lug), { cuelga: 50, t }))
        + actor('perro', perroVivo(posP, lug)) + L.matas() + L.lluvia(t) + conteo(v.tBeat, 590, 230, 230);
    } },
    { en: 'árbol', svg: (t, v) => { // el perro deja de mover la cola
      const m = sv(t, 0.3, 0.6), a = sv(t, 0.72, 1.0), posP = { guinada: 24, sentado: 1, cola: mz(Math.sin(t * 11) * 0.7, 0.15, sv(t, 0.15, 0.3)), cabeza: { gira: mz(mz(-6, 34, m), -52, a), cabecea: mz(mz(4, -10, m), -26, a), ojo: mz(1, 1.22, m) * parpadea(t, 0.86), boca: 0.3 * (1 - m) }, gesto: { sube: 0.3 * golpe(t, 0.32, 0.3) * (1 - 0.6 * a), pena: a, pupila: 0.35 * m, boca: 0.42 * (1 - m) * (0.8 + 0.2 * Math.sin(t * 22)) } }, lug = { x: 410, y: 1130, e: 2.05 };
      return borroso(L.noche, 6) + L.mojado(v.tBeat) + L.goteo(v.tBeat, { x1: 700, e: 1.5 }) + elipse(415, 1120, 190, 24, '#05060D', 'opacity=".55"') + borroso(conCorrea({ guinada: 20 }, { x: 80, y: 1262, e: 2.1, sombra: false }, collarVivo(posP, lug), { cuelga: 26, t, meta: [92, 30, 50] }), 2) + actor('perro', perroVivo(posP, lug, { sombra: false })) + L.lluvia(v.tBeat) + conteo(v.tBeat, 590, 190, 240);
    } },
    { en: 'Cuenta', svg: (t, v) => { // cuenta con quien mira
      const n = v.tBeat - RELAMPAGO, u = n % 1, dice = ida(u, 0, 0.12, 0.3, 0.55), ded = 2 + golpe(v.tBeat, RELAMPAGO + 2.98, 0.2) + golpe(v.tBeat, RELAMPAGO + 3.98, 0.2), pulso = ida(u, 0, 0.1, 0.12, 0.35), ce = sv(t, 0.4, 0.7);
      // Entre número y número vigila el cielo de reojo y traga aire: cuerpo, cabeza y mirada van por separado.
      const reojo = ida(t, 0.5, 0.62, 0.86, 0.98), teme = sv(t, 1.2, 1.6), aire = Math.sin(t * 3.4), x = 268 + 6 * reojo - 5 * pulso, y = 492 - 5 * aire - 12 * teme + 10 * pulso;
      return borroso(L.noche, 14) + luzFria(690, 420, 420, 0.5) + L.goteo(v.tBeat, { x1: 720, y0: -60, y1: 1300, n: 12, e: 1.7, v: 0.8 }) + cam(primerPlano(ella, { cerca: true, gira: 13 + 11 * reojo - 4 * teme, cabecea: 3 - 9 * pulso - 7 * reojo + 4 * teme, mx: -0.35 + 1.15 * reojo, my: 0.05 - 0.65 * reojo, ojo: (1.02 + 0.1 * reojo + 0.1 * teme) * parpadea(t, 0.46, 1.5), cae: 0.2 - 0.14 * Math.max(pulso, reojo, teme), ceja: 0.15 + 0.4 * ce + 0.45 * Math.max(reojo, teme), boca: [{ w: mz(23, 27, teme), y: 64, up: 69, lo: 71, dien: 0, leng: 0 }, { w: 27, y: 62, up: 46, lo: 108, dien: 0.55, leng: 1 }, dice] }, { x, y, e: 2.3, giro: -5 + 5 * pulso + 4 * reojo - 3 * teme, nombre: 'ella' }) + g(x - 268, y - 492, 1, chaqueta(268, t)), 1 + 0.03 * sv(t, 0, 1.8), 330, 560)
        + manoCuenta(ella, ded, { x: 580, y: 742 - 22 * pulso + 5 * aire, e: 2.95, giro: 4 - 5 * pulso + 2 * reojo, codo: [26, 190] }) + L.lluvia(v.tBeat) + conteo(v.tBeat, 600, 205, 260);
    } },
    { en: 'suene', svg: (t, v) => espera(v.tBeat) + conteo(v.tBeat, 575, 235, mz(230, 330, lim(golpe(v.tBeat, TRUENO, 0.2))), v.tBeat >= TRUENO - 0.03 ? { color: NARANJA, borde: '#FFFFFF' } : {}) },
  ],

  beat_02: [
    { en: 'inicio', svg: (t) => { // cae del salto; el 6 se parte en seis puntos
      const p = sv(t, 0.76, 1.3); return espera(beat1 + t) + (t < 0.8 ? actor('segundos', cifra(6, 575, 235, 330 * (1 - 0.5 * sv(t, 0.5, 0.8)), { color: NARANJA, borde: '#FFFFFF' })) : actor('segundos', puntos(0, 96, 150, { r: 27, p, de: [575, 235] })));
    } },
    { en: 'sonido', svg: (t, v) => { const tb = v.tBeat, sig = sv(tb, 3.88, 5.6); return cam(medido(tb, { r: radio(tb), n: tb - SALE, l1: golpe(tb, 4.94, 0.3), marca: 0 }), 1 + 0.05 * sig, 330, 800) + losPuntos(tb); } },
    { en: 'Entonces', svg: (t, v) => { const tb = v.tBeat, rec = sv(tb, 7.9, 8.1); return cam(medido(tb, { r: radio(tb) * 1, n: tb - SALE, l1: 1, l2: golpe(tb, 7.94, 0.3), marca: ida(tb, 6.45, 6.6, 8.9, 9.8), linea: sv(tb, 7.98, 8.5), recibe: rec }), 1.1, 340, 900) + losPuntos(tb); } },
  ],

  beat_03: [
    { en: 'inicio', svg: (t) => { // alivio falso
      const a = sv(t, 0.3, 0.8), tira = sv(t, 0.5, 1.0), lug = { x: 225, y: 976, e: 0.98 }, tiron = tira * ida(t % 0.62, 0, 0.14, 0.2, 0.5), lp = { x: 462 + 22 * tira + 9 * tiron, y: 986, e: 0.96, rota: 2 * tira + 2.5 * tiron }, posP = { guinada: 74, patas: [{ balanceo: 14 * tira }, { balanceo: 22 * tira }, { balanceo: 20 * tira }, { balanceo: 12 * tira }], cola: -0.6, cabeza: { gira: mz(-10, -96, sv(t, 0.1, 0.45)), cabecea: -8 - 6 * tiron, ojo: 1.12 }, gesto: { pena: 1, atras: 0.25 * tira, pupila: 0.3, sube: 0.25 * tiron } };
      return cam(L.noche, 1.22, 200, 760) + L.mojado(t) + L.goteo(t) + actor('ella', conCorrea({ guinada: 22, incl: 1.5 * a, torsion: 5 * tira + 5 * tiron, brazos: [{ flex: 4, abd: 9, dobla: 12, mano: { cierre: 0.3 } }], cabeza: { gira: 2, cabecea: mz(-3, 5, a), ladea: 5 * a, ojo: 0.92 * parpadea(t, 0.55), parpado: 0.1, ceja: mz(0.8, 0.25, a), mx: 0.3, boca: ['seria', 'media', a] } }, lug, collarVivo(posP, lp), { cuelga: mz(46, 6, tira), t, meta: [100 + 8 * tiron, 0 - 6 * tiron, 62] })) + actor('perro', perroVivo(posP, lp)) + L.matas() + L.lluvia(t);
    } },
    { en: 'oyes', svg: (t, v) => { // el aro le cruza el oído y se le borra la sonrisa
      const q = sv(t, 0.3, 0.52), sus = sv(t, 0.42, 0.75);
      const X = 880, R = mz(330, 760, t / 1.38), onda = aro(X, 330, R, { w: 20, paso: 58, estelas: 4, marco: CUADRO });
      return borroso(L.noche, 14) + luzFria(700, 330, 520, 0.55) + actor('sonido', `<g opacity=".55">${onda}</g>`) + L.goteo(t + 5.3, { x1: 720, y0: -60, y1: 1300, n: 10, e: 1.7, v: 0.8 }) + primerPlano(ella, { cerca: true, oreja: true, gira: mz(-37, -28, q), cabecea: mz(3, -8, sus), mx: mz(-0.2, 0.8, sus), my: mz(0, -0.6, sus), ojo: mz(0.94, 1.18, q), cae: mz(0.26, 0.06, q), ceja: mz(0.1, 1, sus), boca: ['media', { w: 22, y: 68, up: 56, lo: 82, dien: 0.3, leng: 0.4 }, sv(t, 0.44, 0.56)] }, { x: 330, y: 500, e: 2.4, giro: mz(4, -3, sus), nombre: 'ella' }) + chaqueta(330, t)
        + actor('sonido', `<g opacity=".9">${aro(X, 330, R, { w: 20, estelas: 0, marco: CUADRO })}</g>`) + L.lluvia(t);
    } },
    { en: 'alcance', svg: (t) => { // el aro lleno los tiene dentro
      const ll = sv(t, 0.02, 0.4); return cam(medido(t + 8, { r: mz(420, 640, sv(t, 0, 0.7)), relleno: 0.42 * ll, l1: 0, l2: 0, recibe: 0.6, recoge: sv(t, 0.6, 0.9), marca: 0.6 }), mz(1.12, 1, sv(t, 0, 0.5)), 330, 900);
    } },
  ],

  beat_04: [
    { en: 'inicio', svg: (t) => { // sol pleno: cae un rayo del azul
      const f = destello(t, 0.8), ve = sv(t, 0.84, 1.04), salta = ida(t, 0.82, 0.92, 0.96, 1.2), lug = { x: 262, y: 1050 - 14 * salta, e: 0.84 }, riega = 5 * Math.sin(t * 4.2) * (1 - ve), brazoM = { meta: [104 + riega, -120 - 34 * salta, 84], polo: [0.8, 0.8, -0.3], mano: { dir: [0.7, -0.1, 0.5], cierre: 1 } };
      const pose = { guinada: 30, incl: 4 * (1 - ve) - 5 * salta, piernas: [{ dobla: 6 + 22 * salta, flex: 3 + 11 * salta }, { dobla: 6 + 22 * salta, flex: 3 + 11 * salta }], brazos: [llevar(-1, caido(-1), { meta: [-70, -170, 96], polo: [-1, 0.7, 0], mano: { dir: [-0.3, -0.8, 0.4], cierre: 0.05, abre: 0.9 } }, ve, 40), brazoM], cabeza: { gira: mz(-2, -6, ve), cabecea: mz(12, -12, ve), mx: mz(0.35, 0.6, ve), my: mz(0.35, -0.6, ve), ojo: mz(0.95, 1.35, ve), ceja: ve, boca: ['media', 'abierta', ve * 0.8] } };
      const [hx, hy] = manoEn(vecino, pose, lug), px = 588 + 3 * riega, py = 850;
      const agua = Array.from({ length: 26 }, (_, i) => { const u = (i / 26 + t * 1.6) % 1, s = ((i * 7) % 5 - 2) * 5 * u, x = mz(hx + 44, px, u) + s, y = mz(hy - 6, py, u * u) - 86 * u * (1 - u) + s; return elipse(x, y, 5, 7.5, '#8FD3FF', `stroke="#2C6FB8" stroke-width="2"`); }).join('');
      const manguera = ['#0B0D18', '#3FA867'].map((c, i) => `<path d="M${hx - 34} ${hy + 14}C${hx - 90} ${hy + 160} ${hx + 150} 990 ${hx + 40} 1085S60 1120 -20 1075" fill="none" stroke="${c}" stroke-width="${i ? 12 : 21}" stroke-linecap="round"/>`).join('');
      const boquilla = g(hx, hy, 1, `<path d="M-38 10L36 -10L42 6L-30 28Z" fill="${K.ambar}" stroke="${K.tinta}" stroke-width="5" stroke-linejoin="round"/>`);
      return L.patioDia + (f > 0.02 ? rect(-40, -40, 800, 1400, '#FFFFFF', `opacity="${(f * 0.22).toFixed(3)}"`) : '') + (t > 0.7 ? `<g opacity="${lim(sv(t, 0.74, 0.82)).toFixed(2)}">${brillo(490, 440, 280, 0.8)}${actor('rayo', rayo(646, -30, 482, 484, 20, { borde: '#4A63C8', semilla: 8 }))}</g>` : '') + L.fachada('dia', { abre: 0.35 }) + g(-420, 0, 1, L.secano) + elipse(600, 962, 150, 20, '#8A7442') + manguera + actor('vecino', cuerpo(vecino, pose, { ...lug, t })) + boquilla + agua + charquito(610, 1010, t);
    } },
    { en: 'quince', svg: (t) => { // el rayo, hacia atrás, hasta su nube
      const p = L.viaje((t - 0.04) / 1.36), x = 1200 * p, [gx, gy] = L.CAMPO.golpe, [nx, ny] = L.CAMPO.nube, k = (nx - 150 - gx) / 1630, X = (v) => gx + (v - gx) * k;
      const eje = [[nx - 150, ny - 10], [X(1560), 250], [X(1330), 300], [X(1110), 215], [X(860), 285], [X(640), 215], [430, 300], [300, 400], [350, 500], [200, 620], [gx, gy]];
      const d = eje.map((q) => q.join(' ')).join('L'), rayoLargo = [['#4A63C8', 34, 0.9], ['#FFFFFF', 17, 1]].map(([c, w, o]) => `<path d="M${d}M${X(860)} 285L${X(800)} 380L${X(830)} 430M${X(1330)} 300L${X(1290)} 400M430 300L350 290M350 500L420 560" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" opacity="${o}"/>`).join('');
      return `<g transform="translate(${(-x).toFixed(1)} 0)">${L.campo()}${actor('rayo', brillo(gx, gy - 60, 260, 0.6) + rayoLargo)}${L.cota(gx, nx - 190, 826, p)}${actor('nube', L.nubeLejana(t))}</g><g transform="translate(${(-x * 1.12).toFixed(1)} 0)">${L.secano}</g>` + actor('quince', g(mz(470, 176, p), 655, 0.7 + 0.3 * golpe(t, 0.02, 0.3), txt('15 KM', 0, 40, mz(140, 108, p).toFixed(1), K.ambar, `${centro} stroke="${K.tinta}" stroke-width="17" stroke-linejoin="round" paint-order="stroke"`)));
    } },
    { en: 'veas', svg: (t, v) => { // mira su cielo azul y retrocede hacia su puerta
      const s = v.s('azul'), at = sv(t, s - 0.05, 1.36), lug = { x: mz(385, 262, at), y: mz(1190, 1126, at), e: mz(1.12, 0.98, at) }, w = caminar(0.25 - at * 1.0, { guinada: 24 }), anda = ida(at, 0.02, 0.15, 0.85, 1), cae = sv(t, 0.02, 0.34), mira = sv(t, 0.12, 0.45);
      const pose = { guinada: mz(26, 20, at), incl: -4 * mira - 3 * at, piernas: mezclar([{ flex: 2, dobla: 5 }, { flex: 2, dobla: 5 }], w.piernas, anda), brazos: [mezclar({ meta: [-84, -40, 60], polo: [-1, 0.6, -0.3], mano: { cierre: 0.2, abre: 0.7 } }, { meta: [-120, -120, 50], polo: [-1, 0.6, -0.3], mano: { dir: [-0.6, -0.1, 0.5], cierre: 0.05, abre: 0.9 } }, at), llevar(1, { meta: [104, -110, 60], mano: { cierre: 0.5 } }, { meta: [100, -330, 90], polo: [1, 0.4, 0], mano: { dir: [-0.6, -0.5, 0.3], cierre: 0.15, abre: 0.3 } }, sv(t, 0.08, 0.42))], cabeza: { gira: 4, cabecea: -20 * mira, my: -0.6 * mira, mx: 0.35 - 0.7 * ida(t, 0.5, 0.62, 0.8, 0.95), ojo: parpadea(t, 0.46) * 1.2 + 0.15 * at, ceja: 1, boca: ['media', { w: 20, y: 70, up: 58, lo: 90, dien: 0, leng: 0.4 }, sv(t, 0.1, 0.35)] } };
      return cam(L.patioDia + L.fachada('dia', { abre: 0.5 }), 1.25, 200, 760, 0, 60) + correaVerde(`M${mz(470, 560, cae)} ${mz(790, 1140, cae * cae)}Q540 1180 640 1150T760 1190`) + salpica(560, 1140, (t - 0.3) / 0.45, { n: 9, r: 90, s: 1.2, abre: 150 }) + actor('vecino', cuerpo(vecino, pose, { ...lug, t })) + charquito(610, 1180, t);
    } },
  ],

  beat_05: [
    { en: 'inicio', svg: (t, v) => { // contar no protege: el número se tacha y se deshace
      const c = v.s('cuenta'), a = v.s('afuera'), tacha = sv(t, c, c + 0.22), des = lim((t - a) / 0.6), gira = sv(t, a, a + 0.3), tira = sv(t, 0.5, 1.0), tiron = tira * ida((t + 0.05) % 0.56, 0, 0.13, 0.2, 0.48), lug = { x: 222, y: 976, e: 0.96 }, lp = { x: 468 + 18 * tira + 12 * tiron, y: 986, e: 0.96, rota: 2 * tira + 3 * tiron };
      const posP = { guinada: 76, patas: [{ balanceo: 20 * tira, dobla: 22 * tiron }, { balanceo: 26 * tira }, { balanceo: 24 * tira }, { balanceo: 14 * tira }], cola: -0.5, cabeza: { gira: mz(-12, -84, ida(t, 1.0, 1.2, 1.55, 1.75)), cabecea: -6 - 7 * tiron, ojo: 1.12 }, gesto: { pena: 1, atras: 0.25 * tira, sube: 0.3 * tiron, pupila: 0.3 } };
      const abre = sv(t, 0.3, 0.42), baja = sv(t, c + 0.12, c + 0.5);
      const pose = { guinada: 14, torsion: 5 * tira + 6 * tiron, brazos: [llevar(-1, { meta: [-128, -250, 96], polo: [-1, 0.8, 0], mano: { dir: [-0.08, -1, 0.05], pulgar: [1, 0, 0.15], cierre: mz(0.95, 0.04, abre), abre: 0.55, senala: 1 - abre } }, caido(-1), baja, 30)], cabeza: { gira: mz(-22, 16, gira), cabecea: 2 + 5 * baja * (1 - gira), mx: mz(-0.55, 0.5, gira), ojo: 1.05 * parpadea(t, 0.52), ceja: mz(0.2, 1, sv(t, c, c + 0.3)), boca: ['seria', { w: 24, y: 64, up: 50, lo: 96, dien: 0.5, leng: 1 }, Math.max(ida(t, 0.08, 0.16, 0.2, 0.28), ida(t, 0.32, 0.4, 0.48, 0.6))] } };
      return cam(L.noche, 1.22, 200, 760) + L.mojado(t) + L.goteo(t) + actor('ella', conCorrea(pose, lug, collarVivo(posP, lp), { cuelga: mz(40, 5, tira), t, meta: [104 + 8 * tiron, -10, 60] })) + actor('perro', perroVivo(posP, lp)) + L.matas() + L.lluvia(t)
        + actor('segundos', `<g opacity="${(1 - sv(des, 0, 0.45)).toFixed(2)}">${cifra(6, 560, 250, 330 * (1 + 0.05 * ida(t, c, c + 0.08, c + 0.1, c + 0.25)))}${tacha ? ['#FFFFFF', NARANJA].map((k, i) => `<path d="M430 350L${mz(430, 692, tacha)} ${mz(350, 142, tacha)}" stroke="${k}" stroke-width="${i ? 26 : 42}" stroke-linecap="round"/>`).join('') : ''}</g>${salpica(560, 250, des, { n: 26, r: 210, s: 2, color: K.ambar })}`);
    } },
    { en: 'árbol', svg: (t, v) => { // el árbol tampoco: se sacude y les echa el agua
      const s = v.s('techo'), k = ida(t, s - 0.06, s + 0.06, s + 0.35, s + 0.9), sac = ida(t, s - 0.12, s, s + 0.3, s + 0.6), m = sv(t, 0.08, 0.36), sale = sv(t, s + 0.45, s + 0.95), lug = { x: 330 + 40 * sale, y: 1004, e: 0.86 }, w = caminar(sale * 0.5 + 0.25, { guinada: 12 }), anda = ida(sale, 0.05, 0.3, 0.7, 1), lp = { x: 536 + 18 * sale, y: 1014, e: 0.94, sy: 1 - 0.07 * k };
      const posP = { guinada: 40, patas: Array(4).fill(0).map((_, i) => ({ dobla: 40 * k, balanceo: 16 * anda * (i % 2 ? 1 : -1) })), cola: mz(-0.3, -0.9, k), cabeza: { gira: mz(-14, 10, k) + 5 * k * Math.sin(t * 50), cabecea: mz(-4 + 24 * m, -16, k), ojo: mz(1.2, 0.12, k) }, gesto: { atras: 0.9 * k, pena: 1, pupila: 0.3 } };
      return L.bajoCopa + L.mojado(t) + actor('arbol', L.copaEnorme.tronco + `<g transform="translate(${temblor(t, 15 * sac, 7).toFixed(1)} ${(temblor(t + 2, 9 * sac, 7) + 12 * sac).toFixed(1)})">${L.copaEnorme.copa}</g>`) + L.goteo(t * 1.3, { x0: 0, x1: 720, y0: 420, y1: 1160, n: 18 + Math.round(34 * k), e: 1.35 }) + salpica(lug.x, 470, lim((t - s) / 0.7), { n: 26, r: 330, s: 2.2 }) + actor('perro', perroVivo(posP, lp)) + salpica(lp.x + 50, 800, (t - s - 0.08) / 0.55, { n: 14, r: 150, s: 1.5, semilla: 6, abre: 200 })
        + actor('ella', cuerpo(ella, { guinada: 12, incl: 5 * k, brazos: [-1, 1].map((l) => llevar(l, caido(l), casco(l), sv(t, s - 0.1, s + 0.12))), piernas: mezclar([{ dobla: 4 + 26 * k, flex: 2 + 13 * k }, { dobla: 4 + 26 * k, flex: 2 + 13 * k }], w.piernas, anda), cabeza: { gira: 4, cabecea: mz(-24 * m, 8, k), my: -0.6 * m * (1 - k), ojo: mz(1.15, 0.1, k), ceja: 1, boca: ['seria', 'dientes', k] } }, { ...lug, t })) + salpica(lug.x, 610, (t - s - 0.02) / 0.5, { n: 14, r: 150, s: 1.4, semilla: 3, abre: 210 }) + L.matas() + L.lluvia(t);
    } },
    { en: 'primer', svg: (t, v) => { // pasa el aro, se sobresaltan y corren a la casa
      const s = v.s('trueno'), u = t - s, r0 = mz(250, 1050, lim((u + 0.12) / 0.55)), sus = ida(u, 0.02, 0.1, 0.16, 0.34), cor = sv(u, 0.24, 0.46), av = Math.max(0, u - 0.26), dx = -640 * av, w = u * 2.5, c = correr(w), gal = galope(u * 2.5 + 0.2, cor), z = 1.12 + 0.36 * sv(u, 0.2, 1.1);
      const lug = { x: 205 + 26 * av, y: 976 - 34 * sus - c.sube * cor, e: 0.9, sombra: false }, lp = { x: 456 + 22 * av, y: 988, e: 0.95, sube: 46 * sus + gal.sube, rota: -6 * sus + gal.rota, sx: gal.sx, sy: gal.sy };
      const posP = mezclar({ guinada: 58, patas: Array(4).fill(0).map((_, i) => ({ balanceo: (i < 2 ? 30 : -30) * sus, dobla: 10 * sus })), cola: -0.2, cabeza: { gira: mz(0, -78, sv(t, 0.02, 0.2)), cabecea: -10, ojo: mz(1.1, 1.5, sus) }, gesto: { sube: sus, boca: 0.8 * sus, pupila: 0.6 * sus, pena: 1, erizo: sus, atras: 0 } }, { ...gal.pose, guinada: 76, cabeza: { gira: -14, cabecea: gal.pose.cabeza.cabecea, ojo: 1.12 } }, cor);
      const pose = mezclar({ guinada: 34, cabeza: { gira: -42, cabecea: -8, ojo: mz(1.15, 1.45, sus), ceja: 1, boca: ['seria', 'abierta', 0.75 * sv(u, -0.02, 0.08)] }, brazos: [{ flex: 6 + 26 * sus, abd: 10 + 34 * sus, giro: 12, dobla: 20 + 50 * sus }, {}], piernas: [{ flex: 2 + 12 * sus, dobla: 4 + 26 * sus, abd: 3 }, { flex: 2, dobla: 4 + 12 * sus, abd: 3 }] }, { ...c, cabeza: { gira: -24, cabecea: -8, ojo: 1.12, ceja: 0.7, boca: ['seria', 'abierta', 0.55] } }, cor);
      const suelo = (q) => g(dx, 0, 1, q) + g(dx + 720, 0, 1, q), sombra = (x, y, a) => elipse(x, y, a, a * 0.11, '#05060D', 'opacity=".5" data-vc-apoyo="ella"');
      return cam(L.haciaCasa, z, 0, 700, -230 * sv(u, 0.24, 1.15)) + calido(560, 640, 300, 0.5) + suelo(L.mojado(t)) + (cor > 0.3 ? rafagas(t, cor) : '') + (r0 > 250 ? actor('sonido', `<g opacity="${(1 - 0.35 * sv(u, 0.5, 0.9)).toFixed(2)}">${aro(-60, 420, r0, { w: 18, paso: 54, estelas: 4, marco: CUADRO })}</g>`) : '')
        + sombra(lug.x + 20, 974, 142 - 40 * (c.sube * cor / 34)) + actor('ella', conCorrea(pose, lug, collarVivo(posP, lp), { cuelga: mz(34, 4, cor), t, meta: [70, -70 + 14 * Math.sin(w * 6.28) * cor, 120 + 22 * Math.sin(w * 6.28) * cor] })) + actor('perro', perroVivo(posP, lp)) + (cor > 0.4 ? [0, 0.5].map((d, i) => salpica(lug.x + 30 + dx * 0 - ((w * 2 + d) % 1) * 130, 974, (w * 2 + d) % 1, { n: 9, r: 120, s: 1.4, abre: 110, hacia: -120, semilla: 3 + i })).join('') + salpica(lp.x - 60 - ((w + 0.3) % 1) * 150, 986, (w + 0.3) % 1, { n: 9, r: 110, s: 1.3, abre: 110, hacia: -120, semilla: 8 }) : '') + suelo(L.matas()) + L.lluvia(t);
    } },
    { en: 'casa', svg: (t) => entrada(t) }, // ya adentro: entran y la puerta se cierra
  ],

  beat_06: [
    { en: 'inicio', svg: (t) => { // el perro se sacude; ella se cubre y luego respira
      const sac = ida(t, 0.05, 0.16, 0.78, 1.0), on = (d) => Math.sin(t * 40 - d) * sac, calma = sv(t, 0.85, 1.1), cubre = ida(t, 0.06, 0.2, 0.62, 0.95), a = sv(t, 0.7, 1.0), { le, lp } = LLEGAN;
      const posP = { guinada: 44 + 13 * on(0), patas: [{ balanceo: 10 }, { balanceo: -4 }, { balanceo: -10 }, { balanceo: 6 }].map((q) => ({ ...q, dobla: 14 * sac })), cola: on(2) + 0.5 * Math.sin(t * 16) * calma, cabeza: { gira: 38 * on(0.9) - 24 * calma, cabecea: 8 * sac - 6 * calma, ojo: mz(1, 0.1, sac), ...(calma > 0.1 ? { boca: 0.35 * calma } : {}) }, gesto: { sube: sac * (0.6 + 0.4 * Math.sin(t * 40 - 1.4)) } }, sitioP = { ...lp, x: lp.x + 5 * on(0.3), rota: 3.5 * on(0) };
      const mano = { meta: [92, -250, 104], polo: [1, 0.6, 0], mano: { dir: [0.1, -0.9, 0.3], pulgar: [-1, 0, 0.2], cierre: 0.04, abre: 0.7 } };
      return cam(L.sala + L.puertaSala(t, 0) + calido(560, 300, 520, 0.45) + elipse(410, 1018, 230, 18, '#6E8FD0', 'opacity=".35"')
        + actor('ella', cuerpo(ella, { guinada: 20, ladeo: -4 * cubre, torsion: -8 * cubre, incl: 3 * (1 - a), brazos: [{ meta: [-84, -236 + 14 * Math.sin(t * 9) * (1 - cubre), 34], polo: [-1, 0.7, 0.1], mano: { dir: [0.3, -0.9, 0.2], cierre: 0.95 } }, llevar(1, alPecho(1), mano, cubre, 30)], cabeza: { gira: 6 - 26 * cubre, cabecea: 6 - 6 * a, ladea: -9 * (1 - 0.4 * a), ojo: mz(0.1, 0.95, sv(t, 0.72, 0.86)), ceja: mz(0.8, 0.3, a), mx: 0.5 * a, my: 0.35 * a, boca: ['dientes', 'sonrisa', a] } }, { ...le, t }))
        + correaCaida(posP, sitioP) + [0, 0.25, 0.5, 0.75].map((d, i) => salpica(lp.x + 10, lp.y - 160, sac > 0.05 ? (t * 2.6 + d) % 1 : 0, { n: 11, r: 230, s: 1.3, semilla: i + 2, abre: 280 })).join('') + actor('perro', perroVivo(posP, sitioP)) + salpica(le.x - 70, 790, (t * 1.6) % 1, { n: 5, r: 50, s: 1, abre: 60, hacia: 90 }), 1.2 + 0.03 * sv(t, 0, 1.2), 400, 1000, -62);
    } },
    { en: 'media', svg: (t, v) => { // la media hora empieza con el último trueno
      const med = sv(t, 0.02, 0.6), h = golpe(t, v.s('hora') - 0.03, 0.3), u = v.s('último'), tr = v.s('trueno'), min = 30 * sv(t, tr, 2.37), r = mz(30, 330, lim((t - u + 0.05) / 0.9)), o = lim((t - u + 0.05) / 0.1) * (1 - sv(t, u + 0.4, u + 0.95)), oye = ida(t, u, u + 0.18, u + 0.75, u + 1.1);
      const posP = { guinada: 98, sentado: 1, cola: Math.sin(t * 5) * 0.4 * (1 - oye), cabeza: { gira: mz(-58, -6, oye), cabecea: mz(30, 14, oye), ojo: parpadea(t, 0.5) + 0.15 * oye }, gesto: { sube: 0.3 * oye } };
      return L.salaReloj + L.ventanaLluvia(t, o > 0.02 ? actor('sonido', `<g opacity="${(o * 0.85).toFixed(2)}">${aro(560, 430, r, { w: 9, paso: 24, estelas: 2 })}</g>`) : '') + calido(270, 330, 420, 0.55) + actor('reloj', L.relojGrande(258, 296, 190, { media: med, minuto: min }))
        + (h ? actor('media_hora', g(250, 590, 0.6 + 0.4 * h, txt('30 MIN', 0, 40, 108, K.ambar, `${centro} stroke="${K.tinta}" stroke-width="15" stroke-linejoin="round" paint-order="stroke"`))) : '')
        + actor('ella', cuerpo(ella, { guinada: mz(-104, -84, oye), brazos: [{ flex: 6, abd: 10, dobla: 20 }, { flex: 2, abd: 10, dobla: 22 }], cabeza: { gira: mz(48, 52, oye), cabecea: mz(-14, -8, oye), ojo: parpadea(t, 1.0) * mz(1.05, 1.25, oye), ceja: mz(0.4, 1, oye), mx: 0.5 * oye, boca: ['seria', 'media', sv(t, tr + 0.5, tr + 0.9)] } }, { x: 572, y: 1345, e: 1.02, t, sombra: false })) + actor('perro', perroVivo(posP, { x: 205, y: 1086, e: 1.2 }));
    } },
    { en: 'Mándaselo', svg: (t) => { // toca enviar
      const toca = ida(t, 0.22, 0.38, 0.5, 0.66), va = sv(t, 0.42, 0.72), boton = g(0, 205, 1 - 0.1 * toca, `<circle r="52" fill="${va > 0.3 ? K.verde : K.azul}" stroke="${K.tinta}" stroke-width="6"/>` + (va > 0.3 ? `<path d="M-22 2L-6 18L24 -16" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="M-24 -20L30 0L-24 20L-14 0Z" fill="#fff"/>`));
      const dib = g(0, -60 - 26 * va, 1, rect(-112, -140, 224, 250, '#26337A', `rx="20" stroke="${K.tinta}" stroke-width="5"`) + rayo(-46, -120, -30, 74, 20, { semilla: 5, color: K.ambar, halo: '#FFD98A' }) + `<path d="M-6 6L46 -40L98 6" fill="#B5645A" stroke="${K.tinta}" stroke-width="6" stroke-linejoin="round"/>` + rect(6, 4, 80, 74, '#F0D9A8', `stroke="${K.tinta}" stroke-width="6"`) + rect(34, 28, 26, 50, '#FFB347', `stroke="${K.tinta}" stroke-width="5"`) + `<path d="M-112 78H112" stroke="${K.tinta}" stroke-width="6"/>`);
      return borroso(L.sala, 14) + rect(-40, -40, 800, 1400, '#1A1030', 'opacity=".25"') + calido(560, 300, 520, 0.6) + sostiene(ella, actor('celular', g(330, 500, 1.18, celular(dib + boton, '#101A4A'), -3)), { x: 330, y: 700, medio: 172, e: 2.9, manos: [-1] }) + dedo(ella, 340 + 90 * (1 - sv(t, 0.02, 0.36)) + 60 * sv(t, 0.55, 0.8), 752 + 110 * (1 - sv(t, 0.02, 0.36)) + 60 * sv(t, 0.55, 0.8), { e: 3, l: 1 });
    } },
    { en: 'sale', svg: (t, v) => { // el vecino sale, lee el aviso, vuelve a entrar y cierra
      const s = v.s('apenas'), ll = v.s('llover'), sale = sv(t, 0, 0.4), luz = golpe(t, s - 0.05, 0.25), lee = sv(t, s + 0.03, s + 0.32), en = sv(t, ll - 0.42, ll + 0.08), agarra = sv(t, ll - 0.12, ll + 0.12), cie = sv(t, ll + 0.12, ll + 0.42), z = mz(mz(5.95, 4.5, sale), 6.05, en), a = L.enSitio(L.PATIO, mz(mz(-1.12, -0.86, sale), -1.1, en), z), anda = Math.max(ida(sale, 0.02, 0.2, 0.8, 1), ida(en, 0.02, 0.2, 0.8, 1));
      const palma = { meta: [128, -196, 92], polo: [0.7, 0.9, 0], mano: { dir: [0.75, -0.12, 0.5], pulgar: [0.2, 0, 1], cierre: 0.05, abre: 0.7 } }, tel = { meta: [-34, -150, 138], polo: [-1, 0.8, 0], mano: { dir: [0.35, -0.85, 0.1], pulgar: [0.6, 0, 0.8], cierre: 0.2 }, objeto: { svg: movil(0, luz > 0.3), agarre: 'pinza', plano: 'camara', rot: 8 } }, perilla = { meta: [40, -130, 160], polo: [0.8, 0.8, 0], mano: { dir: [-0.2, -0.1, 1], cierre: 0.9 } };
      const pose = { guinada: mz(mz(30, 12, lee), -34, agarra), incl: 2 + 5 * lee * (1 - en), brazos: [tel, agarra > 0 ? mezclar(caido(1), perilla, agarra) : llevar(1, palma, caido(1), lee, 30)], piernas: mezclar([{ flex: 4, dobla: 8 }, { flex: 4, dobla: 8 }], caminar(sale * 1.0 - en * 1.5, {}).piernas, anda), cabeza: { gira: mz(mz(10, -10, lee), 14, agarra), cabecea: mz(mz(-18, 14, lee), -6, en), mx: 0.4 * agarra, my: mz(mz(-0.5, 0.95, lee), -0.3, en), ojo: mz(1, 1.25, lee), ceja: mz(0.3, 1, lee), boca: ['media', { w: 15, y: 71, up: 59, lo: 86, dien: 0, leng: 0.4 }, lee] } };
      const el = actor('vecino', cuerpo(vecino, pose, { ...a, t })), brilla = luz > 0.3 ? `<g opacity="${(1 - en).toFixed(2)}">${brillo(a.x - 20 * a.e, a.y - 300 * a.e, 120 * a.e, 0.45)}</g>` : '', dentro = z > 5.58 && cie < 0.97 ? el : '';
      const fach = L.fachada('noche', { abre: 1 - cie, luz: 1, dentro });
      return cam(L.patioNoche + (cie >= 0.97 ? actor('vecino', fach) : fach) + charcoNoche(t) + (dentro || cie >= 0.97 ? '' : el + brilla), 1.3, 190, 800, 54) + L.matas();
    } },
  ],
};

/* ---------- la entrada a la sala (05-4) y su continuación (06-1) ---------- */
const LLEGAN = (() => { const le = L.enSitio(L.SALA, -0.12, 3.95), lp = L.enSitio(L.SALA, 0.42, 3.88); return { le, lp: { ...lp, e: lp.e * 1.36 } }; })();
/** Correa suelta: del collar al suelo. */
function correaCaida(pose, sitio) { const [a, b] = collarVivo(pose, sitio), y = LLEGAN.lp.y; return correaSuelta(`M${a.toFixed(1)} ${b.toFixed(1)}C${a - 20} ${y + 10} ${a - 60} ${y + 26} ${a - 120} ${y + 18}T${a - 190} ${y + 24}`, 0.7); }
function entrada(t) {
  const cie = sv(t, 0.98, 1.34), ab = mz(0.45, 1, sv(t, 0, 0.16)) * (1 - cie), pp = lim((t + 0.06) / 0.78), pe = lim((t - 0.2) / 0.78), frena = (p) => 1 - (1 - p) ** 1.6, P = frena(pp), E = frena(pe), zp = mz(5.7, 3.88, P), ze = mz(5.9, 3.95, E);
  const lp0 = L.enSitio(L.SALA, mz(-0.46, 0.42, sv(P, 0.6, 1)), zp), le = L.enSitio(L.SALA, mz(-0.48, -0.12, sv(E, 0.4, 1)), ze), vaP = 1 - sv(pp, 0.8, 1), vaE = 1 - sv(pe, 0.82, 1), gal = galope(t * 2.7, vaP), lp = { ...lp0, e: lp0.e * 1.36, sube: gal.sube * 0.6, rota: gal.rota * 0.6, sx: gal.sx, sy: gal.sy };
  const posP = { ...gal.pose, guinada: mz(mz(8, 58, sv(P, 0.3, 0.75)), 44, sv(pp, 0.8, 1)), cabeza: { gira: -20 * (1 - vaP), cabecea: gal.pose.cabeza.cabecea, ojo: 1.1, boca: 0.4 }, gesto: { sube: gal.pose.gesto.sube } }, c = correr(t * 2.3, { guinada: 14 }), empuja = sv(t, 0.86, 1.04), suelta = sv(t, 0.84, 1.1);
  const correa = { meta: [84, -60, 96], polo: [0.8, 0.8, -0.2], mano: { cierre: 1 } }, pose = { guinada: 14, incl: mz(3, 9, vaE), torsion: c.torsion * vaE - 10 * empuja, piernas: mezclar([{ flex: 3, dobla: 5 }, { flex: 3, dobla: 5 }], c.piernas, vaE), brazos: [llevar(-1, mezclar(caido(-1), { meta: [-60, -90, 70 + 50 * Math.sin(t * 14.4)], polo: [-1, 0.6, -0.4], mano: { cierre: 0.8 } }, vaE), { meta: [-150, -150, -20], polo: [-0.6, 0.8, -0.3], mano: { dir: [-0.8, -0.3, 0.1], cierre: 0.05, abre: 0.5 } }, empuja, 20), mezclar(correa, caido(1), suelta)], cabeza: { gira: 2 - 40 * ida(t, 0.84, 1.0, 1.2, 1.38), cabecea: -2, ojo: 1.12, ceja: 0.8, boca: ['abierta', 'sonrisa', 0.75 * sv(t, 0.95, 1.3)] } };
  const laElla = actor('ella', cuerpo(ella, pose, { ...le, y: le.y - c.sube * 0.6 * vaE * le.e })), elPerro = actor('perro', perroVivo(posP, lp)), [hx, hy] = manoEn(ella, pose, le), [cx, cy] = collarVivo(posP, lp);
  const cinta = suelta > 0.3 ? correaCaida(posP, lp) : correaSuelta(`M${hx.toFixed(1)} ${hy.toFixed(1)}Q${mz(hx, cx, 0.5).toFixed(1)} ${(mz(hy, cy, 0.5) + 30).toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)}`, 0.7), fuera = (ze > 4.5 ? laElla : '') + (zp > 4.5 ? cinta + elPerro : '');
  return cam(L.sala + L.puertaSala(t, ab, { parte: 'vano', dentro: fuera }) + `<path d="M255 1000L395 1000L470 1290L150 1290Z" fill="#7FA0E8" opacity="${(0.2 * ab).toFixed(2)}"/>` + actor('casa', L.puertaSala(t, ab, { parte: 'hoja' })) + calido(560, 300, 520, 0.4) + elipse(410, 1018, 230, 18, '#6E8FD0', `opacity="${(0.35 * P).toFixed(2)}"`)
    + (ze > 4.5 ? '' : laElla) + (zp > 4.5 ? '' : cinta + elPerro + salpica(lp.x - 20, lp.y, (t * 2.7) % 1, { n: 7, r: 70, s: 0.9 * vaP + 0.01, abre: 150 })), 1.04 + 0.08 * sv(t, 0, 1.4), 400, 1000);
}
/** Rayas de velocidad: van a ras de suelo y por detrás de quien corre. */
function rafagas(t, o) { return Array.from({ length: 7 }, (_, i) => { const p = (t * 2.6 + i * 0.37) % 1, y = 700 + ((i * 83) % 250); return `<path d="M${(800 - 1100 * p).toFixed(0)} ${y}h${90 + (i % 3) * 50}" stroke="#A9C4FF" stroke-width="5" stroke-linecap="round" opacity="${(0.3 * o).toFixed(2)}"/>`; }).join(''); }

/* piezas chicas de este archivo */
function correaVerde(d) { return ['#0B0D18', '#3FA867'].map((c, i) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${i ? 13 : 23}" stroke-linecap="round"/>`).join(''); }
function charquito(x, y, t) { return elipse(x, y, 96, 14, '#6FB4E0', 'opacity=".9"') + elipse(x - 14, y - 3, 60, 6, '#D8F1FF', `opacity="${(0.6 + 0.2 * Math.sin(t * 5)).toFixed(2)}"`); }
function charcoNoche(t) { return L.mojado(0) + elipse(120, 1160, 120, 14, '#FFD98A', `opacity="${(0.28 + 0.04 * Math.sin(t * 3)).toFixed(2)}"`); }
/** Cierre y gotas de la chaqueta en los primeros planos: el busto no queda liso. */
function chaqueta(x, t) {
  const gotas = [[-150, 1010, 0], [-86, 1120, 0.4], [96, 1050, 0.7], [170, 1170, 0.2], [-200, 1200, 0.55], [60, 1220, 0.9]].map(([a, b, d]) => { const p = (t * 0.5 + d) % 1; return `<path d="M${x + a} ${b + p * 50}q9 14 0 20q-9 -6 0 -20Z" fill="#FFF3D0" opacity="${(0.9 * (1 - p)).toFixed(2)}"/>`; }).join('');
  return `<path d="M${x} 905V1300" stroke="${K.tinta}" stroke-width="9"/><path d="M${x - 9} 930h18${Array.from({ length: 15 }, (_, i) => `M${x - 8} ${950 + i * 24}h16`).join('')}" stroke="#C98A1E" stroke-width="5" stroke-linecap="round"/><path d="M${x - 11} 930h22v34l-11 12l-11 -12Z" fill="#DDE3F5" stroke="${K.tinta}" stroke-width="4"/>` + gotas;
}
