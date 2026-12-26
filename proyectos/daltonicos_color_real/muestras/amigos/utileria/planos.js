// Gancho con dos amigos que pintan una pared. Los dos verdes son EL MISMO color en pantalla (ilustración):
// la diferencia se cuenta con letra y trama, nunca con un tono que pretenda ser «lo que ve un daltónico».
import { crear, cam, sv, golpe, mz, parpadea, actor, cuerpo, fondoFijo, g, rect, elipse, txt, centro, caido, llevar, K } from '@libreria/personajes2d/index.js';

const VERDE = '#8CA653', VERDE_LUZ = '#9DB764', VERDE_OSC = '#6F8740';
const ella = crear({ base: 'mujer', nombre: 'ella', peinado: 'mono', colores: { piel: '#C98A5E', pielOsc: '#97603C', pielMed: '#BD7E53', pielLuz: '#D99C70', pelo: '#2A1A14', peloLuz: '#5A3B30', ropa: '#F5BE45', ropaOsc: '#C98A1E', puno: '#E0A733', pantalon: '#33406E', pantalonOsc: '#232C50' } });
const el = crear({ base: 'hombre', nombre: 'el', lentes: false, peinado: 'rizado', colores: { pelo: '#5B3423', peloLuz: '#8A563A', ropa: '#4E7FE0', ropaOsc: '#2F57AE', puno: '#3F6DCB', pantalon: '#4A4458', pantalonOsc: '#332F40' } });

const cuarto = fondoFijo({ lugar: 'dormitorio', hora: 'dia', suelo: { tipo: 'cuarto', pared: '#F3DFC4', piso: '#B9794A', alto: 6, ventana: null }, cosas: [] }, 0);

/** Muestra de pintura: brochazos con borde irregular. `trama` 0..1 deja ver su marca (A rayas, B puntos). */
const FORMA = 'M38 38 L122 30 L30 72 L128 66 L40 104 L118 100 L32 138 L130 132 L36 172 L120 168 L34 208 L112 204';
const trazoBrocha = (color, ancho, extra = '') => `<path d="${FORMA}" fill="none" stroke="${color}" stroke-width="${ancho}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const brochazo = (x, y, s, { letra = '', trama = 0 } = {}) => {
  const id = `trama${letra || 'x'}`;
  const marcas = letra === 'A'
    ? Array.from({ length: 9 }, (_, i) => `<path d="M-20 ${i * 42 - 40} L180 ${i * 42 - 110}" stroke="${K.blanco}" stroke-width="7" opacity=".75"/>`).join('')
    : Array.from({ length: 24 }, (_, i) => elipse(22 + (i % 4) * 39, 24 + Math.floor(i / 4) * 44, 7.5, 7.5, K.blanco, 'opacity=".8"')).join('');
  return g(x, y, s, trazoBrocha(VERDE_OSC, 60) + trazoBrocha(VERDE, 54)
    + [[20, 26, 96], [44, 58, 80], [24, 88, 88], [50, 118, 84], [22, 148, 78], [40, 178, 90], [26, 210, 74]].map(([x, y, l], i) => `<path d="M${x} ${y} q${l / 2} -9 ${l} -5" fill="none" stroke="${i % 3 === 1 ? VERDE_OSC : VERDE_LUZ}" stroke-width="5" stroke-linecap="round" opacity=".6"/>`).join('')
    + (trama > 0.01 ? `<clipPath id="${id}"><rect x="16" y="14" width="124" height="208" rx="16"/></clipPath><g clip-path="url(#${id})" opacity="${Math.min(1, trama).toFixed(3)}">${marcas}</g>` : ''));
};
const placa = (letra, x, y, k, r = 50) => (k > 0.01 ? g(x, y, k, elipse(0, 0, r, r, K.blanco, `stroke="${K.tinta}" stroke-width="7"`) + txt(letra, 0, r * 0.42, r * 1.25, K.tinta, centro)) : '');

const brocha = `<path d="M-9 60 Q-11 0 -7 -30 H7 Q11 0 9 60 Q0 72 -9 60Z" fill="#D8884A" stroke="${K.tinta}" stroke-width="4"/>` + rect(-19, -52, 38, 24, '#C9CBD8', `rx="4" stroke="${K.tinta}" stroke-width="4"`) + `<path d="M-19 -52 L-21 -92 Q0 -104 21 -92 L19 -52Z" fill="${VERDE}" stroke="${K.tinta}" stroke-width="4"/>`;

/** Lata abierta de 230 × 250 con el mismo verde arriba; la receta va en formas distintas. */
const lata = (letra) => {
  const f = letra === 'A' ? (x, c) => elipse(x, 186, 25, 25, c, `stroke="${K.tinta}" stroke-width="5"`) : (x, c) => rect(x - 21, 165, 42, 42, c, `rx="4" stroke="${K.tinta}" stroke-width="5" transform="rotate(45 ${x} 186)"`);
  return `<path d="M-115 24 V226 Q0 268 115 226 V24Z" fill="#C3C8D6" stroke="${K.tinta}" stroke-width="6"/><path d="M-115 60 V214 Q0 256 115 214 V60 Q0 100 -115 60Z" fill="${K.blanco}" stroke="${K.tinta}" stroke-width="5"/>`
    + elipse(0, 24, 115, 32, '#E4E7EF', `stroke="${K.tinta}" stroke-width="6"`) + elipse(0, 26, 98, 23, VERDE, `stroke="${VERDE_OSC}" stroke-width="4"`) + elipse(-26, 20, 34, 6, VERDE_LUZ)
    + txt(`MEZCLA ${letra}`, 0, 140, 38, K.tinta, centro) + f(-42, letra === 'A' ? '#F5C73D' : '#E9A92B') + txt('+', 0, 200, 40, K.tinta, centro) + f(42, letra === 'A' ? '#3F6FD8' : '#274A9E');
};
const senala = (l, meta) => ({ meta, polo: [l * 0.3, 0.9, -0.5], mano: { dir: [l * 0.55, -0.85, 0.05], pulgar: [-l * 0.8, -0.5, 0.3], cierre: 0.8, senala: 1 } });

export const PLANOS = {
  beat_01: [
    // Los dos frente a la pared recién probada.
    { en: 'inicio', svg: (t) => cam(cuarto + brochazo(190, 80, 0.98) + brochazo(362, 80, 0.98)
      + actor('ella', cuerpo(ella, { guinada: 24, brazos: [caido(-1), { meta: [96, -96, 80], polo: [0.6, 0.7, -0.4], mano: { dir: [0.2, -0.9, 0.3], pulgar: [-0.6, -0.4, 0.6], cierre: 0.8 }, objeto: { svg: brocha, agarre: 'puno', plano: 'camara' } }], cabeza: { luz: 0,gira: 10, cabecea: -24, mx: 0.5, my: -0.9, ojo: parpadea(t, 0.9), boca: 'calma' } }, { x: 150, y: 1000, e: 0.8, t }))
      + actor('el', cuerpo(el, { guinada: -24, brazos: [caido(-1), caido(1)], cabeza: { luz: 0,gira: -10, cabecea: -24, mx: -0.5, my: -0.9, ojo: parpadea(t, 0.3), boca: 'calma' } }, { x: 570, y: 1000, e: 0.84, t, fase: 2 })), 1 + 0.05 * sv(t, 0, 1.2), 360, 420) },
    // Ella lo jura: para ella son el mismo.
    { en: 'jurarías', svg: (t, v) => {
      const igual = golpe(t, v.s('el') - 0.1), abre = sv(t, 0.1, 0.5);
      return cam(cuarto, 1.5, 360, 420) + brochazo(306, 150, 1) + brochazo(484, 150, 1) + placa('=', 474, 276, igual, 58)
        + actor('ella', cuerpo(ella, { guinada: 16, brazos: [caido(-1), llevar(1, caido(1), { meta: [150, -190, 80], polo: [0.5, 0.9, -0.3], mano: { dir: [0.6, -0.8, 0.1], pulgar: [-0.8, -0.5, 0.2], cierre: 0.05, abre: 0.6 } }, abre)], cabeza: { luz: 0,gira: mz(18, -4, sv(t, 0.5, 0.9)), mx: 0.1, ceja: 0.3, ojo: parpadea(t, 0.75), boca: ['calma', 'media', igual] } }, { x: 158, y: 1370, e: 1.3, t, sombra: false }));
    } },
    // Él señala: aquí hay dos. La marca es letra y trama, no otro color.
    { en: 'Un', svg: (t, v) => {
      const s = sv(t, 0.1, 0.55), a = golpe(t, v.s('puede') - 0.1), b = golpe(t, v.s('verlos') - 0.12);
      return cam(cuarto, 1.5, 360, 420) + brochazo(62, 150, 1, { letra: 'A', trama: a }) + brochazo(240, 150, 1, { letra: 'B', trama: b }) + placa('A', 141, 276, a, 50) + placa('B', 319, 276, b, 50)
        + actor('el', cuerpo(el, { guinada: -20, brazos: [llevar(-1, caido(-1), senala(-1, [-168, -225, 70]), s), caido(1)], cabeza: { luz: 0,gira: mz(-20, 2, sv(t, 0.9, 1.3)), mx: -0.1, ceja: 0.25, ojo: parpadea(t, 0.7), boca: 'sonrisa' } }, { x: 552, y: 1360, e: 1.3, t, sombra: false }));
    } },
    // Las latas le dan la razón.
    { en: 'tener', svg: (t) => {
      const la = golpe(t, 0.02, 0.3), lb = golpe(t, 0.16, 0.3), ve = sv(t, 0.2, 0.55);
      return cam(cuarto, 1.25, 360, 420)
        + cuerpo(ella, { guinada: 14, brazos: [caido(-1), caido(1)], cabeza: { luz: 0,gira: 12, cabecea: 14 * ve, mx: 0.3, my: 0.6 * ve, ceja: 0.7 * ve, ojo: mz(1, 1.25, ve), boca: ['calma', 'abierta', 0.6 * ve] } }, { x: 200, y: 1110, e: 1.05, t, sombra: false })
        + cuerpo(el, { guinada: -14, brazos: [caido(-1), caido(1)], cabeza: { luz: 0,gira: -14, cabecea: 2, mx: -0.4, ojo: parpadea(t, 0.8), boca: 'sonrisa' } }, { x: 530, y: 1130, e: 1.08, t, fase: 2, sombra: false })
        + rect(-20, 800, 760, 60, '#C98A55', `stroke="${K.tinta}" stroke-width="6"`) + rect(-20, 860, 760, 460, '#8F5C36', `stroke="${K.tinta}" stroke-width="6"`)
        + actor('latas', elipse(200, 836, 128, 15, K.tinta, 'opacity=".35"') + elipse(520, 836, 128, 15, K.tinta, 'opacity=".35"') + g(200, mz(500, 590, Math.min(1, la)), 1, lata('A'), 0, `opacity="${Math.min(1, la * 2)}"`) + g(520, mz(500, 590, Math.min(1, lb)), 1, lata('B'), 0, `opacity="${Math.min(1, lb * 2)}"`));
    } },
  ],
};
