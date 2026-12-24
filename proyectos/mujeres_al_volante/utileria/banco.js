// Banco de piezas: cada vista es una pieza quieta, sin animar, con la luz real del video.
import * as THREE from 'three';
import { crearPersona } from './persona.js';
import { lugar, lucesNoche, calle, muroFranjas, SITIO_TABLERO } from './lugar.js';
import { V3, mate, caja } from './malla.js';
import { manoCon, sujetar } from './agarres.js';
import { llaves, botella, vaso, celular, tapaCerveza, tablero, pila, cono, sombraApoyo } from './objetos.js';
import { carro } from './carro.js';
import { CARA } from './gestos.js';
import { cinturon } from './cinturon.js';
import { cabina, lucesCabina, sentado, regazo, manoVolante } from './cabina.js';

const VENT = (q) => ({ ventana: [q === 'el' ? -0.5 : 0.5, 0.9, 0.9], reflejo: 0.9 });
const noche = (g, conCarro = true) => { g.add(lugar()); lucesNoche(g); if (conCarro) { const c = carro(); c.position.set(0.75, 0, -2.55); g.add(c); return c; } return null; };
const suelta = (quien, cara, giro = 0, extra = {}) => ({ g, cam }) => { noche(g, false); const p = crearPersona(quien); g.add(p.grupo); p.posar({ giro, cara, ...extra }); p.brilloOjos(VENT(quien)); const c = p.punto([0, -0.06, 0]); const dx = quien === 'el' && giro < 0.6 ? -0.013 : 0; cam([c.x + 0.05 + dx, c.y + 0.05, c.z + (extra.lejos || 1.80)], [c.x + dx, c.y - 0.03, c.z], 24); };
/** Hoja de seis gestos: seis cabezas de la misma persona en una rejilla. */
const hoja = (quien, lista) => ({ g, cam }) => { lucesNoche(g); const f = caja(8, 9, 0.1, mate('#4a2f4a', { roughness: 0.9 }), 0, 2, -1.2); g.add(f); lista.forEach((n, i) => { const p = crearPersona(quien); g.add(p.grupo); const x = (i % 2 ? 0.36 : -0.36); const y = 0.72 - Math.floor(i / 2) * 0.74; const { cabeza = [0, 0, 0], ...cara } = CARA[n]; p.posar({ pos: [x, y - p.ficha.cabezaY + 2, 0], giro: quien === 'el' ? 0.38 : -0.38, cabeza, cara, piso: null }); p.brilloOjos(VENT(quien)); p.grupo.children.forEach((o) => { if (o !== p.torso) o.visible = false; }); p.torso.children.forEach((o) => { o.visible = o === p.cabeza; }); p.brazos.forEach((b) => { b.mano.visible = false; b.carne.visible = false; if (b.puño) b.puño.visible = false; b.manga.visible = false; }); p.piernas.forEach((b) => { b.muslo.visible = b.canilla.visible = b.pie.visible = b.suela.visible = b.sombra.visible = false; }); }); cam([0, 1.98, 6.2], [0, 1.96, 0], 21.5); };

/** Pareja sentada: ella al volante, él de copiloto. */
export function enCabina(g, { modo = 'noche', caraEl = 'verguenza', caraElla = 'triunfo', celular: luz = 0, manosElla = null, cabezaElla = null, miraElla = null, ver = {}, interior = 0, abrochado = true } = {}) {
  const c = cabina(); const ca = calle({ cielo: modo === 'tarde' ? 'tarde' : 'noche' }); ca.position.y = -0.42; const el = crearPersona('el'); const ella = crearPersona('ella'); g.add(c, ca, el.grupo, ella.grupo); c.ver(ver).encender(modo === 'noche' ? 1 : 0).ponerLlave(modo === 'noche', -0.9); const luces = lucesCabina(g, modo, { celular: luz, interior });
  const { cabeza: ce = [0, 0, 0], ...a } = CARA[caraEl]; const { cabeza: cl = [0, 0, 0], ...b } = typeof caraElla === 'string' ? CARA[caraElla] : caraElla; if (miraElla) b.mira = miraElla;
  el.posar({ ...sentado(el, 'copiloto'), cabeza: ce, cara: a, ...regazo(el) }); ella.posar({ ...sentado(ella, 'conductora'), cabeza: cabezaElla || cl, cara: b, ...(manosElla ? manosElla(ella) : { manoI: manoVolante(ella, 'I'), manoD: manoVolante(ella, 'D') }) }); el.brilloOjos(VENT('el')); ella.brilloOjos(VENT('ella')); const cintos = [cinturon(el, 'copiloto').poner({ abrochado }), cinturon(ella, 'conductora').poner({ abrochado })]; g.add(...cintos); return { cabina: c, calle: ca, el, ella, cintos, luces };
}
const XEL = -0.50; const XELLA = 0.52;
export function pareja(g, { punto = [0.03, 2.0, 0.55], caraEl = 'descaro', caraElla = 'hartazgo', miraLlaves = null } = {}) {
  const el = crearPersona('el'); const ella = crearPersona('ella'); const ll = llaves(0.88); const bo = botella(); g.add(el.grupo, ella.grupo, ll, bo); const { cabeza: ce = [0, 0, 0], ...ca } = CARA[caraEl]; const { cabeza: cl = [0, 0, 0], ...cb } = CARA[caraElla];
  el.posar({ pos: [XEL, el.alto, 0], giro: 0.55, inclina: 0.02, cabeza: ce, cara: ca, manoI: manoCon(el, 'I', 'llaves', punto, [0.55, -0.05, 0.80], [0.1, -1, 0.0], [0.35, -1, -0.2]), manoD: manoCon(el, 'D', 'botella', [-0.60, 1.86, 0.46], [0.34, 0.12, 0.94], [0.94, 0.03, -0.34], [-0.6, -0.8, -0.2]) });
  ella.posar({ pos: [XELLA, ella.alto, 0], giro: -0.55, inclina: -0.03, cabeza: cl, cara: cb, ...CRUZADOS }); sujetar(el, 'I', ll, 'llaves', { mira: miraLlaves }); ll.encarar(-0.55); sujetar(el, 'D', bo, 'botella'); el.brilloOjos(VENT('el')); ella.brilloOjos(VENT('ella')); return { el, ella, llaves: ll, botella: bo };
}
/** Brazos cruzados: el derecho pasa por encima; la mano izquierda descansa por fuera del codo, sin entrar en él. */
export const CRUZADOS = {
  manoD: { loc: true, en: [0.075, 0.385, 0.250], dedos: [1, 0.16, -0.28], palma: [-0.15, -0.1, -1], pose: 'copa', codo: [-0.9, -0.9, 0.1] },
  manoI: { loc: true, en: [-0.105, 0.262, 0.262], dedos: [-1, 0.50, -0.36], palma: [-0.10, 0.42, -1], pose: 'copa', codo: [0.9, -0.9, 0.1] },
};
export const VISTAS = {
  cara_el: suelta('el', CARA.descaro, 0.35), cara_ella: suelta('ella', CARA.hartazgo, -0.35), perfil_el: suelta('el', {}, 1.35), perfil_ella: suelta('ella', {}, -1.2),
  gestos_el: hoja('el', ['descaro', 'hartazgo', 'verguenza', 'triunfo', 'susto', 'complicidad']),
  gestos_ella: hoja('ella', ['descaro', 'hartazgo', 'verguenza', 'triunfo', 'susto', 'complicidad']),
  pareja: ({ g, cam }) => { noche(g); pareja(g); cam([-0.05, 2.15, 5.0], [0.0, 1.82, 0], 32); },
  cuerpo: ({ g, cam }) => { noche(g); pareja(g); cam([0.15, 1.45, 7.2], [0.02, 1.42, 0], 31); },
  mano_llaves: ({ g, cam }) => { noche(g); const q = pareja(g); q.ella.grupo.visible = false; cam([-0.62, 2.04, 1.95], [-0.03, 1.91, 0.48], 23); },
  mano_botella: ({ g, cam }) => { noche(g); pareja(g); cam([-0.7, 2.0, 2.2], [-0.60, 1.88, 0.45], 22); },
  mano_celular: ({ g, cam }) => { // plano medio desde el sitio del copiloto: ella al volante, con cinturón, mira el celular que sostiene en alto
    const c = celular().estado({ modo: 'escribir' }); const e = enCabina(g, { interior: 1.0, celular: 0.6, caraElla: { boca: 0.75, ladeo: 0.15, ancho: 0.102, abre: 0.86, ceja: 0.25 }, cabezaElla: [0.10, -0.40, 0], miraElla: [-0.12, -0.26], manosElla: (p) => ({ manoI: manoVolante(p, 'I'), manoD: manoCon(p, 'D', 'escribir', [0.17, 1.46, 0.42], [0.08, 0.92, 0.36], [-0.45, 0.36, -0.80], [-0.5, -1, -0.1]) }) });
    e.calle.avanzar(3); e.el.grupo.visible = e.cintos[0].visible = false; e.cabina.asientoD.visible = false; g.add(c); sujetar(e.ella, 'D', c, 'escribir'); e.cabina.ver({ retrovisor: false, puertaD: false }); e.luces.azul.intensity *= 0.04; e.luces.naranja.intensity *= 0.55; /* de lado, las luces de contra pintan la piel de naranja y dejan un filo blanco bajo el pulgar */ cam([-1.62, 1.75, 0.20], [0.33, 1.45, 0.25], 38); },
  carro: ({ g, cam }) => { g.add(lugar()); lucesNoche(g); const c = carro(); c.position.set(-0.30, 0, -1.6); c.rotation.y = -0.62; g.add(c); cam([0.2, 3.2, 15.5], [0.1, 1.15, -1.2], 39); },
  carro_lado: ({ g, cam }) => { g.add(lugar()); lucesNoche(g); const c = carro(); c.position.set(0, 0, -2.0); g.add(c); cam([0.3, 1.9, 14], [0, 1.4, -2], 44); },
  tablero: ({ g, cam }) => { const [x, y, z] = SITIO_TABLERO; g.add(lugar()); lucesNoche(g, { en: [x, 0, z + 0.5] }); const t = tablero(); t.position.set(x, y, z); g.add(t); for (const i of [1, 4, 7]) t.ponTapa('ellos', i); for (const i of [2, 8]) t.ponTapa('ellas', i); cam([x, y, z + 8.1], [x, y, z], 32); },
  tapas: ({ g, cam }) => { lucesNoche(g); g.add(caja(3, 0.1, 3, mate('#1f5d6b', { roughness: 0.3, clearcoat: 1 }), 0, -0.05, 0)); for (let i = 0; i < 5; i += 1) { const t = tapaCerveza(); const z = [0.0, -0.055, -0.010, -0.060, 0.006][i]; t.position.set(-0.086 + i * 0.043, 0, z); t.rotation.y = i; const so = sombraApoyo(0.036); so.position.set(t.position.x, 0.0006 + i * 1e-5, z); g.add(t, so); } const t = tapaCerveza().volcar(); t.position.set(0.02, 0, 0.090); const so = sombraApoyo(0.034, 0.85); so.position.set(0.02, 0.0007, 0.092); g.add(t, so); cam([0.03, 0.46, 0.60], [0.0, 0.0, 0.030], 32); },
  amiga: ({ g, cam }) => { noche(g); const p = crearPersona('amiga'); const v = vaso(); g.add(p.grupo, v); p.posar({ giro: Math.PI - 0.5, cabeza: [0, -0.2, 0], manoD: manoCon(p, 'D', 'vaso', [0.42, 1.78, -0.32], [-0.35, 0, -0.9], [-0.9, 0, 0.35], [0.4, -1, 0.2]) }); sujetar(p, 'D', v, 'vaso'); cam([-0.25, 2.1, 4.2], [0.1, 1.85, 0], 28); },
  brazos_ella: ({ g, cam }) => { noche(g); pareja(g); cam([0.30, 1.85, 2.6], [0.45, 1.68, 0.1], 22); },
  cabina: ({ g, cam }) => { enCabina(g); cam([1.50, 1.74, 3.25], [0.07, 1.47, 0.2], 42); },
  cabina_volante: ({ g, cam }) => { enCabina(g, { ver: { puertaI: false } }); cam([2.9, 1.75, 1.0], [0.42, 1.15, 0.30], 40); },
  cabina_guantera: ({ g, cam }) => { const e = enCabina(g, { modo: 'quieto', interior: 2.2, caraElla: 'neutra', ver: { asientos: false } }); e.el.grupo.visible = e.ella.grupo.visible = false; e.cintos.forEach((q) => { q.visible = false; }); e.cabina.mover({ guantera: 1 }); const c = celular().estado({ modo: 'mama' }); c.position.copy(e.cabina.enGuantera); c.rotation.set(...e.cabina.giroCelular); { const so = sombraApoyo(0.07, 0.8); so.position.set(c.position.x, 0.8102, 0.895); so.scale.set(1, 0.8, 1); g.add(so); } g.add(c); cam([-0.36, 1.42, -0.50], [-0.49, 0.85, 0.80], 47); },
  cabina_tablero: ({ g, cam }) => { const e = enCabina(g, { interior: 1.5, ver: { techo: false, asientos: false } }); e.el.grupo.visible = e.ella.grupo.visible = false; e.cintos.forEach((q) => { q.visible = false; }); cam([0.1, 1.65, -0.95], [0.22, 0.98, 0.8], 46); },
  pedales: ({ g, cam }) => { enCabina(g, { modo: 'tarde', caraElla: 'hartazgo', ver: { puertaI: false } }); cam([2.4, 0.95, 0.60], [0.47, 0.42, 0.78], 40); },
  calle: ({ g, cam }) => { g.add(calle()); lucesNoche(g); const c = carro('#1f5d6b', { faros: true }); c.rotation.y = -Math.PI / 2; c.position.set(1.9, 0, -3); g.add(c); cam([-1.2, 3.2, 12.5], [1.0, 1.4, -3], 42); },
  laboratorio: ({ g, cam }) => { g.add(lugar()); lucesNoche(g); const m = muroFranjas(); m.position.set(0, 2.6, -1.4); g.add(m); const el = crearPersona('el'); const ella = crearPersona('ella'); g.add(el.grupo, ella.grupo); el.posar({ pos: [-0.62, el.alto, 0], giro: Math.PI - 0.35, manoI: { en: [-1.25, 2.55, -0.45], dedos: [-0.85, 0.35, -0.35], palma: [0, -1, 0.2], pose: 'uno' } }); ella.posar({ pos: [0.62, ella.alto, 0], giro: Math.PI + 0.35 }); cam([0, 2.1, 6.2], [0, 2.05, -0.5], 34); },
  carpetas: ({ g, cam }) => { noche(g, false); g.add(caja(2.0, 0.09, 0.9, mate('#5b3a26', { roughness: 0.6 }), 0, 1.15, 0, 0.03)); for (const [x, n, c] of [[-0.42, 6, '#c7772e'], [0.42, 7, '#2a8196']]) { const p = pila(n, c); p.position.set(x, 1.195, 0); g.add(p); } cam([0.3, 2.05, 4.0], [0, 1.38, 0], 34); },
  triunfo_el: suelta('el', CARA.triunfo, 0.3), susto_ella: suelta('ella', CARA.susto, -0.3), verguenza_el: suelta('el', CARA.verguenza, 0.3), triunfo_ella: suelta('ella', CARA.triunfo, -0.75),
  mano_palma: ({ g, cam }) => { noche(g); const p = crearPersona('ella'); const k = llaves(0.88); g.add(p.grupo, k); p.posar({ cara: CARA.triunfo, manoI: manoCon(p, 'I', 'palma', [0.22, 1.75, 0.45], [-0.15, 0.05, 1], [0, 1, -0.15], [0.5, -1, -0.3]) }); sujetar(p, 'I', k, 'palma'); p.brilloOjos(VENT('ella')); cam([0.55, 2.35, 1.75], [0.20, 1.80, 0.55], 26); },
  cabina_atras: ({ g, cam }) => { const c = cabina(); const ca = calle(); ca.position.y = -0.42; g.add(c, ca); lucesCabina(g, 'quieto'); const el = crearPersona('el'); const ella = crearPersona('ella'); g.add(el.grupo, ella.grupo); c.ver({ asientos: false, retrovisor: false, parabrisas: false }); const pon = (p, l, n) => { const { cabeza = [0, 0, 0], ...cara } = CARA[n]; p.posar({ ...sentado(p, l), cabeza, cara, ...regazo(p) }); p.brilloOjos(VENT(p.tipo)); }; pon(el, 'atrasD', 'verguenza'); pon(ella, 'atrasI', 'verguenza'); g.add(cinturon(el, 'atrasD').poner(), cinturon(ella, 'atrasI').poner()); cam([0, 1.60, 1.9], [0, 1.28, -1.3], 42); },
};
