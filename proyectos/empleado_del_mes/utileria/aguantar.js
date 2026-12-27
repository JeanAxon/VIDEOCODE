// Pose de aguantarse las ganas: 1 disimula, 2 aprieta, 3 no puede más. Arriba casi quieto, abajo en movimiento.
import { mezclar } from '@libreria/personajes2d/index.js';

// Manos metidas en la entrepierna, con los codos hacia fuera para que se lean también en silueta.
const mano = (l, x, y, z, q = {}) => ({ meta: [l * x, y, z], polo: [l, -0.1, -0.25], mano: { dir: [-l * 0.45, 1, 0.1], pulgar: [-l * 0.3, 0, 1], cierre: 0.5, abre: 0.05, ...q } });
const onda = (t, f, a = 1, d = 0) => Math.sin(t * f + d) * a;
const MESA = [0, 1].map(() => ({ flex: 38, abd: 14, giro: 18, dobla: 78, mano: { cierre: 0.25, abre: 0.2 } }));

export function aguantarSentado(t, nivel = 2, { guinada = 28, arriba = 'regazo', ...cabeza } = {}) {
  const g = Math.abs(onda(t, 9)), s = onda(t, 9);
  const NIVELES = {
    1: { incl: 3, piernas: [{ flex: 70, abd: -9, dobla: 66 + g * 6, pie: -g * 26 }, { flex: 70, abd: -9, dobla: 66, pie: 0 }], brazos: [mano(-1, 30, -30, 70), mano(1, 30, -30, 70)] },
    2: { incl: 10, piernas: [{ flex: 58 + s * 3, abd: -17, dobla: 40 + s * 4, pie: -24 }, { flex: 66 - s * 3, abd: -19, dobla: 48 - s * 4, pie: -30 }], brazos: [mano(-1, 6, -4, 52), mano(1, 6, -16, 66)] },
    3: { incl: 24, piernas: [{ flex: 58 + s * 5, abd: -24, dobla: 36 + g * 10, pie: -34 }, { flex: 74 - s * 5, abd: -26, dobla: 112, pie: -40 }], brazos: [mano(-1, 4, 0, 50), mano(1, 4, -12, 66)] },
  };
  const n = NIVELES[nivel];
  return { guinada, incl: n.incl, ladeo: nivel > 1 ? onda(t, 7, 3) : 0, torsion: 0, piernas: n.piernas, brazos: arriba === 'mesa' ? MESA : n.brazos, cabeza };
}

export function aguantarDePie(t, nivel = 3, { guinada = 28, ...cabeza } = {}) {
  const s = onda(t, 9), g = Math.abs(s);
  const a = {
    2: { incl: 12, piernas: [{ flex: 8, abd: -17, dobla: 10 + g * 8, pie: -8 }, { flex: 18, abd: -21, dobla: 22 + g * 8, pie: -20 }], brazos: [mano(-1, 5, -4, 48), mano(1, 5, -16, 62)] },
    3: { incl: 32, piernas: [{ flex: 34 + s * 6, abd: -20, dobla: 44 + s * 8, pie: -26 }, { flex: 48 - s * 6, abd: -24, dobla: 58 - s * 8, pie: -34 }], brazos: [mano(-1, 4, 0, 46), mano(1, 4, -12, 62)] },
    // Anudado: una pierna sostiene y la otra se enrosca en ella.
    4: { incl: 28, piernas: [{ flex: 22 + g * 8, abd: -15, dobla: 30 + g * 14, pie: -22 }, { flex: 50, abd: -34, dobla: 104 + g * 6, pie: -40 }], brazos: [mano(-1, 4, 0, 46), mano(1, 4, -12, 62)] },
  }[nivel];
  return { guinada, ladeo: s * 4, torsion: 0, ...a, cabeza };
}
export { mezclar };
