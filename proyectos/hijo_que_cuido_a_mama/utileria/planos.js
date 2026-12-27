// Tomas con personajes: beats 01 a 05 (en planos_b01_b05.js), mesa (09) y pregunta (11).
import { actor, caido, calido, respira, sentar, crear, primerPlano } from '@libreria/personajes2d/index.js';
import { escenario } from '@libreria/escenarios2d/index.js';
import { CREMA, HIJOS, LAMPARA, andresCano, sillaFrente } from './montaje.js';
import { PLANOS_01_05 } from './planos_b01_b05.js';

const DESPUES = { ...HIJOS, andres: andresCano };
const ORDEN = ['andres', 'rosa', 'luis', 'marta']; // de izquierda a derecha; la silla de mamá va en medio
const COCINA = { lugar: 'cocina', suelo: { tipo: 'cuarto', pared: CREMA, piso: '#C9A577', ventana: { x: 0, cortina: '#F1C46A' } } };
const MADERA = '#A9683A';

// ---- Beat 09: los cuatro sentados y la silla vacía ----
const TABLERO = 384; // altura de las muñecas sobre el piso (unidades de persona): la palma descansa en el tablero de 78 cm
/** Antebrazo recostado en la mesa, palma abajo, con la mano hacia el centro del cuerpo. */
const recostado = (l, y) => ({ meta: [l * 48, y, 150], polo: [l, 0.7, -0.2], mano: { dir: [-l, 0, 0.3], pulgar: [0, 0, -1], cierre: 0.12, abre: 0.25 } });
function sentado(nombre, x, t, i) {
  const p = DESPUES[nombre], hacia = x < 0 ? 1 : -1, con = (y) => sentar({ guinada: 22 * hacia, brazos: [recostado(-1, y), recostado(1, y)], cabeza: { gira: 12 * hacia, cabecea: 4, ceja: 0.6, boca: 'seria' } }), sube = nombre === 'marta' ? 0.08 : 0; // Marta, en su silla un poco más alta
  const cadera = -Number(p.dibuja(con(-180)).match(/translate\(0 (-?[\d.]+)\)/)[1]);
  return { svg: actor(nombre, p.dibuja(respira(con(cadera - TABLERO + sube * 471), t, i))), x, z: 3.6, sube };
}
function mesaFamiliar(t) {
  const xs = [-1.02, -0.51, 0.51, 1.02], cam = { alto: 1.45, horizonte: 575, foco: 1010 };
  // Sombra bajo el tablero: entre las personas y la mesa
  const sombra = `<rect x="${-1.2 * 471}" y="${-0.74 * 471}" width="${2.4 * 471}" height="${0.74 * 471}" fill="#1B120D" opacity=".78"/>`;
  return escenario({ ...COCINA, camara: cam,
    cosas: [{ tipo: 'reloj', x: -1.2, z: 4.55 }, LAMPARA, { tipo: 'mesa', x: 0, z: 3.5, ancho: 246, color: MADERA }],
    personas: [...xs.map((x) => ({ svg: sillaFrente(MADERA), x, z: 3.75 })), { svg: calido(0, -330, 330, 0.9), x: 0, z: 3.7 }, { svg: actor('silla', `<g transform="scale(1.12)">${sillaFrente('#35C2BA')}</g>`), x: 0, z: 3.62 }, ...ORDEN.map((n, i) => sentado(n, xs[i], t, i)), { svg: sombra, x: 0, z: 3.55 }] }, 0);
}

// ---- Beat 11: la pregunta ----
const SERIO = { gira: 0, cabecea: 0, ceja: 0, boca: 'seria' };
// La viñeta del estilo oscurece a quien está en los extremos. Este degradado, con su misma forma, baja el centro
// al nivel de los lados para que los cuatro hermanos reciban la misma luz.
const LUZ_PAREJA = '<defs><radialGradient id="luz_pareja" cx="50%" cy="44%" r="75%"><stop offset=".525" stop-color="#05060C" stop-opacity=".155"/><stop offset=".575" stop-color="#05060C" stop-opacity=".08"/><stop offset=".62" stop-color="#05060C" stop-opacity="0"/></radialGradient></defs><rect width="720" height="1280" fill="url(#luz_pareja)" data-vc-ambiente="luz"/>';
function pregunta(t) {
  const xs = [-0.92, -0.46, 0.46, 0.92];
  return `<g style="filter:brightness(1.08)">` + escenario({ ...COCINA, suelo: { ...COCINA.suelo, alfombra: '#8FB0A8' }, camara: { alto: 1.45, horizonte: 435, foco: 1080 }, cosas: [LAMPARA],
    personas: [{ svg: actor('silla', sillaFrente()), x: 0, z: 3.6 },
      ...ORDEN.map((n, i) => ({ svg: actor(n, DESPUES[n].dibuja(respira({ guinada: 0, brazos: [caido(-1), caido(1)], cabeza: SERIO }, t, 0))), x: xs[i], z: 3.6 }))] }, 0) + LUZ_PAREJA + '</g>';
}

const VACIO = [{ en: 'inicio', svg: () => '<rect width="720" height="1280" fill="#0C0C10"/>' }]; // partes aún sin dibujar
export const PLANOS = {
  ...Object.fromEntries(Array.from({ length: 21 }, (_, i) => [`beat_${String(i + 1).padStart(2, '0')}`, VACIO])),
  ...PLANOS_01_05,
  beat_09: [{ en: 'cuatro', svg: (t) => mesaFamiliar(t) }],
  beat_11: [{ en: 'dejarías', svg: () => PRUEBA() }],
};

const PRUEBA = () => '<rect width="720" height="1280" fill="#DDD"/>' + [['rosa', ['largo', 'coleta', 'mono', 'raya_lado']], ['marta', ['rizado', 'mono', 'coletas', 'ondulado']], ['andres', ['corto', 'fade', 'rapado', 'raya_lado']], ['andresCano', ['corto', 'fade', 'rapado', 'despeinado']]].map(([n, ps], f) => ps.map((peinado, c) => primerPlano(crear({ ...(n === 'andresCano' ? andresCano : HIJOS[n]).ficha, peinado }), { gira: 0, boca: 'seria' }, { x: 95 + c * 177, y: 110 + f * 215, e: 0.62 })).join('')).join('');
