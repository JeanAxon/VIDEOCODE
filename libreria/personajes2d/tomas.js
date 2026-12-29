// Tomas y puesta en escena (@libreria/personajes2d/tomas.js): cámara, primeros planos, cuerpos apoyados, manos en detalle y fondos de noche.
import { escenario } from '../escenarios2d/index.js';
import { K, g, rect, elipse, lin } from './trazos.js';
import { boligrafo } from './piezas.js';
import { respira } from './tiempo.js';
import { mezclar } from './esqueleto.js';

/** Marca un dibujo como el actor `nombre` de escenas.json: el juez de dirección lo busca en la palabra que lo nombra. */
export const actor = (nombre, c) => `<g data-vc-actor="${nombre}">${c}</g>`;
/** Cámara: acerca `z` hacia el punto (x, y) del cuadro, con desplazamiento y giro. */
export const cam = (c, z = 1, x = 360, y = 560, dx = 0, dy = 0, rot = 0) => `<g transform="translate(${(x + dx).toFixed(2)} ${(y + dy).toFixed(2)}) rotate(${rot.toFixed(2)}) scale(${z.toFixed(4)}) translate(${-x} ${-y})">${c}</g>`;
/** Fondo fuera de foco (2, 6 o 14). Su letra pasa a ser decorado. */
export const borroso = (c, k = 6) => `<g filter="url(#p2d${k})" data-vc-ambiente="desenfocado">${c}</g>`;
export const silueta = (c, o = 0.6) => `<g filter="url(#p2Negro)" opacity="${o}">${c}</g>`;
export const brillo = (x, y, r, o = 1) => elipse(x, y, r, r, 'url(#p2Pantalla)', `opacity="${o}"`);
export const calido = (x, y, r, o = 1) => elipse(x, y, r, r, 'url(#p2Calido)', `opacity="${o}"`);
export const farol = (x, y, w, h) => `<path d="M ${x - 30} ${y} L ${x + 30} ${y} L ${x + w} ${y + h} L ${x - w} ${y + h} Z" fill="url(#p2Farol)"/>`;

/* ---------------------------------------------------------------- fondos */

const GUARDADOS = new Map();
const guarda = (clave, hacer) => { if (!GUARDADOS.has(clave)) GUARDADOS.set(clave, hacer()); return GUARDADOS.get(clave); };
/** Escenario que no se mueve: se calcula una vez. `velo` 0..1 lo oscurece para que mande la acción. */
export const fondoFijo = (ficha, velo = 0) => guarda(JSON.stringify([ficha, velo]), () => escenario(ficha, 0) + (velo ? rect(-60, -200, 1300, 1800, '#0A0E26', `opacity="${velo}"`) : ''));
const edificio = (x, z, ancho, plantas, color, semilla, mas = {}) => ({ tipo: 'edificio', x, z, ancho, plantas, color, semilla, ...mas });
/** Calle de noche del video del cajero. `h` = altura en pantalla donde empieza la acera; `luna: false` la quita. */
export const calleNoche = (h = 800, luna = {}) => guarda(`calle ${h} ${JSON.stringify(luna)}`, () => g(-200, 0, 1, rect(-10, -200, 1140, 210, '#060919') + escenario({ hora: 'noche', cielo: { luna: luna && { x: 0.72, y: 0.11, r: 36, ...luna }, nubes: 0.2, estrellas: 0.7, semilla: 5 }, suelo: { tipo: 'calle', calzada: [8.4, 13.6] }, camara: { ancho: 1120, largo: 1500, alto: 1.6, foco: 900, horizonte: h - 90 }, cosas: [
  edificio(-8.4, 16, 6, 2, '#B5645A', 3, { ventana: 'arco', local: 'toldo', letrero: 'BAR' }), edificio(-2, 16, 6.2, 1, '#D9A86C', 5, { ventana: 'balcon', local: 'toldo', letrero: 'PAN', toldo: '#1F9A60' }), edificio(4.3, 16, 6, 2, '#9A8494', 9, { local: 'liso', letrero: 'LIBROS', toldo: '#7A5BC4' }), edificio(10.4, 16, 5.6, 1, '#C98A7A', 11),
  edificio(-4, 34, 9, 6, '#7C93C9', 13, { ventana: 'vidrio', techo: 'antena' }), edificio(8, 38, 10, 7, '#8A7FC0', 14, { ventana: 'franja' }), { tipo: 'arbol', x: 1.2, z: 14.4, alto: 330, semilla: 4 }, { tipo: 'farola', x: 7.2, z: 14.4 }, { tipo: 'farola', x: -5.3, z: 14.4 }] }) + rect(-10, -200, 1140, 1800, '#0A0E26', 'opacity=".44"')));
const LADRILLOS = (() => { let s = ''; for (let f = 0; f < 38; f += 1) for (let c = -1; c < 13; c += 1) { const k = (f * 7 + c * 13) % 11; if (k < 4) s += rect(c * 100 + (f % 2) * 50, f * 40, 92, 32, k < 2 ? '#232B56' : '#20274B', 'rx="3"'); } return s; })();
/** Muro de ladrillo nocturno, para tener la acción pegada a la pared. */
export const pared = g(-150, -60, 1, rect(0, 0, 1200, 1500, K.muro) + LADRILLOS);

/* ---------------------------------------------------------------- personas */

/** Persona de cuerpo entero con los pies en (x, y) y su sombra. `t` la hace respirar; `fase` distinta por persona. `sombra: false` si los pies quedan fuera de cuadro. */
export function cuerpo(persona, pose, { x = 360, y = 1100, e = 1, t = null, fase = 0, sombra = true } = {}) {
  const quien = persona.ficha.nombre || persona.ficha.base || 'persona';
  const acostado = Boolean(pose?.cuerpoIncl && Math.abs(pose.cuerpoIncl) > 35);
  const escCuerpo = ((persona.ficha.tronco || 1) + (persona.ficha.piernas || 1)) * 0.5;
  const dir = acostado ? Math.sin(((pose.guinada ?? 90) * Math.PI) / 180) : 0;
  const sX = acostado ? x - dir * (pose.cuerpoIncl > 0 ? 38 : 42) * e * (persona.ficha.tronco || 1) : x;
  const sRx = acostado ? 290 * e * escCuerpo : 158 * e * (persona.ficha.hombros || 1);
  const sRy = acostado ? 20 * e : sRx * 0.11;
  return (sombra ? elipse(sX, y - 2 * e, sRx, sRy, '#05060D', `opacity=".6" data-vc-apoyo="${quien}"`) : '') + g(x, y, e, persona.dibuja(t === null ? pose : respira(pose, t, fase)));
}
/** Primer plano: cabeza en (x, y), con su cuello, su ropa y su melena por detrás. `e` 2.4 = plano medio corto, 3.1 = primer plano, 3.7 = muy cerca. `nombre` marca la cara como ese actor (el busto sale del cuadro y no cuenta como «se ve»). */
export function primerPlano(persona, gesto, { x = 360, y = 480, e = 3.1, giro = 0, sube = 0, nombre = '' } = {}) {
  const C = persona.colores, F = persona.ficha, capucha = F.peinado === 'capucha', w = 0.9 + 0.1 * (F.hombros || 1);
  const busto = `<path d="M -320 460 C -300 130 -170 80 0 80 C 170 80 300 130 320 460 V 900 H -320 Z" fill="${C.ropa}" ${lin}/><path d="M -320 460 C -300 130 -170 80 -90 84 L -130 900 H -320 Z" fill="${C.ropaOsc}"/>`;
  const cuello = `<path d="M -36 -50 L -40 34 Q 0 56 40 34 L 36 -50 Z" fill="${C.pielOsc}" stroke="${K.tinta}" stroke-width="4"/><path d="M -62 40 Q -44 14 -40 24 Q 0 62 40 24 Q 44 14 62 40 Q 0 84 -62 40 Z" fill="${C.ropaOsc}" stroke="${K.tinta}" stroke-width="4"/>`;
  const cara = g(x, y - sube, e, persona.cabeza(gesto, 'delante'), giro);
  return `<g data-vc-personaje="${F.nombre || F.base || 'persona'}">` + g(x, y - sube, e, persona.cabeza(gesto, 'atras'), giro) + g(x, y + 116 * e, (capucha ? 0.46 : 0.37) * e * w, busto) + (capucha ? '' : g(x, y + 122 * e, e, cuello)) + (nombre ? actor(nombre, cara) : cara) + '</g>';
}
/** Brazo caído expresado como meta, para mezclarlo con un gesto. `l` = lado −1 / +1. */
export const caido = (l) => ({ meta: [l * 86, 6, 26], polo: [l * 0.5, 0.1, -1], mano: { dir: [l * 0.05, 1, 0.12], pulgar: [-l * 0.3, 0, 1], cierre: 0.4, abre: 0.2 } });
/** Lleva una mano de una pose a otra por fuera del cuerpo: en línea recta el brazo cruzaría el pecho. `abre` = cuánto se separa. */
export function llevar(l, desde, hasta, p, abre = 95) {
  const b = mezclar(desde, hasta, p), arco = Math.sin(Math.min(1, Math.max(0, p)) * Math.PI) * abre;
  return { ...b, meta: [b.meta[0] + l * arco, b.meta[1], b.meta[2] + arco] };
}
/** Manos a la cabeza, con las palmas apoyadas en las sienes. */
export const alaCabeza = (l) => ({ meta: [l * 92, -362, -6], polo: [l, 0.15, 0.35], mano: { dir: [-l * 0.5, -0.8, 0.3], pulgar: [0, -0.2, -1], cierre: 0.3, abre: 0.8 } });
/** Brazos cruzados: `brazos: cruzados`. */
export const cruzados = [{ meta: [44, -132, 88], polo: [-1, 0.55, 0.1], mano: { dir: [1, 0.05, 0.1], pulgar: [0, -1, 0.1], cierre: 0.4 } }, { meta: [-44, -152, 74], polo: [1, 0.55, 0.1], mano: { dir: [-1, 0.05, 0], pulgar: [0, -1, 0.1], cierre: 0.4 } }];
/** Teléfono al oído con la mano `l`; `aparato` es el svg (normalmente `movil()`). */
export const alOido = (l, aparato) => ({ meta: [l * 112, -300, 44], polo: [l * 0.9, 0.9, -0.1], mano: { dir: [-l * 0.12, -1, 0.05], pulgar: [-l * 0.2, 0, 1], cierre: 0.5, abre: 0.1 }, objeto: { svg: g(0, -8, 1.3, aparato), agarre: 'puno', plano: 'camara', rot: -l * 8 } });
/** Gesto de amenaza para `cabeza`; `sonrie` 0..1. */
export const amenaza = (sonrie = 0, mas = {}) => ({ ojo: 0.8, parpado: 0.8, ceja: -1, luz: 0.15, boca: ['media', 'sonrisa', sonrie], ...mas });
/** Brazo que señala hacia delante/afuera con el índice. `l` = lado −1 / +1. */
export const senala = (l = 1) => ({ meta: [l * 158, -195, 118], polo: [l * 0.7, 0.5, -0.3], mano: { dir: [l * 0.65, -0.15, 0.75], pulgar: [0, -1, 0], cierre: 0.85, abre: 0.1, senala: 1 } });
/** Ambas manos gesticulando abiertas al explicar un punto; `t` les da cadencia natural. */
export const explica = (t = 0) => {
  const s = Math.sin(t * 3.6), c = Math.cos(t * 2.4);
  return [
    { meta: [-112 - s * 16, -158 + c * 14, 96], polo: [-0.85, 0.55, -0.25], mano: { dir: [-0.2, -0.25, 0.95], pulgar: [0.2, -1, 0.1], cierre: 0.15, abre: 0.65 } },
    { meta: [112 + c * 16, -162 - s * 14, 98], polo: [0.85, 0.55, -0.25], mano: { dir: [0.2, -0.25, 0.95], pulgar: [-0.2, -1, 0.1], cierre: 0.15, abre: 0.65 } },
  ];
};
/** Mano al mentón en gesto pensativo o de duda; la otra mano queda abierta a media altura. */
export const duda = (l = 1) => {
  const otra = { meta: [-l * 96, -118, 66], polo: [-l * 0.8, 0.45, -0.3], mano: { dir: [-l * 0.1, 0.3, 0.9], pulgar: [l * 0.2, -0.9, 0.1], cierre: 0.25, abre: 0.4 } };
  const menton = { meta: [l * 24, -242, 86], polo: [l * 0.85, 0.6, 0.25], mano: { dir: [-l * 0.35, -0.85, -0.25], pulgar: [l * 0.6, -0.3, 0.6], cierre: 0.55, abre: 0.15 } };
  return l > 0 ? [otra, menton] : [menton, otra];
};
/** Brazos arriba celebrando; `t` añade pulso festivo. */
export const celebra = (t = 0) => {
  const b = Math.sin(t * 7) * 14;
  return [
    { meta: [-136, -372 + b, 34], polo: [-0.9, 0.3, 0.2], mano: { dir: [-0.2, -0.95, 0.15], pulgar: [0.8, -0.2, 0.3], cierre: 0.1, abre: 0.85 } },
    { meta: [136, -372 - b, 34], polo: [0.9, 0.3, 0.2], mano: { dir: [0.2, -0.95, 0.15], pulgar: [-0.8, -0.2, 0.3], cierre: 0.1, abre: 0.85 } },
  ];
};
/** Mano al frente en señal de alto o rechazo. */
export const rechaza = (l = 1) => ({ meta: [l * 78, -205, 134], polo: [l * 0.75, 0.6, -0.2], mano: { dir: [0, -0.95, 0.15], pulgar: [-l * 0.85, -0.1, 0.2], cierre: 0.05, abre: 0.75 } });
/** Ambas manos aplaudiendo delante del pecho. */
export const aplaude = (t = 0) => {
  const sep = 14 + Math.abs(Math.sin(t * 8.5)) * 34;
  return [
    { meta: [-sep, -175, 108], polo: [-0.85, 0.55, 0.1], mano: { dir: [0.25, -0.88, 0.35], pulgar: [0.1, -0.4, 0.9], cierre: 0.12, abre: 0.35 } },
    { meta: [sep, -175, 108], polo: [0.85, 0.55, 0.1], mano: { dir: [-0.25, -0.88, 0.35], pulgar: [-0.1, -0.4, 0.9], cierre: 0.12, abre: 0.35 } },
  ];
};

/* ---------------------------------------------------------------- manos en detalle */

const situar = (persona, q, x, y, e, punto) => { const [a, b] = persona.punto(q, ...punto); return `translate(${(x - a * e).toFixed(1)} ${(y - b * e).toFixed(1)}) scale(${e})`; };
/** Dedo índice cuya yema toca exactamente (x, y). `l` = lado de la pantalla por el que entra el brazo. */
export function dedo(persona, x, y, { e = 3, l = 1 } = {}) {
  const q = { lado: -l, codo: [l * 70, 180, 60], muneca: [0, 0, 0], dir: [-l * 0.3, -1, -0.1], pulgar: [-l, 0.2, 0.2], cierre: 0.85, abre: 0.1, senala: 1, dedos: 1.25 };
  return `<g transform="${situar(persona, q, x, y, e, ['indice'])}">${persona.antebrazo(q)}</g>`;
}
/** Mano que escribe: la punta del bolígrafo cae exactamente en (x, y). `activo` 0..1 = cuánto se mueve. */
export function manoEscribe(persona, x, y, t = 0, { activo = 1, e = 2.3 } = {}) {
  const q = { lado: -1, codo: [118, 104, 30], muneca: [0, 0, 0], dir: [-0.95, -0.3 + Math.sin(t * 24) * 0.05 * activo, 0.1], pulgar: [0.2, -0.6, 0.8], cierre: 0.5, abre: 0.1, objeto: { svg: boligrafo, agarre: 'pluma' } }, m = persona.antebrazo(q);
  return `<g transform="${situar(persona, q, x, y, e, [])}">${silueta(g(7, 11, 1, m), 0.3)}${m}</g>`;
}
/** Objeto grande sostenido con las manos: dedos detrás, objeto y pulgares delante. (x ± medio, y) = bordes que se agarran. `manos`: [-1, 1] o una sola. */
export function sostiene(persona, objeto, { x = 360, y = 640, medio = 172, e = 2.9, manos = [-1, 1] } = {}) {
  const mano = (l, capa) => { const q = { lado: -l, codo: [l * 62, 150, 30], muneca: [0, 0, 0], dir: [-l * 0.5, -0.86, 0], pulgar: [l * 0.8, -0.4, 0.4], cierre: 0.2, abre: 0.2, objeto: { svg: '', capa } }; return `<g transform="${situar(persona, q, x + l * medio, y, e, ['agarre'])}">${persona.antebrazo(q)}</g>`; };
  return manos.map((l) => mano(l, 'atras')).join('') + objeto + manos.map((l) => mano(l, 'delante')).join('');
}
