// Partes 1 a 4: el engaño. Cada plano se corta en una palabra de la voz.
import { actor, brillo, billete, fajo, g, golpe, ida, movil, primerPlano, sv, mezclar, K, cam } from '@libreria/personajes2d/index.js';
import { tu, hermana, hijo, ladron, enMano, subeCelular, brazos, GESTO } from './poses.js';
import { enPantalla, fondo, medio } from './montaje.js';
import { boton, cabecera, casillas, contacto, foto, globo, letrero, salta, titulo, txtP } from './rotulos_pantallas.js';

const PIDE = (a = -1) => globo(['¿Me pasas', 'el código?'], -160, { a });

export const beat_01 = [
  { en: 'inicio', svg: (t, v) => {
    const envia = v.s('código');
    return enPantalla(tu, cabecera('hermana', hermana, 'Hermana') + (t < 9 ? globo(['¿Me pasas', 'el código?'], -160, { a: -1 }) : '')
      + globo(['407 192'], -68, { lado: 'yo', tam: 46, w: 214, t, a: envia })
      + (t < envia ? boton('Enviar 407 192', 74, { tam: 29, w: 250, hundido: sv(t, envia - 0.1, envia) }) : txtP('Enviado', 74, 30, K.ambar)), t, { toques: [{ x: 62, y: 78, a: envia }], sale: envia + 0.3 });
  } },
  { en: 'WhatsApp', svg: (t, v) => {
    const no = v.s('No'), baja = sv(t, 0.15, 0.6);
    return fondo('cuartoNoche', t, { velo: 0.35, blur: 6 })
      + cam(medio('ladron', ladron, { guinada: 14, ...brazos(null, enMano(1)), cabeza: { ...GESTO.malo, gira: 0, cabecea: 4 } }, t, { alto: 285, e: 1.45, luz: 0.7 }), 1 + 0.02 * t, 360, 500)
      + (t < no ? contacto('hermana', hermana, 'Hermana', 360, 120) : letrero('NO ES ELLA', 360, 120, { tam: 66, e: golpe(t, no) }))
      + letrero('407 192', 360 - 100 * baja, 250 + 470 * baja, { tam: 58, color: K.azul, e: 1 - 0.1 * baja });
  } },
  { en: 'Acabas', svg: (t, v) => {
    const p = sv(t, 0.35, 0.75);
    return fondo('cocinaDia', t, { blur: 14, velo: 0.2 }) + cam(primerPlano(tu, { ceja: p, ojo: 1 + 0.25 * p, boca: ['sonrisa', 'abierta', p], sudor: p > 0.8, gira: 12 * (1 - p) }, { x: 360, y: 500, e: 2.5, nombre: 'tu' }), 1 + 0.07 * p, 360, 480);
  } },
  { en: 'cuenta', svg: (t, v) => enPantalla(ladron, titulo(['Cuenta de'], -205, 34) + foto('tu', tu, 0, -92, 82, { gesto: { boca: 'sonrisa' }, aro: K.ambar }) + titulo(['María'], 32, 40)
      + salta(t, v.s('ladrón') - 0.1, 0, 88, boton('ABIERTA AQUÍ', 88, { color: K.naranja, tam: 31, w: 250 })), t, { lugar: 'cuartoNoche', color: '#232B56' }) },
];

export const beat_02 = [
  { en: 'inicio', svg: (t, v) => enPantalla(tu, foto('hermana', hermana, 0, -150, 88, { aro: t > v.s('foto') ? K.ambar : K.blanco, e: t > v.s('foto') ? 0.9 + 0.12 * golpe(t, v.s('foto')) : 0.9 })
      + titulo(['Hermana'], -26, 38) + g(0, 14, t > v.s('número') ? golpe(t, v.s('número')) : 1, titulo(['55 0000 0001'], 10, 32, t > v.s('número') ? K.ambar : K.blanco))
      + salta(t, v.s('mensaje'), 0, 98, `<g transform="translate(0 0)">${boton('¿Me pasas el código?', 98, { color: K.papel, letra: K.tinta, tam: 23, w: 252 })}</g>`), t) },
  { en: 'A', svg: (t, v) => fondo('salaTarde', t, { blur: 6 })
      + medio('hermana', hermana, { guinada: -12, ...brazos(null, enMano(1)), cabeza: { ...GESTO.pena, gira: 0, mx: 0.3 } }, t, { alto: 215, e: 1.55 })
      + salta(t, v.s('robaron') - 0.05, 360, 130, letrero('CUENTA ROBADA', 360, 130, { tam: 60 })) },
  { en: 'con#2', svg: (t, v) => {
    const p = sv(t, 0, 0.45);
    return fondo('cuartoNoche', t, { velo: 0.35, blur: 6 })
      + medio('ladron', ladron, { guinada: 0, ...brazos(null, enMano(1, foto('hermana', hermana, 0, -38, 56), { x: 128, y: -165 + 60 * (1 - p), z: 80 })), cabeza: GESTO.malo }, t, { x: 300, alto: 235, e: 1.5, luz: 0.4 })
      + salta(t, v.s('mismo'), 360, 130, letrero('MISMO TRUCO', 360, 130, { tam: 60, color: K.ambar, letra: K.tinta }));
  } },
];

const NUM = '55 0000 0000';
export const beat_03 = [
  { en: 'inicio', svg: (t, v) => enPantalla(tu, cabecera('hermana', hermana, 'Hermana') + globo(['Un código', 'te llegó', 'por error'], -158, { tam: 30, t, a: 0.12 })
      + globo(['¿Me lo pasas?'], -14, { tam: 28, t, a: v.s('error') }), t) },
  { en: 'Pero', svg: (t, v) => fondo('cuartoNoche', t, { velo: 0.35, blur: 6 })
      + cam(medio('ladron', ladron, { guinada: 24, ...brazos(null, { ...subeCelular(1, sv(t, 0, 0.5)) }), cabeza: { ...GESTO.malo, gira: -10 } }, t, { alto: 170, e: 1.7, luz: 0.7 }), 1 + 0.04 * t, 360, 420) },
  { en: 'poner', svg: (t, v) => {
    const tel = v.s('teléfono') + 0.15, n = Math.floor(NUM.length * sv(t, 0.15, tel - 0.4) + 0.01);
    return enPantalla(ladron, titulo(['Entrar con', 'el número de'], -205, 31) + foto('tu', tu, 0, -88, 46, { aro: K.ambar })
      + `<rect x="-124" y="-26" width="248" height="60" rx="14" fill="#F4F0E4"/>` + txtP(NUM.slice(0, n), 16, 33, K.tinta)
      + (t < tel + 0.2 ? boton('Pedir código', 86, { hundido: sv(t, tel - 0.1, tel) }) : boton('Código enviado', 86, { color: K.ambar, letra: K.tinta })),
      t, { lugar: 'cuartoNoche', toques: [{ x: -60, y: 60, a: 0.35 }, { x: 40, y: 60, a: tel - 0.55 }, { x: 40, y: 92, a: tel }], sale: tel + 0.3 });
  } },
  { en: 'Esos', svg: (t, v) => {
    const fin = v.s('son'), n = Math.min(6, 1 + Math.floor(t / (fin / 6))), ll = v.s('llave');
    return enPantalla(tu, titulo(['Tu código'], -206, 40) + casillas('407192', -126, { n, pop: (i) => golpe(t, i * fin / 6) })
      + salta(t, ll, 0, 80, boton('ES LA LLAVE', 80, { color: K.naranja, tam: 36, w: 256, h: 66 })), t);
  } },
];

export const beat_04 = [
  { en: 'inicio', svg: (t, v) => {
    const c = v.s('cerró');
    return t < c
      ? enPantalla(tu, cabecera('hermana', hermana, 'Hermana') + globo(['407 192'], -158, { lado: 'yo', tam: 46 }) + globo(['Gracias'], -66, { tam: 34, w: 160, t, a: v.s('diste') }), t, { sacude: t > v.s('WhatsApp') ? 7 : 0 })
      : enPantalla(tu, salta(t, c, 0, -70, titulo(['Sesión', 'cerrada'], -90, 54, K.naranja)) + salta(t, c + 0.3, 0, 60, titulo(['Se abrió en', 'otro teléfono'], 26, 31)), t, { color: '#07080F' });
  } },
  { en: 'Ahora', svg: (t, v) => {
    const d = v.s('pide');
    return enPantalla(ladron, cabecera('hijo', hijo, 'Hijo') + globo(['Hijo,', '¿me prestas', '500?'], -158, { lado: 'yo', tam: 32, t, a: d })
      + g(-88, 42, golpe(t, 0.05), foto('tu', tu, 0, 0, 34, { aro: K.ambar })) + txtP('Escribe: María', 118, 28, K.ambar), t, { lugar: 'cuartoNoche', color: '#232B56', toques: [{ x: 70, y: 100, a: d }], sale: d + 0.2 });
  } },
  { en: 'hijo', svg: (t, v) => {
    const pa = v.s('paga');
    const vuelan = [0, 1, 2].map((i) => { const p = sv(t, pa - 0.55 + i * 0.13, pa + 0.05 + i * 0.13); return p > 0 && p < 1 ? billete(500 + 330 * p, 690 - 190 * p, 1.1, -20 + 50 * p) : ''; }).join('');
    return fondo('oficinaDia', t, { blur: 6 })
      + medio('hijo', hijo, { guinada: 14, ...brazos(null, enMano(1)), cabeza: { ...GESTO.sonrie, gira: 0, cabecea: 4 } }, t, { alto: 300, e: 1.45 })
      + contacto('tu', tu, 'Mamá', 230, 110, { w: 330, e: golpe(t, 0) }) + salta(t, 0.3, 420, 230, letrero('¿Me prestas 500?', 400, 236, { tam: 46, color: K.papel, letra: K.tinta })) + actor('billete', vuelan);
  } },
  { en: 'paga', svg: (t, v) => {
    const y = v.s('tú'), llega = [0, 1, 2].map((i) => { const p = sv(t, i * 0.13, 0.4 + i * 0.13); return p < 1 ? billete(-60 + 500 * p, 260 + 330 * p, 1.1, 40 * p) : ''; }).join('');
    return fondo('cuartoNoche', t, { velo: 0.35, blur: 6 })
      + medio('ladron', ladron, { guinada: 0, ...brazos(enMano(-1, foto('tu', tu, 0, -38, 54, { aro: K.ambar }), { x: 128, y: -165, z: 80 }), enMano(1, g(0, 0, 0.42, fajo(Math.min(9, 2 + Math.floor(t * 7)), 0, -10)), { x: 72, y: -165 })), cabeza: GESTO.malo }, t, { alto: 235, e: 1.5, luz: 0.4 })
      + actor('billete', llega) + salta(t, v.s('cree'), 360, 130, letrero('CREE QUE ERES TÚ', 360, 130, { tam: 56 }));
  } },
];
