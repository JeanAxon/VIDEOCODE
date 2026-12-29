// Telas con nombre: algodon, lana, lino y seda. Cada una con su hilo, su brillo, su grosor y su peso.
// El hilo se mide en metros sobre la prenda (uv1), así que sale del mismo tamaño en una manga y en una sábana. De cerca se ve;
// de lejos se funde solo (mipmaps) y no vibra.
import * as T from 'three';

const TAU = Math.PI * 2, mod = (a, n) => ((a % n) + n) % n;
const azar = (i, j = 0) => { const s = Math.sin(i * 127.1 + j * 311.7 + 74.7) * 43758.5453; return s - Math.floor(s); };
/** hilo: metros · grueso: metros de canto · cae: 0 tiesa a 1 muy suelta · aire: cuánto la frena el aire · relieve: del hilo */
export const TELAS = {
  algodon: { hilo: .0021, relieve: .85, rugoso: .96, brillo: .16, pelusa: .25, suave: .8, grueso: .0032, cae: .55, aire: 1.6, dobladillo: .017, tono: .13 },
  lana: { hilo: .0046, relieve: 1.25, rugoso: 1, brillo: .08, pelusa: .40, suave: .9, grueso: .0065, cae: .35, aire: 1.1, dobladillo: .024, tono: .20 },
  lino: { hilo: .0030, relieve: 1.1, rugoso: .93, brillo: .20, pelusa: .12, suave: .7, grueso: .0030, cae: .42, aire: 1.5, dobladillo: .020, tono: .24 },
  seda: { hilo: .0011, relieve: .28, rugoso: .40, brillo: .62, pelusa: .9, suave: .32, grueso: .0016, cae: .95, aire: 2.6, dobladillo: .010, tono: .04 },
};
export const telaDe = (nombre) => { const t = TELAS[nombre]; if (!t) throw new Error(`tela «${nombre}»: hay ${Object.keys(TELAS).join(', ')}`); return t; };

const HILOS = 48, N = 768, hechas = {};
/** Altura y claridad del tejido en (x, y) de la loseta, de 0 a HILOS. */
function punto(tipo, x, y) {
  const i = Math.floor(x), j = Math.floor(y), n = tipo === 'lana' ? 4 : tipo === 'seda' ? 5 : 2;
  // cruce: la urdimbre (vertical) pasa por encima cuando toca; en sarga y raso, corrida un hilo por fila
  const fase = mod(i + j * (tipo === 'seda' ? 2 : 1), n), arriba = tipo === 'lana' ? fase < 2 : tipo === 'seda' ? fase > 0 : fase < 1;
  const gordo = (k, l) => { const a = azar(mod(k, HILOS), tipo === 'lino' ? 7 : 3), nudo = tipo === 'lino' ? Math.max(0, Math.sin(l / HILOS * TAU * (1 + (mod(k, 3))) + a * TAU)) ** 6 : 0; return 1 + (tipo === 'lino' ? .5 : .16) * (a - .5) + .45 * nudo * (azar(mod(k, HILOS), 11) > .55 ? 1 : 0); };
  const u = x - i - .5, v = y - j - .5, a = arriba ? u / gordo(i, y) : v / gordo(j + 50, x), b = arriba ? v : u;
  const lomo = Math.sqrt(Math.max(0, 1 - Math.min(1, Math.abs(a) * 2.02) ** 2)), punta = n > 2 ? 1 : Math.cos(b * 2.3);
  const fibra = Math.sin((arriba ? y : x) * TAU * 2 + a * 5) * .06;
  const h = lomo * (.35 + .65 * punta) * (1 + fibra), t = arriba ? azar(mod(i, HILOS), 21) : azar(mod(j, HILOS), 43);
  return [h, t];
}
function losetas(tipo) {
  if (hechas[tipo]) return hechas[tipo];
  const alto = new Float32Array(N * N), tono = new Float32Array(N * N), e = HILOS / N, F = TELAS[tipo], d = new Uint8Array(N * N * 4), c = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const [h, t] = punto(tipo, (x + .5) * e, (y + .5) * e), k = y * N + x; alto[k] = h; tono[k] = t; }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const k = y * N + x, dx = alto[y * N + (x + 1) % N] - alto[y * N + (x + N - 1) % N], dy = alto[((y + 1) % N) * N + x] - alto[((y + N - 1) % N) * N + x], q = F.relieve * 1.9, l = 1 / Math.hypot(dx * q, dy * q, 1);
    d[k * 4] = 127.5 - dx * q * l * 127.5; d[k * 4 + 1] = 127.5 - dy * q * l * 127.5; d[k * 4 + 2] = 127.5 + l * 127.5; d[k * 4 + 3] = 255;
    const g = 255 * Math.min(1, (1 - F.tono * 1.5 * (1 - alto[k])) * (1 - F.tono * .55 * tono[k])); c[k * 4] = c[k * 4 + 1] = c[k * 4 + 2] = g; c[k * 4 + 3] = 255;
  }
  const lista = (datos) => { const t = new T.DataTexture(datos, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 12; t.channel = 1; t.repeat.setScalar(1 / (HILOS * F.hilo)); t.needsUpdate = true; return t; };
  return (hechas[tipo] = { relieve: lista(d), hilo: lista(c) });
}

/**
 * Material de tela. tejer('lino', '#e8dcc0', { map }) : `map` propio (cuadros, lunares) va en uv; el hilo va aparte.
 * La malla necesita uv1 en metros: medirTelas(grupo) se lo pone a todo lo que falte.
 * orilla: 'x' o 'y', hacia dónde corre el bajo en uv (torno: x; manga: y). franja: segundo color; dónde va lo dice orillar(malla, …), y el borde sale limpio a cualquier distancia, como el pespunte del bajo.
 */
export function tejer(tipo = 'algodon', color = '#ffffff', { relieve = 1, franja = null, orilla = franja ? 'x' : false, ...o } = {}) {
  const F = telaDe(tipo), L = losetas(tipo), base = new T.Color(color), claro = base.clone().lerp(new T.Color('#ffffff'), .45), con = !!orilla;
  const m = new T.MeshPhysicalMaterial({ color: base, roughness: F.rugoso, specularIntensity: F.brillo, sheen: F.pelusa, sheenRoughness: F.suave, sheenColor: claro.multiplyScalar(tipo === 'seda' ? .8 : .35), normalMap: L.relieve, ...o });
  m.normalScale.setScalar(relieve); m.userData.tela = tipo; m.userData.orilla = orilla; const u = { uHilo: { value: L.hilo }, uFranja: { value: new T.Color(franja || color) }, uDob: { value: F.dobladillo } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    if (con) s.vertexShader = `attribute vec2 aOrilla; varying vec2 vOrilla;\n${s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vOrilla = aOrilla;')}`;
    s.fragmentShader = `uniform sampler2D uHilo; uniform vec3 uFranja; uniform float uDob; ${con ? 'varying vec2 vOrilla;' : ''}\n${s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  ${con ? `{ float a = fwidth(vOrilla.y) * .7 + 1e-5; diffuseColor.rgb = mix(diffuseColor.rgb, uFranja, smoothstep(-a, a, vOrilla.y));
  float b = fwidth(vOrilla.x) + 1e-5, d = vOrilla.x; diffuseColor.rgb *= 1. - .30 * (1. - smoothstep(.0008, .0008 + b, abs(d - uDob))) * min(1., .0018 / b);
  vec2 q = vNormalMapUv / ${(1 / (HILOS * F.hilo)).toFixed(4)}; float s = q.${orilla === 'y' ? 'y' : 'x'}, p = fwidth(s) + 1e-5, t = abs(fract(s / .0105) - .5) * .0105, hilo = (1. - smoothstep(.0033, .0033 + p, t)) * (1. - smoothstep(.0009, .0009 + b, abs(d - uDob + .0045))) * min(1., .0030 / b); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * .42, hilo * .8); }` : ''}
  diffuseColor.rgb *= texture2D(uHilo, vNormalMapUv).r;`)}`;
  };
  m.customProgramCacheKey = () => `tejido ${con ? tipo + orilla : ''}`; return m;
}
/** Reparte por la malla la distancia al bajo y a la franja, en metros. fn(i, x, y, z) → [al bajo, dentro de la franja (+) o fuera (-)]. */
export function orillar(malla, fn) { const p = malla.geometry.attributes.position, a = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const [d, f = -1] = fn(i, p.getX(i), p.getY(i), p.getZ(i)); a[i * 2] = d; a[i * 2 + 1] = f; } malla.geometry.setAttribute('aOrilla', new T.BufferAttribute(a, 2)); return malla; }
/** Mide las telas de un grupo ya montado y posado. */
export function medirTelas(grupo) { grupo.traverse((o) => { if (o.isMesh && o.material?.userData?.tela && o.geometry.attributes.uv && !o.geometry.attributes.uv1) { enMetros(o); if (o.material.userData.orilla === 'y' && !o.geometry.attributes.aOrilla) { const a = o.geometry.attributes.uv1; let m = 0; for (let i = 0; i < a.count; i++) m = Math.max(m, a.getX(i)); orillar(o, (i) => [m - a.getX(i)]); } } }); return grupo; }
/** Tela de pijama o bata: algodón con dibujo propio. */
export const paño = (color, { map = null, side = T.FrontSide } = {}) => tejer('algodon', new T.Color(color).multiplyScalar(1.08), { map, side });

/** Pone en uv1 la medida real de la malla (metros a lo largo de u y de v). `por`: escala propia de la malla. */
export function enMetros(malla, por = 1) {
  const g = malla.geometry || malla, p = g.attributes.position, uv = g.attributes.uv, ix = g.index, A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(); let su = 0, sv = 0, area = 0;
  const n = ix ? ix.count : p.count, en = (k) => (ix ? ix.getX(k) : k);
  for (let k = 0; k < n; k += 3) { // cuánto mide un paso de u y de v, promediado por superficie
    const a = en(k), b = en(k + 1), c = en(k + 2); A.fromBufferAttribute(p, a); B.fromBufferAttribute(p, b).sub(A); C.fromBufferAttribute(p, c).sub(A);
    const u1 = uv.getX(b) - uv.getX(a), v1 = uv.getY(b) - uv.getY(a), u2 = uv.getX(c) - uv.getX(a), v2 = uv.getY(c) - uv.getY(a), det = u1 * v2 - u2 * v1; if (Math.abs(det) < 1e-10) continue;
    const du = B.clone().multiplyScalar(v2 / det).addScaledVector(C, -v1 / det).length(), dv = C.clone().multiplyScalar(u1 / det).addScaledVector(B, -u2 / det).length(), s = B.cross(C).length();
    if (!Number.isFinite(du + dv + s)) continue; su += du * s; sv += dv * s; area += s;
  }
  area ||= 1; const a = new Float32Array(p.count * 2), U = su / area * por, W = sv / area * por; for (let i = 0; i < p.count; i++) { a[i * 2] = uv.getX(i) * U; a[i * 2 + 1] = uv.getY(i) * W; }
  g.setAttribute('uv1', new T.BufferAttribute(a, 2)); return malla;
}
