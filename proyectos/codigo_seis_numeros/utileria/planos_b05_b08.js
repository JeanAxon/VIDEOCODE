// Partes 5 a 8: cómo sacarlo, la espera, la clave y la llamada.
import { actor, alOido, calendario, caido, chispa, cruzados, g, golpe, llevar, movil, primerPlano, sv, K, cam, brillo } from '@libreria/personajes2d/index.js';
import { tu, hermana, hijo, ladron, enMano, subeCelular, brazos, GESTO } from './poses.js';
import { enPantalla, fondo, medio, panel } from './montaje.js';
import { boton, cabecera, casillas, contacto, foto, globo, letrero, salta, titulo, txtP } from './rotulos_pantallas.js';

const NUM = '55 0000 0000';
const interruptor = (y, p) => g(0, y, 1, `<rect x="-80" y="-42" width="160" height="84" rx="42" fill="${p > 0.5 ? K.verde : K.metal}" stroke="${K.blanco}" stroke-width="4"/><circle cx="${-38 + 76 * p}" cy="0" r="33" fill="${K.blanco}"/>`);
const renglon = (lineas, y, h, on) => `<rect x="-124" y="${y}" width="248" height="${h}" rx="16" fill="${on ? K.ambar : '#232B56'}" stroke="${on ? K.blanco : K.metal}" stroke-width="3"/>` + titulo(lineas, y + (h - lineas.length * 31) / 2 + 24, 28, on ? K.tinta : K.blanco);
const alTelefono = (nombre, persona, l, gesto, t, o) => medio(nombre, persona, { guinada: -14 * l, ...(l > 0 ? brazos(null, alOido(1, movil())) : brazos(alOido(-1, movil()), null)), cabeza: gesto }, t, o);

export const beat_05 = [
  { en: 'inicio', svg: (t, v) => fondo('cocinaTarde', t, { blur: 6 })
      + cam(medio('tu', tu, { guinada: 16, ...brazos(null, subeCelular(1, sv(t, 0.1, 0.7))), cabeza: { ...GESTO.firme, gira: -6 } }, t, { alto: 235, e: 1.5 }), 1 + 0.03 * t, 360, 460)
      + salta(t, v.s('sacarlo') - 0.1, 360, 130, letrero('SÁCALO', 360, 130, { tam: 76, color: K.verde, letra: K.tinta })) },
  { en: 'Entra', svg: (t, v) => {
    const fin = v.s('número') + 0.45, n = Math.floor(NUM.length * sv(t, 0.4, fin - 0.35) + 0.01);
    return enPantalla(tu, titulo(['Entra con', 'tu número'], -204, 38) + `<rect x="-124" y="-112" width="248" height="70" rx="14" fill="#F4F0E4"/>` + txtP(NUM.slice(0, n), -64, 33, K.tinta)
      + boton('Entrar', 24, { color: K.verde, letra: K.tinta, tam: 36, h: 70, hundido: sv(t, fin - 0.1, fin) * (1 - sv(t, fin + 0.1, fin + 0.2)) }), t, { lugar: 'cocinaTarde', toques: [{ x: -70, y: -40, a: 0.5 }, { x: 40, y: -40, a: fin - 0.5 }, { x: 92, y: 40, a: fin }] });
  } },
  { en: 'Te', svg: (t, v) => {
    const a = v.s('nuevo'), fin = v.s('ladrón') - 0.1, paso = (fin - a) / 6, n = t < a ? 0 : Math.min(6, 1 + Math.floor((t - a) / paso));
    return enPantalla(tu, salta(t, 0.1, 0, -208, boton('Nuevo: 835 260', -212, { color: K.papel, letra: K.tinta, tam: 31, w: 254, h: 62 })) + casillas('835260', -120, { n, color: K.verde, pop: (i) => golpe(t, a + i * paso) })
      + txtP('Escríbelo', 82, 32), t, { lugar: 'cocinaTarde', toques: [{ x: -40, y: 98, a }, { x: 20, y: 104, a: a + 2 * paso }, { x: 80, y: 98, a: fin - 0.05 }] });
  } },
  { en: 'ladrón', svg: (t, v) => {
    const f = v.s('fuera') - 0.1, p = sv(t, 0.05, 0.3);
    return fondo('cuartoNoche', t, { velo: 0.35 + 0, blur: 6 })
      + medio('ladron', ladron, { guinada: 10, ...brazos(null, enMano(1)), cabeza: { ceja: p, ojo: 0.9 + 0.5 * p, boca: ['media', 'abierta', p], cabecea: 4 } }, t, { alto: 235, e: 1.5, luz: 0.7 * (1 - p) })
      + salta(t, f, 360, 130, letrero('QUEDÓ FUERA', 360, 130, { tam: 66, color: K.verde, letra: K.tinta })) + (t > f ? chispa(120, 235, 1.3 * golpe(t, f)) + chispa(600, 240, 1.1 * golpe(t, f + 0.08)) : '');
  } },
];

export const beat_06 = [
  { en: 'inicio', svg: (t, v) => enPantalla(tu, titulo(['Escribe', 'la clave'], -206, 38) + casillas('??????', -98, { n: 0 })
      + salta(t, v.s('ladrón'), 0, 92, boton('La puso él', 92, { color: K.naranja, tam: 38, w: 250, h: 68 })), t, { lugar: 'salaNoche', sacude: t > v.s('clave') && t < v.s('clave') + 0.5 ? 9 : 0 }) },
  { en: 'cuenta', svg: (t, v) => fondo('salaNoche', t, { blur: 14, velo: 0.2 }) + cam(primerPlano(tu, { ceja: 1, boca: 'seria', gira: -14, mx: -0.4 }, { x: 360, y: 500, e: 2.5, nombre: 'tu' }), 1 + 0.05 * t, 360, 480) },
  { en: 'Entonces', svg: (t, v) => {
    const a = v.s('espera'), b = v.s('vuelve') - 0.05, n = t < a ? 1 : Math.min(7, 1 + Math.floor((t - a) / ((b - a) / 7)));
    return fondo('salaNoche', t, { blur: 14, velo: 0.45 }) + actor('calendario', g(360, 370, 0.95 * golpe(t, 0), calendario(n, n === 1 ? 'DÍA' : 'DÍAS')))
      + Array.from({ length: 7 }, (_, i) => `<circle cx="${114 + i * 82}" cy="712" r="32" fill="${i < n ? K.ambar : '#232B56'}" stroke="${K.blanco}" stroke-width="5"/>`).join('')
      + salta(t, v.s('vuelve'), 360, 806, letrero('VUELVE A INTENTARLO', 360, 806, { tam: 48, color: K.verde, letra: K.tinta }));
  } },
  { en: 'Mientras', svg: (t, v) => {
    const a = v.s('avisa'), b = v.s('todos') + 0.1, p = sv(t, a - 0.35, a);
    const marco = (id, x, a0, quien) => (t < a0 ? '' : salta(t, a0, x + 155, 230, panel(id, x, 60, 310, 340, quien)));
    return fondo('salaNoche', t, { blur: 6, velo: 0.2 })
      + medio('tu', tu, { guinada: -10, ...brazos(null, alOido(1, movil())), cabeza: { ceja: 0.6, boca: ['seria', 'abierta', 0.5 + 0.5 * Math.sin(t * 11)] } }, t, { alto: 470 - 170 * (1 - p), e: 1.4 })
      + marco('hijo', 36, a, fondo('oficinaDia', 0, { blur: 6 }) + alTelefono('hijo', hijo, 1, { ceja: 0.8, boca: 'seria' }, t, { x: 180, alto: 105, e: 0.95 }))
      + marco('hermana', 374, b, fondo('salaDia', 0, { blur: 6 }) + alTelefono('hermana', hermana, -1, { ceja: 0.8, boca: 'seria' }, t, { x: 529, alto: 105, e: 0.95 }));
  } },
];

export const beat_07 = [
  { en: 'inicio', svg: (t, v) => fondo('cocinaDia', t, { blur: 6 })
      + cam(medio('tu', tu, { guinada: 14, ...brazos(null, enMano(1)), cabeza: { ...GESTO.firme, boca: 'media' } }, t, { alto: 300, e: 1.45 }), 1 + 0.03 * t, 360, 460)
      + salta(t, v.s('clave') - 0.1, 360, 110, letrero('TU CLAVE', 360, 110, { tam: 68, color: K.verde, letra: K.tinta }))
      + salta(t, v.s('antes'), 360, 222, letrero('ANTES QUE ÉL', 360, 222, { tam: 50 })) },
  { en: 'Abre', svg: (t, v) => {
    const a = v.s('ajustes') + 0.05, b = v.s('cuenta'), c = v.s('activas');
    return enPantalla(tu, renglon(['1. Ajustes'], -244, 76, t > a) + renglon(['2. Cuenta'], -152, 76, t > b) + renglon(['3. Verificación', 'en dos pasos'], -60, 104, t > c), t, { toques: [{ x: 78, y: -192, a }, { x: 78, y: -100, a: b }, { x: 78, y: 26, a: c }] });
  } },
  { en: 'verificación', svg: (t, v) => {
    const a = v.s('en') - 0.02, p = sv(t, a, a + 0.18);
    return enPantalla(tu, titulo(['Verificación', 'en dos pasos'], -200, 36) + interruptor(30, p) + (t > a ? salta(t, a + 0.04, 0, -78, txtP('ACTIVADA', -62, 48, K.verde)) : txtP('Apagada', -62, 40, K.gris)), t, { toques: [{ x: 34, y: 44, a }], sale: a + 0.3 });
  } },
  { en: 'dos', svg: (t, v) => fondo('cuartoNoche', t, { velo: 0.35, blur: 6 })
      + medio('ladron', ladron, { guinada: 0, brazos: cruzados, cabeza: GESTO.molesto }, t, { alto: 300, e: 1.45, luz: 0.3 })
      + letrero('407 192', 360, 120, { tam: 60, color: K.metal }) + salta(t, 0.2, 360, 230, letrero('FALTA LA CLAVE', 360, 232, { tam: 54 })) },
];

export const beat_08 = [
  { en: 'inicio', svg: (t, v) => {
    const a = v.s('llámala');
    return enPantalla(tu, cabecera('hermana', hermana, 'Hermana') + globo(['¿Me pasas', 'el código?'], -160, { t, a: 0.05, tam: 30 })
      + boton('Enviar código', 4, { color: K.metal, tam: 31, w: 250 }) + boton('LLAMARLA', 88, { color: K.verde, letra: K.tinta, tam: 40, w: 250, h: 78, hundido: sv(t, a - 0.1, a) * (1 - sv(t, a + 0.15, a + 0.3)) })
      + (t > a - 0.5 ? `<path d="M -112 4 H 112" stroke="${K.naranja}" stroke-width="9" stroke-linecap="round" stroke-dasharray="224" stroke-dashoffset="${224 * (1 - sv(t, a - 0.5, a - 0.25))}"/>` : ''), t, { toques: [{ x: 112, y: 34, a: 0.95 }, { x: 102, y: 106, a }] });
  } },
  { en: 'No', svg: (t, v) => panel('tu', 30, 60, 320, 760, fondo('cocinaDia', t, { blur: 6 }) + alTelefono('tu', tu, 1, { ceja: 0.3, boca: ['media', 'abierta', 0.5 + 0.5 * Math.sin(t * 10)] }, t, { x: 162, alto: 250, e: 1.1 }))
      + panel('hermana', 370, 60, 320, 760, fondo('salaDia', t, { blur: 6 }) + alTelefono('hermana', hermana, -1, { ceja: 0.4, boca: 'sonrisa' }, t, { x: 558, alto: 250, e: 1.1 }))
      + salta(t, v.s('des'), 360, 130, letrero('NO SE DA', 360, 130, { tam: 64 })) + salta(t, v.s('ella') - 0.05, 360, 790, letrero('ni a ella', 360, 780, { tam: 54, color: K.ambar, letra: K.tinta })) },
  { en: 'Mándale', svg: (t, v) => {
    const b = v.s('esto');
    const mini = `<rect x="-112" y="-156" width="224" height="150" rx="16" fill="#1B2140" stroke="${K.papel}" stroke-width="6"/>` + foto('ladron', ladron, 0, -80, 62, { gesto: GESTO.malo, aro: K.naranja }) + `<path d="M -16 -106 L 28 -80 L -16 -54 Z" fill="${K.blanco}" stroke="${K.tinta}" stroke-width="4"/>`;
    return enPantalla(hermana, cabecera('tu', tu, 'María') + salta(t, b - 0.1, 0, -80, mini) + globo(['Mira esto'], 14, { tam: 38, w: 214, t, a: v.s('antes') }), t, { lugar: 'salaDia' });
  } },
  { en: 'alguien', svg: (t, v) => {
    const f = v.s('foto');
    return fondo('salaDia', t, { blur: 6 }) + cam(medio('hermana', hermana, { guinada: -12, ...brazos(null, enMano(1)), cabeza: { ...GESTO.sonrie, gira: 0 } }, t, { alto: 285, e: 1.45 }), 1 + 0.03 * t, 360, 500)
      + contacto('tu', tu, 'María', 360, 130, { e: golpe(t, 0) * (t > f ? 0.88 + 0.16 * golpe(t, f) : 1), w: 330, color: t > f ? K.ambar : K.papel });
  } },
];
