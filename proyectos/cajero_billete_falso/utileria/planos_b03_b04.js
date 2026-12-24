// Tomas 10 a 16 · beats 3 y 4: revisar no es reclamar, y la duda del banco.
import { mz, sv, golpe, ida, respira, parpadea, actor, cuerpo, brillo, calido, borroso, cam, g, rect, txt, centro, K, lin, cajeroDePie, dedo, manoEscribe, fondoFijo } from '@libreria/personajes2d/index.js';
import { senor, cajera, gerente, vendedor } from './elenco.js';
import { billeteK, hojaPropia, renglones } from './piezas.js';
import { trasVentanilla, vestibulo, vidrio, placaFaro, mesaArriba } from './lugares.js';
import { armar, colocar, pasar, pulgarEncima, trasBrazos, enPecho, manoEn, pose, VACIA, reposo, muestra, alPecho, pinza, tiendeCerca, ajustaLentes, senala, cruza } from './poses.js';

/** Cuello y corbata del gerente, con la cadera en (0, 0): se ponen con `enPecho`. */
export const corbata = (hasta = -158) => `<path d="M -34 -246 L 0 -186 L 34 -246 L 20 -254 H -20 Z" fill="${K.blanco}" stroke="${K.tinta}" stroke-width="4" stroke-linejoin="round"/><path d="M -10 -240 H 10 L 7 -224 L 14 ${hasta - 12} L 0 ${hasta} L -14 ${hasta - 12} L -7 -224 Z" fill="${K.naranja}" stroke="${K.tinta}" stroke-width="4" stroke-linejoin="round"/>`;
const callePuesto = fondoFijo({ lugar: 'plaza', hora: 'dia', cosas: [{ tipo: 'edificio', x: 0, z: 13, ancho: 12, plantas: 5, color: '#E9C48E', local: 'toldo' }, { tipo: 'arbol', x: -1.9, z: 8 }] });
export const puesto = (x, y, c = K.naranja) => rect(x - 190, y - 560, 14, 620, '#6E4934', lin) + rect(x + 176, y - 560, 14, 620, '#6E4934', lin) + Array.from({ length: 6 }, (_, i) => `<path d="M ${x - 216 + i * 72} ${y - 610} h 72 v 70 a 36 28 0 0 1 -72 0 Z" fill="${i % 2 ? K.blanco : c}" ${lin}/>`).join('');
const cajaFruta = (x, y) => rect(x - 206, y, 412, 300, '#A8703F', lin) + rect(x - 206, y + 60, 412, 8, '#6E4934') + Array.from({ length: 10 }, (_, i) => `<circle cx="${x - 180 + i * 40}" cy="${y - 6 - (i % 2) * 8}" r="24" fill="${[K.naranja, K.ambar, K.verde][i % 3]}" stroke="${K.tinta}" stroke-width="4"/>`).join('') + rect(x - 220, y + 10, 440, 24, '#C98C55', lin);

export default {
  beat_03: [
    { n: 10, titulo: 'Amable, pero no resuelve', foto: ['ventanilla', 0.25], en: 'inicio', svg: (t, v) => {
      const l = sv(t, v.s('ventanilla') - 0.2, v.s('ventanilla') + 0.25), e = mz(1.98, 2.12, sv(t, 0, 0.7)); // se acerca al vidrio
      return borroso(trasVentanilla({ bovedaX: 590 }), 6) + calido(360, 300, 420, 0.5) + actor('cajera', cuerpo(cajera, pose(cajera, { guinada: -10, cabeza: { gira: 8 * l, ladea: 9 * l, cabecea: 4 + 3 * Math.sin(t * 6) * l, mx: 0.05, ojo: parpadea(t, 0.35), ceja: 0.5, boca: ['calma', 'sonrisa', l] } }, reposo(-1, -10), reposo(1, -10), t), { x: 350, y: 100 + 816 * e, e, sombra: false })) + vidrio(50, 670, { y0: 60, y1: 1000, num: '2', rotulo: false });
    } },
    { n: 11, titulo: 'Solo una revisión', foto: ['revisarlo', 0.2], en: 'solo', svg: (t, v) => {
      const d = golpe(t, 0, 0.4), toca = Math.abs(Math.sin(sv(t, v.s('revisarlo') - 0.2, v.s('revisarlo') + 0.7) * Math.PI * 2)), r = v.s('revisarlo'), empuja = sv(t, r + 0.72, r + 0.95), y = mz(-60, 400, d) + 34 * empuja; // el dedo arrastra la hoja, la golpea y la acerca un poco más
      return mesaArriba('#B98452', '#A37142') + calido(360, 330, 460, 0.5) + g(350, y, 1, actor('revision', hojaPropia('REVISIÓN', renglones(-220, -140, 440, 4, 46) + rect(-220, 70, 180, 130, '#DCE4F5', `rx="8" stroke="#9AA6CC" stroke-width="5" stroke-dasharray="14 10"`) + renglones(0, 86, 220, 3, 44), { w: 540, h: 620, fs: 64 })), -4)
        + dedo(cajera, 500, y - 138 - toca * 14, { e: 2.7 });
    } },
    { n: 12, titulo: 'Deja de dudar', foto: ['contesta', 0.42], en: 'Entonces', svg: (t, v) => {
      const f = sv(t, v.s('contesta'), v.s('contesta') + 0.3), gira = sv(t, v.s('salió'), v.s('salió') + 0.3), b0 = v.s('que#2') - 0.06, abre = sv(t, b0, b0 + 0.24), cae = sv(t, b0 + 0.2, b0 + 0.52), c = { x: 330, y: 1700, e: 2.12, sombra: false };
      // La mano baja por fuera, con el codo pegado: gafas → antebrazo en alto → reposo. En línea recta se doblaba ante el pecho.
      const lentes = ajustaLentes(1), alza = { ...lentes, ante: [-0.44, -0.72, -0.44] }, sube = { ...muestra(1), mano: { ...muestra(1).mano, cierre: 0.5, abre: 0 }, objeto: null }, mano = cae > 0 ? pasar(sube, reposo(1), cae) : pasar(pasar(lentes, alza, ida(t, 0.08, 0.24, 0.3, 0.5)), sube, abre);
      const p = pose(senor, { guinada: 0, cabeza: { gira: mz(-4, 24, gira), cabecea: mz(12, -3, f), my: mz(0.7, -0.05, f), mx: 0.5 * gira, ojo: mz(0.9, 1.02, f) * parpadea(t, 0.15), ceja: mz(1, -0.75, f), boca: 'seria', luz: 0.5 } }, reposo(-1), mano, t);
      return borroso(vestibulo(), 6) + actor('senor', cuerpo(senor, p, c));
    } },
    { n: 13, titulo: 'Salió de este cajero', foto: ['cajero', 0.25], foto2: ['dinero', 0.2], titulo2: 'Reclamo, no revisión', en: 'su', svg: (t, v) => {
      const c = v.s('reclamar') - 0.04;
      if (t < c) {
        const el = { x: 184, y: 1130, e: 1.14 }, p = golpe(t, 0, 0.3), luz = sv(t, v.s('cajero') - 0.1, v.s('cajero') + 0.15), insiste = ida(t, v.s('que#3') - 0.02, v.s('que#3') + 0.1, v.s('vienes'), v.s('vienes') + 0.16), si = ida(t, v.s('vienes'), v.s('vienes') + 0.14, v.s('vienes') + 0.18, v.s('vienes') + 0.34);
        const p1 = respira(armar(senor, { guinada: 24, incl: 2.5 * insiste, cabeza: { gira: -16, cabecea: 11 * si, mx: 0.05, ojo: parpadea(t, 0.6), ceja: -0.6, boca: 'media' } }, alPecho(-1, billeteK(4, -13, 0.7, -4)), pasar(reposo(1, 24), senala(1), mz(0.45, 1, p) - 0.16 * insiste)), t);
        return vestibulo({ conBoveda: false, cartel: false, turno: '' }) + brillo(588, 230, 300, 0.4 + 0.6 * luz) + actor('cajero', cajeroDePie(588, 1000, 0.92, { etiqueta: 'Tu retiro', saldo: '100' }) + placaFaro(588, 220, 0.95 + 0.1 * luz, luz)) + actor('senor', cuerpo(senor, p1, el));
      }
      const u = t - c, tacha = sv(u, 0, 0.18), esc = sv(u, 0.2, 0.62), sub = sv(u, 0.62, 0.8), fuera = sv(u, 0.84, 1.08), px = sub > 0 ? mz(560, 600, sub) + 260 * fuera : esc > 0 ? mz(150, 560, esc) : mz(130, 540, tacha), py = sub > 0 ? mz(452, 512, sub) : esc > 0 ? 452 : 268;
      return cam(mesaArriba() + calido(360, 330, 460, 0.6) + g(360, 400, 1, actor('revision', hojaPropia('', txt('REVISIÓN', 0, -106, 84, '#7C83A3', centro) + `<path d="M -230 -132 L ${mz(-230, 190, tacha)} -132" stroke="${K.naranja}" stroke-width="13" stroke-linecap="round"/>` + `<clipPath id="cbfEsc"><rect x="-260" y="-40" width="${(520 * esc).toFixed(1)}" height="170"/></clipPath><g clip-path="url(#cbfEsc)">${txt('RECLAMO', -14, 84, 88, K.azul, centro)}</g>` + rect(-225, 112, 450 * esc, 9, K.azul, 'rx="5"') + renglones(-220, 170, 440, 3, 40), { h: 640 })), -2)
        + manoEscribe(senor, px, py, t, { e: 2.5 }), 1 + 0.09 * sv(u, 0.8, 1.25), 350, 440); // la mano sale y nos acercamos a RECLAMO
    } },
  ],
  beat_04: [
    { n: 14, titulo: 'Un muro con corbata', foto: ['contestar', 0.25], en: 'inicio', svg: (t, v) => {
      const s = sv(t, v.s('contestar'), v.s('contestar') + 0.25), cejas = ida(t, v.s('contestar') - 0.3, v.s('contestar') - 0.14, v.s('contestar'), v.s('contestar') + 0.2), llega = golpe(t, 0, 0.42), e = mz(1.34, 1.78, llega), c = { x: mz(470, 360, llega), y: 75 + 812 * e, e, sombra: false }; // se planta delante
      const p = pose(gerente, { guinada: 0, incl: -3, cabeza: { cabecea: -9, gira: 7 * Math.sin(t * 7) * s, my: 0.45, ojo: 0.95, parpado: mz(0.45, 0.12, cejas), ceja: mz(-0.8, -0.1, cejas), boca: 'seria', luz: 0.3 } }, cruza(-1), cruza(1), t);
      return cam(vestibulo({ turno: '' }) + rect(-60, -60, 840, 1400, '#0A0E26', 'opacity=".3"'), 1.25, 360, 300) + actor('gerente', cuerpo(gerente, p, c)) + trasBrazos('cbfCruz', gerente, p, c, enPecho(gerente, p, c, corbata(-100)));
    } },
    { n: 15, titulo: '«Te lo dieron en otra parte»', foto: ['dieron', 0.2], en: 'te', svg: (t, v) => {
      const p = golpe(t, v.s('dieron') - 0.15, 0.3), queda = sv(t, v.s('dieron') + 0.24, v.s('dieron') + 0.42), bx = mz(392, 362, p), by = 640, bz = bx - 34 * queda; // al final el billete se va con él
      const ven = pose(vendedor, { guinada: -36, cabeza: { mx: -0.5, my: 0.1, boca: 'sonrisa' } }, { ...tiendeCerca(-1), objeto: VACIA }, reposo(1, -36), t, 1), el = pose(senor, { guinada: 42, cabeza: { gira: -6, mx: 0.5, my: 0.25, ceja: 0.2, boca: 'sonrisa' } }, reposo(-1, 42), { ...tiendeCerca(1), objeto: VACIA }, t);
      const cv = colocar(vendedor, ven, { x: 0, y: 1000, e: 1.04, sombra: false }, -1, bx + 63, by), ce = colocar(senor, el, { x: 0, y: 1000, e: 1.04 }, 1, 299 - 34 * queda, by + 2);
      return callePuesto + puesto(560, 860) + actor('vendedor', cuerpo(vendedor, ven, cv)) + cajaFruta(560, 740) + actor('senor', cuerpo(senor, el, ce)) + actor('billete', billeteK(bz, by, 0.84)) + pulgarEncima(vendedor, ven, cv, -1) + (p > 0.8 ? pulgarEncima(senor, el, ce, 1) : '')
        + rect(-60, -60, 840, 1400, '#2D5BD0', 'opacity=".38"') + `<rect x="-60" y="-60" width="840" height="1400" fill="none" stroke="#CFE2FF" stroke-width="170" opacity=".22" filter="url(#p2d14)"/>`;
    } },
    { n: 16, titulo: 'Sin respuesta', foto: ['parte', 0.3], en: 'otra', svg: (t, v) => {
      const m = sv(t, v.s('parte'), v.s('parte') + 0.25), calla = sv(t, v.s('parte') + 0.38, v.s('parte') + 0.72), vacia = pinza(-1), c = { x: 440 + 44 * calla, y: 1560, e: 1.86, sombra: false };
      const p = pose(senor, { guinada: 16, cabeza: { gira: mz(10, 2, m), cabecea: mz(-2, 10, m), mx: mz(mz(0.4, -0.3, m), 0, calla), my: mz(mz(-0.1, 0.7, m), 0, calla), ladea: 5, ojo: 1.15 * parpadea(t, 0.35), ceja: 1, boca: ['abierta', 'seria', calla], sudor: 0.7 } }, { ...pasar(vacia, { ...vacia, ante: [-0.64, -0.2, 0.44], mano: { ...vacia.mano, dir: [-0.56, -0.6, 0.3] } }, calla), objeto: VACIA }, reposo(1, 16), t), [x, y] = manoEn(senor, p, c, -1);
      return cam(borroso(vestibulo({ turno: '' }), 6) + actor('senor', cuerpo(senor, p, c)) + actor('billete', billeteK(x + 14, y - 24, 1.25, -6)) + pulgarEncima(senor, p, c, -1), mz(1.16, 1, golpe(t, 0, 0.24)), 40, 340); // vuelve al banco de golpe
    } },
  ],
};
