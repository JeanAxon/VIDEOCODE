// Manos en detalle: colocan el punto de agarre en un lugar exacto del cuadro, con la muñeca siempre recta.

/** Dibuja un antebrazo cuyo punto de agarre cae en (x, y). */
export function pon(persona, q, x, y, e) {
  const p = { muneca: [0, 0, 0], ...q }, [a, b] = persona.punto(p, 'agarre');
  return `<g transform="translate(${(x - a * e).toFixed(1)} ${(y - b * e).toFixed(1)}) scale(${e})">${persona.antebrazo(p)}</g>`;
}
/** Mano que entra de lado (s = -1 desde la izquierda, 1 desde la derecha) en pinza: pulgar delante, dedos detrás. */
export const deLado = (s, { cierre = 0.2, abre = 0.2, codoX = 150, codoY = 120, sube = 0.5 } = {}) => ({ lado: -s, codo: [s * codoX, codoY, 40], dir: [-s * 0.85, -sube, 0], pulgar: [-s * 0.1, -0.6, 0.6], cierre, abre });
/** Mano que entra desde abajo, con los dedos hacia arriba e inclinada hacia el centro. */
export const deAbajo = (s, { cierre = 0.2, abre = 0.2, codoX = 62 } = {}) => ({ lado: -s, codo: [s * codoX, 150, 30], dir: [-s * 0.5, -0.86, 0], pulgar: [s * 0.8, -0.4, 0.4], cierre, abre });
/** Envuelve un objeto con una mano: dedos detrás, objeto, pulgar delante. */
export const abraza = (persona, q, x, y, e, objeto) => pon(persona, { ...q, objeto: { svg: '', capa: 'atras' } }, x, y, e) + objeto + pon(persona, { ...q, objeto: { svg: '', capa: 'delante' } }, x, y, e);

/** Repite `svg` solo dentro de unos círculos [x, y, r]: pone una mano del cuerpo por delante de lo que agarra o toca. */
export const soloEn = (id, circulos, svg) => `<clipPath id="${id}">${circulos.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</clipPath><g clip-path="url(#${id})">${svg}</g>`;

/**
 * Brazo de cuerpo entero que lleva la mano a un punto de la pantalla. `c` = { x, y, e, piernas } con que se dibuja el cuerpo.
 * `s` = hacia dónde apuntan los dedos (-1 izquierda, 1 derecha, 0 arriba).
 */
export function haciaPantalla(c, X, Y, { z = 80, s = 1, dir, pulgar, cierre = 0.3, abre = 0.2, senala, polo, objeto } = {}) {
  const cadera = c.y - 292 * (c.piernas ?? 1) * c.e;
  return { meta: [(X - c.x) / c.e, (Y - cadera) / c.e, z], mundo: true, polo: polo || [-s * 0.3, 1, -0.4],
    mano: { dir: dir || (s ? [s, -0.1, 0.1] : [0, -1, 0.1]), pulgar: pulgar || [0, -1, 0.35], cierre, abre, ...(senala ? { senala } : {}) },
    ...(objeto ? { objeto: { agarre: 'pinza', plano: 'camara', ...objeto } } : {}) };
}
