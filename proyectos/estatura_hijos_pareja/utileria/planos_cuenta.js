// Lo que comparten las tomas de la servilleta (escenas 02 a 06): cámara desde los ojos del novio, manos sobre el papel y textos exactos.
import { MESA } from './comedor.js';

/** Textos del storyboard, en coordenadas de hoja. La mitad de arriba lleva la suma; abajo, tras el doblez, va ÷ 2. */
export const SUMA = [{ texto: 'PAPÁ', x: -0.43, y: 0.275, alto: 0.152, an: 0.675 }, { texto: '+', x: -0.048, y: 0.275, alto: 0.152, an: 0.675 }, { texto: 'MAMÁ', x: 0.072, y: 0.275, alto: 0.152, an: 0.675 }];
export const MAS13 = { texto: '+ 13', x: -0.425, y: 0.030, alto: 0.158, an: 1.0 };
export const MENOS13 = { texto: '− 13', x: 0.040, y: 0.030, alto: 0.158, an: 1.0 };
export const TACHA = { trazos: [[[-0.45, 0.054], [-0.23, 0.109], [-0.015, 0.170]], [[-0.44, 0.170], [-0.22, 0.109], [-0.015, 0.050]]], alto: 0.12 };
export const ENTRE2 = { texto: '÷ 2', x: -0.21, y: -0.245, alto: 0.21 };

/** Cámara desde los ojos del novio. Se esconden su cabeza y su cuello: si no, taparían la toma. */
export function camaraNovio(e, camara, { y = 2.22, z = -0.98, x = -0.10, mira = [-0.10, MESA + 0.06, 0.06], fov = 46, quien = 'novio' } = {}) { e[quien].cabeza.visible = e[quien].cuello.visible = false; e.luces.relleno.visible = true; e.vasos.children.slice(6).forEach((o) => { o.visible = false; }); camara([x, y, z], mira, fov); }
export const MANO_ESCRIBE = { dedos: [0.42, -0.42, 0.80], palma: [0.45, -0.85, -0.25], codo: [-1, -0.5, -0.2], estira: 1.35 };
/** La izquierda del novio plancha la esquina de abajo de la hoja. */
export const sujetaHoja = (e, x = -0.44, y = -0.40) => { const p = e.hoja.punto(x, y); return { en: [p.x + 0.06, p.y + 0.052, p.z - 0.10], dedos: [-0.42, -0.04, 0.9], palma: [0, -1, 0], pose: 'apoyada', codo: [1, -0.5, -0.2] }; };
