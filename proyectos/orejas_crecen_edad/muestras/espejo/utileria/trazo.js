// Curva suave que pasa por todos los puntos, abierta o cerrada.
export const lin = (w) => `stroke="#0B0D18" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
export function P2(p, cierra, extra) {
  const n = p.length; const q = (i) => (cierra ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]); let d = `M ${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  for (let i = 0; i < (cierra ? n : n - 1); i += 1) { const [a, b, c, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; d += ` C ${[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map((v) => v.toFixed(1)).join(' ')}`; }
  return `<path d="${d}${cierra ? ' Z' : ''}" ${extra}/>`;
}
