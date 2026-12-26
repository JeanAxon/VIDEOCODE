// Poses de fútbol quietas: pies y manos se dan respecto al rumbo. Rumbo r: 0 hacia la cámara, +π/2 hacia la derecha de la pantalla.
const largoBrazo = (p) => (p.ficha.brazo[0] + p.ficha.brazo[1]) / 0.65;
/** Brazo de carrera. k: 1 delante, −1 atrás. Medidas desde la cadera, sin escalar. */
export function brazoCorre(p, s, k, abre = 0) {
  const f = largoBrazo(p); const [hx, hy] = p.ficha.hombro;
  return k > 0 ? { loc: true, en: [s * (hx + (0.02 + abre) * f), hy - 0.26 * f, 0.33 * f], dedos: [-s * 0.15, 0.62, 0.75], palma: [-s, 0, 0], codo: [s * (0.35 + abre * 4), -0.9, -0.35], pose: 'copa' }
    : { loc: true, en: [s * (hx + (0.10 + abre) * f), hy - 0.42 * f, -0.10 * f], dedos: [s * 0.05, -0.62, 0.78], palma: [-s, 0, 0], codo: [s * (0.30 + abre * 4), -0.15, -1], pose: 'copa' };
}
/** pies: [derecho, izquierdo], cada uno { d: adelante, l: hacia su lado, y: alto, punta } en largos de pierna. delante: qué brazo va delante ('D' o 'I'). */
export function corre(p, { x, z, r, baja = 0.05, inclina = 0.14, tuerce = 0, lado = 0, pies, delante = 'I', abre = 0, ...resto }) {
  const L = p.alto - p.tobillo; const u = [Math.sin(r), Math.cos(r)]; const v = [Math.cos(r), -Math.sin(r)];
  const P = pies.map((q, i) => { const s = i ? 1 : -1; const l = s * (q.l ?? 0.07); return [x + (u[0] * q.d + v[0] * l) * L, p.tobillo + (q.y || 0) * L, z + (u[1] * q.d + v[1] * l) * L, r + (q.gira ?? 0), q.punta || 0]; });
  return { pos: [x, p.alto - baja * L, z], giro: r, inclina, tuerce, lado, pies: P, manoD: brazoCorre(p, -1, delante === 'D' ? 1 : -1, abre), manoI: brazoCorre(p, 1, delante === 'I' ? 1 : -1, abre), ...resto };
}
/** Punto delante de alguien que corre, en el mundo. */
export const delanteDe = (x, z, r, d, l = 0) => [x + Math.sin(r) * d + Math.cos(r) * l, z + Math.cos(r) * d - Math.sin(r) * l];
/** Al caminar, sube la cadera hasta donde alcanzan las piernas (igual que en el beat 5): sin esto, un adulto anda con las rodillas dobladas. */
export const estira = (p, q) => { const E = p.escala; const largo = (p.ficha.pierna[0] + p.ficha.pierna[1]) * E * 0.992; const c = p.ficha.cadera * E; const alza = Math.min(...q.pies.map(([x, y, z], i) => { const s = i ? 1 : -1; const d = Math.hypot(x - q.pos[0] - s * c * Math.cos(q.giro), z - q.pos[2] + s * c * Math.sin(q.giro)); return y + Math.sqrt(Math.max(0.01, largo * largo - d * d)) - q.pos[1]; })); return { ...q, pos: [q.pos[0], q.pos[1] + Math.max(0, alza), q.pos[2]] }; };
