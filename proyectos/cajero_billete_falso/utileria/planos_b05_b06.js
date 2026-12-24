// Tomas 17 a 24 · beats 5 y 6: el número que delata y las pruebas antes de soltar el billete.
import { mz, sv, golpe, ida, parpadea, actor, cuerpo, brillo, calido, borroso, cam, g, rect, elipse, txt, txtDecorado, centro, K, lin, cajeroDePie, celular, rodillo, dedo, manoEscribe, sostiene } from '@libreria/personajes2d/index.js';
import { senor, tecnica } from './elenco.js';
import { billeteK, papel, numeroBillete, emblema, renglones, NUMERO } from './piezas.js';
import { vestibulo, placaFaro, mesaArriba } from './lugares.js';
import { pose, manoEn, colocar, pulgarEncima, brazoEncima, VACIA, porLosBordes, cerca, muestra, saca } from './poses.js';
import { fondoTiron, tiron } from './planos_b01_b02.js';

const OTROS = ['K7 480 211', 'K7 480 212', 'K7 480 213', 'K7 480 214', NUMERO, 'K7 480 216', 'K7 480 217', 'K7 480 218'];
/** Filas que no coinciden: más suaves que la tinta, pero legibles también donde empieza la franja del subtítulo. De cerca, la última (218) queda bajo el subtítulo y conserva su gris. */
const VECINA = '#2C3252';
/** Lista de la carga del cajero (ancho 400). `dx` corre los números y deja margen para un dedo. `en` = fila señalada (con decimales), `brilla` enciende la que coincide. */
const lista = (en, brilla = 0, lejos = false, titulo = true, dx = 0) => {
  const letra = lejos ? txtDecorado : txt;
  return rect(-191, -231, 400, 640, '#05060D', 'opacity=".35"') + `<path d="M -200 -240 H 200 V 400 ${Array.from({ length: 10 }, (_, i) => `l -20 ${i % 2 ? -16 : 16} l -20 ${i % 2 ? 16 : -16}`).join(' ')} Z" fill="${K.papel}" ${lin}/>` + (titulo ? letra('CARGA DEL CAJERO', 0, -188, 34, K.renglon, centro) + rect(-170, -168, 340, 6, K.azul) : '')
    + (en >= 0 && !brilla ? rect(-180, (-146 + en * 64).toFixed(1), 360, 52, '#CBD6FF', 'rx="8"') : '')
    + OTROS.map((n, i) => (brilla && i === 4 ? g(0, -118 + i * 64, 1, numeroBillete(brilla, 46, lejos)) : letra(n, dx, -104 + i * 64, 40, !brilla ? K.tinta : i === 7 && !lejos ? '#A3A8BF' : VECINA, centro))).join('');
};
/** Caja de billetes del cajero, con su hueco. */
const caja = (x, y, e, hueco = false) => g(x, y, e, rect(-170, -90, 340, 200, K.metal, `rx="14" ${lin}`) + rect(-146, -66, 292, 96, '#0B0D18', 'rx="8"') + Array.from({ length: hueco ? 5 : 7 }, (_, i) => rect(-130 + (i % 2) * 4, 14 - i * 11, 256, 14, i % 2 ? '#35B878' : K.verde, `rx="3" stroke="${K.tinta}" stroke-width="3.5"`)).join('') + rect(-52, 52, 104, 34, K.metalOsc, `rx="17" ${lin}`));
/** 21:07 escrito a mano (236 × 78). `p` 0..1 lo va trazando. */
const HORA = 'M 0 18 Q 4 -4 24 0 Q 46 6 36 34 Q 26 56 0 78 H 44 M 62 14 L 82 0 V 78 M 103 26 v 2 M 103 58 v 2 M 148 0 Q 122 4 122 40 Q 122 78 148 78 Q 174 76 174 40 Q 174 0 148 0 M 192 2 H 236 L 208 78 M 200 42 H 232';
const horaMano = (p, c = K.azul) => `<clipPath id="cbfHora"><rect x="-10" y="-14" width="${(p * 260).toFixed(1)}" height="110"/></clipPath><g clip-path="url(#cbfHora)"><path d="${HORA}" fill="none" stroke="${c}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const esquinas = (w, h, c = K.blanco) => `<path d="M ${-w} ${-h + 34} V ${-h} H ${-w + 34} M ${w - 34} ${-h} H ${w} V ${-h + 34} M ${w} ${h - 34} V ${h} H ${w - 34} M ${-w + 34} ${h} H ${-w} V ${h - 34}" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
const mini = (x, y, n, cara, hecha, e = 1) => g(x, y, e, rect(-58, -40, 116, 80, '#26305C', `rx="10" stroke="${hecha ? K.lima : '#5B678F'}" stroke-width="5"`) + (hecha ? g(0, 0, 0.56, papel({ cara })) : '') + `<circle cx="-54" cy="-38" r="21" fill="${hecha ? K.lima : '#5B678F'}" stroke="${K.tinta}" stroke-width="4"/>` + txt(n, -54, -27, 30, hecha ? K.tinta : K.blanco, centro));

export default {
  beat_05: [
    { n: 17, titulo: 'El número impreso', foto: ['billete', 0.3], en: 'inicio', svg: (t, v) => {
      // Nos acercamos de golpe al papel y el dedo entra desde abajo; luego recorre el número.
      const p = sv(t, v.s('número'), v.s('billete') + 0.2), x = mz(150, 560, p), llega = golpe(t, 0, 0.32), entra = 1 - sv(t, 0.02, 0.3);
      return mesaArriba('#22305E', '#1B274F') + brillo(360, 420, 460, 0.6) + cam(billeteK(70, 260, 6.6, -3, { enciende: p, lejos: false, tinta: 3, marca: 'billete' }), mz(0.94, 1, p) - 0.3 * (1 - llega), 360, 400) + dedo(senor, x + 60 * entra, 512 - (x - 340) * 0.05 + 420 * entra, { e: 3 });
    } },
    { n: 18, titulo: 'De vuelta a su caja', foto: ['dónde', 0.12], en: 'puede', svg: (t, v) => {
      // El billete entra por la boca, recorre la guía hacia atrás y, tras «salió», cae en su hueco: el fajo crece y la caja acusa el golpe.
      const hueco = v.s('salió') + 0.22, cae = sv(t, hueco - 0.2, hueco), dentro = t >= hueco, bote = dentro ? Math.sin(Math.min(1, (t - hueco) / 0.22) * Math.PI) * 9 : 0, mira = sv(t, hueco + 0.1, hueco + 0.75);
      const p = sv(t, v.s('delatar'), v.s('dónde') + 0.25), q = Math.min(1, p / 0.95), r = 1 - q, llega = 1 - sv(t, 0, v.s('delatar')), giro = -Math.min(t, hueco) * 260, flujo = Math.floor((Math.min(t, hueco) - v.s('dónde') - 0.12) * 7 + 0.5);
      const x = r ** 3 * 620 + 3 * r * r * q * 420 + 3 * r * q * q * 340 + q ** 3 * 344.5 + 190 * llega - 4.5 * cae, y = r ** 3 * 170 + 3 * r * r * q * 130 + 3 * r * q * q * 200 + q ** 3 * mz(526, 545, sv(p, 0.95, 1)) + 150 * cae;
      return cam(rect(-60, -60, 840, 1400, '#0B0E1E') + rect(-60, -60, 840, 1400, '#1B2140', 'opacity=".5"') + [90, 250, 410, 570].map((a) => rect(a, -60, 14, 1400, '#141931')).join('') + brillo(660, 130, 300, 0.9) + rect(560, 40, 220, 40, K.metalOsc, lin) + rect(560, 196, 220, 40, K.metalOsc, lin)
        + `<path d="M 700 138 H 520 Q 340 138 340 320 V 600" fill="none" stroke="${K.metalOsc}" stroke-width="150" stroke-linecap="round"/><path d="M 700 138 H 520 Q 340 138 340 320 V 600" fill="none" stroke="#0B0D18" stroke-width="120" stroke-linecap="round"/><path d="M 640 138 H 520 Q 340 138 340 320 V 560" fill="none" stroke="${K.lima}" stroke-width="7" stroke-dasharray="6 26" stroke-linecap="round" opacity=".9"/>`
        + (dentro ? '' : `<clipPath id="cbfBocaCaja"><rect x="-60" y="-60" width="840" height="${mz(1400, 672, Math.min(1, cae * 20)).toFixed(0)}"/></clipPath>`) + actor('cajero', caja(340, 716 + bote, 1.15, !dentro)) + (dentro ? rect(184, 650 + bote, 308, 28, 'none', `rx="6" stroke="${K.lima}" stroke-width="7" opacity="${sv(t, hueco, hueco + 0.12).toFixed(2)}"`) : `<g clip-path="url(#cbfBocaCaja)">${g(x, y, 1, actor('billete', papel()), mz(0, -6, p) * (1 - cae)).replace('scale(1.0000)', `scale(1.45 ${mz(1.45, 0.5, cae).toFixed(3)})`)}</g>`)
        + rodillo(560, 40, giro, 1.1) + rodillo(560, 236, -giro, 1.1) + rodillo(210, 300, giro, 1.2) + rodillo(480, 330, -giro, 1.2) + rodillo(150, 520, giro, 1.2) + rodillo(530, 520, -giro, 1.2)
        + `<g opacity="${sv(t, 0.2, 0.5).toFixed(2)}">${[0, 1, 2].map((i) => `<path d="M ${600} ${372 + i * 54} l 32 30 l 32 -30" fill="none" stroke="${K.lima}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" opacity="${(0.4 + 0.3 * ((i - flujo + 300) % 3)).toFixed(1)}"/>`).join('')}</g>`, 1 + 0.32 * mira, 340, 640);
    } },
    { n: 19, titulo: 'La técnica compara', foto: ['comparan', 0.3], en: 'Algunos', svg: (t, v) => {
      // Sujeta la lista por el borde y baja el índice de la otra mano; la fila encendida es siempre la que toca el dedo.
      // Baja línea por línea: se para en cada fila y al final acelera hacia la que abre la toma 20.
      const w = v.s('comparan') + 0.3, f = 0.896 * (0.45 * sv(t, 0.12, 0.45) + 0.55 * sv(t, v.s('comparan') - 0.1, w)) + 1.05 * sv(t, w + 0.03, w + 0.4), c = { x: 545, y: 1120, e: 1.2, t: undefined }, E = 0.54;
      const p = pose(tecnica, { guinada: -8, cabeza: { cabecea: 16 + 4 * (f - 0.896), gira: -4, mx: -0.25, my: 0.85, ojo: 0.95 * parpadea(t, 0.5), ceja: -0.2, boca: 'seria' } }, { sup: [-0.7, 0.72, 0.1], ante: [0.46, mz(-0.2, 0.12, f), 0.78], mano: { dir: [0.8, mz(-0.25, 0.08, f), 0.3], pulgar: [0, -1, 0.35], cierre: 0.8, abre: 0, senala: 1 } }, { sup: [0.62, 0.8, 0.1], ante: [-0.05, -0.4, 0.7], mano: { dir: [-0.5, -0.62, 0.45], pulgar: [-0.8, -0.3, 0.45], cierre: 0.2, abre: 0.1 }, objeto: VACIA }, t, 1);
      const [hx, hy] = manoEn(tecnica, p, c, 1), [ix, iy] = manoEn(tecnica, p, c, -1, 'indice'), lx = hx - 176 * E, ly = hy + 102;
      return vestibulo({ conBoveda: false, cartel: false, turno: '' }) + brillo(190, 640, 260, 0.6) + actor('cajero', cajeroDePie(196, 1000, 0.98, { etiqueta: 'Servicio', saldo: 'Caja 1' }) + placaFaro(196, 176, 0.86))
        + rect(12, 560, 368, 330, '#0B0D18', lin) + caja(196, 650, 0.8) + caja(196, 812, 0.8)
        + actor('tecnica', cuerpo(tecnica, p, c)) + actor('lista', g(lx, ly, E, lista(Math.round((iy - ly) / E / 64 + 1.88), 0, true, true, 26), 0)) + pulgarEncima(tecnica, p, c, 1) + brazoEncima('cbfDedo', tecnica, p, c, -1);
    } },
    { n: 20, titulo: 'El mismo número', foto: ['cajero', 0.3], foto2: ['cajero', 1.2], titulo2: 'Sonríe por primera vez', en: 'cargaron', svg: (t, v) => {
      // Los dos números se encienden al tocarlos el dedo y se sostienen; el plano abierto llega a tiempo a su fotograma aprobado.
      const b = v.s('cajero') + 0.87, enc = sv(t, v.s('cajero') - 0.36, v.s('cajero') - 0.08);
      if (t < b) return cam(mesaArriba('#22305E', '#1B274F') + brillo(360, 380, 480, 0.7) + g(330, 520, 1.24, actor('lista', lista(mz(3, 4, sv(t, 0, 0.35)), enc, false, false)), 2) + sostiene(senor, actor('billete', billeteK(330, 168, 3, -3, { enciende: enc, lejos: false, tinta: 4 })), { x: 330, y: 190, medio: 262, e: 2.3, manos: [1] }) + dedo(tecnica, 552, 690 - 14 * ida(t, 0.42, 0.52, 0.52, 0.62), { e: 2.6 }), 1 + 0.12 * sv(t, v.s('cajero') + 0.32, b), 330, 430); // los dos números se quedan encendidos y nos acercamos
      // En el silencio la toma se abre desde su cara: levanta los ojos, sonríe y, ya tranquilo, baja la mirada al billete.
      const r = sv(t, b + 0.04, b + 0.3), abre = sv(t, b, b + 0.31), calma = sv(t, b + 0.38, b + 0.6), c = { x: 372, y: 1400, e: 1.45 };
      const p = pose(senor, { guinada: 0, cabeza: { cabecea: mz(14, -4, r) + 7 * calma, gira: -9 * calma, mx: -0.5 * calma, my: mz(0.8, -0.1, r) + 0.6 * calma, ojo: 1.12 * parpadea(t, b + 0.48), ceja: mz(1, 0.5, r), boca: ['calma', 'dientes', r] } }, { ...muestra(-1), objeto: VACIA }, { ...cerca(1), objeto: VACIA }, t), [ax, ay] = manoEn(senor, p, c, -1), [bx, by] = manoEn(senor, p, c, 1);
      return cam(cam(borroso(vestibulo({ turno: '' }), 6), 1.1, 360, 400) + calido(350, 380, 480, 0.8) + actor('senor', cuerpo(senor, p, c)) + actor('billete', billeteK(ax + 46, ay - 22, 0.98, -5, { enciende: 1 })) + pulgarEncima(senor, p, c, -1)
        + actor('lista', g(bx + 27, by - 163, 0.42, lista(4, 1, true), 4)) + pulgarEncima(senor, p, c, 1), mz(1.45, 1, abre), 372, 380);
    } },
  ],
  beat_06: [
    { n: 21, titulo: 'Se rebobina el error', foto: ['una', 0.0], en: 'inicio', svg: (t) => {
      // La toma 5 al revés: el billete vuelve desde fuera del cuadro y los dedos de él se cierran sobre el papel.
      const p = 1 - sv(t, 0.02, 0.38), abre = 1 - sv(t, 0.2, 0.36), va = 1 - sv(t, 0.02, 0.34), fuera = 1 - sv(t, 0, 0.24);
      return fondoTiron + [330, 420, 510].map((y, i) => `<path d="M ${mz(300, 700, p) + i * 22} ${y} H ${780}" stroke="${K.blanco}" stroke-width="9" stroke-linecap="round" opacity=".45" stroke-dasharray="${90 + i * 30} 26"/>`).join('') + tiron(t, 34 * abre + 300 * va + 340 * fuera, abre)
        + rect(-60, -60, 840, 1400, '#8FD3FF', 'opacity=".1"') + g(360, 178, 1, `<circle r="74" fill="${K.tinta}" opacity=".8"/><circle r="74" fill="none" stroke="${K.lima}" stroke-width="7"/><path d="M 4 -34 L -42 0 L 4 34 Z M 48 -34 L 2 0 L 48 34 Z" fill="${K.lima}" stroke="${K.lima}" stroke-width="6" stroke-linejoin="round"/>`);
    } },
    { n: 22, titulo: 'Foto por los dos lados', foto: ['lados', 0.24], en: 'foto', svg: (t, v) => {
      const uno = v.s('por') + 0.05, g0 = sv(t, uno + 0.1, v.s('dos') + 0.05), dos = v.s('antes') + 0.2, k = Math.cos(g0 * Math.PI), cara = k > 0 ? 'frente' : 'reverso';
      // Tras la segunda foto el billete se va («entregarlo») y las dos copias crecen: lo que queda es la prueba.
      const ent = v.s('entregarlo'), sale = sv(t, ent - 0.05, ent + 0.35), crece = golpe(t, ent + 0.2, 0.4), enc = golpe(t, 0, 0.26), salto = (k) => 1 + 0.16 * ida(t, k, k + 0.08, k + 0.1, k + 0.26), pulsa = Math.max(ida(t, uno - 0.12, uno - 0.03, uno, uno + 0.12), ida(t, dos - 0.12, dos - 0.03, dos, dos + 0.12));
      const copias = mini(mz(-56, 11, crece), mz(-200, -84, crece), '1', 'frente', t > uno, salto(uno) * mz(1, 1.75, crece)) + mini(mz(72, 11, crece), mz(-200, 72, crece), '2', 'reverso', t > dos, salto(dos) * mz(1, 1.75, crece));
      const destello = Math.max(0, 1 - Math.abs(t - uno) / 0.09, 1 - Math.abs(t - dos) / 0.09);
      const visor = rect(-134, -284, 268, 568, '#8A5A3B') + [-190, -60, 70].map((y) => `<path d="M -134 ${y} H 134" stroke="#754A2F" stroke-width="6"/>`).join('') + rect(-134, -284, 268, 142, '#0B0D18', 'opacity=".82"') + rect(-134, 158, 268, 126, '#0B0D18', 'opacity=".82"')
        + `<g transform="translate(0 ${(-420 * sale).toFixed(1)}) scale(${Math.max(0.05, Math.abs(k)).toFixed(3)} 1)">${g(0, 0, 1.24, actor('billete', papel({ cara })))}</g>` + (sale < 1 ? g(0, 0, mz(1.5, 1, enc), esquinas(124, 82, K.lima), 0, `opacity="${(1 - sale).toFixed(2)}"`) : '') + rect(-134, -284, 268, 142, '#0B0D18', `opacity="${(0.82 * sale).toFixed(2)}"`) + copias + `<circle cy="220" r="38" fill="none" stroke="${K.blanco}" stroke-width="7"/><circle cy="220" r="${(27 - 7 * pulsa).toFixed(1)}" fill="${K.blanco}"/>` + (destello > 0 ? rect(-134, -284, 268, 568, '#fff', `opacity="${(destello * 0.9).toFixed(2)}"`) : '');
      return borroso(mesaArriba(), 6) + calido(360, 360, 480, 0.6) + sostiene(senor, actor('celular', g(360, 440, 1.2, `<clipPath id="cbfVisor"><rect x="-134" y="-284" width="268" height="568" rx="26"/></clipPath>${celular(`<g clip-path="url(#cbfVisor)">${visor}</g>`)}`)), { x: 360, y: 640, medio: 180 });
    } },
    { n: 23, titulo: 'Anota la hora', foto: ['hora', 0.45], en: 'Anota', svg: (t, v) => {
      const p = sv(t, 0.12, v.s('hora') + 0.42);
      return mesaArriba() + calido(330, 340, 460, 0.7) + g(330, 400, 1, actor('comprobante', rect(-221, -331, 460, 700, '#05060D', 'opacity=".35"') + `<path d="M -230 -340 H 230 V 350 ${Array.from({ length: 10 }, (_, i) => `l -23 ${i % 2 ? -18 : 18} l -23 ${i % 2 ? 18 : -18}`).join(' ')} Z" fill="${K.papel}" ${lin}/>` + emblema(0, -262, 0.86) + txt('Tu retiro', -190, -130, 38, K.renglon) + txt('100', 190, -130, 46, K.renglon, 'text-anchor="end"') + rect(-190, -100, 380, 5, '#B9BDD0') + txt('Hora', -190, -30, 38, K.renglon) + g(-160, 20, 1.42, horaMano(p)) + rect(-190, 158, 380, 6, K.azul) + renglones(-190, 200, 380, 3, 38)), -3)
        + manoEscribe(senor, mz(160, 525, p) + 240 * (1 - sv(t, 0, 0.14)), 486 + Math.sin(t * 26) * 14 * (p < 1 ? 1 : 0), t, { e: 2.5 });
    } },
    { n: 24, titulo: 'El cajero lo grabó', foto: ['cajero', 0.12], en: 'pide', svg: (t, v) => {
      const rec = Math.sin(t * 9) > -0.4, c = { x: 360, y: 1090, e: 1.25, sombra: false }, h = sv(t, v.s('cajero') - 0.2, v.s('cajero') + 0.1);
      // El billete asoma por la ranura mientras él tira; con la hora encendida levanta los ojos hacia la cámara, sin enseñarle el billete.
      const saca1 = 1 - sv(t, v.s('guarden') - 0.2, v.s('video') + 0.1), alza = sv(t, v.s('cajero') + 0.2, v.s('cajero') + 0.45);
      const piso = rect(-60, -60, 840, 1400, '#39466F') + Array.from({ length: 9 }, (_, i) => `<path d="M ${360 + (i - 4) * 210} -60 L ${360 + (i - 4) * 70} 1340" stroke="#2B3659" stroke-width="6"/>`).join('') + [60, 230, 380, 510, 625, 725].map((y) => `<path d="M -60 ${y} H 780" stroke="#2B3659" stroke-width="6"/>`).join('');
      const p = pose(senor, { guinada: 0, incl: 10, cabeza: { cabecea: 24 - 16 * alza, my: 0.8 - 0.95 * alza, ojo: parpadea(t, 0.6, v.s('cajero') + 0.26), ceja: 0.5 * alza, boca: 'calma' } }, { ...saca(-1), objeto: VACIA }, { ...saca(1), objeto: VACIA }, t), c1 = colocar(senor, p, c, -1, 292, 640 + 56 * saca1), picado = (svg) => `<g transform="translate(0 150) scale(1 .86)">${svg}</g>`, [ax, ay] = manoEn(senor, p, c1, -1), [bx] = manoEn(senor, p, c1, 1);
      return piso + elipse(430, 560, 210, 120, '#0B0D18', 'opacity=".35"') + picado(actor('senor', cuerpo(senor, p, c1))) + actor('billete', billeteK((ax + bx) / 2, 150 + ay * 0.86 + 34, (bx - ax + 40) / 180)) + picado(brazoEncima('cbfSacaI', senor, p, c1, -1, { desde: 0.85 }) + brazoEncima('cbfSacaD', senor, p, c1, 1, { desde: 0.85 })) + actor('cajero', g(360, 800, 1, rect(-300, 10, 600, 400, K.metal, lin) + rect(-300, 10, 600, 26, K.metalOsc, lin) + rect(-160, -8, 320, 36, '#0B0D18', `rx="12" ${lin}`))
        + rect(-60, -60, 840, 1400, '#3C7BB8', 'opacity=".22"') + Array.from({ length: 44 }, (_, i) => rect(-60, i * 30, 840, 9, '#05060D', 'opacity=".13"')).join('') + g(360, 440, 1, esquinas(316, 376))
        + (rec ? `<circle cx="88" cy="110" r="17" fill="${K.naranja}"/>` : '') + txt('GRABANDO', 118, 124, 40, K.blanco) + rect(478, 74, 180, 72, K.lima, `rx="10" opacity="${h.toFixed(2)}"`) + txt('21:07', 568, 129, 54, h > 0.5 ? K.tinta : K.blanco, centro)); // el cajero es su frente y su grabación, con la hora
    } },
  ],
};
