// Piezas nuevas de este video: carpeta de investigación, mostrador, pantallas del celular y mitades de la llamada.
import { K, g, rect, elipse, txt, centro, lin } from '@libreria/personajes2d/trazos.js';
import { fondoFijo, celular, brillo, calido, farol } from '@libreria/personajes2d/index.js';

export const velo = (color, o) => rect(-80, -200, 900, 1700, color, `opacity="${o}"`);
/** Lugares del video, siempre los mismos para reconocerlos. */
export const cocina = fondoFijo({ lugar: 'cocina', hora: 'atardecer', cosas: [{ tipo: 'nevera', x: 1.25, z: 4.4 }, { tipo: 'reloj', x: -1.05, z: 4.55 }, { tipo: 'estante', x: -1.4, z: 4.45, semilla: 3 }] }, 0.16);
export const cuartoOscuro = fondoFijo({ lugar: 'dormitorio', hora: 'noche', suelo: { tipo: 'cuarto', pared: '#4A4470', piso: '#3A3350', ventana: { x: 0.9, cortina: '#5E3A7A' } }, cosas: [{ tipo: 'estante', x: -1.3, z: 4.45, semilla: 6 }] }, 0.56);
export const despacho = fondoFijo({ lugar: 'oficina', hora: 'noche', suelo: { tipo: 'cuarto', pared: '#7E8DB8', piso: '#4A5478', ventana: { x: 1.1, w: 1.1, cortina: null } }, cosas: [{ tipo: 'estante', x: -1.35, z: 4.45, semilla: 7 }, { tipo: 'reloj', x: -0.3, z: 4.55 }] }, 0.5);
const producto = (x, k) => { const c = ['#E8684A', '#F5BE45', '#3FD08A', '#3F8CF0', '#F7F5EF', '#C46FB0'][k % 6]; return [
  rect(x - 26, -74, 52, 74, c, `rx="6" ${lin}`) + rect(x - 26, -50, 52, 24, '#fff', 'opacity=".75"'),
  rect(x - 22, -60, 44, 60, c, `rx="10" ${lin}`) + rect(x - 25, -74, 50, 17, '#39426A', `rx="5" ${lin}`),
  `<path d="M ${x - 17} 0 V -56 Q ${x - 17} -70 ${x - 8} -76 V -96 H ${x + 8} V -76 Q ${x + 17} -70 ${x + 17} -56 V 0 Z" fill="${c}" ${lin}/>`][(k * 5 + 1) % 3]; };
/** Estantería de tienda de barrio: tablas con cajas, frascos y botellas. */
const estanteria = [170, 330, 490, 650].map((y, f) => rect(-60, y - 128, 840, 128, '#8A5C3C', 'opacity=".35"') + Array.from({ length: 12 }, (_, i) => g(0, y, 1, producto(-20 + i * 70, i * 7 + f * 3))).join('') + rect(-60, y, 840, 18, '#A5653A', lin)).join('');
export const tienda = rect(-60, -60, 840, 1400, '#EBCB94') + estanteria + velo('#3A2036', 0.22);

const retrato = (p, gesto = {}) => rect(-62, -74, 124, 148, '#AEBBD8', `rx="6" ${lin}`) + `<clipPath id="tdFoto"><rect x="-58" y="-70" width="116" height="140"/></clipPath><g clip-path="url(#tdFoto)">` + g(0, 92, 1, `<ellipse rx="66" ry="46" fill="${p.colores.ropa}" ${lin}/>`) + g(0, 4, 0.72, p.cabeza({ ceja: 1, boca: 'seria', ...gesto }, 'atras') + p.cabeza({ ceja: 1, boca: 'seria', ...gesto }, 'delante')) + '</g>';
/** Carpeta abierta con la ficha de `persona`; 520 × 400, origen al centro. `sella` 0..1 cae el sello. */
export function carpeta(persona, { titulo = 'INVESTIGACIÓN', sella = 1, sello = 'EN CURSO' } = {}) {
  const renglones = [0, 1, 2].map((i) => rect(-30, -40 + i * 42, [230, 190, 215][i], 15, '#B9BED0', 'rx="7"')).join('');
  return `<path d="M -262 -196 H -110 L -84 -226 H 60 L 84 -196 H 262 V 204 H -262 Z" fill="#D9A04A" ${lin}/>` + rect(-240, -178, 480, 366, K.papel, `rx="4" ${lin}`)
    + rect(-240, -178, 480, 82, '#C62F2F', `${lin}`) + txt(titulo, 0, -120, 52, '#fff', centro) + g(-140, 22, 1.12, retrato(persona)) + renglones
    + (sella > 0 ? g(92, 132, 1 + (1 - sella) * 1.4, rect(-138, -36, 276, 72, 'none', 'stroke="#C62F2F" stroke-width="8" rx="10"') + txt(sello, 0, 17, 48, '#C62F2F', centro), -5, `opacity="${Math.min(1, sella * 2).toFixed(2)}"`) : '');
}
/** Mostrador o escritorio en primer término: la tapa empieza en `y`. */
export const mostrador = (y, color = '#C98A4E', osc = '#8A5530') => rect(-60, y + 46, 840, 760, osc, lin) + [60, 300, 540].map((x) => rect(x - 20, y + 92, 200, 330, color, `opacity=".45" rx="10"`)).join('') + rect(-60, y, 840, 52, color, lin) + rect(-60, y + 7, 840, 9, '#fff', 'opacity=".22"');
export const lampara = (x, y, w = 330, h = 760) => farol(x, y, w, h) + `<path d="M ${x} -60 V ${y - 70}" ${lin}/><path d="M ${x - 82} ${y + 6} Q ${x - 70} ${y - 78} ${x} ${y - 80} Q ${x + 70} ${y - 78} ${x + 82} ${y + 6} Z" fill="#E8684A" ${lin}/>` + elipse(x, y + 8, 40, 14, '#FFF3C8');
/** Pantalla con el depósito. `p` = pulsación del botón 0..1, `llega` 0..1 = la cifra entra. */
export const depositoCel = ({ llega = 1, pulsa = 0, boton = true } = {}) => celular(txt('Te llegaron', 0, -186, 38, '#B9C4FF', centro) + g(0, -92, 0.6 + 0.4 * llega, txt('$900', 0, 28, 94, K.verde, centro)) + rect(-112, -34, 224, 62, '#26306B', 'rx="14"') + txt('de: ¿?', 0, 10, 38, K.blanco, centro)
  + (boton ? g(0, 128, 1 - 0.07 * pulsa, rect(-120, -46, 240, 92, pulsa > 0.5 ? K.blanco : K.lima, `rx="24" ${lin}`) + txt('DEVOLVER', 0, 14, 40, K.tinta, centro)) : ''));
/** La cuenta antes del depósito. */
export const cuentaCel = () => celular(txt('Tu cuenta', 0, -186, 40, '#B9C4FF', centro) + txt('$40', 0, -84, 94, K.blanco, centro) + [0, 1, 2].map((i) => rect(-112, -20 + i * 74, 224, 56, '#26306B', 'rx="14"')).join(''));
/** Llamada entrante. `t` mueve los aros. */
export const llamadaCel = (t = 0) => celular(txt('NÚMERO', 0, -194, 44, K.blanco, centro) + txt('DESCONOCIDO', 0, -150, 33, K.blanco, centro)
  + [0, 1].map((i) => { const p = (t * 1.1 + i / 2) % 1; return `<circle cx="0" cy="-22" r="${(58 + p * 58).toFixed(1)}" fill="none" stroke="${K.cian}" stroke-width="6" opacity="${(1 - p).toFixed(2)}"/>`; }).join('')
  + `<circle cx="0" cy="-22" r="60" fill="#38427E"/><circle cx="0" cy="-38" r="21" fill="#0B0D18"/><path d="M -38 20 Q -34 -12 0 -12 Q 34 -12 38 20 Z" fill="#0B0D18"/>`
  + [[-68, K.naranja, 135], [68, K.verde, 0]].map(([x, c, r]) => `<circle cx="${x}" cy="176" r="44" fill="${c}" ${lin}/>` + g(x, 176, 1.05, '<path d="M -18 -16 Q -20 14 16 18 L 20 8 L 8 2 L 2 8 Q -8 2 -9 -7 L -3 -12 L -8 -22 Z" fill="#fff"/>', r)).join(''), '#141A3C');
/** Teléfono pequeño con luz, para la mano. */
export const luzCara = (x, y, r = 260, o = 0.55) => brillo(x, y, r, o);
export const luzTibia = (x, y, r = 420, o = 0.5) => calido(x, y, r, o);

/** Dos mitades unidas por la línea de la llamada. `x` = dónde está la línea a media altura (720 = no hay mitad derecha). */
export function mitades(izq, der, x = 360, t = 0) {
  const a = x + 74, b = x - 74;
  const onda = Array.from({ length: 33 }, (_, i) => { const y = -40 + i * 42, base = a + (b - a) * (y / 1280); return `${i ? 'L' : 'M'} ${(base + Math.sin(i * 1.9 + t * 16) * 7 * (i % 2 ? 1 : -1)).toFixed(1)} ${y}`; }).join(' ');
  return `<clipPath id="tdIzq"><path d="M -200 -60 H ${a} L ${b} 1340 H -200 Z"/></clipPath><clipPath id="tdDer"><path d="M ${a} -60 H 920 V 1340 H ${b} Z"/></clipPath>`
    + `<g clip-path="url(#tdIzq)">${izq}</g><g clip-path="url(#tdDer)">${der}</g>`
    + `<path d="M ${a} -60 L ${b} 1340" stroke="${K.tinta}" stroke-width="26"/><path d="${onda}" fill="none" stroke="${K.cian}" stroke-width="8" stroke-linejoin="round"/>`;
}
/** Brazo que enseña o mira el celular a la altura del pecho. */
export const mirandoCel = (l, aparato, { alto = -150, x = 46, e = 1.3 } = {}) => ({ meta: [l * x, alto, 120], polo: [l, 0.6, 0], mano: { dir: [-l * 0.2, -0.95, 0.1], pulgar: [-l * 0.7, 0, 0.6], cierre: 0.4, abre: 0.1 }, objeto: { svg: g(0, -22, e, aparato), agarre: 'pinza', plano: 'camara', rot: -l * 8 } });
/** Caja registradora apoyada sobre el mostrador en (x, y). */
export const caja = (x, y, s = 1) => g(x, y, s, rect(-86, -74, 172, 74, '#C0392B', `rx="8" ${lin}`) + rect(-66, -50, 132, 34, '#8E2A20', 'rx="5"') + `<path d="M -70 -74 L -52 -136 H 52 L 70 -74 Z" fill="#E8684A" ${lin}/>` + rect(-46, -166, 92, 40, '#141A3C', `rx="6" ${lin}`) + [0, 1, 2, 3].map((i) => `<circle cx="${-33 + i * 22}" cy="-98" r="7" fill="#fff"/>`).join(''), 0, 'data-vc-apoyo="caja"');
