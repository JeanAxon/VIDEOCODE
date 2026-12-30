// Pliegues pintados: sombras de tela dibujadas a mano sobre la prenda, con un filo limpio y el otro lado que se funde.
// Se suman a las arrugas con volumen y no pesan: son una textura aparte, así que respetan flores, rayas, lunares y punto. Los trae toda la ropa de crearPersona.
//   plegar(material, mapaManga())        prenda nueva: su material y el dibujo que le toca (torso, manga, mangaCorta, pierna, piernaCorta, falda, delantal, peto, capucha)
//   crearPersona(quien, { pliegues: 0 }) sin pliegues · 1 lo normal · 1.5 muy arrugada
import * as T from 'three';
import { enMetros } from './tejidos.js';
const SOMBRA = '58,34,72', TAU = Math.PI * 2, mez = (a, b, k) => a + (b - a) * k;

/**
 * Un pliegue: pts [[x, y], ...] en píxeles; ancho hacia el lado en que se funde (negativo: el otro lado).
 * Afilado en las dos puntas. fuerza 0 a 1. luz: raya clara al otro lado del filo.
 */
export function trazo(c, pts, ancho, { fuerza = .5, luz = .5, cierra = .5, sombra = SOMBRA } = {}) {
  const l = new T.SplineCurve(pts.map(([x, y]) => new T.Vector2(x, y))).getPoints(40), n = l.length - 1;
  const lado = l.map((p, i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(n, i + 1)], d = Math.hypot(b.x - a.x, b.y - a.y) || 1; return [-(b.y - a.y) / d, (b.x - a.x) / d]; });
  const gordo = (i) => { const u = i / n; return Math.sin(Math.PI * Math.min(1, u < cierra ? u / cierra * .5 : .5 + (u - cierra) / (1 - cierra) * .5)) ** 1.35; }; // afilado: con puntas romas parecían hojas
  const mancha = (w, color) => { c.fillStyle = color; c.beginPath(); l.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p.x, p.y)); for (let i = n; i >= 0; i--) c.lineTo(l[i].x + lado[i][0] * w * gordo(i), l[i].y + lado[i][1] * w * gordo(i)); c.closePath(); c.fill(); };
  const CAPAS = 16, A = ancho * 2.1; for (let k = 1; k <= CAPAS; k++) { mancha(A * (k / CAPAS) ** 1.35, `rgba(${sombra},${(fuerza / CAPAS).toFixed(3)})`); if (k <= 5) mancha(-A * .11 * k / 5, `rgba(${sombra},${(fuerza / 22).toFixed(3)})`); }
  if (luz) for (let k = 1; k <= 8; k++) mancha(-A * (.12 + .42 * k / 8), `rgba(255,250,240,${(luz * .085).toFixed(3)})`);
}
const BASE = '#e9e9e9', SUBE = 1 / .815; // la tela se pinta un poco gris para que quepa la luz; el material lo compensa
/** Lienzo de tela: base gris para pliegues; '#ffffff' para costuras y bolsillos, que van en el `map` del material y no se quitan con los pliegues. */
export function lienzoTela(w, h, pintar, base = BASE) {
  const e = document.createElement('canvas'); e.width = w; e.height = h; const c = e.getContext('2d'); c.fillStyle = base; c.fillRect(0, 0, w, h); pintar(c, w, h);
  const t = new T.CanvasTexture(e); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 12; t.wrapS = t.wrapT = T.RepeatWrapping; return t;
}
/**
 * Pone un dibujo de pliegues sobre cualquier material de tela, encima de su color, su estampado y su hilo. k: 1 como está pintado, 0 nada.
 * Va por la uv de la malla sin repetir. Un material por dibujo: si dos piezas llevan dibujos distintos, llevan materiales distintos.
 */
export function plegar(mat, mapa, k = 1) {
  if (mat.userData.pliegues) { mat.userData.pliegues.mapa.value = mapa; mat.userData.pliegues.k.value = mat.userData.pliegues.base = k; return mat; }
  const antes = mat.onBeforeCompile, clave = Object.hasOwn(mat, 'customProgramCacheKey') ? mat.customProgramCacheKey() : '', u = { mapa: { value: mapa }, k: { value: k }, base: k };
  Object.defineProperty(mat.userData, 'pliegues', { value: u, enumerable: false, configurable: true }); // sin enumerar: clone() no intenta copiar la textura
  mat.onBeforeCompile = (s, r) => {
    antes.call(mat, s, r); s.uniforms.uPliegues = u.mapa; s.uniforms.uPliegueK = u.k;
    s.vertexShader = `varying vec2 vPliegue;\n${s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vPliegue = uv;')}`;
    s.fragmentShader = `uniform sampler2D uPliegues; uniform float uPliegueK; varying vec2 vPliegue;\n${s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  { vec3 q = texture2D(uPliegues, vPliegue).rgb * ${SUBE.toFixed(4)}; const vec3 Y = vec3(.3, .55, .15); float l = dot(q, Y), osc = 1. - smoothstep(.015, .14, dot(diffuseColor.rgb, Y)); // sombra del color de la tela, no morada; en lo oscuro se marca más y asoma la luz
  q = max(vec3(0.), mix(vec3(1.), mix(q, vec3(l), .65), uPliegueK * (1. + .5 * osc))); diffuseColor.rgb = diffuseColor.rgb * q + max(l - 1., 0.) * osc * .22 * uPliegueK; diffuseColor.rgb = max(vec3(0.), mix(vec3(dot(diffuseColor.rgb, Y)), diffuseColor.rgb, 1. + .3 * max(0., 1. - l) * uPliegueK)); }`)}`;
  };
  mat.customProgramCacheKey = () => `${clave || 'tejido'}|pliegues`; mat.needsUpdate = true; return mat;
}
export const poner = plegar; // nombre de antes
/** Pieza que comparte material con otra plegada pero no lleva pliegues (cuello, cadera): se mide el hilo y luego toda ella mira la esquina limpia del dibujo. */
export function alisar(malla) { const g = malla.geometry; if (malla.material.map) return malla; enMetros(malla); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return malla; }
/** Falda o faldón de torno: v va por la altura real (1 cintura, 0 bajo), aunque el perfil tenga dobladillo o vuelta por dentro. */
export function uvFalda(geo, arriba, abajo) { const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setY(i, Math.min(1, Math.max(0, (p.getY(i) - abajo) / (arriba - abajo)))); uv.needsUpdate = true; return geo; }

/* ---------- dibujos. Cada uno se pinta una vez y lo comparten todas las personas */
const hechos = new Map(); const guardado = (clave, hacer) => { if (!hechos.has(clave)) hechos.set(clave, hacer()); return hechos.get(clave); };
/** Dibujo de un tubo: u a lo largo, v alrededor. fn(raya): raya(u0, v0, u1, v1, comba, ancho, f). */
const deTubo = (nombre, fuerza, luz, fn) => guardado(`${nombre} ${fuerza}`, () => lienzoTela(1024, 512, (c, W, H) => fn((u0, v0, u1, v1, comba, ancho, f = 1) => { for (const d of [-1, 0, 1]) trazo(c, [[u0 * W, (v0 + d) * H], [(u0 + u1) / 2 * W + comba * W, ((v0 + v1) / 2 + d) * H], [u1 * W, (v1 + d) * H]], ancho * .85, { fuerza: fuerza * f, luz }); })));

/** Mangas: se juntan en el codo y sobre el puño, y bajan del hombro. u: a lo largo; v: alrededor. */
export const mapaManga = (fuerza = .5) => deTubo('manga', fuerza, .45, (raya) => {
  for (const [u, v, l, b, a, f] of [[.05, .10, .24, .02, 26, .8], [.08, .55, .22, -.02, -24, .8], [.12, .82, .20, .015, 20, .7]]) raya(u, v, u + l, v + .10, b, a, f);
  for (const [u, v, dv, b, a, f] of [[.43, .02, .36, .030, 24, 1], [.47, .30, .34, -.026, -22, 1], [.51, .58, .38, .028, 26, 1.1], [.55, .10, .34, -.030, -24, 1.1], [.59, .44, .32, .024, 20, .9], [.63, .74, .30, -.022, -18, .8]]) raya(u, v, u + .035, v + dv, b, a, f);
  for (const [u, v, dv, b, a, f] of [[.80, .15, .34, .018, 16, .8], [.85, .52, .40, -.018, -16, .9], [.90, .02, .36, .014, 15, 1], [.93, .60, .34, -.012, -12, .9]]) raya(u, v, u + .015, v + dv, b, a, f);
});
/** Manga corta: baja suelta del hombro y se abre en el borde. */
export const mapaMangaCorta = (fuerza = .5) => deTubo('mangaCorta', fuerza, .45, (raya) => {
  for (const [u, v, l, dv, b, a, f] of [[.16, .06, .44, .10, .02, 34, .9], [.20, .34, .36, -.06, -.02, -30, .8], [.14, .60, .48, .08, .02, 34, 1], [.24, .84, .34, -.08, .015, 28, .8]]) raya(u, v, u + l, v + dv, b, a, f);
  for (const [u, v, l, dv, a, f] of [[.94, .16, -.34, .05, 30, .9], [.95, .44, -.28, -.05, -28, .9], [.94, .72, -.36, .04, 32, 1], [.95, .95, -.26, -.04, -26, .8]]) raya(u, v, u + l, v + dv, 0, a, f);
});
/** Pantalón: tirones en la ingle, rodilla y quiebre sobre el zapato. */
export const mapaPierna = (fuerza = .5) => deTubo('pierna', fuerza, .4, (raya) => {
  for (const [u, v, l, dv, a, f] of [[.05, .1, .22, .12, 28, .8], [.07, .6, .26, -.1, -26, .8], [.14, .35, .24, .06, 22, .6]]) raya(u, v, u + l, v + dv, .01, a, f);
  for (const [u, v, dv, b, a] of [[.44, .05, .36, .022, 22], [.48, .46, .34, -.02, -20], [.52, .18, .36, .022, 22], [.56, .66, .32, -.018, -18]]) raya(u, v, u + .02, v + dv, b, a, .9);
  for (const [u, v, dv, b, a] of [[.86, .1, .38, .014, 16], [.90, .5, .42, -.014, -16], [.94, .0, .40, .012, 14], [.965, .55, .36, -.010, -12]]) raya(u, v, u + .01, v + dv, b, a);
});
/** Pantalón corto o de pijama hasta la rodilla: tirones en la ingle y caída suelta. */
export const mapaPiernaCorta = (fuerza = .5) => deTubo('piernaCorta', fuerza, .4, (raya) => {
  for (const [u, v, l, dv, a, f] of [[.05, .10, .34, .14, 30, .9], [.07, .60, .38, -.12, -28, .9], [.16, .36, .34, .08, 24, .7]]) raya(u, v, u + l, v + dv, .01, a, f);
  for (const [u, v, l, a, f] of [[.95, .08, -.42, 30, .9], [.94, .33, -.34, -28, .8], [.95, .58, -.46, 32, 1], [.94, .83, -.36, -28, .8]]) raya(u, v, u + l, v + .04, 0, a, f);
});
/** Cuerpo de cualquier prenda de torno: de la axila al pecho, cintura a los lados y espalda. ys: alturas de los puntos del perfil; alto: cuello, en metros desde la cadera. */
export const mapaTorso = (ys, alto, fuerza = .5) => guardado(`torso ${fuerza} ${alto} ${ys.join()}`, () => {
  const n = ys.length - 1, vDe = (y) => { let i = 1; while (i < n && ys[i] < y) i++; return (i - 1 + Math.min(1, Math.max(0, (y - ys[i - 1]) / (ys[i] - ys[i - 1] || 1)))) / n; };
  return lienzoTela(2048, 1024, (c, W, H) => {
    const una = (puntos, ancho, f, s) => { for (const d of [-1, 0, 1]) trazo(c, puntos.map(([a, y]) => [(s * a / TAU + d) * W, (1 - vDe(y * alto)) * H]), ancho * s, { fuerza: fuerza * f, luz: .45, cierra: .34 }); }; // a: ángulo (0 frente, + su izquierda)
    /** Un doblez y, al lado, otro más corto y fino: sueltos y todos iguales parecían arañazos. */
    const raya = (puntos, ancho, f = 1, lados = [-1, 1], junto = -.035) => { for (const s of lados) { una(puntos, ancho, f, s); const [p, q, r] = puntos; una([[mez(p[0], q[0], .3), mez(p[1], q[1], .3) + junto], [q[0], q[1] + junto * 1.1], [mez(q[0], r[0], .6), mez(q[1], r[1], .6) + junto * .9]], ancho * .5, f * .7, s); } };
    // cada lado con los suyos: iguales a los dos lados parecían un dibujo doblado
    raya([[1.36, .73], [.94, .655], [.36, .635]], 21, .95); raya([[1.40, .63], [1.14, .50], [.80, .40]], 17, .8, [1]); raya([[1.36, .66], [1.02, .55], [.58, .50]], 18, .85, [-1]); // axila → pecho
    raya([[1.95, .41], [1.30, .345], [.52, .385]], -18, .85, [1], .03); raya([[2.05, .32], [1.35, .265], [.42, .31]], 18, .9, [-1]); raya([[1.85, .245], [1.12, .19], [.40, .225]], -17, .85, [1], .028); raya([[2.0, .175], [1.35, .135], [.74, .165]], 14, .75, [-1], .03); // cintura
    raya([[1.90, .74], [2.15, .59], [2.42, .40]], -20, .75); raya([[1.9, .37], [2.40, .30], [3.05, .345]], 18, .75, [1]); raya([[1.85, .27], [2.45, .21], [3.10, .245]], -17, .75, [-1], .03); // espalda
  });
});
/** Caída desde la cintura: unos nacen arriba y otros suben del bajo. u alrededor, v de la cintura (1) al bajo (0). sitios: dónde cae cada uno. */
const caida = (nombre, w, sitios, fuerza, reves, nace = 0) => guardado(`${nombre} ${fuerza} ${reves} ${nace}`, () => lienzoTela(w, 1024, (c, W, h) => {
  if (reves) { c.translate(0, h); c.scale(1, -1); } const paso = 1 / sitios.length, X = (u, l, d) => l.map(([du, v]) => [(u + du + d) * W, v * h]);
  for (const d of [-1, 0, 1]) sitios.forEach((u, i) => { const s = i % 2 ? 1 : -1; trazo(c, X(u, [[0, nace + .02 + .03 * (i % 3)], [.006 * s, nace * .7 + .24], [.014 * s, nace * .8 + .46 + .05 * (i % 3)]], d), (nace ? 25 : 32) * s, { fuerza: fuerza * .95, luz: .4, cierra: nace ? .55 : .3 }); trazo(c, X(u + paso * .4, [[.004 * s, .99], [0, .75], [-.008 * s, .42 + .06 * (i % 2)]], d), -44 * s, { fuerza: fuerza * 1.05, luz: .4, cierra: .2 }); });
}));
/** Falda, túnica o faldón que da toda la vuelta. Con uvFalda() en la malla. nace: lo que tapa el cuerpo por arriba (0 a 1), para que ningún pliegue asome por la cintura. */
export const mapaFalda = (fuerza = .5, { nace = 0 } = {}) => caida('falda', 2048, [.05, .13, .23, .32, .42, .49, .58, .68, .77, .88], fuerza, false, nace);
/** Mandil que solo cubre el frente. reves: la malla trae la cintura en v = 0. */
export const mapaDelantal = (fuerza = .4, { reves = false } = {}) => caida('delantal', 1024, [.14, .37, .60, .84], fuerza, reves);
/** Peto plano: tirones desde los tirantes y arrugas en la cintura. v: 1 arriba. */
export const mapaPeto = (fuerza = .45) => guardado(`peto ${fuerza}`, () => lienzoTela(512, 512, (c, W, H) => {
  for (const [l, a, f] of [[[[.06, .10], [.14, .32], [.30, .46]], 20, .9], [[[.95, .12], [.84, .30], [.72, .40]], -20, .8], [[[.03, .72], [.22, .78], [.46, .74]], 20, 1], [[[.97, .84], [.76, .87], [.55, .83]], 18, .9], [[[.10, .93], [.28, .91], [.42, .94]], -14, .7]]) trazo(c, l.map(([x, y]) => [x * W, y * H]), a, { fuerza: fuerza * f, luz: .4 });
}));
/** Bolsillo de parche: borde en sombra, pespunte por dentro y boca un poco vencida. Va por la uv entera de la pieza. v: 1 arriba. */
export const mapaBolsillo = (fuerza = .5) => guardado(`bolsillo ${fuerza}`, () => lienzoTela(256, 256, (c, W, H) => {
  for (let k = 1; k <= 8; k++) { c.strokeStyle = `rgba(${SOMBRA},${(fuerza * .16).toFixed(3)})`; c.lineWidth = 26 * k / 8; c.strokeRect(0, 0, W, H); }
  c.setLineDash([13, 8]); c.lineWidth = 5; c.strokeStyle = `rgba(255,250,240,${Math.min(1, fuerza * 1.5).toFixed(3)})`; c.strokeRect(24, 24, W - 48, H - 48); c.setLineDash([]);
  trazo(c, [[W * .2, H * .2], [W * .5, H * .29], [W * .8, H * .2]], 12, { fuerza: fuerza * .7, luz: .3 });
}));
/** Rollo de tela alrededor del cuello: dobleces cortos y al sesgo. */
export const mapaCapucha = (fuerza = .5) => deTubo('capucha', fuerza, .4, (raya) => { for (const [u, v, l, dv, a, f] of [[.09, .05, .05, .40, 20, .8], [.21, .50, .06, .36, -20, .9], [.33, .10, .07, .42, 24, 1], [.45, .46, .06, .44, -24, 1], [.57, .04, -.06, .40, 24, 1], [.69, .52, -.07, .38, -22, 1], [.81, .12, -.05, .40, 20, .8]]) raya(u, v, u + l, v + dv, .008, a, f); });

/** Sube o baja los pliegues de una persona ya hecha. fuerza: .5 lo normal, 0 los quita. */
export function pintarPliegues(p, { fuerza = .5 } = {}) { p.grupo.traverse((o) => { for (const m of [o.material].flat()) if (m?.userData.pliegues) m.userData.pliegues.k.value = m.userData.pliegues.base * fuerza / .5; }); return p; }
