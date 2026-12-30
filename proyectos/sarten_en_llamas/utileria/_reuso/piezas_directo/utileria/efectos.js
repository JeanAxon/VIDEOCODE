// Efectos: agua, sangre, orina, aceite, leche, lodo, espuma, vapor, humo, olor, polvo, ceniza y tela mojada o manchada. En metros; el mismo segundo `t` da siempre la misma imagen.
// Vale en cualquier modo 3D.
// Cada efecto nace ya visible (para el catálogo) y se mueve con .poner(t, {...}) en cada fotograma. Los tiempos `desde` y `hasta` van en la misma cuenta que `t`.
import * as T from 'three';
import { enMetros, orillar, tejer } from './tejidos.js';
import { v3, cl, lerp, ss, mat } from '../motor/web/formas.js';

const TAU = Math.PI * 2, G = 9.8;
const az = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7 + 74.7) * 43758.5453; return x - Math.floor(x); };
const color = (c) => new T.Color(c);
/** Marca para el catálogo: caja que ocupa el efecto en marcha (sus formas se mueven en la gráfica y no se pueden medir). El motor normal no debe perfilar en negro lo translúcido. */
const retrato = (grupo, min, max, perfila = null) => { grupo.userData.efecto = { min, max }; for (const o of perfila ? grupo.children.filter((x) => x !== perfila) : [grupo]) o.userData.sinContorno = true; return grupo; };

/* ---------- texturas que se calculan una vez */
let RUIDO, POMPAS;
/** Ruido suave que se repite sin costura: cuatro capas distintas en r, g, b y a. */
function ruido() {
  if (RUIDO) return RUIDO; const N = 256, d = new Uint8Array(N * N * 4);
  for (let c = 0; c < 4; c++) {
    const suma = new Float32Array(N * N); let peso = 0;
    for (let o = 0, n = 4, k = 1; o < 5; o++, n *= 2, k *= .52) {
      peso += k; const v = Float32Array.from({ length: n * n }, (_, i) => az(i, c * 9 + o + 1)), s = N / n;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const a = x / s | 0, b = y / s | 0, e = (a + 1) % n, f = (b + 1) % n; let u = x / s - a, w = y / s - b; u = u * u * (3 - 2 * u); w = w * w * (3 - 2 * w);
        suma[y * N + x] += k * ((v[b * n + a] * (1 - u) + v[b * n + e] * u) * (1 - w) + (v[f * n + a] * (1 - u) + v[f * n + e] * u) * w);
      }
    }
    for (let i = 0; i < N * N; i++) d[i * 4 + c] = 255 * cl((suma[i] / peso - .5) * 1.7 + .5);
  }
  RUIDO = new T.DataTexture(d, N, N); return acabar(RUIDO);
}
const acabar = (t) => { t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; };
/** Burbujas de todos los tamaños apretadas: rg = inclinación, b = altura. */
function pompas() {
  if (POMPAS) return POMPAS; const N = 512, h = new Float32Array(N * N), d = new Uint8Array(N * N * 4);
  for (let i = 0; i < 2600; i++) {
    const r = i < 26 ? 17 + 7 * az(i, 1) : i < 620 ? 8 + 6 * az(i, 1) : 4 + 4 * az(i, 1), X = az(i, 2) * N, Y = az(i, 3) * N, base = az(i, 4) * 7;
    for (let y = Math.ceil(Y - r); y <= Y + r; y++) for (let x = Math.ceil(X - r); x <= X + r; x++) {
      const q = r * r - (x - X) ** 2 - (y - Y) ** 2; if (q <= 0) continue; const k = ((y + N) % N) * N + (x + N) % N; h[k] = Math.max(h[k], base + Math.sqrt(q) * .8);
    }
  }
  const en = (x, y) => h[((y + N) % N) * N + (x + N) % N];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = (y * N + x) * 4; d[k] = 127 + 127 * cl((en(x - 1, y) - en(x + 1, y)) * .3, -1, 1); d[k + 1] = 127 + 127 * cl((en(x, y - 1) - en(x, y + 1)) * .3, -1, 1); d[k + 2] = cl(en(x, y) / 26) * 255; d[k + 3] = 255; }
  POMPAS = new T.DataTexture(d, N, N); return acabar(POMPAS);
}

/* ---------- agua: se transparenta de frente, se oscurece en los bordes y refleja la luz */
const FIN_AGUA = `{ float nv = abs(dot(normal, normalize(vViewPosition))), borde = pow(1. - nv, 1.8);
  vec3 br = reflectedLight.directSpecular + reflectedLight.indirectSpecular; float luz = clamp(dot(br, vec3(.4)), 0., 1.);
  outgoingLight = (reflectedLight.directDiffuse + reflectedLight.indirectDiffuse) * mix(vec3(1.), uHondo, borde) + br * 1.35;
  diffuseColor.a = clamp(mix(uCuerpo, .96, borde) + luz * 1.1, 0., 1.); }
#include <opaque_fragment>`;
/**
 * Líquidos con nombre: { liquido: 'sangre' } en cualquier efecto de agua y en mojar(). tono y hondo: color de frente y en los bordes; cuerpo: 0 cristalino, 1 opaco;
 * espeso: 0 salpica como el agua, 1 cae como miel; tiñe y cubre: cuánto colorea una tela y cuánto tapa su color.
 */
export const LIQUIDOS = {
  agua: { tono: '#6cc4ea', espeso: 0, tiñe: 0, cubre: 0 },
  orina: { tono: '#f7cf2c', hondo: '#a86a06', cuerpo: .42, espeso: 0, tiñe: .75, cubre: .12 },
  sangre: { tono: '#6e070b', hondo: '#230203', cuerpo: .95, espeso: .5, tiñe: 1, cubre: .86 },
  aceite: { tono: '#a9a81e', hondo: '#3f4a04', cuerpo: .4, espeso: .65, tiñe: .45, cubre: .1 },
  leche: { tono: '#fbf6ea', hondo: '#cfc3ad', cuerpo: .98, espeso: .15, tiñe: 0, cubre: .25 },
  lodo: { tono: '#6b4a2c', hondo: '#2e1c0e', cuerpo: 1, espeso: .8, tiñe: 1, cubre: .92 },
};
/** Lo pedido a mano manda sobre lo del nombre; `cuerpo` es el que usa cada efecto si no se dice ninguno. */
const elegir = ({ liquido = 'agua', cuerpo, ...o }, propio) => { const L = LIQUIDOS[liquido]; if (!L) throw new Error(`líquido «${liquido}»: hay ${Object.keys(LIQUIDOS).join(', ')}`); const dado = Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)); return { ...L, ...dado, cuerpo: cuerpo ?? L.cuerpo ?? propio }; };
/** Material de agua u otro líquido. hondo: tono de los bordes; cuerpo: 0 cristalino, 1 opaco. */
function materialLiquido({ tono = '#6cc4ea', hondo, cuerpo = .3, espeso, tiñe, cubre, ...r } = {}, clave = '', cambia = null) {
  const c = color(tono), h = hondo ? color(hondo) : c.clone().multiplyScalar(.28), rel = new T.Color(...['r', 'g', 'b'].map((k) => Math.min(1, h[k] / Math.max(.02, c[k]))));
  const m = new T.MeshPhysicalMaterial({ color: c, roughness: .06, envMapIntensity: 1.5, transparent: true, depthWrite: false, ...r });
  m.userData.u = { uHondo: { value: rel }, uCuerpo: { value: cuerpo } };
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, m.userData.u); s.fragmentShader = `uniform vec3 uHondo; uniform float uCuerpo;\n${s.fragmentShader.replace('#include <opaque_fragment>', FIN_AGUA)}`; cambia?.(s); };
  m.customProgramCacheKey = () => `liquido_${clave}`; return m;
}
/** Malla de anillos que se rehace en cada fotograma, con la costura lisa. */
function anillos(n, m, material) {
  const g = new T.BufferGeometry(), p = new Float32Array(n * (m + 1) * 3), ix = [];
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
  g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('aAgua', new T.BufferAttribute(new Float32Array(n * (m + 1) * 2), 2)); g.setIndex(ix); const o = new T.Mesh(g, material); o.frustumCulled = false;
  return { o, agua: (i, f) => { for (let j = 0; j <= m; j++) g.attributes.aAgua.setXY(i * (m + 1) + j, j / m, f); g.attributes.aAgua.needsUpdate = true; }, pon: (i, j, x, y, z) => { p.set([x, y, z], (i * (m + 1) + j) * 3); }, listo() {
    g.attributes.position.needsUpdate = true; g.computeVertexNormals(); const N = g.attributes.normal;
    for (let i = 0; i < n; i++) { const a = i * (m + 1), b = a + m, q = v3(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, q.x, q.y, q.z); N.setXYZ(b, q.x, q.y, q.z); }
  } };
}
const OBJ = new T.Object3D(), ARRIBA = v3(0, 1, 0), VEL = v3(0, 0, 0);
/** Gotas en vuelo: redondas despacio, estiradas deprisa. */
function gotas(n, material) {
  const g = new T.SphereGeometry(1, 12, 9), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) { const y = p.getY(i); p.setXYZ(i, p.getX(i) * (1 + y * .35), y * 1.35, p.getZ(i) * (1 + y * .35)); } g.computeVertexNormals();
  const o = new T.InstancedMesh(g, material, n); o.frustumCulled = false;
  return { o, pon(i, x, y, z, r, vx = 0, vy = 0, vz = 0) {
    OBJ.position.set(x, y, z); VEL.set(vx, vy, vz); const v = VEL.length(), e = 1 + Math.min(1.5, v * .3); if (v > .01) OBJ.quaternion.setFromUnitVectors(ARRIBA, VEL.divideScalar(v)); else OBJ.quaternion.identity();
    OBJ.scale.set(r / Math.sqrt(e), r * e, r / Math.sqrt(e)); OBJ.updateMatrix(); o.setMatrixAt(i, OBJ.matrix);
  }, listo() { o.instanceMatrix.needsUpdate = true; } };
}

/**
 * Chorro que cae de una boca a un punto, se afina al acelerar y se rompe en gotas. familia: agua
 * .poner(t, { de, a, alto, desde, hasta }): alto = cuánto sube antes de caer; hasta = cuándo se cierra (menos de 0,08 s abierto: una sola gota). Devuelve en qué segundo llega abajo.
 */
export function crearChorroAgua({ radio = .02, ...o } = {}) {
  const { tono, hondo, cuerpo, espeso: E } = elegir(o, .3);
  const grupo = new T.Group(), m = materialLiquido({ tono, hondo, cuerpo }, 'liso'), NS = 90, NA = 18, tubo = anillos(NS, NA, materialLiquido({ tono, hondo, cuerpo }, 'chorro', (s) => {
    Object.assign(s.uniforms, { uRuido: { value: ruido() }, uLiso: { value: 1.5 * (1 - .8 * E) } }); s.vertexShader = `attribute vec2 aAgua; varying vec2 vL;\n${s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vL = aAgua;')}`;
    s.fragmentShader = `varying vec2 vL; uniform sampler2D uRuido; uniform float uLiso;\n${s.fragmentShader.replace('#include <normal_fragment_maps>', `{ vec2 q = vec2(vL.x * 2., vL.y * 1.4); normal = normalize(normal + vec3(texture2D(uRuido, q).r - .5, (texture2D(uRuido, q * vec2(2., 2.2)).g - .5) * .5, 0.) * uLiso); }`)}`;
  })), sueltas = gotas(34, m); tubo.o.renderOrder = 3; sueltas.o.renderOrder = 3; grupo.add(tubo.o, sueltas.o);
  const poner = (t, { de = [0, .8, 0], a = [.12, 0, 0], alto = 0, desde = -9, hasta = 1e6 } = {}) => {
    const A = v3(...de), B = v3(...a), sube = Math.sqrt(2 * G * Math.max(0, alto)), TT = sube / G + Math.sqrt(2 * Math.max(.01, A.y + alto - B.y) / G), V = v3((B.x - A.x) / TT, sube, (B.z - A.z) / TT);
    const en = (q) => v3(A.x + V.x * q, A.y + V.y * q - G * q * q / 2, A.z + V.z * q), vel = (q) => v3(V.x, V.y - G * q, V.z), v0 = Math.max(.7, V.length());
    const gota = hasta - desde < .08, medio = t - (desde + hasta) / 2, mitad = radio * 1.7 / Math.max(.9, vel(Math.max(0, medio)).length()), ini = gota ? medio - mitad : cl(t - hasta, 0, TT), fin = gota ? medio + mitad : cl(t - desde, 0, TT), hay = gota ? medio > 0 && medio < TT : fin - ini > .012; tubo.o.visible = hay;
    if (hay) { const X = v3(1, 0, 0), Z = v3(0, 0, 1), eje = v3(0, 0, 0);
      for (let i = 0; i < NS; i++) {
        const k = i / (NS - 1), q = lerp(ini, fin, k), P = en(q), v = vel(q), f = t - q; eje.copy(v).normalize(); if (Math.abs(eje.x) > .9) X.set(0, 0, 1); else X.set(1, 0, 0); Z.crossVectors(X, eje).normalize(); X.crossVectors(eje, Z);
        // `f` es el momento en que ese trozo salió de la boca: los nudos bajan con el agua en vez de temblar en el sitio
        const nudo = Math.sin(f * 41) * .5 + Math.sin(f * 67 + 1.3) * .32 + Math.sin(f * 113 + 2) * .22, baja = cl(q / TT), punta = Math.min(1, Math.sqrt(Math.max(0, (fin >= TT ? 1 : (1 - k) * 9))), ini > 0 ? Math.sqrt(k * 9) : 1);
        const r = gota ? radio * Math.sin(Math.PI * k ** 1.7) ** .75 : radio * Math.max(.42, Math.sqrt(v0 / Math.max(v0, v.length() + .4))) * (1 + nudo * (.09 + .4 * baja * baja) * (1 - .75 * E)) * punta, giro = f * 9 + q * 5, plano = 1 - .32 * (.5 + .5 * Math.sin(f * 17)); tubo.agua(i, f);
        for (let j = 0; j <= NA; j++) { const w = j / NA * TAU, c = Math.cos(w), s = Math.sin(w) * plano, x = r * (c * Math.cos(giro) - s * Math.sin(giro)), z = r * (c * Math.sin(giro) + s * Math.cos(giro)); tubo.pon(i, j, P.x + X.x * x + Z.x * z, P.y + X.y * x + Z.y * z, P.z + X.z * x + Z.z * z); }
      } tubo.listo(); }
    for (let i = 0; i < 34; i++) { // cada una sale de la boca una vez por ciclo, un poco abierta
      const ciclo = TT * 1.02, n = Math.floor(t / ciclo + az(i, 1)), nace = (n - az(i, 1)) * ciclo, q = t - nace, s = n * 17 + i, abre = radio * (1.1 + 2.4 * az(s, 3)) * (q / TT) ** 1.6, w = az(s, 2) * TAU, viva = i < 34 * (1 - E) && q > TT * .3 && q < TT && nace > desde && nace < hasta, P = en(q), v = vel(q);
      sueltas.pon(i, P.x + Math.cos(w) * abre, P.y, P.z + Math.sin(w) * abre, viva ? radio * (.1 + .2 * az(s, 4) ** 2) : 1e-5, v.x, v.y, v.z);
    } sueltas.listo(); return desde + TT;
  };
  poner(1.37); return { grupo: retrato(grupo, [-.12, 0, -.08], [.24, .82, .08]), poner, material: m };
}

/**
 * Salpicadura: corona de agua y gotas que saltan y caen. Un golpe, o seguida mientras cae un chorro. familia: agua
 * .poner(t, { en, desde, hasta, fuerza, suelo }): con `hasta`, no para hasta ese segundo; suelo = altura donde desaparecen las gotas; labio: false = sin corona (contra una pared o una tela).
 */
export function crearSalpicaduraAgua({ n = 90, ...o } = {}) {
  const { tono, hondo, cuerpo, espeso: E } = elegir(o, .35);
  const grupo = new T.Group(), m = materialLiquido({ tono, hondo, cuerpo }, 'liso'), mc = materialLiquido({ tono, hondo, cuerpo: cuerpo * .8, side: T.DoubleSide }, 'liso'), NR = 16, NA = 130, corona = anillos(NR, NA, mc), g = gotas(n, m); corona.o.renderOrder = 4; g.o.renderOrder = 5; grupo.add(corona.o, g.o);
  const poner = (t, { en = [0, 0, 0], desde = 0, hasta = null, fuerza = 1, suelo = en[1], labio = true } = {}) => {
    const [X, Y, Z] = en, u = t - desde, seguida = hasta !== null, F = Math.sqrt(fuerza);
    const late = seguida ? .3 * ss(0, .1, u) * (1 - ss(0, .15, t - hasta)) : Math.sin(cl(u / .36) * Math.PI) ** .8, H = .15 * fuerza * late * (1 - .55 * E), R = (seguida ? .045 : .03 + .3 * Math.sqrt(Math.max(0, u)) * .55) * F * (1 - .4 * E); corona.o.visible = labio && H > .002;
    if (corona.o.visible) { for (let i = 0; i < NR; i++) for (let j = 0; j <= NA; j++) {
      const k = i / (NR - 1), w = j / NA * TAU, tt = seguida ? t * 9 : 0, lob = Math.abs(Math.sin(w * 6.5 + .4 * Math.sin(w * 3 + tt) + tt * .3)) ** .6, pico = .62 + .3 * lob + .1 * Math.sin(w * 2 + 1 + tt), s = Math.sin(k * 1.75) / Math.sin(1.57), r = R * (.8 + .5 * k ** 2.2 + .16 * k ** 6 + .03 * Math.sin(w * 5 + 2)), y = H * pico * s;
      corona.pon(i, j, X + Math.cos(w) * r, Y + y, Z + Math.sin(w) * r); } corona.listo(); }
    for (let i = 0; i < n; i++) {
      const dura = .62, c = seguida ? Math.floor((t - desde) / dura - az(i, 9)) : 0, nace = seguida ? desde + (c + az(i, 9)) * dura : desde + az(i, 6) * .07, q = t - nace, s = i + c * 31, w = az(s, 1) * TAU, fino = az(s, 4);
      const vy = (.6 + 1.7 * az(s, 2) ** 1.4) * F * (seguida ? .75 : 1.1) * (1 - .45 * E), vr = (.12 + .75 * az(s, 3)) * F * (1 - .4 * E), r0 = R * .8, x = X + Math.cos(w) * (Math.min(r0, .05 * F) + vr * q), y = Y + vy * q - G * q * q / 2, z = Z + Math.sin(w) * (Math.min(r0, .05 * F) + vr * q);
      const viva = i < n * (1 - .6 * E) && q > 0 && y > suelo - .004 && c >= 0 && (!seguida || nace < hasta); g.pon(i, x, y, z, viva ? (.0022 + .0085 * fino ** 3) * F * (1 + .6 * E) : 1e-5, Math.cos(w) * vr, vy - G * q, Math.sin(w) * vr);
    } g.listo();
  };
  poner(.13); return { grupo: retrato(grupo, [-.18, 0, -.18], [.18, .3, .18]), poner, material: m };
}

const OLAS = `uniform vec4 uGolpe[4]; uniform float uT, uOla, uBorde, uEspeso; uniform vec2 uMide; uniform sampler2D uRuido;
float ola(vec2 p) { float y = uOla * (texture2D(uRuido, p * .9 + vec2(uT * .05, uT * .03)).r + texture2D(uRuido, p * 1.7 - vec2(uT * .06, -uT * .045)).g - 1.) * .02;
  for (int i = 0; i < 4; i++) { float f = uGolpe[i].w; if (f == 0.) continue; float e = uT - uGolpe[i].z, d = distance(p, uGolpe[i].xy); if (e <= 0.) continue;
    float llega = smoothstep(0., .07, e * .55 - d), cae = f > 0. ? 1. : exp(-e * 1.6); y += abs(f) * .011 * llega * cae * (1. - .55 * uEspeso) * (1. - .8 * uBorde) * sin(d * mix(78., 55., uEspeso) - e * mix(24., 11., uEspeso)) * exp(-d * (3.6 + 5. * uEspeso)) / (1. + d * 3.); }
  return y; }`;
/**
 * Superficie de agua con ondas; charco: true = mancha de orilla irregular que crece en el suelo; otra semilla, otra silueta. familia: agua
 * .poner(t, { golpes, crece }): golpes = hasta 4 [x, z, segundo, fuerza], en metros desde el centro; `seguido` en quinto lugar si ahí cae un chorro. crece: 0 a 1 (charco).
 */
/** Agua limpia sobre un suelo: no tiene color propio. Oscurece un poco lo que moja y, cuanto más de lado se mira, más refleja. */
const FIN_CHARCO = `{ float nv = clamp(dot(normal, normalize(vViewPosition)), 0., 1.), refleja = .02 + .98 * pow(1. - nv, 5.); vec3 br = reflectedLight.directSpecular + reflectedLight.indirectSpecular; float luz = clamp(dot(br, vec3(.4)), 0., 1.), a = clamp(.46 + refleja * .5 + luz * .6, 0., .94);
  outgoingLight = (reflectedLight.directDiffuse + reflectedLight.indirectDiffuse) * vec3(.30, .34, .37) * (.46 / a) + br * 1.5 / a; diffuseColor.a = clamp(a, 0., .94); }
#include <opaque_fragment>`;
export function crearSuperficieAgua({ ancho = .8, fondo = ancho, olas = 1, espuma = .8, charco = false, semilla = 0, ...o } = {}) {
  const { tono, hondo, cuerpo, espeso: E } = elegir(o, .55), limpio = charco && !o.tono && (o.liquido ?? 'agua') === 'agua';
  const NR = 40, NA = 96, pos = [], ix = []; for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) { const r = i / NR, w = j / NA * TAU; pos.push(Math.cos(w) * r * ancho / 2, 0, Math.sin(w) * r * fondo / 2); if (i < NR && j < NA) { const a = i * (NA + 1) + j, b = a + NA + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); } }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('aR', new T.Float32BufferAttribute(Array.from({ length: pos.length / 3 }, (_, k) => Math.floor(k / (NA + 1)) / NR), 1)); geo.setIndex(ix); geo.computeVertexNormals();
  const u = { uGolpe: { value: Array.from({ length: 4 }, () => new T.Vector4()) }, uT: { value: 0 }, uOla: { value: olas * (1 - .5 * E) * (charco ? .3 : 1) }, uEspeso: { value: E }, uClaro: { value: color(tono).lerp(color('#ffffff'), E ? .25 : 1) }, uBorde: { value: charco ? 1 : 0 }, uForma: { value: new T.Vector3(semilla * .37 + .11, 1, 2 / ancho) }, uMide: { value: new T.Vector2(1, 1) }, uRuido: { value: ruido() }, uEspuma: { value: espuma }, uPompas: { value: pompas() } };
  const m = materialLiquido({ tono, hondo, cuerpo, roughness: .05, side: T.DoubleSide }, limpio ? 'charco' : 'olas', (s) => {
    Object.assign(s.uniforms, u); if (limpio) s.fragmentShader = s.fragmentShader.replace(FIN_AGUA, FIN_CHARCO);
    s.vertexShader = `attribute float aR; uniform vec3 uForma; varying vec2 vP; varying float vR; varying vec3 vNx, vNy, vNz;\n${OLAS}\n${s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position;
  if (uBorde > 0.) { vec2 a = normalize(position.xz + 1e-6), z = vec2(uForma.x, uForma.x * 1.7 + uForma.y * .1); float l = textureLod(uRuido, a * .13 + z, 2.).r * .65 + textureLod(uRuido, a * .3 + z.yx, 2.).g * .35; transformed.xz *= clamp(.78 + (l - .5) * (.7 + 1.1 * uForma.y), .4, 1.12); }
  vP = transformed.xz * uMide; vR = aR; vNx = normalize(normalMatrix * vec3(1., 0., 0.)); vNy = normalize(normalMatrix * vec3(0., 1., 0.)); vNz = normalize(normalMatrix * vec3(0., 0., 1.));
  transformed.y += ola(vP) * (1. - smoothstep(.93, 1., aR)) + uBorde * .006 * sqrt(max(0., 1. - pow(aR, 6.)));`)}`;
    s.fragmentShader = `varying vec2 vP; varying float vR; varying vec3 vNx, vNy, vNz; uniform float uEspuma; uniform vec3 uClaro; uniform sampler2D uPompas;\n${OLAS}\n${s.fragmentShader.replace('#include <normal_fragment_maps>', `{ float e = .003, y = ola(vP), dx = (ola(vP + vec2(e, 0.)) - y) / e, dz = (ola(vP + vec2(0., e)) - y) / e; vec2 fuera = normalize(vP + 1e-5) * uBorde * smoothstep(.9, 1., vR) * 1.4;
  normal = normalize(vNy - vNx * (dx - fuera.x) - vNz * (dz - fuera.y)); }`).replace('#include <color_fragment>', `#include <color_fragment>
  { float n1 = texture2D(uRuido, vP * 1.6 + uT * .03).b, n2 = texture2D(uRuido, vP * 2.3 - uT * .04).a, red = 1. - smoothstep(0., .07, abs(n1 - n2)); diffuseColor.rgb = mix(diffuseColor.rgb, mix(diffuseColor.rgb, vec3(1.), .8), red * .2 * (1. - uEspeso) * (1. - uBorde));
    float hierve = 0.; for (int i = 0; i < 4; i++) if (uGolpe[i].w > 0. && uT > uGolpe[i].z) hierve += uGolpe[i].w * smoothstep(.13, .02, distance(vP, uGolpe[i].xy)) * smoothstep(0., .3, uT - uGolpe[i].z);
    float blanco = smoothstep(.62, .42, texture2D(uPompas, vP * 5. + vec2(uT * .13, -uT * .1)).b * .5 + texture2D(uRuido, vP * 5. + vec2(uT * .4, -uT * .3)).r / max(.05, hierve * 1.7)) * min(1., hierve) * uEspuma * max(0., 1. - 1.6 * uEspeso); diffuseColor.rgb = mix(diffuseColor.rgb, mix(uClaro, diffuseColor.rgb, .25), blanco); vBlanco = blanco; }`).replace('diffuseColor.a = clamp(', 'diffuseColor.a = clamp(vBlanco * .6 + ')}`;
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'float vBlanco = 0.;\nvoid main() {');
  });
  const grupo = new T.Group(), malla = new T.Mesh(geo, m); malla.receiveShadow = true; malla.renderOrder = 2; grupo.add(malla);
  const poner = (t, { golpes = [], crece = 1 } = {}) => { u.uT.value = t; const k = Math.max(.001, crece); malla.scale.set(k, 1, k); u.uMide.value.set(k, k); u.uForma.value.y = k; for (let i = 0; i < 4; i++) { const q = golpes[i]; u.uGolpe.value[i].set(...(q ? [q[0], q[1], q[2], (q[4] ? 1 : -1) * (q[3] ?? 1)] : [0, 0, 0, 0])); } };
  poner(1.2, { golpes: [[.05, .03, 0, 1]] }); return { grupo: retrato(grupo, [-ancho / 2, -.02, -fondo / 2], [ancho / 2, .05, fondo / 2]), poner, material: m };
}

/**
 * Espuma de jabón que se forma de verdad: encaje de burbujas, islas que se juntan y lomos que brotan donde se agita y empujan a los viejos hacia fuera. familia: espuma
 * .poner(t, k, { nace, asienta }): k de 0 a 1, cuánta se ha formado; nace = [x, z] donde golpea el agua o frota la mano; asienta 0 a 1: baja y se le abren huecos.
 * Sirve de montón (en la mano, en un plato) o de capa sobre una tina (ancho grande, alto pequeño).
 */
export function crearEspumaJabon({ ancho = .4, fondo = ancho * .8, alto = .14, tono = '#ffffff', sombra = '#9cc4dc', semilla = 0, grano = 6.5 } = {}) {
  const A = ancho / 2, B = fondo / 2, NR = 90, NA = 180, rl = Math.min(alto * .5, A * .42), n = Math.min(120, Math.round(16 + 3 * A * B / (rl * rl))), K = alto * .035, dat = new Float32Array(n * 4), tex = new T.DataTexture(dat, n, 1, T.RGBAFormat, T.FloatType);
  /** Dónde está cada lomo en este momento: los que nacen salen del sitio agitado y los viejos ya van por la orilla. */
  const lomos = (t, k, [sx, sz], asienta) => { const frente = .86 * Math.sqrt(Math.max(.02, k));
    for (let i = 0; i < n; i++) {
      const isla = i % 6 === 5, brota = isla ? .04 + .5 * az(i, semilla + 5) : i / n * .97, edad = k - brota, w = i * 2.39996 + semilla, terco = 1 + .5 * (1 - k) * (Math.sin(w * 2 + semilla) * .5 + Math.sin(w * 3 + 1) * .5);
      const q = isla ? .45 + .4 * az(i, semilla + 6) : Math.min(.86, .86 * Math.sqrt(Math.max(0, edad)) * terco), g = edad <= 0 ? 0 : ss(0, isla ? .3 : .14, edad) * (1 + .22 * Math.exp(-(((edad - .13) / .06) ** 2)));
      const cima = Math.max(0, 1 - (q / Math.max(.2, frente * 1.05)) ** 2.4) * (isla ? .22 : 1), r = rl * 1.45 * (.42 + .75 * az(i, semilla + 1) ** 1.5) * (.6 + .4 * cima) * g * (1 + .045 * Math.sin(t * (1.3 + az(i, 3)) + i)), H = alto * (.14 + .86 * ss(0, 1, k * 1.05)) * (1 - .4 * asienta);
      const s = 1 - q / .86, j = .006 * Math.min(1, edad * 6), y = Math.min(H * (.1 + .9 * cima * (.5 + .5 * az(i, semilla + 2))), r * 1.15) * (.25 + .75 * g);
      dat.set([sx * s + Math.cos(w) * q * (A - rl * .6) + j * Math.sin(t * .9 + i * 2), y, sz * s + Math.sin(w) * q * (B - rl * .6) + j * Math.cos(t * .8 + i), r], i * 4);
    } tex.needsUpdate = true; };
  const altura = (x, z) => { let s = 0; for (let i = 0; i < n; i++) { const r = dat[i * 4 + 3], d = r * r - (x - dat[i * 4]) ** 2 - (z - dat[i * 4 + 2]) ** 2; if (d > 0) s += Math.exp(dat[i * 4 + 1] * (d / r / r) ** .62 / K); } return s > 1 ? Math.log(s) * K : 0; };
  lomos(0, 1, [0, 0], 0);
  const pos = [], ix = []; for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) { const r = i / NR * 1.03, w = j / NA * TAU, x = Math.cos(w) * r * A, z = Math.sin(w) * r * B; pos.push(x, altura(x, z), z); if (i < NR && j < NA) { const a = i * (NA + 1) + j, b = a + NA + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals();
  const u = { uLomos: { value: tex }, uK: { value: K }, uMitad: { value: new T.Vector2(A, B) }, uPompas: { value: pompas() }, uSombra: { value: color(sombra) }, uAlto: { value: alto }, uGrano: { value: grano }, uAsienta: { value: 0 } };
  // cada lomo lleva sus burbujas pegadas (vDe): al moverse él, se mueven ellas; la falda fina de alrededor es el encaje
  const VERT = `uniform sampler2D uLomos; uniform float uK; uniform vec2 uMitad; varying vec3 vQ, vM; varying mat3 vG; flat varying vec3 vDe;
float lomo(vec2 p, out vec3 de) { float s = 0., mejor = -1e3, velo = 0.; de = vec3(0.);
  for (int i = 0; i < ${n}; i++) { vec4 c = texelFetch(uLomos, ivec2(i, 0), 0); if (c.w < .0005) continue; vec2 v = p - c.xz; float l = dot(v, v), d = c.w * c.w - l, h = d > 0. ? c.y * pow(d / (c.w * c.w), .62) : -sqrt(l) - .02; if (d > 0.) s += exp(h / uK); if (h > mejor) { mejor = h; de = vec3(c.xz, float(i)); }
    velo = max(velo, 1. - smoothstep(c.w * .7, c.w * 1.55 + .022, sqrt(l))); }
  return max(s > 1. ? log(s) * uK : 0., .0058 * velo * (1. - smoothstep(.97, 1.02, length(p / uMitad)))); }`;
  const mover = (s) => { Object.assign(s.uniforms, u); s.vertexShader = `${VERT}\n${s.vertexShader.replace('#include <begin_vertex>', `vec3 de, nada, transformed = position; float e = .003; transformed.y = lomo(position.xz, de);
  vM = normalize(vec3(transformed.y - lomo(position.xz + vec2(e, 0.), nada), e, transformed.y - lomo(position.xz + vec2(0., e), nada))); vQ = transformed; vDe = de; vG = normalMatrix;`)}`; };
  const m = new T.MeshPhysicalMaterial({ color: tono, roughness: .32, clearcoat: .5, clearcoatRoughness: .2 }), md = new T.MeshDepthMaterial(); md.onBeforeCompile = mover; md.customProgramCacheKey = () => `espuma_sombra_${n}`;
  m.onBeforeCompile = (s) => { mover(s);
    s.fragmentShader = `varying vec3 vQ, vM; varying mat3 vG; flat varying vec3 vDe; uniform sampler2D uPompas; uniform vec3 uSombra; uniform float uAlto, uGrano, uAsienta; float vHoyo;\n${s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>\n vec3 pesa = pow(abs(normalize(vM)), vec3(4.)); pesa /= pesa.x + pesa.y + pesa.z; vec3 q = (vQ - vec3(vDe.x, 0., vDe.y) + vDe.z * vec3(.137, .071, .219)) * uGrano;
  vec2 ax = dFdx(vQ.xz) * uGrano, ay = dFdy(vQ.xz) * uGrano; float bx = dFdx(vQ.y) * uGrano, by = dFdy(vQ.y) * uGrano;
  vec3 tx = textureGrad(uPompas, q.zy, vec2(ax.y, bx), vec2(ay.y, by)).xyz, ty = textureGrad(uPompas, q.xz, ax, ay).xyz, tz = textureGrad(uPompas, q.xy, vec2(ax.x, bx), vec2(ay.x, by)).xyz; vHoyo = tx.z * pesa.x + ty.z * pesa.y + tz.z * pesa.z;
  if (vHoyo < 1. - vQ.y / (.0068 + .02 * uAsienta) || vQ.y < .0004) discard;
  float hondo = (1. - smoothstep(.15, .7, vHoyo)) * .95 + (1. - smoothstep(0., .45, vQ.y / uAlto)) * .3; diffuseColor.rgb = mix(diffuseColor.rgb, uSombra, clamp(hondo, 0., .85));`)
      .replace('#include <normal_fragment_maps>', `{ vec3 n = normalize(vM) + 1.05 * (vec3(0., tx.y * 2. - 1., tx.x * 2. - 1.) * pesa.x + vec3(ty.x * 2. - 1., 0., ty.y * 2. - 1.) * pesa.y + vec3(tz.x * 2. - 1., tz.y * 2. - 1., 0.) * pesa.z); normal = normalize(vG * n); }`)}`;
  }; m.customProgramCacheKey = () => `espuma_v2_${n}`;
  const grupo = new T.Group(), masa = new T.Mesh(g, m); masa.castShadow = masa.receiveShadow = true; masa.customDepthMaterial = md; masa.frustumCulled = false;
  const NP = Math.min(90, 24 + n), mp = materialLiquido({ tono: '#eaf8ff', hondo: '#5fa9d0', cuerpo: .1 }, 'liso'), P = new T.InstancedMesh(new T.SphereGeometry(1, 18, 14), mp, NP); P.frustumCulled = false; P.renderOrder = 3; grupo.add(masa, P);
  const poner = (t = 0, k = 1, { nace = [0, 0], asienta = 0 } = {}) => {
    lomos(t, k, nace, asienta); u.uAsienta.value = asienta; masa.visible = k > .002;
    for (let i = 0; i < NP; i++) { // pompas: se hinchan sobre un lomo, viajan con él y revientan
      const dura = .7 + 1.7 * az(i, 5), f = t / dura + az(i, 6), v = Math.floor(f), q = f - v, s = i + v * 41, l = Math.floor(az(s, 7) * n) * 4, R = dat[l + 3], a = az(s, 8) * TAU, d = R * .75 * Math.sqrt(az(s, 10)), x = dat[l] + Math.cos(a) * d, z = dat[l + 2] + Math.sin(a) * d, y = R > .004 ? altura(x, z) : 0, r = (.0035 + .0105 * az(s, 9) ** 2.2) * ss(0, .5, q) * (q > .93 ? 1 + (q - .93) * 4 : 1) * (q > .985 ? 0 : 1);
      OBJ.position.set(x, y + r * .4, z); OBJ.quaternion.identity(); OBJ.scale.setScalar(y > .004 ? Math.max(1e-5, r) : 1e-5); OBJ.updateMatrix(); P.setMatrixAt(i, OBJ.matrix); } P.instanceMatrix.needsUpdate = true;
  };
  poner(.6, 1); return { grupo: retrato(grupo, [-A, 0, -B], [A, alto, B]), poner, altura, material: m };
}

/* ---------- vapor, olor y nubes de polvo: láminas que miran a la cámara con ruido que se retuerce */
export function lamina({ ancho, alto, tono, sombra, fuerza, bola, hebras, semilla }) {
  const u = { uRuido: { value: ruido() }, uTono: { value: color(tono) }, uSombra: { value: color(sombra) }, uT: { value: 0 }, uFuerza: { value: fuerza }, uEdad: { value: .4 }, uHebras: { value: hebras }, uSem: { value: semilla }, uAspecto: { value: ancho / alto }, uTam: { value: 1 }, uFin: { value: 1 }, uAbre: { value: 1 }, uLleno: { value: 0 } };
  const m = new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: T.DoubleSide, defines: bola ? { BOLA: 1, LUZ: '1.5' } : { LUZ: '1.9' },
    vertexShader: `varying vec2 vU; uniform float uTam;
void main() { vU = uv; vec4 c = modelViewMatrix * vec4(0., ${bola ? '0.' : 'position.y * uTam'}, 0., 1.); float e = length(modelMatrix[0].xyz); c.xy += ${bola ? 'position.xy' : 'vec2(position.x, 0.)'} * uTam * e; gl_Position = projectionMatrix * c; }`,
    fragmentShader: `varying vec2 vU; uniform sampler2D uRuido; uniform vec3 uTono, uSombra; uniform float uT, uFuerza, uEdad, uHebras, uSem, uAspecto, uFin, uAbre, uLleno;
float masa(vec2 p) {
#ifdef BOLA
  vec2 q = p - .5; vec2 w = texture2D(uRuido, q * .55 / (.5 + uEdad) + uSem).rg - .5; q += w * .3; float r = length(q * vec2(1., 1.15)) * 2.;
  float n = texture2D(uRuido, q * .8 / (.55 + uEdad * .6) + uSem * 1.7 + uT * .015).b * .62 + texture2D(uRuido, q * 2.3 + uSem + uT * .03).a * .38;
  return max(0., (1. - smoothstep(.0, 1., r)) * 1.1 + n * 1.5 - .95 - uEdad * .45) * smoothstep(1., .45, length(p - .5) * 2.);
#else
  float x = (p.x - .5) * uAspecto, y = p.y, sube = uT * .2; vec2 w = texture2D(uRuido, vec2(x * .7 + uSem, y * .45 - sube * .8)).rg - .5; float cx = x + (w.x * .55 + .07 * sin(y * 7. - uT * 1.5 + uSem * 9.)) * y * uAbre * uAspecto;
  float medio = uAspecto * mix(.17, .36 * uAbre, sqrt(y)), lado = 1. - smoothstep(medio * .25, medio, abs(cx));
  float n = texture2D(uRuido, vec2(cx * 1.1 + w.y * .3 + uSem, y * .6 - sube)).b, f = texture2D(uRuido, vec2(cx * 2.6 + uSem * 2. + w.x * .5, y * 1.3 - sube * 1.7)).a, hebra = pow(1. - abs(2. * n - 1.), 5.);
  float d = mix(smoothstep(.22, .82, n * .62 + f * .38), hebra * (.45 + .75 * f), uHebras) * lado; d = mix(d, lado * (.35 + .5 * f), uLleno);
  return d * smoothstep(0., .1, y) * smoothstep(uFin, uFin * .45, y) * smoothstep(.5, .36, abs(p.x - .5));
#endif
}
void main() { float d = masa(vU); if (d < .004) discard; float l = clamp(.5 + (d - masa(vU + vec2(-.04, .055))) * LUZ, 0., 1.);
#ifdef BOLA
  gl_FragColor = vec4(mix(uSombra, uTono, l), (1. - exp(-d * 2.6)) * uFuerza);
#else
  gl_FragColor = vec4(mix(uSombra, uTono, l), clamp(d * uFuerza, 0., .97));
#endif
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
  const g = new T.PlaneGeometry(ancho, alto); if (!bola) g.translate(0, alto / 2, 0); const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 6; return { o, u };
}
/**
 * Vapor que sube de algo caliente. .poner(t, { fuerza, llega }): fuerza 0 a 1 para que aparezca o se vaya; llega 0 a 1, hasta qué altura. familia: vapor
 */
export function crearVaporCaliente({ ancho = .5, alto = .8, tono = '#ffffff', sombra = '#6d8296', cantidad = 1.35, hebras = .3 } = {}) {
  const grupo = new T.Group(), H = [0, 1].map((i) => { const h = lamina({ ancho: ancho * (i ? 1.25 : 1), alto: alto * (i ? .86 : 1), tono, sombra, fuerza: 1, bola: false, hebras: cl(hebras + (i ? .2 : -.1)), semilla: .37 + i * .41 }); h.o.position.z = i ? -.05 : .05; grupo.add(h.o); return h; });
  const poner = (t, { fuerza = 1, llega = 1 } = {}) => { grupo.children.forEach((o) => { o.visible = fuerza > .005; }); H.forEach(({ u }, i) => { u.uT.value = t * (i ? 1.15 : 1) + i * 7; u.uFuerza.value = fuerza * cantidad * (i ? .75 : .95); u.uFin.value = Math.max(.05, llega); }); };
  poner(2.3); return { grupo: retrato(grupo, [-ancho * .42, 0, -.05], [ancho * .42, alto * .95, .05]), poner };
}
/** Mal olor (u olor rico, con otro tono): hebras de color que suben ondulando. .poner(t, { fuerza, llega }). familia: olor */
export function crearOlor({ ancho = .5, alto = .75, tono = '#c3dd4e', sombra = '#5f7f1c', cantidad = 1.6 } = {}) { return crearVaporCaliente({ ancho, alto, tono, sombra, cantidad, hebras: .72 }); }

/* ---------- polvo y ceniza */
const copo = () => { const g = new T.IcosahedronGeometry(1, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = .7 + .6 * az(Math.round((p.getX(i) + 2) * 50) + Math.round((p.getY(i) + 2) * 90), Math.round(p.getZ(i) * 30)); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * .45, p.getZ(i) * k); } g.computeVertexNormals(); return g; };
/**
 * Ceniza, harina, sal o tierra que se vierte: granos finos, una nube suave alrededor y un montoncito que crece donde cae. familia: polvo
 * .poner(t, { de, a, desde, hasta }): se vierte entre esos dos segundos; lo caído se queda.
 */
export function crearCenizaCae({ tono = '#8b8984', claro = '#cfccc4', n = 4200, ancho = .035, monton = .13, nube = .55 } = {}) {
  const grupo = new T.Group(), granos = new T.InstancedMesh(copo(), mat({ color: '#ffffff', roughness: 1 }), n), c = color(tono), d = color(claro), x = new T.Color(); granos.frustumCulled = false; granos.castShadow = true;
  for (let i = 0; i < n; i++) granos.setColorAt(i, x.copy(c).lerp(d, az(i, 11) ** 1.5).multiplyScalar(.75 + .4 * az(i, 12)));
  const gm = new T.CircleGeometry(1, 64, 0, TAU), anil = new T.RingGeometry(.0001, 1, 72, 22), p = anil.attributes.position; gm.dispose(); anil.rotateX(-Math.PI / 2);
  for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getZ(i), r = Math.hypot(a, b), w = Math.atan2(b, a), orilla = 1 + .1 * Math.sin(w * 3 + 1) + .06 * Math.sin(w * 7), alto = .56 * (Math.max(0, 1 - r) ** 1.1 - .16 * Math.exp(-r * r * 22)) + .018 * Math.sin(a * 31) * Math.sin(b * 27) * (1 - r); p.setXYZ(i, a * orilla, alto, b * orilla); } anil.computeVertexNormals();
  const mm = mat({ color: tono, roughness: 1, bumpMap: ruidoGrano(), bumpScale: 3 }), pila = new T.Mesh(anil, mm); pila.castShadow = pila.receiveShadow = true;
  const velo = lamina({ ancho: 1, alto: 1, tono: claro, sombra: tono, fuerza: nube, bola: false, hebras: 0, semilla: .2 }), pie = lamina({ ancho: monton * 5, alto: monton * 3.4, tono: claro, sombra: tono, fuerza: nube, bola: true, hebras: 0, semilla: .63 }); grupo.add(granos, pila, velo.o, pie.o);
  const poner = (t, { de = [0, .5, 0], a = [0, 0, 0], desde = 0, hasta = 2 } = {}) => {
    const H = de[1] - a[1], TT = Math.sqrt(2 * H / G) * 1.25, k = cl((t - desde - TT) / Math.max(.1, hasta - desde)), R = monton * Math.cbrt(k), cae = ss(0, .12, t - desde) * (1 - ss(0, .3, t - hasta)), M = granos.instanceMatrix.array;
    pila.visible = k > .01; pila.position.set(...a); pila.scale.setScalar(Math.max(.001, R));
    for (let i = 0; i < n; i++) {
      const fino = az(i, 1), nace = desde + (hasta - desde) * ((i + az(i, 2)) / n), q = t - nace, lento = 1 + fino ** 4 * 1.3, tt = TT * lento, f = q / tt, w = az(i, 3) * TAU, s = Math.sqrt(az(i, 4)); let X, Y, Z, r = .0008 + .0019 * az(i, 5) ** 4;
      if (q <= 0) r = 1e-5;
      const b = Math.min(1, f), radio = ancho * s * (.35 + .75 * b), llega = monton * Math.cbrt(cl((nace + tt - desde - TT) / Math.max(.1, hasta - desde), .05, 1)) * s * 1.18;
      X = lerp(de[0], a[0], b) + Math.cos(w) * lerp(radio, llega, b ** 6) + Math.sin(q * 5 + i) * .012 * fino * b * (1 - b); Z = lerp(de[2], a[2], b) + Math.sin(w) * lerp(radio, llega, b ** 6); Y = f < 1 ? lerp(de[1], a[1], b ** 1.75) : a[1] + .001;
      if (f >= 1 && s < .78) r = 1e-5; // dentro del montón ya no se ve
      const q0 = i * 16; M[q0] = r; M[q0 + 5] = r; M[q0 + 10] = r; M[q0 + 12] = X; M[q0 + 13] = Y; M[q0 + 14] = Z; M[q0 + 15] = 1;
    } granos.instanceMatrix.needsUpdate = true;
    velo.o.visible = cae > .01; velo.o.position.set((de[0] + a[0]) / 2, a[1], (de[2] + a[2]) / 2); velo.o.scale.set(ancho * 5, H, 1); velo.u.uAspecto.value = .45; velo.u.uT.value = -t * 5; velo.u.uFuerza.value = nube * cae * 1.7; velo.u.uAbre.value = .3; velo.u.uLleno.value = .8;
    const e = t - desde - TT, sale = ss(0, .3, e) * (1 - ss(0, 1.1, t - hasta - TT)); pie.o.visible = sale > .01; pie.o.position.set(a[0], a[1] + monton * .75, a[2] + .03); pie.u.uT.value = t * 3; pie.u.uEdad.value = .35 + .25 * (1 - sale); pie.u.uFuerza.value = nube * sale * .75;
  };
  poner(1.5); return { grupo: retrato(grupo, [-.2, 0, -.15], [.2, .5, .15]), poner };
}
let GRANO; const ruidoGrano = () => { if (!GRANO) { const N = 256, d = new Uint8Array(N * N * 4); for (let i = 0; i < N * N; i++) d.fill(az(i, 5) ** 2 * 255, i * 4, i * 4 + 4); GRANO = acabar(new T.DataTexture(d, N, N)); GRANO.repeat.set(3, 3); } return GRANO; };
/**
 * Polvareda: al sacudir o golpear algo, una nube que se abre y se deshace, con motas. .poner(t, { en, desde, fuerza, hacia }). familia: polvo
 */
export function crearPolvareda({ tono = '#cdb088', sombra = '#8a6a42', tam = .42, n = 160, cantidad = .56 } = {}) {
  const grupo = new T.Group(), H = Array.from({ length: 9 }, (_, i) => { const h = lamina({ ancho: tam, alto: tam, tono, sombra, fuerza: 1, bola: true, hebras: 0, semilla: .13 + i * .29 }); grupo.add(h.o); return h; }), motas = new T.InstancedMesh(copo(), mat({ color: sombra, roughness: 1 }), n); motas.frustumCulled = false; grupo.add(motas);
  const poner = (t, { en = [0, 0, 0], desde = 0, fuerza = 1, hacia = [0, .5, 0] } = {}) => {
    const u = t - desde, e = 1 - Math.exp(-Math.max(0, u) * 3.2), vive = u > 0 && u < 2.4;
    H.forEach((h, i) => { h.o.visible = vive; const w = i * 2.4 + .6, d = tam * .46 * Math.sqrt((i + .3 * az(i, 8)) / 9) * e * fuerza; h.o.position.set(en[0] + Math.cos(w) * d + hacia[0] * e * .3, en[1] + Math.sin(w) * d * .55 + hacia[1] * e * .3, en[2] + .015 * i + hacia[2] * e * .3); h.u.uTam.value = (.3 + .72 * e) * (.65 + .6 * az(i, 3)) * Math.sqrt(fuerza); h.u.uT.value = t; h.u.uEdad.value = cl(u / 2.2); h.u.uFuerza.value = cantidad * ss(0, .06, u) * (1 - ss(.9, 2.3, u)); });
    for (let i = 0; i < n; i++) { const w = az(i, 1) * TAU, v = az(i, 2), f = 1 - Math.exp(-Math.max(0, u) * (2 + 3 * az(i, 3))), d = tam * (.2 + .8 * v) * f * fuerza; OBJ.position.set(en[0] + Math.cos(w) * d + hacia[0] * f * .3, en[1] + Math.sin(w) * d * .6 + hacia[1] * f * .3 - .12 * Math.max(0, u) ** 2 * (.3 + v), en[2] + (az(i, 5) - .3) * d * .6); OBJ.rotation.set(i + u * 4, i * 2, 0); OBJ.scale.setScalar(vive ? (.001 + .0026 * az(i, 6) ** 3) * (1 - ss(1, 2.3, u)) + 1e-5 : 1e-5); OBJ.updateMatrix(); motas.setMatrixAt(i, OBJ.matrix); } motas.instanceMatrix.needsUpdate = true;
  };
  poner(.55); return { grupo: retrato(grupo, [-tam * .62, -tam * .5, -.1], [tam * .62, tam * .6, .1]), poner };
}

/* ---------- tela mojada */
/**
 * Moja cualquier malla (prenda, trapo, toalla): oscurece el tejido, le da brillo y la humedad avanza con orilla irregular y escurre hacia abajo.
 * const agua = mojar(malla); agua.poner(k, { en, radio, escurre }): k de 0 (seca) a 1; en y radio en las medidas propias de la malla, quieta; seca 0 a 1: se va el brillo y queda la mancha. Con { liquido } además tiñe. Solo cambia esa malla.
 */
export function mojar(malla, { oscuro = .42, brillo = .24, ...o } = {}) {
  const L = elegir(o, .3);
  const g = malla.geometry, m = malla.material.clone(), antes = malla.material.onBeforeCompile, clave = malla.material.customProgramCacheKey?.call(malla.material) || ''; malla.material = m;
  if (!g.attributes.aReposo) g.setAttribute('aReposo', g.attributes.position.clone()); // la humedad queda pegada aunque la tela ondee
  const u = { uRuidoM: { value: ruido() }, uEn: { value: v3(0, 0, 0) }, uRadio: { value: .15 }, uK: { value: 0 }, uEsc: { value: .5 }, uOsc: { value: oscuro }, uBri: { value: brillo }, uTinte: { value: color(L.tono) }, uTine: { value: new T.Vector2(L.tiñe, L.cubre) }, uSeca: { value: 0 } }; m.userData.mojado = u;
  m.onBeforeCompile = (s, r) => {
    antes?.call(m, s, r); Object.assign(s.uniforms, u);
    s.vertexShader = `attribute vec3 aReposo; varying vec3 vRep;\n${s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vRep = aReposo;')}`;
    s.fragmentShader = `varying vec3 vRep; uniform sampler2D uRuidoM; uniform vec3 uEn; uniform float uRadio, uK, uEsc, uOsc, uBri, uSeca; uniform vec3 uTinte; uniform vec2 uTine; float vHum;\n${s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>\n { vec3 q = vRep - uEn; float R = uRadio * uK; vec2 c = vec2(vRep.x + vRep.z * .7, vRep.y);
  float dedo = pow(texture2D(uRuidoM, vec2(c.x * 1.5, .37), 2.5).r, 1.6) * uEsc * 2.4; q.y /= q.y < 0. ? 1. + dedo * uK : 1.; float d = length(q) / max(R, 1e-4) + (texture2D(uRuidoM, c * 1.9, 2.).g - .5) * .34 + (texture2D(uRuidoM, c * 7.).b - .5) * .06;
  vHum = (1. - smoothstep(.86, 1., d)) * step(.004, uK); float orilla = smoothstep(.8, .92, d) * vHum; float gris = dot(diffuseColor.rgb, vec3(.33)); vec3 tela = diffuseColor.rgb, moj = max(vec3(0.), mix(vec3(gris), tela, 1.15)) * mix(uOsc - orilla * .06, 1. - orilla * .05, uSeca);
  vec3 tinte = uTinte / max(.05, max(uTinte.r, max(uTinte.g, uTinte.b))); moj *= mix(vec3(1.), tinte, uTine.x * (.85 + .15 * orilla)); moj = mix(moj, uTinte * mix(vec3(1.), vec3(.6, .62, .6), uSeca) * (.62 + .3 * gris), uTine.y * (1. - .25 * orilla * (1. - uSeca)));
  moj *= 1. - .3 * uSeca * orilla * uTine.x; diffuseColor.rgb = mix(tela, moj, vHum); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, uBri + .12 * texture2D(uRuidoM, vRep.xy * 14.).a, vHum * (1. - uSeca));')}`;
  }; m.customProgramCacheKey = () => `mojado_${clave}`; m.needsUpdate = true;
  return { material: m, poner(k, { en, radio, escurre, seca = 0 } = {}) { u.uK.value = k; u.uSeca.value = seca; if (en) u.uEn.value.set(...en); if (radio) u.uRadio.value = radio; if (escurre !== undefined) u.uEsc.value = escurre; } };
}
/** Trapo colgado que se moja: la mancha de agua crece y gotea por abajo. .poner(t, k, { en, radio }). familia: trapo */
export function crearTrapoMojado({ ancho = .5, alto = .62, tono = '#7fa6c4', liquido = 'agua', tela: tejidoDe = 'algodon' } = {}) {
  const grupo = new T.Group(), g = new T.PlaneGeometry(ancho, alto, 50, 60).translate(0, alto / 2, 0), base = g.attributes.position.array.slice(), tela = orillar(enMetros(new T.Mesh(g, tejer(tejidoDe, tono, { side: T.DoubleSide, orilla: 'x' }))), (i, x, y) => [Math.min(y, alto - y)]); tela.castShadow = tela.receiveShadow = true; grupo.add(tela);
  const h = mojar(tela, { liquido }), NG = 7, caen = gotas(NG * 2, materialLiquido(elegir({ liquido }, .4), 'liso')); caen.o.renderOrder = 4; grupo.add(caen.o);
  const forma = (x, y, t) => { const b = 1 - y / alto; return (.02 * Math.sin(x * 34 + 1) + .011 * Math.sin(x * 61 + 2)) * (.45 + .55 * b) + .022 * b * Math.sin(t * 1.9 + x * 5 - b * 3); };
  const poner = (t, k = 1, { en = [0, alto * .62, 0], radio = .2, escurre = 1, seca = 0 } = {}) => {
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, forma(base[i * 3], base[i * 3 + 1], t)); p.needsUpdate = true; g.computeVertexNormals(); h.poner(k, { en, radio, escurre, seca });
    for (let i = 0; i < NG * 2; i++) { const x = (i % NG / (NG - 1) - .5) * Math.min(ancho * .8, radio * 1.9), dura = 1.1 + az(i, 1) * .9, f = (t / dura + az(i, 2)) % 1, q = Math.max(0, f - .55) * dura, moja = k > .8 && escurre > .5 && seca < .1; caen.pon(i, x, -.004 - G * q * q / 2, forma(x, 0, t), moja && q < .42 ? .006 * ss(0, .5, f) : 1e-5, 0, -G * q, 0); } caen.listo();
  };
  poner(1, 1); return { grupo: retrato(grupo, [-ancho / 2, -.12, -.05], [ancho / 2, alto, .05], tela), poner, tela };
}
