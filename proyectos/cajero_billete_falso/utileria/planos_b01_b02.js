// Tomas 1 a 9 · beats 1 y 2: el billete falso, la ventanilla y el banco que se lo queda.
// `n` y `titulo` numeran la toma del storyboard; `foto` = [palabra, segundos] de su fotograma fijo.
import { mz, sv, golpe, ida, respira, parpadea, temblor, actor, cuerpo, primerPlano, calleNoche, pared, farol, brillo, borroso, cam, g, rect, K, lin, cajeroDePie, panelRanura, enRanura, sostiene } from '@libreria/personajes2d/index.js';
import { senor, cajera } from './elenco.js';
import { billeteK, bolsa, papel, cajonDentro } from './piezas.js';
import { cieloBanco, fachada, ACERA, trasVentanilla, vestibulo, vidrio, vidrioAbierto, sueloPublico, mostrador, placaFaro, fajoBueno } from './lugares.js';
import { abraza, deLado } from './manos.js';
import { armar, colocar, manoEn, pasar, pulgarEncima, brazoEncima, VACIA, pose, reposo, muestra, porLosBordes, pinza, tiendeCerca, empuja, actorCabeza } from './poses.js';

/** Fondo de los tirones: la ventanilla desenfocada con su mostrador. */
export const fondoTiron = borroso(trasVentanilla() + vidrio(120, 690, { num: '' }), 6) + mostrador(690);
/** El tirón: dos manos y un billete. `corre` desplaza el papel hacia ella; `abre` abre los dedos de él. */
export const tiron = (t, corre, abre, op = {}) => {
  const tension = temblor(t, 3) * (1 - abre), x = 340 + corre + tension, y = 440 - corre * 0.12;
  const billete = actor('billete', billeteK(x, y, 2.45, mz(0, 7, abre), op));
  return abraza(senor, deLado(-1, { cierre: mz(0.2, 0, abre), abre: mz(0.2, 0.75, abre) }), 144 - abre * 30, 452 + abre * 14, 2.9, abraza(cajera, deLado(1), x + 196, y + 6, 2.9, billete));
};
export const bandeja = (x, y, e = 1) => g(x, y, e, `<path d="M -120 -34 H 120 L 150 34 H -150 Z" fill="${K.metal}" ${lin}/><path d="M -98 -22 H 98 L 120 20 H -120 Z" fill="${K.metalOsc}" stroke="${K.tinta}" stroke-width="3"/>`);

export default {
  beat_01: [
    { n: 1, titulo: 'Ya asoma el billete', foto: 0.5, en: 'inicio', svg: (t) => {
      const sale = sv(t, 0, 0.42), llega = golpe(t, 0.05, 0.3), y = mz(392, 500, sale) + sv(t, 0.5, 0.8) * 50;
      return panelRanura(brillo(360, 420, 330, 0.5) + enRanura(sostiene(senor, actor('billete', billeteK(360, y, 2.5)), { x: 360, y: y + 46 + (1 - llega) * 560, medio: 230, e: 2.8, manos: [1] })), { nombre: 'cajero' });
    } },
    { n: 2, titulo: 'Contento con su billete', foto: ['dar', 0.18], en: 'acaba', svg: (t) => {
      const c = { x: 566, y: 1014, e: 1.12 }, mano = pasar(reposo(-1, -20), muestra(-1, billeteK(8, -20, 0.8, -5)), mz(0.6, 1, sv(t, 0, 0.4)));
      const p0 = respira(armar(senor, { guinada: -20, cabeza: { gira: -16, cabecea: 5, mx: -0.65, my: 0.3, ojo: parpadea(t, 0.1), boca: 'sonrisa' } }, mano, reposo(1, -20)), t);
      return calleNoche(860) + farol(566, -40, 300, 1080) + brillo(230, 430, 300) + actor('cajero', cajeroDePie(190, 1000, 0.98, { etiqueta: 'Tu retiro', saldo: '100' }) + placaFaro(190, 176, 0.86)) + actor('senor', cuerpo(senor, p0, c));
    } },
    { n: 3, titulo: 'Es falso', foto: ['falso', 0.4], en: 'un', svg: (t, v) => {
      const f = v.s('falso'), susto = golpe(t, f, 0.25), s = sv(t, f, f + 0.16), mira = sv(t, f + 0.46, f + 0.6), e = mz(1.76, 1.86, sv(t, 0, 0.45)), c = { x: 520, y: 35 + 820 * e - 10 * susto, e, sombra: false };
      // Se lo acerca y lo ladea para verlo bien; tras el susto levanta los ojos hacia nosotros.
      const p = pose(senor, { guinada: -10, incl: mz(3, -3, s), cabeza: { gira: -8, cabecea: mz(14, 4, s), mx: mz(-0.55, 0, mira), my: mz(mz(0.75, 0.5, s), 0, mira), ojo: mz(0.85, 1.35, susto) * parpadea(t, 0.25), ceja: s, boca: ['calma', 'abierta', s], sudor: s, luz: 0.8, ladea: mz(-3, 2, s) } }, { ...muestra(-1), objeto: VACIA }, reposo(1, -10), t), [x, y] = manoEn(senor, p, c, -1);
      return borroso(pared, 14) + brillo(260, 620, 480) + actor('senor', cuerpo(senor, p, c)) + actor('billete', billeteK(x + temblor(t, 2) * s, y - 62 * (e / 1.86), 1.85 * (e / 1.86), mz(-6, -4, s) + 7 * ida(t, 0.12, 0.3, 0.42, f), { sello: t > f ? mz(0.62, 1, sv(t, f, f + 0.12)) : 0 })) + pulgarEncima(senor, p, c, -1);
    } },
    { n: 4, titulo: 'Lo entrega sin más', foto: ['entregas', 0.12], en: 'Si', svg: (t, v) => {
      // Las personas se colocan según el billete: el de él por la izquierda, la de ella por la derecha, bajo el vidrio.
      const a = v.s('entregas'), da = sv(t, 0, a), toma = sv(t, a - 0.25, a + 0.08), bx = mz(356, 372, da), by = mz(668, 662, da);
      const el = pose(senor, { guinada: 42, incl: 3, cabeza: { gira: -4, cabecea: 6, mx: 0.6, my: 0.4, ojo: parpadea(t, 1.3), ceja: 0.8, boca: 'seria', sudor: 0.6 } }, reposo(-1, 42), { ...tiendeCerca(1), objeto: VACIA }, t);
      const ella = pose(cajera, { guinada: -36, cabeza: { cabecea: 10, mx: -0.5, my: 0.5, ojo: parpadea(t, 0.9), boca: 'calma' } }, { ...tiendeCerca(-1), objeto: VACIA }, reposo(1, -36), t, 2);
      const ce = colocar(senor, el, { x: 0, y: 1000, e: 1.08 }, 1, bx - 63, by), cc = colocar(cajera, ella, { x: 0, y: 1000, e: 1.04, sombra: false }, -1, mz(478, 372 + 63, toma), 660);
      return trasVentanilla({ bovedaX: 660 }) + actor('cajera', cuerpo(cajera, ella, cc)) + vidrioAbierto(330, 690) + mostrador(716, { ranura: 490 }) + sueloPublico(1080)
        + actor('senor', cuerpo(senor, el, ce)) + actor('billete', billeteK(bx, by, 0.84, 0, { sello: 1 })) + pulgarEncima(senor, el, ce, 1) + (toma > 0.9 ? pulgarEncima(cajera, ella, cc, -1) : '');
    } },
    { n: 5, titulo: 'El tirón', foto: ['reclamar', 0.24], en: 'sin', svg: (t, v) => {
      const s = v.s('reclamar') + 0.1, abre = sv(t, s, s + 0.2), va = sv(t, s + 0.1, s + 0.45), fuera = sv(t, s + 0.16, s + 0.38);
      // Primer tirón de ella: él aguanta. En el segundo se le abren los dedos y el billete sale del cuadro.
      return fondoTiron + tiron(t, 18 * ida(t, 0.02, 0.1, 0.13, s) + 34 * abre + va * 300 + fuera * 340, abre, { sello: 1 });
    } },
    { n: 6, titulo: 'Los dedos vacíos', foto: ['perder', 0.35], en: 'puedes', svg: (t, v) => {
      const b = sv(t, v.s('perder') - 0.15, v.s('perder') + 0.2), suelta = sv(t, v.s('dinero'), v.s('dinero') + 0.6), c = { x: 470, y: 1530, e: 1.88, sombra: false };
      const vacia = suelta > 0 ? { ...pinza(-1), objeto: undefined } : pinza(-1), rinde = { ...vacia, ante: [-0.66, -0.3, 0.42], mano: { ...vacia.mano, dir: [-0.6, -0.68, 0.25], cierre: 0.02, abre: 0.6 } }; // los dedos se abren despacio y la mano cede
      const arma = (mano, u) => respira(armar(senor, { guinada: -14, incl: 3 * b, cabeza: { cabecea: mz(-2, 15, b) + 5 * suelta, gira: mz(4, -10, b), my: mz(0, 0.95, b), mx: -0.7 * b, ojo: mz(1.2, 0.95, b) * parpadea(t, 0.2), ceja: 1, boca: ['abierta', 'seria', b], sudor: 1 } }, mano, reposo(1, -14)), u);
      // El hueco del billete no sigue a la mano que cede: se queda donde estaba y se apaga entero.
      const p0 = arma(pasar(vacia, rinde, suelta), t), [x, y] = manoEn(senor, arma(pinza(-1), Math.min(t, v.s('dinero'))), c, -1);
      return borroso(vestibulo({ turno: '' }), 6) + actor('senor', cuerpo(senor, p0, c)) + `<g opacity="${(0.85 * (1 - suelta)).toFixed(2)}">${rect(x - 104, y - 112, 226, 105, 'none', `rx="12" stroke="${K.blanco}" stroke-width="5" stroke-dasharray="16 14"`)}</g>`;
    } },
  ],
  beat_02: [
    { n: 7, titulo: 'Frente al banco', foto: ['banco', 0.2], en: 'inicio', svg: (t) => cam(cieloBanco + actor('banco', fachada({ acera: false })) + ACERA + actor('senor', cuerpo(senor, { guinada: 180, brazos: [{}, {}], cabeza: { cabecea: mz(12, -16, sv(t, 0.1, 0.6)) } }, { x: 292, y: 900, e: 0.36, t })), mz(1.16, 1, sv(t, 0, 1)), 360, 300) },
    { n: 8, titulo: 'Retenido en la gaveta', foto: ['billete', 0.3], en: 'quedarse', svg: (t, v) => {
      const b = v.s('billete'), cae = sv(t, b - 0.24, b + 0.02), bote = Math.sin(Math.PI * sv(t, b + 0.02, b + 0.2)) * 26, saca = sv(t, 0, 0.32), sigue = sv(t, b - 0.12, b + 0.08), cierra = sv(t, v.s('y') - 0.02, v.s('y') + 0.28); // la tapa llega al piso y quedan tres fotogramas cerrada
      const fuera = trasVentanilla() + primerPlano(cajera, { cabecea: mz(12, 22, sigue), my: mz(0.1, 0.9, sigue), ojo: 0.95 * parpadea(t, 0.3), boca: 'calma' }, { x: 360, y: 300, e: 1.45, nombre: 'cajera' });
      // La bolsa entra por la boca del cajón, por debajo de la cara, y se desliza hacia nosotros.
      return cajonDentro(mz(0.12, 1, saca) * (1 - cierra), fuera, cae > 0 ? g(360, mz(528, 612, cae) - bote * 0.5, mz(0.2, 1.5, cae), actor('billete', bolsa(papel(), { etiqueta: 'RETENIDO' })), mz(9, -5, cae)) : '', { madera: ['#5B678F', '#46507A', '#2C3560'] });
    } },
    { n: 9, titulo: 'Bandeja vacía', foto: ['bueno', 0.15], en: 'no', svg: (t, v) => {
      const d = golpe(t, v.s('cambiártelo'), 0.4), mira = sv(t, v.s('uno'), v.s('bueno')), bx = mz(400, 372, d), by = mz(738, 756, d), hunde = sv(t, v.s('bueno') + 0.2, v.s('bueno') + 0.6), niega = Math.sin((t - 0.05) * 15) * ida(t, 0.05, 0.15, 0.5, 0.75);
      const p0 = respira(armar(cajera, { guinada: -14, cabeza: { gira: 9 * niega, cabecea: 6, mx: -0.3, my: 0.4, ojo: parpadea(t, 0.8), boca: 'calma' } }, empuja(-1), reposo(1, -14)), t, 1), c = colocar(cajera, p0, { x: 0, y: 1000, e: 1.12, sombra: false }, -1, bx + 44, by - 22);
      const el = armar(senor, { guinada: 152, incl: 3 * hunde, cabeza: { gira: mz(-10, -42, mira), cabecea: 8 + 14 * hunde, mx: 0.6, my: 0.4, ceja: 1, boca: 'seria', ojo: 1.05 } }, reposo(-1, 152), reposo(1, 152));
      return trasVentanilla({ bovedaX: 640 }) + actor('cajera', cuerpo(cajera, p0, c)) + vidrioAbierto(270, 690, { numX: 316 }) + mostrador(716) + fajoBueno(612, 726, 0.74, 9) + bandeja(bx, by, 0.92) + brazoEncima('cbfBandeja', cajera, p0, c, -1, { desde: 0.8, radio: 25 })
        + actorCabeza('senor', cuerpo(senor, el, { x: 100, y: 1560 + 14 * hunde, e: 1.66, t, sombra: false }));
    } },
  ],
};
