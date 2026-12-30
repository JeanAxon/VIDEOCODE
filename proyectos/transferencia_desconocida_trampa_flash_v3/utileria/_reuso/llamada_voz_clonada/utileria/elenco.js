// Quién sale en el video y cómo sostiene el teléfono. Frente +Z; izquierda del personaje +X. 1 unidad ≈ 59 cm.
import { crearPersona, alturaNatural } from './persona.js';
import { actuar } from './animar.js';
import { sostener } from './telefono.js';
import { V3, aV3 } from './malla.js';

export const U = 0.01688; export const CM = { madre: 160, hijo: 174, oyente: 166, desconocido: 178, madreTarde: 160, carlitos: 118 };
export const crear = (q, ropa) => { const p = crearPersona(q, { ropa }); p.grupo.scale.setScalar((CM[q] * U) / alturaNatural(q)); return p; };
/** Altura de la cadera para que los pies pisen el suelo. */
export const enPie = (p) => p.alto * p.grupo.scale.y;
const girarY = (v, g) => aV3(v).applyAxisAngle(V3(0, 1, 0), g).toArray();
/** Pasa una mano pedida en el mundo a coordenadas del cuerpo. */
export const aCuerpo = (p, r, m) => { const g = -(r.giro || 0); return { ...m, loc: true, en: girarY(aV3(m.en).sub(aV3(r.pos)).multiplyScalar(1 / p.grupo.scale.y), g), dedos: girarY(m.dedos, g), palma: girarY(m.palma, g), codo: girarY(m.codo, g) }; };
/**
 * Pone un objeto en la oreja derecha de `p`, con la cabeza ya posada. aparato: celular (+Z = pantalla, +Y = arriba) o auricular.
 * sep: metros de la cabeza hacia fuera; codo: 'bajo' pega el brazo al cuerpo. ajuste: { centro, angulo, q, pose } para objetos más gruesos.
 */
export function enLaOreja(p, aparato, { sep = 0, codo = 'normal', gira = [1, -0.10, -0.12], centro = [-0.475, -0.115, 0.055], ...ajuste } = {}) {
  const n = p.direccion(gira); return sostener(p, -1, aparato, { centro: p.punto([centro[0] - sep, centro[1], centro[2]]), mira: n.toArray(), arriba: p.direccion([0.06, 0.93, -0.36]).toArray(), angulo: 0.62, codo: girarY(codo === 'bajo' ? [-0.12, -1, 0.45] : [-0.55, -1, 0.35], p.grupo.rotation.y), ...ajuste });
}
/** Con capucha: el celular se aprieta contra la tela, delante de la oreja. */
export const OREJA_CAPUCHA = { centro: [-0.470, -0.12, 0.11], gira: [1, -0.08, -0.30], codo: 'bajo' };
/** Posa a quien habla por teléfono: `oreja` es el aparato que lleva a la oreja derecha (o null). `manos(r)` añade agarres en el mundo. */
export function posarConTelefono(p, t, pose, { oreja = null, ajuste = {}, manos = null, parpadea = [], fase = 0.3, respira = 1 } = {}) {
  const [x, z] = pose.pos?.length === 2 ? pose.pos : [pose.pos?.[0] ?? 0, pose.pos?.[2] ?? 0];
  actuar(p, t, [{ ...pose, pos: [x, enPie(p), z] }], { parpadea, fase, respira, luego: (r) => { p.posar(r); const s = { ...r }; if (oreja) s.manoD = aCuerpo(p, r, enLaOreja(p, oreja, ajuste)); const m = manos?.(r) || {}; for (const k of ['manoI', 'manoD']) if (m[k]) s[k] = aCuerpo(p, r, m[k]); return s; } });
  return p;
}
export const PECHO = { loc: true, en: [0.10, 0.50, 0.275], dedos: [-0.85, 0.42, 0.10], palma: [0.05, 0.05, -1], pose: 'apoyada', codo: [0.8, -0.8, 0] };
/** Caras de la madre y del hijo. */
export const CARAS = {
  susto: { ceja: 0.75, pena: 0.95, boca: -0.55, ancho: 0.052, abre: 1.08, abreBoca: 0.045, arriba: 0.45, dientes: 0.6, mira: [0.10, 0.02], luz: 0.35 },
  duda: { ceja: 0.45, cejaI: 0.45, cejaD: -0.25, pena: 0.55, boca: -0.35, ladeo: -0.4, ancho: 0.050, abre: 1.02, abreBoca: 0.022, dientes: 0, mira: [0.55, 0.03], luz: 0.3 },
  terror: { ceja: 0.95, pena: 1.15, boca: -0.75, ancho: 0.058, abre: 1.18, abreBoca: 0.050, arriba: 0.4, dientes: 0.7, mira: [0.02, 0.0], luz: 0.15 },
  valor: { ceja: 0.35, pena: 0.85, enojo: 0.15, boca: -0.45, ancho: 0.055, abre: 1.0, abreBoca: 0.026, dientes: 0.4, mira: [-0.35, -0.10], luz: 0.2 },
  alegre: { boca: 0.9, ancho: 0.090, abre: 0.9, ceja: 0.35, abajo: 0.3, abreBoca: 0.034, dientes: 1, arriba: 0.3, luz: 0.3 },
};
