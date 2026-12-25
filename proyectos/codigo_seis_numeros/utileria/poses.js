// Elenco (fichas de la librería) y poses del video. La misma ficha se usa en cuerpo, primer plano, manos y foto de perfil.
import { crear, caido, llevar, movil, amenaza } from '@libreria/personajes2d/index.js';

const CANAS = { pelo: '#D9DCE6', peloLuz: '#FFFFFF', ceja: '#A9AEC0' };
export const tu = crear({ base: 'mujer', peinado: 'mono', lentes: true, arrugas: true, barriga: 0.25, colores: { ...CANAS, ropa: '#F5BE45', ropaOsc: '#C98A1E', puno: '#E0A733' } });
export const hermana = crear({ base: 'mujer', peinado: 'rizado', arrugas: true, barriga: 0.35, colores: { ...CANAS, ropa: '#3FD08A', ropaOsc: '#1F9A60', puno: '#2FB576' } });
export const hijo = crear({ base: 'hombre', peinado: 'corto', lentes: false, colores: { ropa: '#3446E8', ropaOsc: '#1E2A9C', puno: '#2A39C4' } });
export const ladron = crear('encapuchado');

/** Brazo doblado con algo agarrado a la altura del pecho. */
export const enMano = (l, svg = movil(), { x = 74, y = -142, z = 95, rot = 0 } = {}) => ({
  meta: [l * x, y, z], polo: [l, 0.7, -0.1],
  mano: { dir: [-0.25 * l, -1, 0.15], pulgar: [-l, 0, 0.4], cierre: 0.5, abre: 0.1 },
  objeto: { svg, agarre: 'pinza', plano: 'camara', rot },
});
/** Sube el celular desde la cadera hasta el pecho. */
export const subeCelular = (l, p) => ({ ...llevar(l, caido(l), enMano(l), p), objeto: enMano(l).objeto });
/** Dos brazos, en el orden de la librería: [lado −1, lado +1]. */
export const brazos = (izq, der) => ({ brazos: [izq || caido(-1), der || caido(1)] });

export const GESTO = {
  sonrie: { ceja: 0.2, boca: 'sonrisa' },
  tranquila: { ceja: 0.3, boca: 'media' },
  firme: { ceja: -0.7, boca: 'seria', parpado: 0.2 },
  pena: { ceja: 1, boca: 'seria', cabecea: 10 },
  susto: { ceja: 1, boca: 'abierta', ojo: 1.25, sudor: true },
  malo: amenaza(true),
  molesto: { ceja: -1, boca: 'dientes', ojo: 1 },
};
