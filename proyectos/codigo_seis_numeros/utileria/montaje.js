// Encuadres del video: celular en la mano, plano medio de una persona y panel recortado. Solo compone piezas de la librería.
import { actor, borroso, cam, cuerpo, dedo, fondoFijo, celular, g, sostiene, sv, brillo, temblor } from '@libreria/personajes2d/index.js';
import { LUGARES } from '@libreria/escenarios2d/index.js';

const LUGAR = {
  cocinaDia: { lugar: 'cocina', hora: 'dia' },
  cocinaTarde: { lugar: 'cocina', hora: 'atardecer' },
  salaDia: { lugar: 'sala', hora: 'dia' },
  salaTarde: { lugar: 'sala', hora: 'atardecer' },
  salaNoche: { lugar: 'sala', hora: 'noche' },
  cuartoNoche: { lugar: 'dormitorio', hora: 'noche' },
  oficinaDia: { lugar: 'oficina', hora: 'dia' },
};
// La lámpara colgante queda detrás de las cabezas: se quita, como pide la guía.
for (const f of Object.values(LUGAR)) f.cosas = LUGARES[f.lugar].cosas.filter((c) => c.tipo !== 'colgante');
/** Fondo con acercamiento lento; `velo` lo oscurece y `blur` lo desenfoca. */
export const fondo = (cual, t, { velo = 0.15, blur = 2 } = {}) => cam(borroso(fondoFijo(LUGAR[cual], velo), blur), 1.06 + 0.012 * t, 360, 560);

export const CEL = { x: 360, y: 610, e: 1.75 };
/** De coordenadas de la pantalla del celular a las del cuadro. */
export const enCuadro = (x, y) => [CEL.x + x * CEL.e, CEL.y + y * CEL.e];

/** Celular grande agarrado. `toques`: [{ x, y, a }] en coordenadas de pantalla; con toques, una mano sostiene y la otra pulsa. */
export function enPantalla(persona, pantalla, t, { lugar = 'cocinaDia', toques = null, sale = 99, color, sacude = 0 } = {}) {
  const dx = sacude ? temblor(t, sacude) : 0;
  const aparato = actor('celular', g(CEL.x, CEL.y, CEL.e, celular(pantalla, color)));
  let mano = '';
  if (toques) {
    let [x, y] = [toques[0].x + 40, toques[0].y + 110], pulsa = 0;
    for (const q of toques) {
      const p = sv(t, q.a - 0.34, q.a - 0.04);
      x += (q.x - x) * p; y += (q.y - y) * p;
      pulsa += sv(t, q.a - 0.08, q.a) * (1 - sv(t, q.a + 0.06, q.a + 0.2));
    }
    const fuera = sv(t, sale, sale + 0.35);
    const [cx, cy] = enCuadro(x, y);
    mano = dedo(persona, cx + 14 * (1 - pulsa) + fuera * 260, cy + 16 * (1 - pulsa) + fuera * 520);
  }
  const zoom = 1 + 0.008 * t;
  return fondo(lugar, t, { blur: 14, velo: 0.3 }) + cam(`<g transform="translate(${dx} 0)">${sostiene(persona, aparato, { x: CEL.x, y: 640, medio: 262, ...(toques ? { manos: [-1] } : {}) })}${mano}</g>`, zoom, 360, 480);
}

/** Plano medio: `alto` es la altura en pantalla de la coronilla. */
export function medio(nombre, persona, pose, t, { e = 1.5, x = 360, alto = 200, luz = 0, marca = true } = {}) {
  const y = alto + 830 * e, s = cuerpo(persona, pose, { x, y, e, t });
  return (luz ? brillo(x, alto + 330 * e, 330 * e, luz) : '') + (marca ? actor(nombre, s) : s);
}

/** Recuadro redondeado que recorta lo de dentro (coordenadas del cuadro). */
export const panel = (id, x, y, w, h, svg, borde = '#F7F5EF') => `<clipPath id="pn_${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="30"/></clipPath><g clip-path="url(#pn_${id})">${svg}</g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="30" fill="none" stroke="${borde}" stroke-width="7"/>`;
