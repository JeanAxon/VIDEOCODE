// Trazo común del cuerpo y de las manos: tonos de piel, curva suave por puntos, relleno, contorno y pincel.
export const LUZ = '#E8AE84', MED = '#CC8A60', SOM = '#9E603D', BRI = '#F2C19A', T = '#17100f', NEG = '#150b22';
const c = 1, r1 = (v) => Math.round(v * 10) / 10;
/** Curva suave cerrada por puntos [x, y]; un tercer valor marca esquina. */
export function curva(pts) {
  const tramo = (p, cerrada) => {
    const m = p.length, q = cerrada ? (i) => p[(i + m) % m] : (i) => p[Math.max(0, Math.min(m - 1, i))]; let o = '';
    if (m === 2 && !cerrada) return `L${r1(p[1][0])} ${r1(p[1][1])}`;
    for (let i = 0; i < (cerrada ? m : m - 1); i += 1) { const [a, b, d, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; o += `C${r1(b[0] + (d[0] - a[0]) / 6)} ${r1(b[1] + (d[1] - a[1]) / 6)} ${r1(d[0] - (e[0] - b[0]) / 6)} ${r1(d[1] - (e[1] - b[1]) / 6)} ${r1(d[0])} ${r1(d[1])}`; }
    return o;
  };
  const k = pts.findIndex((p) => p.length > 2);
  if (k < 0) return `M${pts[0][0]} ${pts[0][1]}${tramo(pts, true)}Z`;
  const p = [...pts.slice(k), ...pts.slice(0, k), pts[k]]; let o = `M${p[0][0]} ${p[0][1]}`, ini = 0;
  for (let i = 1; i < p.length; i += 1) if (p[i].length > 2 || i === p.length - 1) { o += tramo(p.slice(ini, i + 1)); ini = i; }
  return `${o}Z`;
}
export const relleno = (pts, color, extra = '') => `<path d="${curva(pts)}" fill="${color}" ${extra}/>`;
export const borde = (pts, w) => `<path d="${curva(pts)}" fill="${T}" stroke="${T}" stroke-width="${w}" stroke-linejoin="round"/>`;
/** Contorno de un trazo de pincel: puntos (x, y, ancho). */
export function huellaPincel(pts) {
  const L = [], R = [];
  pts.forEach(([x, y, w], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1; L.push([x - (dy / m) * w / 2, y + (dx / m) * w / 2]); R.push([x + (dy / m) * w / 2, y - (dx / m) * w / 2]); });
  for (const l of [L, R]) { l[0].push(c); l[l.length - 1].push(c); }
  return [...L, ...R.reverse()];
}
export const pincel = (pts, color = T, extra = '') => relleno(huellaPincel(pts), color, extra);
