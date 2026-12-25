// Acciones que se repiten entre beats: el hijo con su bolsa de pan, la puerta con su sol y el andamiaje de los planos.
import * as THREE from 'three';
import { V3, aV3, mez } from './malla.js';
import { actuar } from './animar.js';
import { enPie, enLaOreja, aCuerpo } from './elenco.js';
import { PUERTA } from './entrada.js';

/** Todos los planos de un beat comparten el único mundo: se cuelga del beat que se dibuja. */
export const construirCon = (mundo) => (ctx, { grupo }) => { const suelto = new THREE.Group(); grupo.add(suelto); return { suelto, marcas: mundo.marcas }; };
/** `plano({ tipo, en }, montar, extra)`: `tipo` es el encuadre con el que abre (PG, PM, PP, PD, PR, POV, OTS); `en`, la palabra donde corta. */
export const planoCon = (mundo) => ({ tipo, en }, montar, extra = {}) => ({ tipo, en, ...extra, montar(e, camara, t) { e.suelto.add(mundo.grupo); montar(camara, t); } });
export const COLORES = { azul: { color: '#ffffff', fondo: '#1f3f73' }, amarillo: { color: '#23180a', fondo: '#ffc83d' }, rojo: { color: '#ffffff', fondo: '#b3261e' } };
/** Lleva puntos y direcciones de un montaje local a otro sitio: origen `o` y giro `g`. */
export const llevar = (o, g) => ({ p: (v) => aV3(v).applyAxisAngle(V3(0, 1, 0), g).add(aV3(o)).toArray(), d: (v) => aV3(v).applyAxisAngle(V3(0, 1, 0), g).toArray(), g });
/** Puerta y sol a la vez: k de 0 (cerrada) a 1. */
export const puerta = (e, k) => { e.casa.abrir(k); e.lDia.contra.intensity = 3.4 * k; };
export const brillo = (p, o = {}) => p.brilloOjos({ luz: 1, ventana: [-0.5, 0.9, 0.9], reflejo: 1.1, ...o });
/**
 * El hijo con la bolsa abrazada en el brazo izquierdo. pose.pos = [x, z] o `paso` (de caminar). alza: 0..1 levanta la bolsa.
 * oreja: aparato que él mismo se lleva a la oreja derecha.
 * saluda: 0..1 sube la mano derecha; ladeo de la mano en `mueve`.
 */
export function hijoConPan(e, t, pose, { paso = null, alza = 0, saluda = 0, mueve = 0, manoD = null, oreja = null, parpadea = [], respira = 1 } = {}) {
  const p = e.hijo; const k = p.grupo.scale.y; const pos = paso ? paso.pos : [pose.pos[0], enPie(p), pose.pos[1]]; const giro = pose.giro || 0; const F = p.ficha; const y = 0.24 * alza; const z = 0.05 * alza;
  e.bolsa.visible = p.grupo.visible = true; e.bolsa.position.copy(V3(0.10, 0.17 + y, 0.345 + z).multiplyScalar(k).applyAxisAngle(V3(0, 1, 0), giro).add(aV3(pos))); e.bolsa.rotation.set(0, giro + 0.10, 0); e.bolsa.updateMatrixWorld(true);
  const manoI = { loc: true, en: [0.16, 0.215 + y, 0.545 + z], dedos: [-1, 0.10, 0.05], palma: [0, 0.10, -1], pose: 'copa', codo: [0.7, -0.8, -0.1] };
  const abajo = { en: [-F.hombro[0] - 0.10, F.hombro[1] - 0.74, 0.06], dedos: [0, -1, 0.15], palma: [1, 0, 0.1], codo: [-0.4, -0.3, -1] }; const arriba = { en: [-0.50, 0.86, 0.26], dedos: [-0.12 + mueve, 1, 0.05], palma: [0.1, 0, 1], codo: [-0.5, -1, -0.1] };
  const m = (a, b) => a.map((v, i) => mez(v, b[i], saluda)); const medio = 4 * saluda * (1 - saluda); // a mitad del gesto la mano pasa por delante del cuerpo, no a través
  const en = m(abajo.en, arriba.en); en[2] += 0.20 * medio; const dedos = m(abajo.dedos, arriba.dedos); dedos[2] += 0.9 * medio;
  const { pos: _p, ...r } = pose; actuar(p, t, [{ ...r, pos, giro, manoI, manoD: manoD || { loc: true, en, dedos, palma: m(abajo.palma, arriba.palma), pose: saluda > 0.5 ? 'abierta' : 'relajada', codo: m(abajo.codo, arriba.codo) }, ...(paso ? { pies: paso.pies } : {}) }], { parpadea, fase: 0.7, respira, luego: oreja ? (q) => { p.posar(q); return { ...q, manoD: aCuerpo(p, q, enLaOreja(p, oreja, { sep: 0.02, codo: 'bajo' })) }; } : null }); return brillo(p, { reflejo: 1.0 });
}
export const X = PUERTA.x; export const Z = PUERTA.z;
/** Sitio de la madre en la entrada durante 01, 02 y 05. */
export const ELLA = [-0.35, -1.3];
