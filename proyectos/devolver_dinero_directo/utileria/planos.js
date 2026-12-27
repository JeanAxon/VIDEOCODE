// Una sola llamada: quien ruega por teléfono es el mismo que después sonríe. Un corte por palabra.
import {
  crear, mz, sv, golpe, parpadea, temblor, actor, cuerpo, primerPlano, calleNoche, brillo, borroso, g, rect, txt, centro, K,
  billete, celular, movil, hoja, sello, tarjeta, alOido, amenaza, sostiene, fondoFijo, llevar, caido,
} from '@libreria/personajes2d/index.js';

const tu = crear({ base: 'mujer', peinado: 'mono', nombre: 'tu' });
const hombre = crear({ base: 'hombre', nombre: 'hombre' });
const abuela = crear({ base: 'abuela', nombre: 'abuela' });

const sala = (velo) => fondoFijo({ lugar: 'sala', hora: 'noche', cosas: [{ tipo: 'sofa', x: 0.6, z: 4.2 }, { tipo: 'cuadro', x: -0.45, z: 4.55, alto: 190 }, { tipo: 'estante', x: -1.35, z: 4.45 }, { tipo: 'lampara', x: -0.7, z: 4.4 }] }, velo);
const boton = (y, texto, color) => rect(-114, y, 228, 74, color, 'rx="20"') + txt(texto, 0, y + 49, 34, K.tinta, centro);
const globo = (y, l1, l2, p) => g(0, y, p, rect(-118, -56, 236, 112, '#E9ECFF', 'rx="22"') + txt(l1, 0, -8, 29, K.tinta, centro) + txt(l2, 0, 34, 29, K.tinta, centro));
const enLaMano = (dentro, x = 360, y = 640) => sostiene(tu, actor('celular', g(x, y - 160, 1.12, dentro)), { x, y, medio: 168 });
const hablando = (t, cabeza, guinada) => ({ guinada, brazos: [{}, alOido(1, movil(0, true))], cabeza: { ojo: parpadea(t, 0.8, 2.4), ...cabeza } });
const habla = (t) => 0.25 + 0.35 * Math.abs(Math.sin(t * 9));

export const PLANOS = {
  beat_01: [
    { en: 'inicio', svg: (t) => borroso(sala(0.5), 14) + actor('hoja', g(360, 480, mz(1.5, 1.06, golpe(t, 0, 0.3)), hoja('INVESTIGACIÓN', [{ t: 'Nombre: TÚ', fs: 56 }, { t: 'Monto: $900', fs: 56 }]) + (t > 0.55 ? g(40, 170, mz(1.8, 1, golpe(t, 0.55, 0.2)), sello('ABIERTA', K.naranja, 72), -9) : ''), -2)) },
    { en: 'devolver', svg: (t) => sala(0.25) + actor('tu', cuerpo(tu, { guinada: -16, brazos: [llevar(-1, caido(-1), { meta: [-60, -110, 110], polo: [-1, 0.6, -0.2], mano: { dir: [0.2, -0.8, 0.5], pulgar: [0.8, -0.3, 0.4], cierre: 0.35 }, objeto: { svg: g(0, -24, 1.2, movil(0, true)), agarre: 'pinza', plano: 'camara' } }, golpe(t, 0, 0.35)), {}], cabeza: { gira: -8, cabecea: 13, my: 0.5, ojo: parpadea(t, 0.7), boca: 'calma' } }, { x: 360, y: 1010, e: 1.18, t })) },
    { en: 'cayó', svg: (t) => sala(0.6) + enLaMano(celular(txt('+$900', 0, -90, 74, K.lima, centro) + txt('Remitente', 0, 0, 32, K.blanco, centro) + txt('desconocido', 0, 42, 32, K.blanco, centro))) + [0, 1, 2, 3].map((i) => billete(120 + i * 160, -90 + 1250 * Math.max(0, t - i * 0.12) ** 1.4, 0.8, 30 * i - 40 + t * 80)).join('') },
  ],
  beat_02: [
    { en: 'inicio', svg: (t) => sala(0.6) + brillo(360, 480, 380, golpe(t, 0.1)) + enLaMano(celular(g(0, -110, mz(0.3, 1, golpe(t, 0.1, 0.35)), rect(-122, -70, 244, 150, '#26346B', 'rx="22"') + txt('Recibiste', 0, -22, 32, K.blanco, centro) + txt('$900', 0, 52, 72, K.lima, centro)))) },
    { en: 'llama', svg: (t) => sala(0.6) + enLaMano(celular(`<circle cy="-120" r="62" fill="${K.gris}"/>` + txt('?', 0, -92, 84, K.tinta, centro) + txt('Número', 0, 0, 36, K.blanco, centro) + txt('desconocido', 0, 44, 36, K.blanco, centro) + boton(120 + 5 * Math.sin(t * 12), 'CONTESTAR', K.lima)), 360 + temblor(t, 6), 640) },
    { en: 'Dice', svg: (t) => calleNoche(860) + actor('hombre', cuerpo(hombre, hablando(t, { gira: -8, ceja: 1, boca: ['calma', 'abierta', habla(t)], sudor: 0.6 }, -14), { x: 360, y: 1010, e: 1.18, t })) },
    { en: 'ruega', svg: (t) => borroso(calleNoche(900), 14) + primerPlano(hombre, { ceja: 1, cabecea: -4 + 3 * Math.sin(t * 5), ojo: 1.15 * parpadea(t, 1), sudor: 1, boca: ['calma', 'abierta', habla(t)] }, { y: 480, e: 3, nombre: 'hombre' }) },
  ],
  beat_03: [
    { en: 'inicio', svg: (t) => borroso(sala(0.2), 14) + primerPlano(tu, { cabecea: 10 * Math.sin(Math.min(t, 1.1) * 8), ceja: 0.5, ojo: parpadea(t, 0.9), boca: 'sonrisa' }, { y: 480, e: 3, nombre: 'tu' }) },
    { en: 'pide', svg: (t, v) => sala(0.6) + enLaMano(celular(globo(-150, 'Mándalo a', 'otra cuenta', golpe(t, 0, 0.3)) + (t > v.s('otra') ? globo(10, 'Cuenta', '···· 7731', golpe(t, v.s('otra'), 0.3)) : ''))) },
    { en: 'suya', svg: (t, v) => { const s = v.s('bloqueada'); return borroso(calleNoche(900), 14) + actor('tarjeta', g(360, 470, 1.22, tarjeta(0) + (t > s ? g(0, 34, mz(1.9, 1, golpe(t, s, 0.2)), sello('BLOQUEADA', K.naranja, 66), -4) : ''), -4)); } },
  ],
  beat_04: [
    { en: 'inicio', svg: (t, v) => { const r = sv(t, v.s('trampa') - 0.1, v.s('trampa') + 0.35); return borroso(calleNoche(900), 14) + rect(-20, -20, 760, 1320, '#05060D', `opacity="${(0.55 * r).toFixed(2)}"`) + primerPlano(hombre, amenaza(r, { ceja: mz(1, -1, r), parpado: 0.7 * r, cabecea: 6 * r, luz: mz(1, 0.25, r) }), { y: 480, e: mz(2.9, 3.3, r), giro: 4 * r, nombre: 'hombre' }); } },
    { en: 'dinero', svg: (t, v) => { const p = sv(t, 0.2, 1.3); return borroso(sala(0.4), 6) + actor('abuela', cuerpo(abuela, { guinada: 24, cabeza: { ceja: 1, cabecea: 10, boca: 'seria', ojo: parpadea(t, 0.6) } }, { x: 190, y: 1000, e: 0.98, t })) + cuerpo(hombre, hablando(t, amenaza(1), -24), { x: 540, y: 1000, e: 1.04, t }) + billete(mz(230, 480, p), mz(560, 640, p) - 130 * Math.sin(Math.PI * p), 0.8, 190 * p) + (t > v.s('estafó') ? g(200, 190, mz(1.6, 1, golpe(t, v.s('estafó'), 0.2)), sello('ESTAFADA', K.naranja, 54), -4) : ''); } },
    { en: 'nombre', svg: (t, v) => { const s = v.s('tuyo'); return borroso(calleNoche(900), 14) + actor('hoja', g(360, 480, 1.06, hoja('MOVIMIENTO', [{ t: 'Monto: $900', fs: 52 }, { t: 'Recibió:', fs: 52 }]) + (t > s - 0.15 ? g(0, 170, mz(1.9, 1, golpe(t, s - 0.15, 0.22)), sello('TU NOMBRE', K.ambar, 72), -3) : ''), 1)); } },
  ],
  beat_05: [
    { en: 'inicio', svg: (t, v) => { const s = v.s('muevas'), k = golpe(t, s, 0.25); return sala(0.6) + enLaMano(celular(txt('$900', 0, -110, 78, K.blanco, centro) + txt('a ···· 7731', 0, -50, 34, K.cian, centro) + boton(60, 'ENVIAR', K.gris))) + (t > s ? `<path d="M 190 330 L 530 690 M 530 330 L 190 690" stroke="${K.naranja}" stroke-width="34" stroke-linecap="round" stroke-dasharray="500" stroke-dashoffset="${(500 * (1 - k)).toFixed(1)}"/>` : ''); } },
    { en: 'Dile', svg: (t, v) => sala(0.25) + actor('tu', cuerpo(tu, hablando(t, { ceja: -0.6, boca: ['seria', 'abierta', habla(t)] }, -10), { x: 360, y: 1010, e: 0.95, t })) + (t > v.s('reclame') ? g(360, 120, golpe(t, v.s('reclame'), 0.3), sello('EN SU BANCO', K.ambar, 60)) : '') },
    { en: 'llama', svg: (t) => sala(0.6) + brillo(360, 480, 360) + enLaMano(celular(`<circle cy="-120" r="${(70 + 8 * Math.sin(t * 7)).toFixed(1)}" fill="${K.lima}"/><path d="M -38 -112 H 38 M -26 -112 V -88 M 0 -112 V -88 M 26 -112 V -88 M -42 -84 H 42 M -42 -122 L 0 -152 L 42 -122 Z" stroke="${K.tinta}" stroke-width="8" fill="none" stroke-linejoin="round"/>` + txt('TU BANCO', 0, 16, 46, K.blanco, centro) + txt('Llamando', 0, 66, 34, K.cian, centro))) },
  ],
  beat_06: [
    { en: 'inicio', svg: (t) => sala(0.6) + enLaMano(celular(rect(-114, -190, 228, 210, '#26346B', 'rx="20"') + `<path d="M -26 -130 L 40 -85 L -26 -40 Z" fill="${K.blanco}"/>` + g(0, 100, golpe(t, 0.3, 0.3), boton(-37, 'COMPARTIR', K.lima)))) },
    { en: 'familia', svg: (t, v) => { const s = sv(t, v.s('dicho'), v.s('dicho') + 0.3); return sala(0.15) + actor('abuela', cuerpo(abuela, { guinada: 16, cabeza: { cabecea: 8 * s * Math.sin(t * 8), ojo: parpadea(t, 0.5), boca: 'sonrisa' } }, { x: 215, y: 1005, e: 1.02, t, fase: 2 })) + actor('tu', cuerpo(tu, { guinada: -28, cabeza: { gira: -12, ojo: parpadea(t, 1), boca: 'sonrisa' } }, { x: 510, y: 1010, e: 1.08, t })); } },
  ],
};
