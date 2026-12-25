// Ayudas comunes de los beats reales: decorado de noche, poses de la pareja y planos quietos.
import * as THREE from 'three';
import { crearPersona } from './persona.js';
import { lugar, lucesNoche } from './lugar.js';
import { carro } from './carro.js';
import { manoCon, sujetar } from './agarres.js';
import { CARA } from './gestos.js';
import { CRUZADOS } from './banco.js';

export const NARANJA = '#ffa94d'; export const AZUL = '#5fdcf5';
export const XEL = -0.50; export const XELLA = 0.52;
export const VENT = { el: { ventana: [-0.5, 0.9, 0.9], reflejo: 0.9 }, ella: { ventana: [0.5, 0.9, 0.9], reflejo: 0.9 }, amiga: { ventana: [0.5, 0.9, 0.9], reflejo: 0.9 }, vecino: { ventana: [0.5, 0.9, 0.9], reflejo: 0.9 } };
export { CRUZADOS };

/** Separa el gesto en cabeza y cara; `mas` cambia lo que haga falta. */
export const gesto = (nombre, mas = {}) => { const { cabeza = [0, 0, 0], ...cara } = CARA[nombre]; const { cabeza: c2, ...m } = mas; return { cabeza: c2 || cabeza, cara: { ...cara, ...m } }; };

/** Grupo con el estacionamiento, sus luces y el carro apagado. */
export function decorado({ sitioCarro = [0.75, 0, -2.55], giroCarro = 0, conCarro = true, luces = {} } = {}) {
  const g = new THREE.Group(); g.add(lugar()); g.luces = lucesNoche(g, luces); if (conCarro) { g.carro = carro(); g.carro.position.set(...sitioCarro); g.carro.rotation.y = giroCarro; g.add(g.carro); } return g;
}
/** Persona ya con el brillo de ojos de su lado. Todos los beats comparten la misma: esculpir una cabeza tarda unos segundos. `copia` pide otra distinta. */
const elenco = new Map();
export const persona = (tipo, copia = '') => { const k = tipo + copia; if (!elenco.has(k)) { const p = crearPersona(tipo); p.brilloOjos(VENT[tipo]); elenco.set(k, p); } return elenco.get(k); };

/** Enseña un solo decorado y le pasa los actores que salen en el plano; los demás se ocultan. */
export function entrar(e, set, actores = []) { for (const s of Object.values(e.sets)) s.visible = s === e.sets[set]; for (const a of e.actores) { const o = a.grupo || a; o.visible = actores.includes(a); if (o.visible && o.parent !== e.sets[set]) e.sets[set].add(o); } }
/** Los planos aún están quietos: la pose se calcula una vez al entrar en el plano. */
let enEscena = null; // como el elenco se comparte, al volver a un beat hay que posar de nuevo
export function quieto(e, clave, fn) { if (enEscena !== e || e.puesto !== clave) { enEscena = e; e.puesto = clave; fn(); } }

/** Él con las llaves en la izquierda y, si se pide, la botella en la derecha. */
export function posarEl(el, { punto, dedos = [0.55, -0.05, 0.80], palma = [0.1, -1, 0], codo = [0.35, -1, -0.2], bot = null, pos = [XEL, el.alto, 0], giro = 0.55, inclina = 0.02, cara, llaves = null, botella = null, encara = -0.55, bam = 0, mira = null, ...resto }) {
  const manoD = bot ? manoCon(el, 'D', 'botella', bot.en, bot.dedos || [0.34, 0.12, 0.94], bot.palma || [0.94, 0.03, -0.34], bot.codo || [-0.6, -0.8, -0.2]) : undefined;
  el.posar({ pos, giro, inclina, ...cara, manoI: manoCon(el, 'I', 'llaves', punto, dedos, palma, codo), ...(manoD ? { manoD } : {}), ...resto });
  if (llaves) { sujetar(el, 'I', llaves, 'llaves', { bam, mira }); llaves.encarar(encara); } if (botella && bot) sujetar(el, 'D', botella, 'botella');
}
export const posarElla = (ella, { pos = [XELLA, ella.alto, 0], giro = -0.55, inclina = -0.03, cara, ...resto }) => ella.posar({ pos, giro, inclina, ...cara, ...CRUZADOS, ...resto });
