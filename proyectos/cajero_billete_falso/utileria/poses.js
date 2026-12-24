// Poses base de brazos: hombro, codo y muñeca siempre legibles.
// Un brazo se describe por HACIA DÓNDE van sus huesos en la pantalla (x derecha, y abajo, z hacia la cámara), no por dónde
// debe acabar la mano. Así nunca se pliega ni se escorza para llegar a un objeto: `colocar` mueve a la persona entera hasta
// que su mano queda en el punto que se necesita.
//   { sup, ante, mano: { dir, pulgar, cierre, abre, senala }, objeto }     sup = hombro→codo · ante = codo→muñeca
// `l` = lado del brazo: −1 el de la izquierda de la pantalla cuando mira a cámara, +1 el de la derecha.
import { resolver, proyecta, suma, unit, punto, mezclar } from '@libreria/personajes2d/esqueleto.js';
import { respira } from '@libreria/personajes2d/index.js';
import { soloEn } from './manos.js';

/** Mano en pinza alrededor de algo que se dibuja después (luego `pulgarEncima`). */
export const VACIA = { svg: '', capa: 'atras' };
const EJES = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const tronco = (persona, p) => resolver({ guinada: p.guinada, incl: (p.incl || 0) + (persona.ficha.encorva || 0), ladeo: p.ladeo, torsion: p.torsion }, persona.huesos);

/** Pone dos brazos descritos en pantalla sobre una postura. Devuelve una pose normal para `cuerpo`. */
export function armar(persona, postura, izq, der) {
  const H = persona.huesos, { T } = tronco(persona, postura), alPecho = (v) => EJES.map((e) => punto(v, T(e)));
  const brazos = [izq, der].map((b, i) => {
    const l = i ? 1 : -1, sup = unit(alPecho(b.sup)), ante = unit(alPecho(b.ante)), hombro = [l * H.hombroX, H.hombroY, 0], m = b.mano || {};
    return { meta: suma(suma(hombro, sup, H.brazo), ante, H.antebrazo), polo: sup,
      mano: { ...m, dir: alPecho(m.dir || b.ante), pulgar: alPecho(m.pulgar || [0, -1, 0.3]) }, ...(b.objeto ? { objeto: { agarre: 'pinza', plano: 'camara', ...b.objeto } } : {}) };
  });
  return { ...postura, brazos };
}
/** Paso de una pose de brazo a otra: giran los huesos, nunca cambia su largo. */
export const pasar = (a, b, p) => ({ ...mezclar({ sup: a.sup, ante: a.ante, mano: a.mano }, { sup: b.sup, ante: b.ante, mano: b.mano }, p), objeto: b.objeto === null ? undefined : b.objeto || a.objeto });

/** Punto de la pantalla donde agarra la mano `l` (también 'puno', 'indice', 'muneca' o 'codo') de una persona dibujada con `cuerpo(persona, pose, c)`. */
export function manoEn(persona, pose, c, l, cual = 'agarre') {
  const a = resolver({ ...pose, incl: (pose.incl || 0) + (persona.ficha.encorva || 0) }, persona.huesos), b = a.brazos[l < 0 ? 0 : 1], M = persona.ficha.mano;
  const mano = { agarre: [47, 4, 9], puno: [33, 0, 13], indice: [56, 12.5, 1] }[cual], [x, y] = proyecta(mano ? suma(suma(suma(b.muneca, b.dir, mano[0] * M), b.pulgar, mano[1] * M), b.palma, mano[2] * M) : b[cual]);
  return [c.x + x * c.e, c.y + (y - a.suelo) * c.e];
}
/** Mueve a la persona (no a su brazo) para que la mano `l` agarre justo en (X, Y). */
export function colocar(persona, pose, c, l, X, Y, cual = 'agarre') { const [x, y] = manoEn(persona, pose, c, l, cual); return { ...c, x: c.x + X - x, y: c.y + Y - y }; }

const estado = (persona, pose, l) => { const a = resolver({ ...pose, incl: (pose.incl || 0) + (persona.ficha.encorva || 0) }, persona.huesos); return { a, b: a.brazos[l < 0 ? 0 : 1] }; };
/** Solo el pulgar de la mano `l`, para dibujarlo encima de un papel que ya se pintó (la mano va con `VACIA` en `objeto`). */
export function pulgarEncima(persona, pose, c, l) {
  const { a, b } = estado(persona, pose, l);
  if (b.palma[2] < 0) return ''; // con el dorso a cámara el pulgar queda detrás del papel
  return `<g transform="translate(${c.x.toFixed(1)} ${(c.y - a.suelo * c.e).toFixed(1)}) scale(${c.e})">${persona.antebrazo({ ...b, objeto: { svg: '', capa: 'delante' }, deCuerpo: true })}</g>`;
}
/** Dibuja otra vez solo el antebrazo y la mano `l`, por delante de lo ya pintado (mostrador, bandeja, billetes). `desde` 0 = codo, 1 = muñeca, más de 1 = solo los dedos, sin puño de la manga. */
export function brazoEncima(id, persona, pose, c, l, { desde = 0, radio = 27, dedos = 60 } = {}) {
  const { a, b } = estado(persona, pose, l), fin = suma(b.muneca, b.dir, dedos), pts = [];
  for (let i = 0; i <= 14 && desde <= 1; i += 1) { const k = desde + (1 - desde) * i / 14; pts.push(suma(b.codo, suma(b.muneca, b.codo, -1), k)); }
  for (let i = 0; i <= 8; i += 1) pts.push(suma(b.muneca, suma(fin, b.muneca, -1), Math.max(0, desde - 1) + (1 - Math.max(0, desde - 1)) * i / 8));
  return soloEn(id, pts.map((p) => { const [x, y, s] = proyecta(p); return [(c.x + x * c.e).toFixed(1), (c.y + (y - a.suelo) * c.e).toFixed(1), (radio * s * c.e).toFixed(1)]; }), `<g transform="translate(${c.x.toFixed(1)} ${(c.y - a.suelo * c.e).toFixed(1)}) scale(${c.e})">${persona.antebrazo({ ...b, deCuerpo: true })}</g>`);
}
/** Dibuja `svg` (corbata, credencial…) solo por encima del borde de los dos brazos: queda detrás de unos brazos cruzados. */
export function trasBrazos(id, persona, pose, c, svg, ancho = 70) {
  const a = resolver({ ...pose, incl: (pose.incl || 0) + (persona.ficha.encorva || 0) }, persona.huesos), W = persona.ficha.grosor, discos = [];
  for (const b of a.brazos) for (let i = 0; i <= 40; i += 1) { const k = i / 40, [x, y, s] = proyecta(suma(b.codo, suma(b.muneca, b.codo, -1), k)); discos.push([x, y, ((21.5 - 4 * k) * W + 5) * s]); }
  const borde = [];
  for (let x = -ancho; x <= ancho; x += 4) { let y = 0; for (const [u, v, r] of discos) if (Math.abs(x - u) < r) y = Math.min(y, v - Math.sqrt(r * r - (x - u) ** 2)); borde.push(`${(c.x + x * c.e).toFixed(1)} ${(c.y + (y - a.suelo) * c.e).toFixed(1)}`); }
  return `<clipPath id="${id}"><path d="M ${(c.x - ancho * c.e).toFixed(1)} -200 L ${borde.join(' L ')} L ${(c.x + ancho * c.e).toFixed(1)} -200 Z"/></clipPath><g clip-path="url(#${id})">${svg}</g>`;
}

/** Pose viva: arma los dos brazos y añade la respiración, para poder medir y colocar la mano ya con ella. */
export const pose = (persona, postura, izq, der, t = 0, fase = 0) => respira(armar(persona, postura, izq, der), t, fase);
/** Cuello y corbata sobre el cuerpo, girados con él. `svg` se dibuja con la cadera en (0, 0). */
export function enPecho(persona, p, c, svg) {
  const a = resolver({ ...p, incl: (p.incl || 0) + (persona.ficha.encorva || 0) }, persona.huesos), g = (p.guinada || 0) * Math.PI / 180;
  return `<g transform="translate(${(c.x + Math.sin(g) * 34 * c.e).toFixed(1)} ${(c.y - a.suelo * c.e).toFixed(1)}) scale(${(c.e * Math.cos(g)).toFixed(3)} ${c.e})">${svg}</g>`;
}

/* ---------------------------------------------------------------- poses base */

/** Reposo: el brazo cuelga con el codo un poco doblado; dedos juntos y relajados. `guinada` = la del cuerpo. */
export const reposo = (l, guinada = 0) => {
  const a = guinada * Math.PI / 180, gira = ([x, y, z]) => [x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a)];
  return { sup: gira([l * 0.2, 1, -0.06]), ante: gira([l * 0.04, 1, 0.2]), mano: { dir: gira([-l * 0.03, 1, 0.16]), pulgar: gira([-l * 0.55, 0.1, 0.85]), cierre: 0.16, abre: 0 } };
};
/** Sostiene un papel con una mano, a un lado del pecho: el antebrazo sube hacia fuera y se ve entero. */
export const muestra = (l, svg) => ({ sup: [l * 0.32, 0.92, 0.12], ante: [l * 0.68, -0.66, 0.3], mano: { dir: [l * 0.3, -0.92, 0.2], pulgar: [-l, -0.25, 0.25], cierre: 0.2, abre: 0.1 }, objeto: svg ? { svg } : undefined });
/** Sostiene un papel ancho ante el pecho, una mano en cada borde (l = −1 y l = +1). Codos junto al cuerpo, antebrazos hacia fuera. */
export const porLosBordes = (l) => ({ sup: [l * 0.1, 0.95, 0.2], ante: [l * 0.35, -0.24, 0.45], mano: { dir: [l * 0.08, -0.54, 0.62], pulgar: [-l, -0.15, 0.2], cierre: 0.2, abre: 0.1 }, objeto: VACIA });
/** Pinza vacía o papel pequeño delante de un costado del pecho, a la altura de los ojos que miran hacia abajo. */
export const pinza = (l) => ({ sup: [l * 0.2, 0.95, 0.12], ante: [l * 0.62, -0.42, 0.42], mano: { dir: [l * 0.42, -0.8, 0.25], pulgar: [-l, -0.3, 0.3], cierre: 0.2, abre: 0.1 }, objeto: { svg: '' } });
/** Sostiene un papel delante del pecho con una sola mano. */
export const alPecho = (l, svg) => ({ sup: [l * 0.5, 0.8, 0.32], ante: [-l * 0.74, -0.22, 0.42], mano: { dir: [-l * 0.5, -0.62, 0.32], pulgar: [-l * 0.7, -0.5, 0.35], cierre: 0.2, abre: 0.1 }, objeto: svg ? { svg } : undefined });
/** Tiende un papel a otra persona. `s` = hacia dónde (−1 izquierda, 1 derecha). */
export const tiende = (s, svg) => ({ sup: [s * 0.32, 0.92, 0.12], ante: [s * 0.95, -0.22, 0.24], mano: { dir: [s, -0.12, 0.12], pulgar: [0, -1, 0.35], cierre: 0.2, abre: 0.1 }, objeto: svg ? { svg } : undefined });
/** Recibe con la palma hacia arriba. */
export const recibe = (s) => ({ sup: [s * 0.4, 0.9, 0.12], ante: [s * 0.95, 0.02, 0.24], mano: { dir: [s, -0.08, 0.2], pulgar: [s * 0.1, -0.5, 0.86], cierre: 0.12, abre: 0.1 } });
/** Empuja o arrastra algo sobre una mesa: el antebrazo baja hacia delante y la mano queda sobre el borde. */
export const empuja = (l) => ({ sup: [l * 0.5, 0.82, 0.1], ante: [l * 0.35, 0.62, 0.5], mano: { dir: [l * 0.35, 0.75, 0.45], pulgar: [-l, 0.2, 0.3], cierre: 0.2, abre: 0.1 } });
/** Brazos cruzados: el de l = −1 pasa por delante con la mano sobre el bíceps contrario; la mano del otro queda metida debajo. */
export const cruza = (l) => (l < 0
  ? { sup: [-0.04, 0.9, 0.42], ante: [0.95, -0.12, 0.2], mano: { dir: [1, -0.22, 0.02], pulgar: [0, -1, 0.05], cierre: 0.14, abre: 0 } }
  : { sup: [0.24, 0.92, 0.24], ante: [-0.96, -0.13, 0.04], mano: { dir: [-1, 0.16, -0.08], pulgar: [0, -1, 0.05], cierre: 0.5, abre: 0 } });
/** Tiende o recibe a corta distancia: el antebrazo viene un poco hacia la cámara. */
export const tiendeCerca = (s, svg) => ({ sup: [s * 0.15, 0.95, 0.18], ante: [s * 0.74, -0.2, 0.55], mano: { dir: [s * 0.9, -0.12, 0.3], pulgar: [0, -1, 0.35], cierre: 0.2, abre: 0.1 }, objeto: svg ? { svg } : undefined });
/** Mano abierta tendida para despedirse o saludar. */
export const manoAbierta = (s) => ({ ...tiendeCerca(s), mano: { dir: [s, -0.05, 0.35], pulgar: [s * 0.25, -1, 0.2], cierre: 0.03, abre: 0.12 } });
/** Papel cerca de la cara, para mirarlo con calma. */
export const cerca = (l, svg) => ({ sup: [l * 0.2, 0.95, 0.1], ante: [l * 0.34, -0.5, 0.5], mano: { dir: [l * 0.12, -0.85, 0.3], pulgar: [-l, -0.25, 0.25], cierre: 0.2, abre: 0.1 }, objeto: svg ? { svg } : undefined });
/** Se ajusta los lentes: codo alto por delante y los dedos en la patilla. */
export const ajustaLentes = (l) => ({ sup: [l * 0.73, -0.3, 0.56], ante: [-l * 0.44, -0.64, -0.5], mano: { dir: [-l * 0.5, -0.76, -0.2], pulgar: [-l * 0.7, 0.4, 0.6], cierre: 0.2, abre: 0.05 }, objeto: { svg: '' } });
/** Levanta un papel por encima de la cabeza, hacia la luz. */
export const alto = (l) => ({ sup: [l * 0.6, -0.78, 0.15], ante: [l * 0.14, -0.98, 0.1], mano: { dir: [l * 0.04, -1, 0.1], pulgar: [-l, -0.1, 0.3], cierre: 0.2, abre: 0.1 }, objeto: VACIA });
/** Baja las dos manos para sacar algo de una ranura a la altura de la cintura. */
export const saca = (l) => ({ sup: [l * 0.26, 0.93, 0.2], ante: [l * 0.02, 0.62, 0.55], mano: { dir: [-l * 0.22, 0.75, 0.5], pulgar: [-l, 0.1, 0.35], cierre: 0.3, abre: 0 } });
/** Puño alrededor de un barrote vertical. `barra` es su svg, centrado en el puño. */
export const agarraBarra = (l, barra) => ({ sup: [l * 0.35, 0.9, 0.25], ante: [l * 0.05, -0.6, 0.6], mano: { dir: [-l * 0.35, -0.6, 0.55], pulgar: [0.1 * l, -0.7, -0.6], cierre: 0.8, abre: 0 }, objeto: { svg: barra, agarre: 'puno' } });
/** Lleva una bolsa colgando de la mano, por delante. */
export const lleva = (s, svg) => ({ sup: [s * 0.3, 0.93, 0.12], ante: [s * 0.8, 0.02, 0.5], mano: { dir: [s * 0.85, 0.2, 0.4], pulgar: [0, -1, 0.35], cierre: 0.7, abre: 0 }, objeto: { svg, agarre: 'puno' } });
/** Apoya la mano sobre una mesa que tiene delante. */
export const apoya = (l) => ({ sup: [l * 0.42, 0.88, 0.2], ante: [-l * 0.25, 0.62, 0.55], mano: { dir: [-l * 0.45, 0.62, 0.5], pulgar: [-l * 0.8, -0.2, 0.4], cierre: 0.12, abre: 0.05 } });
/** Celular en la oreja: codo alto hacia fuera y la mano junto a la cara. */
export const alOido = (l, svg) => ({ sup: [l * 0.72, 0.5, 0.3], ante: [-l * 0.48, -0.87, 0.05], mano: { dir: [-l * 0.22, -0.95, 0.1], pulgar: [-l * 0.3, -0.3, 0.8], cierre: 0.6, abre: 0 }, objeto: { svg, agarre: 'puno' } });
/** Puño de alegría contenida, delante del pecho. */
export const celebra = (l) => ({ sup: [l * 0.3, 0.92, 0.2], ante: [-l * 0.5, -0.58, 0.55], mano: { dir: [-l * 0.35, -0.72, 0.45], pulgar: [-l * 0.8, -0.3, 0.5], cierre: 0.95, abre: 0 } });
/** Señala con el índice hacia el lado `s`. */
export const senala = (s, sube = 0.25, z = 0.2) => ({ sup: [s * 0.24, 0.93, 0.12], ante: [s * 0.95, -sube, z], mano: { dir: [s, -sube, z * 0.6], pulgar: [0, -1, 0.35], cierre: 0.8, abre: 0, senala: 1 } });

/* ---------------------------------------------------------------- medida */

const G = 180 / Math.PI, angulo = (a, b) => Math.acos(Math.max(-1, Math.min(1, punto(unit(a), unit(b))))) * G;
/** Mide los dos brazos de una pose: ángulo interior del codo, parte visible del antebrazo (0..1), giro de la muñeca y si la mano trabaja. */
export function medirBrazos(persona, pose) {
  const a = resolver({ ...pose, incl: (pose.incl || 0) + (persona.ficha.encorva || 0) }, persona.huesos);
  return a.brazos.map((b) => {
    const ante = suma(b.muneca, b.codo, -1), sup = suma(b.codo, b.hombro, -1), [x0, y0] = proyecta(b.codo), [x1, y1] = proyecta(b.muneca);
    return { lado: b.lado, codo: 180 - angulo(sup, ante), antebrazo: Math.hypot(x1 - x0, y1 - y0) / persona.huesos.antebrazo, muneca: angulo(ante, b.dir), trabaja: !!b.objeto || b.muneca[1] < -70 };
  });
}
/** Límites de una pose legible. Son una ayuda: manda lo que se ve. */
export const fallosBrazo = (m) => [m.trabaja && (m.codo < 60 || m.codo > 165) && `codo ${m.codo.toFixed(0)}°`, m.trabaja && m.antebrazo < 0.65 && `antebrazo ${(m.antebrazo * 100).toFixed(0)} %`, m.muneca > 35 && `muñeca ${m.muneca.toFixed(0)}°`].filter(Boolean);
/** Persona de espaldas que sale del cuadro: marca su cabeza como el actor `nombre`, igual que `primerPlano` marca la cara. No cambia el dibujo. */
export function actorCabeza(nombre, svg) {
  const m = [...svg.matchAll(/<g (?=transform="translate\([^"]*\) rotate\([^"]*\) scale\([\d.]+ [\d.]+\)")/g)].at(-1);
  if (!m) throw new Error(`actorCabeza: no encuentro la cabeza de ${nombre}`);
  return `${svg.slice(0, m.index)}<g data-vc-actor="${nombre}" ${svg.slice(m.index + 3)}`;
}
