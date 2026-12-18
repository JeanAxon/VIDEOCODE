// Props SVG propios del piloto de 10 s. 100 % deterministas y reutilizables por beat.
import { C, FUENTE, FUENTE_MONO, objeto } from '@libreria/papel2d/index.js';

/** Rejilla de puntos de fondo (da textura sin competir con el héroe). */
export function crearRejillaPuntos(padre, { color = 'rgba(20,18,31,0.10)', n = 1 } = {}) {
  const id = `rejilla-${n}`;
  const html = `<svg width="720" height="1280" viewBox="0 0 720 1280" style="display:block">
    <defs><pattern id="${id}" width="36" height="36" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="2" fill="${color}"/>
    </pattern></defs>
    <rect width="720" height="1280" fill="url(#${id})"/>
  </svg>`;
  return objeto(padre, html, 720, 1280, { sombra: 0 });
}

/** Mancha de papel irregular para dar profundidad detrás del héroe. */
export function crearManchaPapel(padre, { color = C.lila, n = 1 } = {}) {
  const html = `<svg width="620" height="520" viewBox="0 0 620 520" style="display:block;overflow:visible">
    <path d="M310 18 C455 6 596 92 602 232 C608 380 486 500 324 502 C168 504 24 414 18 262 C12 116 158 30 310 18 Z"
      fill="${color}" stroke="${C.tinta}" stroke-width="3" stroke-opacity="0.28" stroke-linejoin="round" opacity="0.92"/>
    <path d="M300 58 C414 50 540 122 544 236 C548 354 452 452 316 454 C188 456 72 382 68 258 C64 142 180 66 300 58 Z"
      fill="none" stroke="${C.tinta}" stroke-width="2" stroke-dasharray="12 10" opacity="0.22"/>
  </svg>`;
  return objeto(padre, html, 620, 520, { sombra: 0 });
}

/** Número gigante fantasma con contorno: ancla la composición editorial. */
export function crearNumeroFantasma(padre, { numero = '1', color = C.violeta } = {}) {
  const html = `<div style="font-family:${FUENTE};font-size:330px;font-weight:900;line-height:.8;
    color:transparent;-webkit-text-stroke:8px ${color};opacity:.55;letter-spacing:-8px">${numero}</div>`;
  return objeto(padre, html, 300, 300, { sombra: 0 });
}

/** Cinta de papel con texto: refuerza la idea sin tapar la zona del héroe. */
export function crearCintaPapel(padre, { texto = 'IDEA', color = C.amarillo } = {}) {
  const html = `<div style="font-family:${FUENTE_MONO};font-size:26px;font-weight:800;letter-spacing:1px;
    color:${C.tinta};background:${color};border:6px solid ${C.tinta};padding:12px 22px;white-space:nowrap;
    box-shadow:8px 8px 0 ${C.tinta}">${texto}</div>`;
  return objeto(padre, html, 360, 62, { sombra: 0 });
}

/** Flecha curva dibujada: guía la lectura del beat. */
export function crearFlechaCurva(padre, { color = C.rojo } = {}) {
  const html = `<svg width="220" height="170" viewBox="0 0 220 170" style="display:block;overflow:visible">
    <path d="M18 148 C58 62 132 32 196 54" fill="none" stroke="${color}" stroke-width="12" stroke-linecap="round"/>
    <path d="M168 24 L204 56 L164 78" fill="none" stroke="${color}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
  return objeto(padre, html, 220, 170, { sombra: 4 });
}

/** Marco de papel rasgado: encierra el foco del beat. */
export function crearMarcoRasgado(padre, { color = C.tinta } = {}) {
  const html = `<svg width="600" height="760" viewBox="0 0 600 760" style="display:block;overflow:visible">
    <path d="M22 18 L120 8 L230 16 L340 6 L458 15 L580 10 L574 130 L582 268 L572 404 L580 548 L574 690 L566 744
      L430 736 L310 746 L178 738 L44 748 L20 620 L12 478 L20 330 L10 190 Z"
      fill="none" stroke="${color}" stroke-width="8" stroke-linejoin="round" opacity="0.85"/>
  </svg>`;
  return objeto(padre, html, 600, 760, { sombra: 0 });
}
