// Tomas 41 a 52 · beats 11 a 13: no se levanta sin recibo, el no por escrito y el cierre.
import { mz, sv, golpe, ida, temblor, parpadea, actor, cuerpo, calleNoche, farol, brillo, calido, borroso, cam, g, rect, elipse, txt, centro, K, lin, cajeroDePie, celular, movil, boligrafo, dedo, manoEscribe, sostiene, sello } from '@libreria/personajes2d/index.js';
import { senor, gerente, encargada, amigo } from './elenco.js';
import { billeteK, papel, hojaPropia, renglones, numeroBillete } from './piezas.js';
import { gerencia, planta, escritorio, respaldo, quejas, letreroQuejas, mesaArriba, placaFaro, sueloPublico } from './lugares.js';
import { abraza, deLado, deAbajo } from './manos.js';
import { pose, pasar, manoEn, colocar, pulgarEncima, brazoEncima, trasBrazos, enPecho, VACIA, reposo, muestra, celebra, alPecho, tiendeCerca, manoAbierta, cruza, apoya, alOido, actorCabeza } from './poses.js';
import { corbata, puesto } from './planos_b03_b04.js';

const telefono = (x, y, e, dentro, fondo, rot = 0) => g(x, y, e, celular(`<clipPath id="cbfTel"><rect x="-134" y="-284" width="268" height="568" rx="26"/></clipPath><g clip-path="url(#cbfTel)">${dentro}</g>`, fondo), rot);
const NO = 'M 0 150 V 0 L 92 150 V 0 M 190 0 Q 136 0 136 75 Q 136 150 190 150 Q 246 150 246 75 Q 246 0 190 0';
const FIRMA = 'M 0 30 Q 30 -40 44 6 T 74 10 Q 92 -34 104 8 T 138 6 Q 156 -20 168 8 T 236 -6 M -10 44 Q 110 20 250 38';
/** La negativa por escrito (460 × 560). `p` traza el NO y `f` la firma. `chica` = versión compacta (460 × 440), con el título más grande y sin emblema. */
const hojaNo = (p = 1, f = 1, chica = false) => { const q = chica ? { ty: -160, tx: -196, fs: 68, no: -96, firma: 112, linea: 168, h: 440 } : { ty: -206, tx: -132, fs: 46, no: -140, firma: 138, linea: 186, h: 560 };
  return hojaPropia('', `${txt('Respuesta', q.tx, q.ty, q.fs, K.renglon)}<clipPath id="cbfNo"><rect x="-150" y="${q.no - 30}" width="${(p * 300).toFixed(1)}" height="220"/></clipPath><g clip-path="url(#cbfNo)">${g(-122, q.no, 1, `<path d="${NO}" fill="none" stroke="${K.azul}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>`)}</g>${rect(-180, q.linea, 360, 5, '#B9BDD0')}<clipPath id="cbfFirma"><rect x="-130" y="${q.firma - 58}" width="${(f * 290).toFixed(1)}" height="120"/></clipPath><g clip-path="url(#cbfFirma)">${g(-116, q.firma, 1, `<path d="${FIRMA}" fill="none" stroke="${K.azul}" stroke-width="7" stroke-linecap="round"/>`)}</g>`, { w: 460, h: q.h, fs: 46, faro: !chica }); };
/** Recibo pequeño (270 × 300). `fs` = letra del título. */
const reciboChico = (fs = 34) => hojaPropia('', txt('RECIBO', 0, -76, fs, K.renglon, centro) + renglones(-110, -10, 220, 2, 26) + rect(-118, 48, 236, 44, K.lima, 'rx="6"') + g(0, 71, 1, numeroBillete(0, 31, true)), { w: 270, h: 300, fs: 34, faro: false });
/** Billetera abierta y llena. */
const billetera = (x, y, e, rot = 0, sale = 1) => g(x, y, e, [-20, -8, 4, 16].map((r, i) => g((-36 + i * 24) * mz(0.4, 1, sale), mz(22, -52 - (i % 2) * 12, sale), 0.86, papel({ numero: ['R5 093 655', 'R5 093 656', 'R5 093 657', 'R5 093 658'][i] }), r * sale)).join('') + `<path d="M -122 -34 Q 0 -12 122 -34 V 62 Q 0 84 -122 62 Z" fill="#7A4A2F" ${lin}/><path d="M -108 -14 Q 0 6 108 -14" fill="none" stroke="#C08A5C" stroke-width="4" stroke-dasharray="10 8"/><path d="M 0 -20 V 72" stroke="${K.tinta}" stroke-width="4"/>`, rot);

export default {
  beat_11: [
    { n: 41, titulo: '«Nosotros te llamamos»', foto: ['llaman', 0.12], en: 'inicio', svg: (t, v) => {
      const s = sv(t, v.s('dicen'), v.s('dicen') + 0.25), l = sv(t, v.s('ellos'), v.s('llaman')), da = sv(t, v.s('dicen') - 0.15, v.s('dicen') + 0.3), c = { x: 380, y: 1230, e: 1.38, sombra: false }, tel = alOido(1, g(0, -8, 1.3, movil(-8)));
      const p = pose(gerente, { guinada: -6, cabeza: { ladea: 7 * l, cabecea: 2, ojo: 0.85 * parpadea(t, 0.55), ceja: 0.35, boca: ['calma', 'dientes', s] } }, pasar(reposo(-1, -6), manoAbierta(-1), da), l < 0.5 ? pasar({ ...reposo(1, -6), objeto: tel.objeto }, { ...muestra(1), objeto: tel.objeto }, sv(l, 0, 0.5)) : pasar({ ...muestra(1), objeto: tel.objeto }, tel, sv(l, 0.5, 1)), t); // el celular sube con la mano desde detrás del escritorio
      return gerencia + planta(70, 650, 0.9) + actor('gerente', cuerpo(gerente, p, c)) + trasBrazos('cbfCor41', gerente, p, c, enPecho(gerente, p, c, corbata(-100))) + escritorio(706, rect(470, 668, 170, 26, '#DCE4F5', lin) + rect(486, 648, 150, 22, K.papel, lin));
    } },
    { n: 42, titulo: 'No se levanta', foto: ['levantes', 0.3], en: 'no', svg: (t, v) => {
      const n = sv(t, v.s('levantes') - 0.2, v.s('levantes')), r = sv(t, v.s('todavía') + 0.1, v.s('todavía') + 0.6), el = { x: 184, y: 1156, e: 1.1, sombra: false }, ge = { x: 590, y: 1180, e: 1.36, sombra: false };
      const ps = pose(senor, { guinada: 0, cabeza: { gira: 26 + 9 * Math.sin(t * 6) * n, cabecea: -12, mx: 0.55, my: -0.55, ojo: 0.95 * parpadea(t, 0.3), parpado: 0.3, ceja: -0.5, boca: 'media' } }, cruza(-1), cruza(1), t);
      const pg = pose(gerente, { guinada: -36, cabeza: { gira: -6, cabecea: 14, mx: -0.6, my: 0.6, ojo: 1.12, ceja: 0.7, boca: ['dientes', 'seria', n] } }, pasar(manoAbierta(-1), reposo(-1, -36), 0.85 * r), reposo(1, -36), t, 2);
      return gerencia + rect(-60, -60, 840, 1400, '#0A0E26', 'opacity=".12"') + respaldo(182, 612, 1.06) + actor('senor', cuerpo(senor, ps, el)) + actor('gerente', cuerpo(gerente, pg, ge)) + trasBrazos('cbfCor42', gerente, pg, ge, enPecho(gerente, pg, ge, corbata(-100))) + escritorio(706, rect(520, 686, 170, 20, K.papel, lin));
    } },
    { n: 43, titulo: 'El recibo con el número', foto: ['número', 0.24], en: 'Pide', svg: (t, v) => {
      const cae = golpe(t, 0, 0.35), s = sv(t, v.s('recibo'), v.s('recibo') + 0.15), k = sv(t, v.s('número') - 0.15, v.s('número') + 0.2), trae = golpe(t, v.s('reclamo') - 0.12, 0.38), toca = golpe(t, v.s('con') - 0.02, 0.26), bx = 420 * (1 - trae), by = 240 * (1 - trae); // recibo, luego el celular con la foto y al final el dedo que compara
      const foto = rect(-134, -284, 268, 568, '#8A5A3B') + `<g transform="translate(-150 -120) rotate(-3) scale(3.4)">${papel()}</g>` + rect(-128, -70, 256, 76, K.papel, `rx="10" ${lin}`) + g(0, -32, 1, numeroBillete(k, 36, false)) + rect(-134, 158, 268, 126, '#0B0D18', 'opacity=".8"') + txt('Foto 1', 0, 236, 42, K.blanco, centro);
      return mesaArriba() + calido(330, 330, 480, 0.6) + g(318, mz(-300, 380, cae), 1, actor('recibo', hojaPropia('RECIBO DE RECLAMO', txt('Billete', -250, -128, 40, K.renglon) + rect(-256, -100, 440, 90, '#E3E7F6', 'rx="10"') + g(-36, -54, 1, numeroBillete(k, 60, false)) + renglones(-250, 34, 280, 4, 42) + (s > 0 ? g(66, -140, mz(1.7, 0.72, s), sello('RECIBIDO', K.verde, 50), -5, `opacity="${s}"`) : ''), { w: 580, h: 640, fs: 43 })), -2)
        + (trae > 0 ? abraza(senor, deAbajo(1), 654 + bx, 740 + by, 2.1, actor('celular', telefono(548 + bx, 590 + by, 0.8, foto, '#141A3C', 5))) : '') + dedo(senor, mz(120, 420, k), 366 + 1000 * (1 - toca), { e: 2.3, l: -1 });
    } },
    { n: 44, titulo: 'Primero el recibo', foto: ['billete', 0.32], en: 'del#2', svg: (t, v) => {
      const s = sv(t, v.s('billete') + 0.05, v.s('billete') + 0.3), va = sv(t, v.s('billete') + 0.25, v.s('billete') + 0.7);
      // Con una mano coge el recibo que le tiende el gerente y tira de él; la otra no suelta el billete hasta que ya lo tiene.
      const coge = sv(t, 0, 0.1), tira = sv(t, 0.1, v.s('billete') + 0.02), se = sv(t, 0.13, v.s('billete') + 0.08), rx = 150 * (1 - tira), tenso = temblor(t, 3) * (1 - s);
      return borroso(gerencia, 6) + escritorio(760) + abraza(senor, deLado(-1, { abre: mz(0.6, 0.2, coge) }), 168 + rx - 170 * (1 - coge), 300, 2.7, se < 1 ? abraza(gerente, deLado(1, { abre: mz(0.2, 0.6, se) }), 424 + rx + 420 * se, 262, 2.7, actor('recibo', g(296 + rx, 262, 1.02, reciboChico(), -4))) : actor('recibo', g(296 + rx, 262, 1.02, reciboChico(), -4)))
        + abraza(senor, deLado(-1, { cierre: mz(0.2, 0, s), abre: mz(0.2, 0.75, s) }), 196 - 30 * s + tenso, 650, 2.6, abraza(gerente, deLado(1), 556 + 26 * s + va * 260 + tenso, 640, 2.7, actor('billete', billeteK(386 + 26 * s + va * 260 + tenso, 634 - s * 6, 2.1, 4 * s))));
    } },
  ],
  beat_12: [
    { n: 45, titulo: 'Un no sin palabras', foto: ['cabeza', 0.05], en: 'inicio', svg: (t, v) => {
      const a = sv(t, v.s('solo'), v.s('niegue')), b = sv(t, v.s('niegue') + 0.1, v.s('cabeza')), c = sv(t, v.s('cabeza') + 0.1, v.s('cabeza') + 0.5), gira = -26 * a + 50 * b - 24 * c, cierra = sv(t, v.s('con'), v.s('cabeza') - 0.05) * (1 - sv(t, v.s('cabeza') + 0.44, v.s('cabeza') + 0.62)), alza = sv(t, 0.4, 0.62), cg = { x: 360, y: 1770, e: 2.2, sombra: false };
      const p = pose(gerente, { guinada: 0, cabeza: { gira, cabecea: mz(15, 5, alza), mx: 0, my: mz(0.95, 0.2, alza), ojo: mz(0.9, 0.08, cierra) * parpadea(t, 0.5), parpado: 0.3, ceja: 0.25, boca: 'seria', luz: 0.3 } }, reposo(-1), reposo(1), t);
      return borroso(gerencia, 6) + rect(-60, -60, 840, 1400, '#0A0E26', 'opacity=".25"') + actor('gerente', cuerpo(gerente, p, cg)) + enPecho(gerente, p, cg, corbata(-60))
        + [-1, 1].map((l) => `<path d="M ${360 + l * 290} 300 q ${l * 34} 70 0 140" fill="none" stroke="${K.blanco}" stroke-width="12" stroke-linecap="round" opacity="${(0.6 * a * (1 - sv(t, v.s('cabeza') + 0.4, v.s('cabeza') + 0.6))).toFixed(2)}"/>`).join('');
    } },
    { n: 46, titulo: 'Entonces, por escrito', foto: ['ese', 0.12], en: 'Entonces', svg: (t, v) => {
      const k = golpe(t, 0.05, 0.4), m = sv(t, v.s('ese') - 0.2, v.s('ese') + 0.1), cede = sv(t, v.s('no') + 0.1, v.s('no') + 0.3), insiste = ida(t, v.s('no') - 0.02, v.s('no') + 0.1, v.s('no') + 0.14, v.s('no') + 0.3), ge = { x: 596, y: 1190, e: 1.26, sombra: false };
      const pg = pose(gerente, { guinada: -36, cabeza: { gira: -2, cabecea: mz(0, 16, m), mx: -0.6, my: mz(0.75 * m, -0.05, cede), ojo: 1.12 * parpadea(t, 0.3, v.s('no') + 0.18), ceja: 0.8, boca: ['dientes', 'seria', cede], sudor: 0.8 * m } }, reposo(-1, -36), reposo(1, -36), t, 2);
      const ps = pose(senor, { guinada: 30, cabeza: { gira: 4, mx: 0.55, my: -0.05, ojo: parpadea(t, 0.7), ceja: -0.1, boca: 'calma' } }, alPecho(-1, g(0, 0, 0.9, g(56, 0, 1, boligrafo), 130)), { ...tiendeCerca(1), objeto: VACIA }, t), el = colocar(senor, ps, { x: 0, y: 1200, e: 1.16 }, 1, mz(310, 348, k) + 16 * insiste, 650);
      const [x, y] = manoEn(senor, ps, el, 1);
      return gerencia + actor('gerente', cuerpo(gerente, pg, ge)) + trasBrazos('cbfCor46', gerente, pg, ge, enPecho(gerente, pg, ge, corbata(-100))) + escritorio(724) + sueloPublico(1090) + actor('senor', cuerpo(senor, ps, el)) + g(x + 62, y + 6, 0.9, rect(-78, -100, 156, 200, K.papel, lin) + rect(-52, 62, 104, 5, '#B9BDD0'), 5) + pulgarEncima(senor, ps, el, 1);
    } },
    { n: 47, titulo: 'La negativa también sirve', foto: ['escrito', 0.36], en: 'por', svg: (t, v) => {
      const sale = sv(t, v.s('escrito') + 0.4, v.dur), p = sv(t, 0, 0.3), f = sv(t, 0.34, v.s('escrito') + 0.34), x = f > 0 ? mz(214, 490, f) : mz(230, 470, p), y = f > 0 ? 548 + Math.sin(t * 40) * 10 : 330 + Math.sin(t * 30) * 60;
      return mesaArriba('#6E4934', '#5B3B2A') + calido(350, 330, 460, 0.6) + g(350, 420, 1.16, actor('negativa', hojaNo(p, f)), -2) + manoEscribe(gerente, x + 130 * sale, y + 60 * sale, t, { e: 2.6 });
    } },
    { n: 48, titulo: 'Alguien por fin lo escucha', foto: ['quejas', 0.32], en: 'llévalo', svg: (t, v) => {
      const s = (w, d = 0) => golpe(t, v.s(w) + d, 0.3), c = { x: 420, y: 1150, e: 1.4, sombra: false }, abre = sv(t, v.s('a') + 0.02, v.s('quien') + 0.1), mira = sv(t, v.s('quejas') + 0.45, v.s('quejas') + 0.7), si = ida(t, v.s('bancarias') + 0.1, v.s('bancarias') + 0.26, v.s('bancarias') + 0.3, v.s('bancarias') + 0.5), cae = (k, x, y, e, r, svg) => (k > 0 ? g(x, y - (1 - k) * 160, e, svg, r, `opacity="${Math.min(1, k * 1.5).toFixed(2)}"`) : '');
      const p = pose(encargada, { guinada: 0, cabeza: { gira: -10 - 8 * mira, cabecea: 12 - 7 * mira + 12 * si, mx: -0.3 - 0.35 * mira, my: 0.6 - 0.5 * mira, ojo: 1.02 * parpadea(t, 0.6), ceja: 0.5, boca: 'sonrisa' } }, apoya(-1), apoya(1), t);
      const foto = (cara) => rect(-108, -70, 216, 146, K.blanco, `rx="6" ${lin}`) + g(0, -4, 1.02, papel({ cara }));
      return quejas + letreroQuejas(530, 96) + actor('encargada', cuerpo(encargada, p, c))
        + rect(-60, 672, 840, 700, '#9C6A47', lin) + rect(-60, 672, 840, 12, '#C98C55') + g(430, 770, 1, abre >= 1 ? `<path d="M -270 -72 H 262 L 290 96 H -300 Z" fill="${K.ambar}" ${lin}/><path d="M -6 -72 L -8 96" stroke="${K.ambarOsc}" stroke-width="7"/>`
          : `<path d="M -6 -72 H 262 L 290 96 H -8 Z" fill="${K.ambar}" ${lin}/><path d="M -6 -72 L ${mz(262, -270, abre)} ${-72 - 90 * Math.sin(Math.PI * abre)} L ${mz(290, -300, abre)} ${96 - 70 * Math.sin(Math.PI * abre)} L -8 96 Z" fill="${abre < 0.5 ? K.ambarOsc : K.ambar}" ${lin}/>`)
        + brazoEncima('cbfEncI', encargada, p, c, -1, { desde: 0.35 }) + brazoEncima('cbfEncD', encargada, p, c, 1, { desde: 0.35 })
        + cae(s('atiende'), 226, 752, 0.5, -10, foto('frente')) + cae(s('atiende', 0.1), 256, 812, 0.5, 6, foto('reverso')) + cae(s('atiende', 0.2), 330, 776, 0.52, -4, rect(-76, -92, 152, 184, K.papel, lin) + txt('21:07', 0, 10, 56, K.azul, centro)) + cae(s('quejas'), 442, 772, 0.56, 2, actor('recibo', reciboChico(52))) + cae(s('quejas', 0.12), 612, 764, 0.42, 3, actor('negativa', hojaNo(1, 1, true)))
        + actorCabeza('senor', cuerpo(senor, pose(senor, { guinada: 150, cabeza: { gira: -28, cabecea: 6 + 14 * ida(t, v.s('bancarias') + 0.4, v.s('bancarias') + 0.55, v.s('bancarias') + 0.58, v.s('bancarias') + 0.8), mx: 0.5, boca: 'sonrisa' } }, reposo(-1, 150), reposo(1, 150), t, 1), { x: 40, y: 1560, e: 1.62, sombra: false }));
    } },
  ],
  beat_13: [
    { n: 49, titulo: 'Mándaselo a tu pareja', foto: ['pareja', 0.3], en: 'inicio', svg: (t, v) => {
      const p = golpe(t, 0.2, 0.35), visto = sv(t, v.s('pareja'), v.s('pareja') + 0.15);
      const chat = rect(-134, -284, 268, 568, '#1B1838') + rect(-134, -284, 268, 104, '#A99BF5') + `<circle cx="-92" cy="-226" r="28" fill="#F2607D" stroke="${K.tinta}" stroke-width="4"/><path d="M -92 -212 C -112 -226 -104 -242 -92 -232 C -80 -242 -72 -226 -92 -212 Z" fill="${K.blanco}"/>` + txt('Mi amor', -54, -214, 38, K.tinta) + rect(-118, -152, 176, 62, '#332E5E', 'rx="18"') + txt('Voy al cajero', -106, -112, 25, K.blanco)
        + g(18, mz(300, 74, p), 1, rect(-108, -130, 216, 262, K.lima, `rx="20" ${lin}`) + rect(-94, -116, 188, 134, '#26305C', 'rx="12"') + g(0, -48, 0.86, papel({ sello: 1 })) + `<circle cy="-48" r="29" fill="#0B0D18" opacity=".72"/><path d="M -9 -63 L 17 -48 L -9 -33 Z" fill="${K.blanco}"/>` + txt('Mira esto', -92, 60, 32, K.tinta) + txt('antes de ir', -92, 98, 32, K.tinta)) + (visto > 0 ? `<g opacity="${visto.toFixed(2)}">${txt('visto', 8, 252, 30, K.cian)}<path d="M 0 242 l 9 10 l 17 -20" fill="none" stroke="${K.cian}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" transform="translate(98 0)"/></g>` : '');
      return borroso(calleNoche(900), 6) + brillo(360, 400, 480, 0.9) + sostiene(senor, actor('celular', telefono(360, 432, 1.24, chat, '#1B1838')), { x: 360, y: 650, medio: 186 });
    } },
    { n: 50, titulo: 'El amigo del efectivo', foto: ['efectivo', 0.3], en: 'o', svg: (t, v) => {
      const a = golpe(t, v.s('siempre'), 0.35), l = sv(t, v.s('efectivo') - 0.1, v.s('efectivo') + 0.15), c = { x: 366, y: 1290, e: 1.44 }, cae = ida(t, v.s('efectivo') + 0.36, v.s('efectivo') + 0.52, v.s('efectivo') + 0.64, v.s('efectivo') + 0.82), pillado = sv(t, v.s('efectivo') + 0.6, v.s('efectivo') + 0.82); // sorpresa, mira su billetera, vuelve al celular y sonríe a medias: lo pillaron
      const p = pose(amigo, { guinada: 0, cabeza: { gira: 14 * l - 30 * cae - 8 * (1 - l), mx: mz(mz(-0.5, 0.6, l), -0.65, cae), my: mz(mz(0.6, 0.2, l), 0.55, cae), ojo: (mz(0.95, 1.3, l) - 0.3 * pillado) * parpadea(t, 0.6, v.s('efectivo') + 0.44), ceja: 0.9 * l - 0.6 * pillado, boca: pillado > 0 ? ['abierta', 'media', pillado] : ['sonrisa', 'abierta', l] } }, { ...muestra(-1), objeto: VACIA }, muestra(1, g(0, -34, 1.45, movil(6, true))), t), [x, y] = manoEn(amigo, p, c, -1);
      return calleNoche(860) + puesto(360, 700, K.naranja) + calido(360, 200, 420, 0.8) + `<g opacity="${l.toFixed(2)}">${brillo(600, 440, 260, 1)}</g>` + actor('amigo', cuerpo(amigo, p, c)) + billetera(x + 14, y - 10 + (1 - a) * 30, 0.86, -4, a) + pulgarEncima(amigo, p, c, -1);
    } },
    { n: 51, titulo: 'Una foto a tiempo', foto: ['tiempo', 0.05], en: 'Una', svg: (t, v) => {
      // El celular está de canto, con la lente hacia el billete; las esquinas marcan lo que está encuadrando.
      const f = Math.max(0, 1 - Math.abs(t - v.s('foto') - 0.18) / 0.1), r = sv(t, v.s('tiempo') - 0.1, v.s('tiempo') + 0.2), baja = sv(t, v.s('tiempo') + 0.12, v.dur - 0.03), c = { x: 540, y: 1090, e: 1.18 }, sujeta = { ...alPecho(1), ante: [-0.74, 0.02, 0.42], mano: { ...alPecho(1).mano, dir: [-0.6, -0.42, 0.36], pulgar: [-0.95, -0.2, 0.35] }, objeto: VACIA }; // tras la foto baja el celular y nos mira
      const p = pose(amigo, { guinada: -12, cabeza: { gira: -10, cabecea: 9, mx: mz(-0.6, 0, baja), my: mz(0.5, 0, baja), ojo: parpadea(t, v.s('tiempo') + 0.22), ceja: 0.3, boca: ['calma', 'dientes', r] } }, { ...muestra(-1), objeto: VACIA }, { ...pasar(sujeta, { ...sujeta, ante: [-0.66, 0.3, 0.46], mano: { ...sujeta.mano, dir: [-0.6, -0.14, 0.4] } }, baja), objeto: VACIA }, t), [x, y] = manoEn(amigo, p, c, -1), [u, w] = manoEn(amigo, p, c, 1), bx = x - 22, by = y - 18;
      return calleNoche(860) + farol(560, -40, 300, 1080) + brillo(190, 430, 300) + actor('cajero', cajeroDePie(160, 1000, 0.94, { etiqueta: 'Tu retiro', saldo: '100' }) + placaFaro(160, 206, 0.84))
        + actor('amigo', cuerpo(amigo, p, c)) + `<path d="M ${u - 18} ${w - 44} L ${bx + 70} ${by - 44} V ${by + 44} Z" fill="#CFE2FF" opacity="${((0.35 + 0.4 * f) * (1 - sv(baja, 0, 0.35))).toFixed(2)}"/>` + actor('billete', billeteK(bx, by, 0.84, -4, { numero: 'R5 093 662' })) + pulgarEncima(amigo, p, c, -1) + g(u, w - 30, 1, rect(-13, -62, 26, 124, '#20274B', `rx="9" ${lin}`) + rect(-20, -46, 10, 32, K.tinta, 'rx="4"') + rect(8, -52, 6, 104, '#8FD3FF', 'rx="3"')) + pulgarEncima(amigo, p, c, 1)
        + (f > 0 ? `<radialGradient id="cbfFlash"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>` + elipse(bx, by, 380 * f, 380 * f, 'url(#cbfFlash)', `opacity="${(0.9 * f).toFixed(2)}"`) : '');
    } },
    { n: 52, titulo: 'Ahora sí sujeta algo', foto: ['recuperar', 0.25], en: 'ayudarle', svg: (t, v) => {
      const z = sv(t, v.s('dinero') + 0.05, v.dur), s = golpe(t, v.s('recuperar') - 0.2, 0.36), zoom = 7.2 ** z, suelta = 1 - sv(z, 0.4, 0.75), c = { x: 520, y: 1560, e: 1.86, sombra: false };
      const p = pose(senor, { guinada: -10, cabeza: { gira: mz(-10, 4, s), cabecea: 4, mx: mz(-0.5, 0, s), my: 0.15, ojo: parpadea(t, 0.28), ceja: 0.35, boca: ['calma', 'dientes', s], luz: 0.7, ladea: 2 } }, { ...muestra(-1), objeto: VACIA }, pasar(reposo(1, -10), celebra(1), s), t), [x, y] = manoEn(senor, p, c, -1), by = y - 62;
      return cam(borroso(calleNoche(900), 14) + calido(360, 380, 560, 0.9) + actor('senor', cuerpo(senor, p, c)) + actor('billete', billeteK(x, by, 1.85, -4, { numero: 'F2 716 904' })) + (suelta > 0 ? `<g opacity="${suelta.toFixed(2)}">${pulgarEncima(senor, p, c, -1)}</g>` : ''), zoom, x, by, (360 - x) * z, (505 - by) * z, 4 * z); // acaba con el «100» donde está el del primer fotograma del video
    } },
  ],
};

