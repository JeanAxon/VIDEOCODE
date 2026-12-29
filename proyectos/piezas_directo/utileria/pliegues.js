// Pliegues pintados: sombras de tela dibujadas a mano sobre la prenda, con un filo limpio y el otro lado que se funde.
// Se suman a las arrugas con volumen y no pesan: son una textura.
import * as T from 'three';
const sua = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const SOMBRA = '58,34,72', TAU = Math.PI * 2;

/**
 * Un pliegue: pts [[x, y], ...] en píxeles; ancho hacia el lado en que se funde (negativo: el otro lado).
 * Afilado en las dos puntas. fuerza 0 a 1. luz: raya clara al otro lado del filo.
 */
export function trazo(c, pts, ancho, { fuerza = .5, luz = .5, cierra = .5 } = {}) {
  const l = new T.SplineCurve(pts.map(([x, y]) => new T.Vector2(x, y))).getPoints(40), n = l.length - 1;
  const lado = l.map((p, i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(n, i + 1)], d = Math.hypot(b.x - a.x, b.y - a.y) || 1; return [-(b.y - a.y) / d, (b.x - a.x) / d]; });
  const gordo = (i) => { const u = i / n; return Math.sin(Math.PI * Math.min(1, u < cierra ? u / cierra * .5 : .5 + (u - cierra) / (1 - cierra) * .5)) ** .8; };
  const mancha = (w, color) => { c.fillStyle = color; c.beginPath(); l.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p.x, p.y)); for (let i = n; i >= 0; i--) c.lineTo(l[i].x + lado[i][0] * w * gordo(i), l[i].y + lado[i][1] * w * gordo(i)); c.closePath(); c.fill(); };
  const CAPAS = 16, A = ancho * 2.1; for (let k = 1; k <= CAPAS; k++) { mancha(A * (k / CAPAS) ** 1.35, `rgba(${SOMBRA},${(fuerza / CAPAS).toFixed(3)})`); if (k <= 5) mancha(-A * .11 * k / 5, `rgba(${SOMBRA},${(fuerza / 22).toFixed(3)})`); }
  if (luz) for (let k = 1; k <= 8; k++) mancha(-A * (.12 + .42 * k / 8), `rgba(255,250,240,${(luz * .085).toFixed(3)})`);
}
const BASE = '#e9e9e9', SUBE = 1 / .815; // la tela se pinta un poco gris para que quepa la luz; el color lo compensa
export function lienzoTela(w, h, pintar) {
  const e = document.createElement('canvas'); e.width = w; e.height = h; const c = e.getContext('2d'); c.fillStyle = BASE; c.fillRect(0, 0, w, h); pintar(c, w, h);
  const t = new T.CanvasTexture(e); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 12; t.wrapS = t.wrapT = T.RepeatWrapping; return t;
}
export function poner(mat, mapa) { mat.map = mapa; mat.color.multiplyScalar(SUBE); mat.needsUpdate = true; return mat; }

/** Mangas: se juntan en el codo y sobre el puño, y bajan del hombro. u: a lo largo; v: alrededor. */
export const mapaManga = (fuerza = .5) => lienzoTela(1024, 512, (c, W, H) => {
  const raya = (u0, v0, u1, v1, comba, ancho, f = 1) => { for (const d of [-1, 0, 1]) trazo(c, [[u0 * W, (v0 + d) * H], [(u0 + u1) / 2 * W + comba * W, ((v0 + v1) / 2 + d) * H], [u1 * W, (v1 + d) * H]], ancho, { fuerza: fuerza * f, luz: .45 }); };
  for (const [u, v, l, b, a, f] of [[.05, .10, .24, .02, 26, .8], [.08, .55, .22, -.02, -24, .8], [.12, .82, .20, .015, 20, .7]]) raya(u, v, u + l, v + .10, b, a, f);
  for (const [u, v, dv, b, a, f] of [[.43, .02, .36, .030, 24, 1], [.47, .30, .34, -.026, -22, 1], [.51, .58, .38, .028, 26, 1.1], [.55, .10, .34, -.030, -24, 1.1], [.59, .44, .32, .024, 20, .9], [.63, .74, .30, -.022, -18, .8]]) raya(u, v, u + .035, v + dv, b, a, f);
  for (const [u, v, dv, b, a, f] of [[.80, .15, .34, .018, 16, .8], [.85, .52, .40, -.018, -16, .9], [.90, .02, .36, .014, 15, 1], [.93, .60, .34, -.012, -12, .9]]) raya(u, v, u + .015, v + dv, b, a, f);
});
/** Pantalón: tirones en la ingle, rodilla y quiebre sobre el zapato. */
export const mapaPierna = (fuerza = .5) => lienzoTela(1024, 512, (c, W, H) => {
  const raya = (u0, v0, u1, v1, comba, ancho, f = 1) => { for (const d of [-1, 0, 1]) trazo(c, [[u0 * W, (v0 + d) * H], [(u0 + u1) / 2 * W + comba * W, ((v0 + v1) / 2 + d) * H], [u1 * W, (v1 + d) * H]], ancho, { fuerza: fuerza * f, luz: .4 }); };
  for (const [u, v, l, dv, a, f] of [[.05, .1, .22, .12, 28, .8], [.07, .6, .26, -.1, -26, .8], [.14, .35, .24, .06, 22, .6]]) raya(u, v, u + l, v + dv, .01, a, f);
  for (const [u, v, dv, b, a] of [[.44, .05, .36, .022, 22], [.48, .46, .34, -.02, -20], [.52, .18, .36, .022, 22], [.56, .66, .32, -.018, -18]]) raya(u, v, u + .02, v + dv, b, a, .9);
  for (const [u, v, dv, b, a] of [[.86, .1, .38, .014, 16], [.90, .5, .42, -.014, -16], [.94, .0, .40, .012, 14], [.965, .55, .36, -.010, -12]]) raya(u, v, u + .01, v + dv, b, a);
});
/** Cuerpo de la camisa: de la axila al pecho, cintura a los lados y espalda. a: ángulo (0 frente, + su izquierda); y: metros desde la cadera. */
function mapaTorso(F, fuerza) {
  const ys = F.torso.map((q) => q[1]), n = ys.length - 1, alto = F.cuello, vDe = (y) => { let i = 1; while (i < n && ys[i] < y) i++; return (i - 1 + Math.min(1, Math.max(0, (y - ys[i - 1]) / (ys[i] - ys[i - 1] || 1)))) / n; };
  return lienzoTela(2048, 1024, (c, W, H) => {
    const raya = (puntos, ancho, f = 1, luz = .45, lados = [-1, 1]) => { for (const s of lados) for (const d of [-1, 0, 1]) trazo(c, puntos.map(([a, y]) => [(s * a / TAU + d) * W, (1 - vDe(y * alto)) * H]), ancho * s, { fuerza: fuerza * f, luz }); };
    // cada lado con los suyos: iguales a los dos lados parecían un dibujo doblado
    raya([[1.22, .72], [.90, .64], [.50, .61]], 32, 1); raya([[1.32, .62], [1.12, .50], [.92, .42]], 24, .8, .45, [1]); raya([[1.28, .66], [1.02, .55], [.74, .50]], 27, .85, .45, [-1]); // axila → pecho
    raya([[1.75, .40], [1.30, .345], [.80, .37]], -26, .9, .45, [1]); raya([[1.85, .31], [1.40, .26], [.70, .30]], 26, 1, .45, [-1]); raya([[1.65, .24], [1.15, .19], [.62, .22]], -24, .9, .45, [1]); raya([[1.80, .17], [1.35, .135], [.95, .16]], 20, .8, .45, [-1]); // cintura
    raya([[1.95, .70], [2.15, .58], [2.32, .44]], -30, .8); raya([[2.0, .36], [2.40, .30], [2.85, .33]], 26, .8, .45, [1]); raya([[1.95, .26], [2.45, .21], [2.95, .23]], -24, .8, .45, [-1]); // espalda
  });
}
/** Pinta los pliegues en la camisa y el pantalón de una persona ya hecha. */
export function pintarPliegues(p, { fuerza = .5 } = {}) {
  let lat; p.torso.children.forEach((o) => { if (o.geometry?.type === 'LatheGeometry' && !lat) lat = o; });
  poner(lat.material, mapaTorso(p.ficha, fuerza)); poner(p.brazos[0].manga.material, mapaManga(fuerza)); if (p.brazos[1].manga.material !== p.brazos[0].manga.material) poner(p.brazos[1].manga.material, p.brazos[0].manga.material.map);
  poner(p.piernas[0].muslo.material, mapaPierna(fuerza)); return p;
}
