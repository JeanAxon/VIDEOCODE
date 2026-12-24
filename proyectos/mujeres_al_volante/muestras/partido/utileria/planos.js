// Gancho en «Cuadro partido»: él en naranja, ella en verde azulado. La línea avanza sobre quien va perdiendo.
import {
  crear, mezclar, g, mz, sv, golpe, parpadea, actor, cuerpo, primerPlano as busto, rect, txt, centro, K, lin, caido, llevar, cruzados,
} from '@libreria/personajes2d/index.js';
import { escenario } from '@libreria/escenarios2d/index.js';

const TINTA = '#120C14';
const EL = { fondo: '#F26A21', osc: '#B93E10', luz: '#FFB054' };
const ELLA = { fondo: '#0E7C86', osc: '#07474F', luz: '#4CC7C0' };

const el = crear({ base: 'hombre', nombre: 'el', lentes: false, ojos: 0.78, nariz: 1.25, hombros: 1.1, cabeza: 0.76, mejillas: '#E2553A', prenda: 'camiseta',
  colores: { piel: '#D99A6C', pielOsc: '#A5623C', pielMed: '#CC8B5E', pielLuz: '#EBB386', pelo: '#1B1214', peloLuz: '#5A3A34', ceja: '#1B1214', ropa: '#F6EBDD', ropaOsc: '#D9B999', puno: '#E8D3BC', pantalon: '#2B2230', pantalonOsc: '#1A131D', zapato: '#4A2A20', zapatoOsc: '#2D1812', suela: '#1A0F0C' } });
const ella = crear({ base: 'mujer', nombre: 'ella', ojos: 0.86, cabeza: 0.76, peinado: 'largo', prenda: 'vestido',
  colores: { piel: '#B9764E', pielOsc: '#824A30', pielMed: '#AB6A44', pielLuz: '#D2946A', pelo: '#24121A', peloLuz: '#6E3346', labio: '#A3213A', ropa: '#C2214B', ropaOsc: '#80122F', puno: '#A41A3E', pantalon: '#B9764E', pantalonOsc: '#824A30', zapato: '#1D1420', zapatoOsc: '#100A12', suela: '#0A060B' } });

/* Trama de puntos de imprenta: da el aire de viñeta y rompe el color liso. */
const DEFS = `<defs>${[['El', EL], ['Ella', ELLA]].map(([n, c]) => `<pattern id="mvP${n}" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><circle cx="10" cy="10" r="6.2" fill="${c.osc}"/></pattern>`).join('')}
<linearGradient id="mvBaja" x1="0" y1="0" x2="0" y2="1"><stop offset=".25" stop-color="#000"/><stop offset=".8" stop-color="#fff"/></linearGradient><mask id="mvMasc"><rect x="-60" y="-60" width="840" height="1400" fill="url(#mvBaja)"/></mask><linearGradient id="mvTinte"><stop offset=".3" stop-color="${EL.fondo}"/><stop offset=".7" stop-color="${ELLA.fondo}"/></linearGradient></defs>`;
const fondo = (n, c, x, y) => rect(-60, -60, 840, 1400, c.fondo)
  + Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * 6.283; return `<path d="M ${x} ${y} L ${x + Math.cos(a) * 1500} ${y + Math.sin(a) * 1500} L ${x + Math.cos(a + 0.2) * 1500} ${y + Math.sin(a + 0.2) * 1500} Z" fill="${c.luz}" opacity=".32"/>`; }).join('')
  + `<g mask="url(#mvMasc)">${rect(-60, -60, 840, 1400, `url(#mvP${n})`)}</g>`;

/** Primer plano cuya ropa llega siempre al borde de abajo. */
function primerPlano(quien, gesto, op) {
  const { x, y, e } = op, w = 0.37 * e * (0.9 + 0.1 * (quien.ficha.hombros || 1)), y0 = y + 116 * e + 700 * w, C = quien.colores;
  return busto(quien, gesto, op) + rect(x - 320 * w, y0, 640 * w, 1400, C.ropa) + rect(x - 320 * w, y0, 190 * w, 1400, C.ropaOsc) + `<path d="M ${x - 320 * w} ${y0} v 1400 M ${x + 320 * w} ${y0} v 1400" ${lin}/>`;
}

/** Dos viñetas separadas por una línea inclinada: `x` = dónde cruza a media altura. */
function partido(x, izq, der, inclina = 70) {
  const a = x + inclina, b = x - inclina;
  return `${DEFS}<clipPath id="mvI"><path d="M -60 -60 H ${a} L ${b} 1340 H -60 Z"/></clipPath><clipPath id="mvD"><path d="M 800 -60 H ${a} L ${b} 1340 H 800 Z"/></clipPath>`
    + `<g clip-path="url(#mvI)">${izq}</g><g clip-path="url(#mvD)">${der}</g>`
    + `<path d="M ${a} -60 L ${b} 1340" stroke="${TINTA}" stroke-width="22"/><path d="M ${a} -60 L ${b} 1340" stroke="${K.blanco}" stroke-width="8"/>`;
}

/* Llaves sin marca. El origen es el aro: cuelgan de ahí. */
const llave = (rot, color, osc) => g(0, 16, 1, `<path d="M -7 34 H 7 V 108 L 0 116 L -7 108 Z" fill="${color}" ${lin}/><path d="M 7 62 H 17 V 72 H 7 M 7 82 H 14 V 92 H 7" fill="${color}" ${lin}/><rect x="-21" y="-6" width="42" height="46" rx="15" fill="${osc}" ${lin}/><circle cy="7" r="6" fill="${TINTA}"/>`, rot);
const llaves = (vaiven = 0) => `<g transform="rotate(${vaiven.toFixed(2)})">${llave(20, '#D9DEE8', '#F5BE45')}${llave(-14, '#EEF1F6', '#2A2430')}<circle r="21" fill="none" stroke="${TINTA}" stroke-width="13"/><circle r="21" fill="none" stroke="#EEF1F6" stroke-width="6"/></g>`;

/** Puño de él con las llaves colgando; el aro queda en (x, y). */
function punoLlaves(x, y, e, t, codo = [-150, 120, 20]) {
  const q = { lado: 1, codo, muneca: [0, 0, 0], dir: [0.9, -0.25, 0.25], pulgar: [-0.1, -0.8, 0.6], cierre: 0.75, abre: 0.05, objeto: { svg: '', agarre: 'pinza' } };
  const [a, b] = el.punto(q, 'agarre'), cx = x - a * e, cy = y - b * e;
  const brazo = (capa) => g(cx, cy, e, el.antebrazo({ ...q, objeto: { svg: '', capa } }));
  return brazo('atras') + actor('llaves', g(x, y + 12 * e, e * 1.02, llaves(Math.sin(t * 5.2) * 11 * Math.exp(-t * 0.35)))) + brazo('delante');
}

/* Brazos cruzados a la medida de ella: las manos quedan sobre los brazos y no asoman por los lados. */
const cruza = [{ ...cruzados[0], meta: [22, -138, 84] }, { ...cruzados[1], meta: [-14, -158, 74] }];

const marcador = (x, n, rotulo, p, color) => g(x, 128, p, txt(n, 0, 34, 150, K.blanco, `${centro} stroke="${TINTA}" stroke-width="16" paint-order="stroke" stroke-linejoin="round"`) + g(0, 84, 1, rect(-112, -30, 224, 52, TINTA, 'rx="8"') + txt(rotulo, 0, 9, 36, color, centro)));

/* Afuera de la fiesta: puerta iluminada, carro apagado (vidrios oscuros, sin luces). */
const calle = escenario({ hora: 'noche', cielo: { luna: false, nubes: 0, estrellas: 0.2 }, suelo: { tipo: 'calle' }, camara: { alto: 1.5, foco: 900, horizonte: 640 }, cosas: [
  { tipo: 'edificio', x: -2.6, z: 13, ancho: 5.6, plantas: 2, color: '#C9643A', semilla: 4, local: 'toldo', toldo: '#F26A21', letrero: 'FIESTA' }, { tipo: 'edificio', x: 3.6, z: 13, ancho: 5.8, plantas: 3, color: '#2C8C92', semilla: 8, ventana: 'franja', local: 'liso' }, { tipo: 'carro', x: 0.05, z: 6.6, color: '#7A2036' }] }, 0);

export const PLANOS = {
  beat_01: [
    // Cara a cara. Se entiende sin sonido: él tomó dos, ella ninguna, y las llaves las tiene él.
    { en: 'inicio', svg: (t) => {
      const s = golpe(t, 0.02, 0.3), h = sv(t, 0.45, 1.0);
      const izq = fondo('El', EL, 170, 420) + primerPlano(el, { gira: 30, cabecea: mz(-4, -10, h), mx: 0.7, ojo: 0.9 * parpadea(t, 1.3), parpado: 0.35, ceja: mz(-0.1, 0.2, h), boca: ['sonrisa', 'dientes', h * 0.6] }, { x: 172, y: 480, e: 1.5, giro: mz(-3, 3, h), nombre: 'el' });
      const der = fondo('Ella', ELLA, 550, 420) + primerPlano(ella, { gira: -30, cabecea: 2, mx: -0.7, ojo: 0.85 * parpadea(t, 0.8), parpado: 0.45, ceja: mz(-0.2, -0.7, h), boca: 'seria' }, { x: 556, y: 492, e: 1.45, giro: mz(0, -4, h), nombre: 'ella' });
      return partido(mz(330, 362, s), izq, der) + marcador(165, '2', 'CERVEZAS', mz(1.2, 1, s), EL.luz) + marcador(570, '0', 'CERVEZAS', mz(1.2, 1, s), ELLA.luz) + punoLlaves(362, 690, 1.25, t);
    } },
    // «Mejor que tú»: él se echa encima y la línea la arrincona.
    { en: 'mejor', svg: (t, v) => {
      const a = golpe(t, 0, 0.34), tu = golpe(t, v.s('tú.'), 0.3);
      const izq = fondo('El', EL, 290, 430) + primerPlano(el, { gira: 24, cabecea: -8, mx: 0.75, ojo: 0.95, parpado: 0.3, ceja: mz(0.1, -0.5, tu), boca: ['dientes', 'abierta', tu * 0.8] }, { x: mz(180, 275, a) + 16 * tu, y: 420, e: mz(1.9, 2.75, a), giro: mz(0, 5, a), nombre: 'el' });
      const der = fondo('Ella', ELLA, 640, 430) + primerPlano(ella, { gira: -34, cabecea: 0, mx: -0.8, ojo: 0.8, parpado: 0.5, ceja: -0.9, boca: 'seria' }, { x: mz(560, 672, a), y: 440, e: 1.62, giro: mz(-3, 5, a), nombre: 'ella' });
      return partido(mz(362, 560, a) + 14 * tu, izq, der, 60);
    } },
    // Los dos junto al carro apagado: él alza las llaves, ella cruza los brazos.
    { en: 'Se', svg: (t) => {
      const alza = sv(t, 0.05, 0.6), b = sv(t, 0.1, 0.7);
      const arriba = { meta: [150, -215, 120], polo: [1, 0.7, -0.2], mano: { dir: [0.35, -0.9, 0.2], pulgar: [-0.5, -0.2, 0.8], cierre: 0.7 } };
      const poseEl = { guinada: 32, incl: 3, brazos: [caido(-1), { ...llevar(1, caido(1), arriba, mz(0.45, 1, alza), 10), objeto: { svg: actor('llaves', g(0, 6, 0.62, llaves(Math.sin(t * 6) * 12))), agarre: 'pinza', plano: 'camara' } }], cabeza: { gira: 14, cabecea: -6, mx: 0.6, ojo: 0.9, parpado: 0.3, ceja: 0.2, boca: 'sonrisa' } };
      const poseElla = { guinada: -14, brazos: [mezclar(caido(-1), cruza[0], b), mezclar(caido(1), cruza[1], b)], cabeza: { gira: -32, mx: -0.7, ojo: 0.9 * parpadea(t, 0.9), parpado: 0.45, ceja: -0.7, boca: 'seria' } };
      return DEFS + calle + rect(-60, -60, 840, 1400, 'url(#mvTinte)', 'opacity=".24"')
        + actor('el', cuerpo(el, poseEl, { x: 170, y: 1012, e: 1.08, t })) + actor('ella', cuerpo(ella, poseElla, { x: 566, y: 1012, e: 1.03, t, fase: 2 }));
    } },
    // Las llaves en medio: los dos las miran y nadie cede.
    { en: 'con#2', svg: (t, v) => {
      const s = golpe(t, 0, 0.3), k = sv(t, v.s('llaves'), v.s('llaves') + 0.4);
      const izq = fondo('El', EL, 120, 420) + primerPlano(el, { gira: 38, cabecea: 10, mx: 0.8, my: 0.5, ojo: 0.9, parpado: 0.35, ceja: -0.2, boca: 'sonrisa' }, { x: 118, y: 360, e: 2.05, giro: 3, nombre: 'el' });
      const der = fondo('Ella', ELLA, 600, 420) + primerPlano(ella, { gira: -38, cabecea: 10, mx: -0.8, my: 0.5, ojo: 0.95 * parpadea(t, 0.6), parpado: 0.4, ceja: -0.8, boca: 'seria' }, { x: 612, y: 375, e: 1.95, giro: -3, nombre: 'ella' });
      return partido(mz(560, 362, s), izq, der) + punoLlaves(362, mz(640, 585, k), mz(1.7, 2.05, k), t);
    } },
  ],
};
