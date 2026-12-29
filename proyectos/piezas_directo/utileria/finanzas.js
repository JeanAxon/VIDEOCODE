// Dinero y banco: cajero automático, tarjeta, terminal, billetes, monedas, alcancía, caja fuerte, registradora, lingotes, maletín, bolsa y gráfica.
//   Todo en metros reales, apoyado en y = 0 y de frente a +Z. Los billetes y tarjetas son inventados: ni moneda ni banco reales.
//   `poner(u)` con un número de 0 a 1 recorre la acción completa; con un objeto fija cada parte (lo que no se nombra vuelve a su reposo).
//   Lugares (sucursal, fachada, bóveda, zona de cajeros, bolsa de valores): lugares_finanzas.js.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { azar, lienzo, lim, mez, paso } from '@libreria/piezas3d/malla.js';
import { aluminio, cano, chapa, crearArmador, cromo, plasticoNegro, reflejos } from '@libreria/piezas3d/metales.js';

const PI = Math.PI;
export const LETRA = 'F, "Bricolage Grotesque", sans-serif';

/* ---------- formas: geometrías ya puestas en su sitio */
export const cj = (w, h, d, x = 0, y = 0, z = 0, r = 0.004) => (r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new T.BoxGeometry(w, h, d)).translate(x, y, z);
export const cl = (r1, r2, h, x = 0, y = 0, z = 0, n = 32) => new T.CylinderGeometry(r1, r2, h, n).translate(x, y, z);
/** Cilindro acostado, con el eje hacia la cámara. */
export const cz = (r1, r2, h, x = 0, y = 0, z = 0, n = 40) => new T.CylinderGeometry(r1, r2, h, n).rotateX(PI / 2).translate(x, y, z);
export const pl = (w, h, x = 0, y = 0, z = 0) => new T.PlaneGeometry(w, h).translate(x, y, z);
/** Cuerpo cortado de perfil: puntos [z, y] y ancho en x. */
export function perfil(puntos, ancho, { bisel = 0.008, x = 0 } = {}) {
  const g = new T.ExtrudeGeometry(new T.Shape(puntos.map((p) => new T.Vector2(...p))), { depth: ancho - bisel * 2, bevelEnabled: true, bevelThickness: bisel, bevelSize: bisel, bevelOffset: -bisel, bevelSegments: 2, steps: 1 });
  return g.rotateY(-PI / 2).translate(ancho / 2 - bisel + x, 0, 0);
}
/** Lleva una geometría hecha de frente a un tablero inclinado hacia atrás `a` radianes. */
const tablero = (a, y, z) => (g) => g.rotateX(-a).translate(0, y, z);

/* ---------- materiales con desgaste, veta y juntas calculados en la gráfica: ni un triángulo más */
const RUIDO = `varying vec3 vFin; varying vec3 vNfin; uniform vec4 uFin; uniform vec3 uVena;
float fA(vec3 p){ p = fract(p * .1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
float fN(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(fA(i), fA(i + vec3(1,0,0)), f.x), mix(fA(i + vec3(0,1,0)), fA(i + vec3(1,1,0)), f.x), f.y), mix(mix(fA(i + vec3(0,0,1)), fA(i + vec3(1,0,1)), f.x), mix(fA(i + vec3(0,1,1)), fA(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fF(vec3 p){ return fN(p) * .5 + fN(p * 2.1) * .3 + fN(p * 4.3) * .2; }`;
const JUNTA = `if (uFin.x > 0.) { vec3 an = abs(vNfin); vec2 c = (an.y > .5 ? vFin.xz : an.x > .5 ? vFin.zy : vFin.xy) / vec2(uFin.x, uFin.y);
  vec2 w = max(fwidth(c), vec2(1e-5)); vec2 d = .5 - abs(fract(c) - .5); vec2 j = 1. - smoothstep(vec2(0.), w * 1.2 + .004 / vec2(uFin.x, uFin.y), d); float k = max(j.x, j.y) * (1. - smoothstep(.25, .9, max(w.x, w.y)));
  diffuseColor.rgb *= (.94 + .12 * fA(vec3(floor(c), 3.))) * (1. - .38 * k); roughnessFactor = mix(roughnessFactor, .9, k); }`;
const TIPOS = {
  pintura: 'float n = fF(vFin * 7.); float cerca = 1. - smoothstep(.3, 1., length(fwidth(vFin * 900.))); diffuseColor.rgb *= (.94 + .12 * n) * (1. + .08 * cerca * (fN(vFin * 900.) - .5)); roughnessFactor *= .82 + .36 * n;',
  marmol: 'float h = fF(vFin * 1.3); float v = abs(sin((vFin.x * 1.3 + vFin.y + vFin.z * .8) * .8 + h * 3.6)); float k0 = (1. - smoothstep(0., .3, v)) * smoothstep(.35, .8, fN(vFin * 1.1 + 7.)); diffuseColor.rgb = mix(diffuseColor.rgb, uVena, k0 * .45) * (.93 + .14 * h);',
  piedra: 'float h = fF(vFin * 2.2); float g = fN(vFin * 60.); diffuseColor.rgb *= (.82 + .3 * h) * (.95 + .1 * g);',
  madera: 'vec3 q = uFin.z > .5 ? vFin.yxz : vFin; float n = fF(vec3(q.x * 1.6, q.y * 24., q.z * 24.) + fF(q * 2.) * 2.); diffuseColor.rgb *= .78 + .42 * n; roughnessFactor *= .8 + .4 * n;',
  tela: 'float n = fF(vFin * 5.); float cerca = 1. - smoothstep(.3, 1., length(fwidth(vFin * 420.))); diffuseColor.rgb *= (.9 + .2 * n) * (1. + .35 * cerca * (sin(vFin.x * 2600.) * sin((vFin.y + vFin.z) * 2600.) * .5));',
};
/** `losa: [ancho, alto]` dibuja las juntas; `vertical: true`, la veta de la madera de arriba abajo. */
export function acabado(tipo, color, { losa = [0, 0], vertical = false, vena = '#8b8f97', ...o } = {}) {
  const base = { pintura: { roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.3 }, marmol: { roughness: 0.2, clearcoat: 0.4, clearcoatRoughness: 0.12 }, piedra: { roughness: 0.86 }, madera: { roughness: 0.46, clearcoat: 0.25, clearcoatRoughness: 0.35 }, tela: { roughness: 0.92 } }[tipo];
  const m = new T.MeshPhysicalMaterial({ color, ...base, ...o });
  m.onBeforeCompile = (s) => {
    s.uniforms.uFin = { value: new T.Vector4(losa[0], losa[1] || losa[0], vertical ? 1 : 0, 0) }; s.uniforms.uVena = { value: new T.Color(vena) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFin; varying vec3 vNfin;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFin = position; vNfin = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${RUIDO}`).replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n{ ${TIPOS[tipo]} ${JUNTA} }`);
  };
  m.customProgramCacheKey = () => `finanzas_${tipo}`; return m;
}
export const oro = (o = {}) => new T.MeshStandardMaterial({ color: '#f2b233', metalness: 1, roughness: 0.24, envMap: reflejos('estudio'), envMapIntensity: 1.25, ...o });
const TONOS = { oro: '#f0b23a', plata: '#d5dade', cobre: '#c9794a' };
/** Pantalla o rótulo con luz propia. */
export const luzDe = (mapa, fuerza = 0.95) => new T.MeshStandardMaterial({ color: '#000000', emissive: '#ffffff', emissiveMap: mapa, emissiveIntensity: fuerza, roughness: 0.3 });
const led = (color, fuerza = 1.6) => new T.MeshStandardMaterial({ color: '#101312', emissive: color, emissiveIntensity: fuerza, roughness: 0.4 });
/** Letras sueltas pegadas sobre una superficie. */
export function letras(texto, { w = 1024, h = 256, color = '#ffffff', peso = 800, alto = 0.72, metal = 0, separa = 0 } = {}) {
  const mapa = lienzo(w, h, (g) => { g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${peso} ${h * alto}px ${LETRA}`; if (separa) g.letterSpacing = `${separa}px`; g.fillText(texto, w / 2, h * 0.53, w * 0.96); });
  return new T.MeshStandardMaterial({ map: mapa, transparent: true, roughness: metal ? 0.3 : 0.6, metalness: metal, envMap: metal ? reflejos('estudio') : null, polygonOffset: true, polygonOffsetFactor: -2 });
}
const escribe = (g, t, x, y, px, { color = '#fff', peso = 700, ancho = 9999, lado = 'center' } = {}) => { g.fillStyle = color; g.font = `${peso} ${px}px ${LETRA}`; g.textAlign = lado; g.textBaseline = 'middle'; g.fillText(t, x, y, ancho); };
const redondo = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
/** El número manda la acción; un objeto fija las partes. */
const estado = (v, reposo, accion) => (typeof v === 'number' ? { ...reposo, ...accion(lim(v)) } : { ...reposo, ...v });

/* ---------- billetes */
const BILLETES = { verde: ['#9dc48f', '#1c5134', '#5b9468'], azul: ['#a3c3de', '#1a406a', '#5d88b0'], morado: ['#c9a9d6', '#532c66', '#9068a4'], naranja: ['#ecbd85', '#8a4012', '#c78446'] };
const caras = new Map();
function caraBillete(valor, color) {
  const clave = `${valor}|${color}`; if (caras.has(clave)) return caras.get(clave);
  const [papel, tinta, suave] = BILLETES[color] || BILLETES.verde;
  const t = lienzo(1024, 434, (g, w, h) => {
    const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, papel); f.addColorStop(0.5, `#${new T.Color(papel).lerp(new T.Color('#ffffff'), 0.32).getHexString()}`); f.addColorStop(1, papel); g.fillStyle = f; g.fillRect(0, 0, w, h);
    g.lineWidth = 1.4; g.strokeStyle = suave; g.globalAlpha = 0.55; // ondas finas del papel de seguridad
    for (let i = 0; i < 46; i += 1) { g.beginPath(); for (let x = 30; x <= w - 30; x += 8) { const y = 30 + i * 8.3 + 9 * Math.sin(x / 46 + i * 0.35) * Math.cos(x / 170); if (x === 30) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); }
    g.globalAlpha = 1; g.strokeStyle = tinta; g.lineWidth = 9; g.strokeRect(26, 26, w - 52, h - 52); g.lineWidth = 2.5; g.strokeRect(40, 40, w - 80, h - 80);
    for (const cx of [250, w - 250]) for (let k = 0; k < 24; k += 1) { g.strokeStyle = tinta; g.globalAlpha = 0.45; g.lineWidth = 1.5; g.beginPath(); g.ellipse(cx, h / 2, 92, 34, (k / 24) * PI, 0, 7); g.stroke(); }
    g.globalAlpha = 1; g.fillStyle = papel; g.beginPath(); g.ellipse(w / 2, h / 2, 128, 158, 0, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = tinta; g.stroke();
    g.fillStyle = tinta; g.beginPath(); g.moveTo(w / 2 - 88, h / 2 - 34); g.lineTo(w / 2, h / 2 - 92); g.lineTo(w / 2 + 88, h / 2 - 34); g.fill(); // un edificio con columnas, no un rostro
    for (let i = -2; i <= 2; i += 1) g.fillRect(w / 2 + i * 36 - 9, h / 2 - 24, 18, 86); g.fillRect(w / 2 - 92, h / 2 + 68, 184, 14); g.fillRect(w / 2 - 80, h / 2 - 32, 160, 8);
    for (const [x, y, px] of [[118, 88, 66], [w - 118, 88, 66], [118, h - 84, 66], [w - 118, h - 84, 66]]) escribe(g, String(valor), x, y, px, { color: tinta, peso: 800 });
    for (const cx of [250, w - 250]) { g.fillStyle = papel; g.beginPath(); g.arc(cx, h / 2, 46, 0, 7); g.fill(); escribe(g, '$', cx, h / 2 + 4, 78, { color: tinta, peso: 800 }); }
  });
  caras.set(clave, t); return t;
}
const papelBillete = (valor, color) => new T.MeshStandardMaterial({ map: caraBillete(valor, color), roughness: 0.82, side: T.DoubleSide });
export const BILLETE = [0.156, 0.066];
/** Billete suelto inventado, de pie y un poco curvo: crearBilleteSuelto({ valor: 100, color: 'verde' | 'azul' | 'morado' | 'naranja' }). poner(0..1) lo ondea. familia: billete */
export function crearBilleteSuelto({ valor = 100, color = 'verde' } = {}) {
  const [w, h] = BILLETE; const geo = new T.PlaneGeometry(w, h, 40, 10); const g = new T.Group(); const m = new T.Mesh(geo, papelBillete(valor, color)); m.position.y = h / 2; m.castShadow = m.receiveShadow = true; g.add(m);
  const x0 = Float32Array.from(geo.attributes.position.array);
  const poner = (u = 0) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i += 1) { const x = x0[i * 3]; const y = x0[i * 3 + 1]; p.setZ(i, 0.007 * Math.sin((x / w) * 5.2 + u * PI * 2) + 0.003 * Math.sin((x / w) * 9 + (y / h) * 2 + u * PI * 4) + 0.05 * (x * x - 0.002)); } p.needsUpdate = true; geo.computeVertexNormals(); };
  poner(0); return { grupo: g, poner };
}
const CANTO = () => { const t = lienzo(256, 128, (g, w, h) => { g.fillStyle = '#b4c9a4'; g.fillRect(0, 0, w, h); for (let i = 0; i < 64; i += 1) { g.fillStyle = `rgba(52,82,58,${0.12 + 0.4 * azar(i)})`; g.fillRect(0, i * 2 + azar(i + 9), w, 0.9); } }); return new T.MeshStandardMaterial({ map: t, roughness: 0.9 }); };
const F = [0.156, 0.0125, 0.066]; // fajo de cien
/** Geometrías de un fajo: tapas con la cara del billete, cantos de papel y la faja. */
const partesFajo = () => ({ cara: pl(F[0] - 0.001, F[2] - 0.001).rotateX(-PI / 2).translate(0, F[1] + 0.0002, 0), canto: new T.BoxGeometry(...F).translate(0, F[1] / 2, 0), faja: cj(0.03, F[1] + 0.0012, F[2] + 0.0014, 0, F[1] / 2, 0, 0) });
/** Muchos fajos con tres mallas. `sitios`: [x, y, z, giro]. */
export function ponerFajos(sitios, { valor = 100, color = 'verde', faja = '#e8c778' } = {}) {
  const p = partesFajo(); const g = new T.Group(); const M = new T.Matrix4(); const Q = new T.Quaternion(); const eje = new T.Vector3(0, 1, 0); const uno = new T.Vector3(1, 1, 1);
  const mats = { cara: papelBillete(valor, color), canto: CANTO(), faja: new T.MeshStandardMaterial({ color: faja, roughness: 0.75 }) };
  const L = Object.keys(p).map((k) => { const m = new T.InstancedMesh(p[k], mats[k], sitios.length); sitios.forEach(([x, y, z, a = 0], i) => m.setMatrixAt(i, M.compose(new T.Vector3(x, y, z), Q.setFromAxisAngle(eje, a), uno))); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); return m; });
  g.userData.cuantos = (n) => { for (const m of L) { m.count = Math.max(0, Math.min(sitios.length, Math.round(n))); m.boundingBox = null; m.boundingSphere = null; } };
  return g;
}
const sitiosFajos = (nx, ny, nz, desorden = 1) => { const s = []; let i = 0; for (let y = 0; y < ny; y += 1) for (let z = 0; z < nz; z += 1) for (let x = 0; x < nx; x += 1) { i += 1; s.push([(x - (nx - 1) / 2) * 0.16 + (azar(i) - 0.5) * 0.004 * desorden, y * (F[1] + 0.0012), (z - (nz - 1) / 2) * 0.07 + (azar(i + 50) - 0.5) * 0.004 * desorden, (azar(i + 99) - 0.5) * 0.07 * desorden]); } return s; };
/** Fajo de cien billetes con su faja de papel: crearFajoBilletes({ valor, color, cuantos }) apila varios. familia: billete */
export function crearFajoBilletes({ cuantos = 1, ...o } = {}) { return ponerFajos(sitiosFajos(1, cuantos, 1, 2), o); }
/** Montaña ordenada de fajos: crearPilaDinero({ ancho: 4, fondo: 3, alto: 8 }). poner(0..1) la hace crecer o bajar fajo a fajo. familia: dinero */
export function crearPilaDinero({ ancho = 4, fondo = 3, alto = 8, ...o } = {}) {
  const s = sitiosFajos(ancho, alto, fondo); const g = ponerFajos(s, o); return { grupo: g, poner: (u = 1) => g.userData.cuantos(s.length * lim(u)) };
}

/* ---------- monedas */
function geoMoneda(R = 0.0135, h = 0.0021, lados = 56) { return new T.LatheGeometry([[0, 0.0001], [R * 0.86, 0.0001], [R * 0.885, -0.00012], [R * 0.97, -0.00012], [R, 0.00018], [R, h - 0.00018], [R * 0.97, h + 0.00012], [R * 0.885, h + 0.00012], [R * 0.86, h - 0.0001], [0, h - 0.0001]].map(([r, y]) => new T.Vector2(r, y)), lados); }
/** Relieve de la cara, visto desde arriba: símbolo, puntos y laureles. */
const relieveMoneda = (valor) => lienzo(512, 512, (g, w) => {
  g.fillStyle = '#777'; g.fillRect(0, 0, w, w); g.fillStyle = '#fff'; for (let i = 0; i < 48; i += 1) { const a = (i / 48) * PI * 2; g.beginPath(); g.arc(256 + 228 * Math.cos(a), 256 + 228 * Math.sin(a), 6, 0, 7); g.fill(); }
  for (const s of [-1, 1]) for (let i = 0; i < 9; i += 1) { const a = PI / 2 + s * (0.35 + i * 0.25); g.save(); g.translate(256 + 182 * Math.cos(a), 256 + 182 * Math.sin(a)); g.rotate(a + s * 0.9); g.beginPath(); g.ellipse(0, 0, 25, 9, 0, 0, 7); g.fill(); g.restore(); }
  g.filter = 'blur(1.5px)'; escribe(g, String(valor), 256, 268, String(valor).length > 1 ? 180 : 250, { peso: 800 });
}, { lineal: true });
const metalMoneda = (tono, o = {}) => oro({ color: TONOS[tono] || tono, roughness: 0.27, ...o });
/** Moneda grande para primer plano, de pie y con relieve: crearMonedaRelieve({ valor: '$', tono: 'oro' | 'plata' | 'cobre', radio }). poner(0..1) le da una vuelta. familia: moneda */
export function crearMonedaRelieve({ valor = '$', tono = 'oro', radio = 0.0135 } = {}) {
  const g = new T.Group(); const e = new T.Group(); g.add(e); const k = radio / 0.0135; const canto = metalMoneda(tono); const rel = relieveMoneda(valor); const cara = metalMoneda(tono, { bumpMap: rel, bumpScale: 3, metalness: 0.72, roughness: 0.42, envMap: reflejos('dia'), map: lienzo(512, 512, (c, w) => { c.drawImage(rel.image, 0, 0); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(0, 0, w, w); }) });
  const cuerpo = new T.Mesh(geoMoneda().translate(0, -0.00105, 0).rotateX(PI / 2), canto); e.add(cuerpo);
  for (const s of [1, -1]) { const d = new T.Mesh(new T.CircleGeometry(0.01155, 56).translate(0, 0, 0.00106), cara); if (s < 0) d.rotation.y = PI; e.add(d); }
  const nEstrias = 90; const est = new T.InstancedMesh(new T.BoxGeometry(0.00035, 0.00022, 0.0016), canto, nEstrias); const M = new T.Matrix4(); for (let i = 0; i < nEstrias; i += 1) { const a = (i / nEstrias) * PI * 2; est.setMatrixAt(i, M.makeRotationZ(a - PI / 2).setPosition(0.0135 * Math.cos(a), 0.0135 * Math.sin(a), 0)); } e.add(est);
  e.traverse((o) => { o.castShadow = o.receiveShadow = true; }); e.position.y = radio; e.scale.setScalar(k);
  return { grupo: g, poner: (u = 0) => { e.rotation.y = u * PI * 2; } };
}
/** Pilas de monedas cada vez más altas (ahorro, intereses, inflación): crearPilasMonedas({ pilas: [3, 6, 10, 15, 21], tono }). poner(0..1) las levanta de izquierda a derecha. familia: moneda */
export function crearPilasMonedas({ pilas = [3, 6, 10, 15, 21], tono = 'oro', separa = 0.034 } = {}) {
  const total = pilas.reduce((a, b) => a + b, 0); const g = new T.Group(); const rel = relieveMoneda('$'); const geo = geoMoneda(); const tapa = new T.CircleGeometry(0.0115, 40).rotateX(-PI / 2).translate(0, 0.00205, 0);
  const A = new T.InstancedMesh(geo, metalMoneda(tono), total); const B = new T.InstancedMesh(tapa, metalMoneda(tono, { bumpMap: rel, bumpScale: 3 }), total); const M = new T.Matrix4(); const Q = new T.Quaternion(); const Y = new T.Vector3(0, 1, 0); const S = new T.Vector3(1, 1, 1);
  let n = 0; pilas.forEach((alto, i) => { for (let k = 0; k < alto; k += 1) { M.compose(new T.Vector3((i - (pilas.length - 1) / 2) * separa + (azar(n) - 0.5) * 0.0013, k * 0.00222 + 0.00012, (azar(n + 70) - 0.5) * 0.0013), Q.setFromAxisAngle(Y, azar(n + 31) * 6), S); A.setMatrixAt(n, M); B.setMatrixAt(n, M); n += 1; } });
  for (const m of [A, B]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); }
  return { grupo: g, poner: (u = 1) => { for (const m of [A, B]) { m.count = Math.round(total * lim(u)); m.boundingBox = null; m.boundingSphere = null; } } };
}

/* ---------- tarjeta */
function pintaTarjeta(g, w, h, { color, color2, nombre, numero, tipo, banco }) {
  const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, color); f.addColorStop(1, color2); g.fillStyle = f; g.fillRect(0, 0, w, h);
  g.globalAlpha = 0.1; g.fillStyle = '#fff'; for (let i = 0; i < 5; i += 1) { g.beginPath(); g.arc(w * 0.92, h * 1.1, 180 + i * 110, 0, 7); g.fill(); } g.globalAlpha = 1;
  escribe(g, banco, 64, 84, 58, { lado: 'left', peso: 800 }); escribe(g, tipo, w - 64, 84, 40, { lado: 'right', peso: 600 });
  const c = g.createLinearGradient(70, 210, 210, 320); c.addColorStop(0, '#f3dc9a'); c.addColorStop(1, '#b98d3c'); g.fillStyle = c; redondo(g, 72, 208, 142, 108, 18); g.fill(); g.strokeStyle = '#7d5a1d'; g.lineWidth = 3; redondo(g, 116, 236, 54, 52, 10); g.stroke(); for (const y of [244, 280]) { g.beginPath(); g.moveTo(72, y); g.lineTo(116, y); g.moveTo(170, y); g.lineTo(214, y); g.stroke(); }
  g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineCap = 'round'; for (let i = 0; i < 3; i += 1) { g.beginPath(); g.arc(238 + i * 4, 262, 18 + i * 17, -0.75, 0.75); g.stroke(); }
  g.letterSpacing = '5px'; escribe(g, numero, 68, 402, 74, { lado: 'left', peso: 600, ancho: w - 130 }); g.letterSpacing = '0px'; escribe(g, nombre, 68, 556, 46, { lado: 'left', peso: 600 }); escribe(g, '12/30', 700, 556, 40, { lado: 'left', peso: 600 });
  g.globalAlpha = 0.9; g.fillStyle = '#fff'; g.beginPath(); g.arc(w - 150, 540, 48, 0, 7); g.fill(); g.globalAlpha = 0.45; g.beginPath(); g.arc(w - 92, 540, 48, 0, 7); g.fill(); g.globalAlpha = 1;
}
const geoTarjeta = () => { const [w, h, r] = [0.0856, 0.054, 0.0034]; const s = new T.Shape(); s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.absarc(w / 2 - r, -h / 2 + r, r, -PI / 2, 0); s.lineTo(w / 2, h / 2 - r); s.absarc(w / 2 - r, h / 2 - r, r, 0, PI / 2); s.lineTo(-w / 2 + r, h / 2); s.absarc(-w / 2 + r, h / 2 - r, r, PI / 2, PI); s.lineTo(-w / 2, -h / 2 + r); s.absarc(-w / 2 + r, -h / 2 + r, r, PI, PI * 1.5); return { s, w, h }; };
function mallaTarjeta({ color = '#17386b', color2 = '#0b1730', nombre = 'TU NOMBRE', numero = '0000 0000 0000 0000', tipo = 'CRÉDITO', banco = 'BANCO' } = {}) {
  const { s, w, h } = geoTarjeta(); const g = new T.Group(); const uv = (q) => { const p = q.attributes.position; for (let i = 0; i < p.count; i += 1) q.attributes.uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5); return q; };
  const plastico = (map) => new T.MeshPhysicalMaterial({ map, roughness: 0.34, clearcoat: 0.8, clearcoatRoughness: 0.15 });
  const frente = lienzo(1024, 646, (c, a, b) => pintaTarjeta(c, a, b, { color, color2, nombre, numero, tipo, banco }));
  const reves = lienzo(1024, 646, (c, a, b) => { const f = c.createLinearGradient(0, 0, a, b); f.addColorStop(0, color2); f.addColorStop(1, color); c.fillStyle = f; c.fillRect(0, 0, a, b); c.fillStyle = '#101114'; c.fillRect(0, 70, a, 130); c.fillStyle = '#efece2'; c.fillRect(64, 262, 640, 92); c.strokeStyle = '#b9b3a2'; for (let i = 0; i < 9; i += 1) { c.beginPath(); c.moveTo(64, 270 + i * 10); c.lineTo(704, 270 + i * 10); c.stroke(); } c.fillStyle = '#fff'; c.fillRect(720, 262, 130, 92); escribe(c, '000', 785, 310, 52, { color: '#222' }); });
  g.add(new T.Mesh(new T.ExtrudeGeometry(s, { depth: 0.0007, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, -0.00035), new T.MeshStandardMaterial({ color: '#dfe3e8', roughness: 0.5 })));
  const A = new T.Mesh(uv(new T.ShapeGeometry(s, 8)).translate(0, 0, 0.00039), plastico(frente)); const B = new T.Mesh(uv(new T.ShapeGeometry(s, 8)).translate(0, 0, 0.00039), plastico(reves)); B.rotation.y = PI; g.add(A, B);
  g.traverse((o) => { o.castShadow = o.receiveShadow = true; }); return g;
}
/** Tarjeta de banco inventada, de pie, con chip, banda y datos falsos: crearTarjetaBancaria({ tipo: 'CRÉDITO' | 'DÉBITO', banco, nombre, color, color2 }). poner(0..1) le da una vuelta. familia: tarjeta */
export function crearTarjetaBancaria(o = {}) { const g = new T.Group(); const m = mallaTarjeta(o); m.position.y = 0.027; g.add(m); return { grupo: g, poner: (u = 0) => { m.rotation.y = u * PI * 2; } }; }

/* ---------- pantallas del cajero */
const icono = { tarjeta: (g, x, y, k) => { g.fillStyle = '#fff'; redondo(g, x - 90 * k, y - 56 * k, 180 * k, 112 * k, 14 * k); g.fill(); g.fillStyle = '#ffb52e'; redondo(g, x - 68 * k, y - 22 * k, 40 * k, 30 * k, 5 * k); g.fill(); g.fillStyle = '#9fb3c4'; g.fillRect(x - 68 * k, y + 24 * k, 110 * k, 10 * k); }, mal: (g, x, y, k) => { g.strokeStyle = '#ff5a4d'; g.lineWidth = 16 * k; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, 58 * k, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x - 24 * k, y - 24 * k); g.lineTo(x + 24 * k, y + 24 * k); g.moveTo(x + 24 * k, y - 24 * k); g.lineTo(x - 24 * k, y + 24 * k); g.stroke(); }, billetes: (g, x, y, k) => { for (let i = 2; i >= 0; i -= 1) { g.fillStyle = i ? '#4c9c70' : '#7ed3a0'; redondo(g, x - 90 * k + i * 12, y - 46 * k - i * 12, 180 * k, 92 * k, 8 * k); g.fill(); } escribe(g, '$', x, y + 3, 64 * k, { color: '#13472d', peso: 800 }); } };
const PANTALLAS = {
  bienvenida: (g, w, h) => { icono.tarjeta(g, w / 2, 262, 1.1); escribe(g, 'Bienvenido', w / 2, 160, 58, { peso: 800 }); escribe(g, 'Inserte su tarjeta', w / 2, 402, 46); },
  pin: (g, w) => { escribe(g, 'Ingrese su clave', w / 2, 190, 54, { peso: 800 }); for (let i = 0; i < 4; i += 1) { g.fillStyle = '#fff'; redondo(g, w / 2 - 190 + i * 100, 262, 80, 90, 12); g.fill(); if (i < 3) { g.fillStyle = '#17324a'; g.beginPath(); g.arc(w / 2 - 150 + i * 100, 307, 15, 0, 7); g.fill(); } } escribe(g, 'Cubra el teclado', w / 2, 420, 34, { peso: 500 }); },
  menu: (g, w) => { escribe(g, '¿Qué desea hacer?', w / 2, 142, 46, { peso: 800 }); ['Retirar', 'Depositar', 'Saldo', 'Pagar'].forEach((t, i) => { const x = i % 2 ? w / 2 + 14 : 34; const y = 200 + Math.floor(i / 2) * 134; g.fillStyle = 'rgba(255,255,255,.16)'; redondo(g, x, y, w / 2 - 48, 108, 16); g.fill(); escribe(g, t, x + (w / 2 - 48) / 2, y + 56, 44); }); },
  saldo: (g, w, h, o) => { escribe(g, 'Saldo disponible', w / 2, 200, 46); escribe(g, o.saldo, w / 2, 306, 96, { peso: 800, ancho: w - 60 }); },
  procesando: (g, w) => { escribe(g, 'Procesando…', w / 2, 370, 50); for (let i = 0; i < 10; i += 1) { const a = (i / 10) * PI * 2; g.fillStyle = `rgba(255,255,255,${0.2 + i * 0.08})`; g.beginPath(); g.arc(w / 2 + 58 * Math.cos(a), 236 + 58 * Math.sin(a), 12, 0, 7); g.fill(); } },
  retire: (g, w) => { icono.billetes(g, w / 2, 262, 1.15); escribe(g, 'Retire su dinero', w / 2, 410, 52, { peso: 800 }); },
  sin_fondos: (g, w) => { icono.mal(g, w / 2, 224, 1); escribe(g, 'Fondos insuficientes', w / 2, 370, 50, { peso: 800 }); },
  bloqueada: (g, w) => { icono.mal(g, w / 2, 224, 1); escribe(g, 'Cuenta bloqueada', w / 2, 360, 54, { peso: 800 }); escribe(g, 'Acuda a su sucursal', w / 2, 426, 36, { peso: 500 }); },
  retenida: (g, w) => { icono.tarjeta(g, w / 2, 214, 0.9); escribe(g, 'Tarjeta retenida', w / 2, 360, 54, { peso: 800 }); escribe(g, 'Acuda a su sucursal', w / 2, 426, 36, { peso: 500 }); },
  fuera: (g, w) => { icono.mal(g, w / 2, 224, 1); escribe(g, 'Fuera de servicio', w / 2, 370, 54, { peso: 800 }); },
};
function pintaPantalla(g, w, h, cual, o) {
  const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#1d6fa5'); f.addColorStop(1, '#0c3356'); g.fillStyle = f; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, 0, w, 78); g.fillStyle = o.acento; g.fillRect(0, 78, w, 6); escribe(g, o.banco, 34, 42, 42, { lado: 'left', peso: 800 }); escribe(g, '24 h', w - 34, 42, 34, { lado: 'right', peso: 600 });
  if (typeof cual === 'function') cual(g, w, h); else { if (!PANTALLAS[cual]) throw new Error(`cajero: no existe la pantalla «${cual}». Hay: ${Object.keys(PANTALLAS).join(', ')}`); PANTALLAS[cual](g, w, h, o); }
}

/** Cajero automático entero: crearCajeroAutomatico({ color, acento, banco: 'BANCO', saldo: '$ 1,250.00', pantalla }). poner(0..1) hace un retiro completo; poner({ tarjeta, billetes, recibo: 0..1 asomados, pantalla: 'bienvenida' | 'pin' | 'menu' | 'saldo' | 'procesando' | 'retire' | 'sin_fondos' | 'bloqueada' | 'retenida' | 'fuera' }). `sitio`: dónde se para la persona. familia: cajero */
export function crearCajeroAutomatico({ color = '#12608f', acento = '#ffb52e', banco = 'BANCO', saldo = '$ 1,250.00', pantalla = 'bienvenida', valor = 100 } = {}) {
  const a = crearArmador(); const pin = acabado('pintura', color); const claro = acabado('pintura', '#dfe3e4'); const negro = plasticoNegro(); const gris = acabado('pintura', '#2b3138'); const alu = aluminio(); const crom = cromo(); const verde = led('#34e08a'); const ambar = led(acento, 0.9);
  a.mete('base', claro, perfil([[-0.35, 0.06], [0.27, 0.06], [0.27, 0.74], [0.35, 0.78], [0.35, 0.90], [0.13, 0.985], [0.05, 1.42], [0.30, 1.47], [0.30, 1.68], [-0.35, 1.68]], 0.65));
  for (const s of [-1, 1]) a.mete('base', pin, perfil([[-0.37, 0], [0.31, 0], [0.31, 0.73], [0.39, 0.775], [0.39, 0.925], [0.215, 1.0], [0.15, 1.39], [0.345, 1.45], [0.345, 1.71], [-0.37, 1.71]], 0.045, { x: s * 0.342, bisel: 0.012 }));
  a.mete('base', negro, cj(0.64, 0.07, 0.56, 0, 0.035, -0.05)); a.mete('base', pin, cj(0.66, 0.02, 0.66, 0, 1.695, -0.02));
  // rótulo con luz
  a.mete('base', negro, cj(0.62, 0.19, 0.03, 0, 1.575, 0.302, 0.012));
  a.mete('base', luzDe(lienzo(1024, 280, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#2f94cf'); f.addColorStop(1, color); g.fillStyle = f; g.fillRect(0, 0, w, h); escribe(g, 'CAJERO', w / 2, 118, 158, { peso: 800 }); escribe(g, 'AUTOMÁTICO', w / 2, 230, 62, { color: '#ffe2a8' }); }), 1.1), pl(0.59, 0.16, 0, 1.575, 0.3185));
  // tablero de la pantalla
  const P = tablero(0.182, 1.2025, 0.092); const X = -0.085;
  a.mete('base', gris, P(cj(0.615, 0.425, 0.02, 0, 0, 0.004, 0.008))); a.mete('base', negro, P(cj(0.375, 0.305, 0.022, X, 0.03, 0.014, 0.012)));
  const tex = lienzo(768, 560, () => {}); let puesta = null; const vidrio = luzDe(tex, 1); vidrio.roughness = 0.12; vidrio.envMap = reflejos('estudio'); vidrio.envMapIntensity = 0.35; a.mete('base', vidrio, P(pl(0.335, 0.245, X, 0.03, 0.0256)));
  for (const s of [-1, 1]) for (let i = 0; i < 4; i += 1) a.mete('base', alu, P(cj(0.02, 0.026, 0.016, X + s * 0.2, 0.03 + (1.5 - i) * 0.058, 0.018, 0.004)));
  a.mete('base', crom, P(cz(0.013, 0.013, 0.012, X, 0.2, 0.016))); a.mete('base', negro, P(cz(0.009, 0.009, 0.004, X, 0.2, 0.0235)));
  const cx = 0.214; a.mete('base', negro, P(cj(0.125, 0.1, 0.022, cx, 0.1, 0.018, 0.012))); a.mete('base', verde, P(cj(0.098, 0.034, 0.024, cx, 0.1, 0.027, 0.01))); a.mete('base', negro, P(cj(0.066, 0.007, 0.026, cx, 0.1, 0.0275, 0.002)));
  a.mete('base', alu, P(cj(0.125, 0.052, 0.022, cx, -0.03, 0.018, 0.008))); a.mete('base', negro, P(cj(0.09, 0.008, 0.022, cx, -0.03, 0.0195, 0.002)));
  a.mete('base', letras('TARJETA', { w: 512, h: 96 }), P(pl(0.1, 0.019, cx, 0.137, 0.0297))); a.mete('base', letras('RECIBO', { w: 512, h: 96 }), P(pl(0.1, 0.019, cx, 0.012, 0.0148)));
  a.mete('base', ambar, P(cj(0.6, 0.006, 0.01, 0, -0.196, 0.014, 0.002)));
  // teclado
  const K = tablero(1.202, 0.9425, 0.24); a.mete('base', gris, K(cj(0.6, 0.215, 0.012, 0, 0, 0, 0.005))); a.mete('base', alu, K(cj(0.262, 0.2, 0.012, X + 0.02, 0, 0.006, 0.006)));
  const tono = { rojo: acabado('pintura', '#c8372d'), ambar: acabado('pintura', '#e2a51f'), verde: acabado('pintura', '#2f9a57') }; const TECLAS = ['1', '2', '3', 'X', '4', '5', '6', '<', '7', '8', '9', 'O', '*', '0', '#', ''];
  TECLAS.forEach((_, i) => { const kx = X + 0.02 + ((i % 4) - 1.5) * 0.058; const ky = (1.5 - Math.floor(i / 4)) * 0.045; a.mete('base', { 3: tono.rojo, 7: tono.ambar, 11: tono.verde }[i] || crom, K(cj(0.046, 0.034, 0.014, kx, ky, 0.0145, 0.004))); });
  a.mete('base', new T.MeshStandardMaterial({ transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, map: lienzo(928, 720, (g) => TECLAS.forEach((t, i) => { const c = i % 4 === 3 ? '#fff' : '#14181c'; escribe(g, { X: '✕', '<': '‹', O: '○' }[t] || t, 116 + (i % 4) * 232, 92 + Math.floor(i / 4) * 180, 104, { color: c, peso: 800 }); })) }), K(pl(0.232, 0.18, X + 0.02, 0, 0.0219)));
  a.mete('base', acabado('pintura', '#1f252b'), K(cj(0.1, 0.09, 0.01, 0.225, 0.02, 0.008, 0.008))); a.mete('base', led('#4bb7ff', 1), K(new T.TorusGeometry(0.026, 0.003, 8, 32).translate(0.225, 0.02, 0.0135)));
  // boca del dinero
  a.mete('base', alu, cj(0.27, 0.072, 0.03, 0, 0.84, 0.348, 0.012)); a.mete('base', verde, cj(0.215, 0.032, 0.03, 0, 0.84, 0.352, 0.008)); a.mete('base', negro, cj(0.19, 0.02, 0.032, 0, 0.84, 0.3525, 0.004));
  // puerta de servicio
  a.mete('base', pin, cj(0.55, 0.56, 0.014, 0, 0.4, 0.271, 0.012)); a.mete('base', ambar, cj(0.55, 0.012, 0.018, 0, 0.62, 0.271, 0.003)); a.mete('base', crom, cz(0.014, 0.014, 0.014, 0.225, 0.42, 0.28)); a.mete('base', negro, cj(0.004, 0.014, 0.004, 0.225, 0.42, 0.2865, 0));
  for (let i = 0; i < 6; i += 1) a.mete('base', negro, cj(0.2, 0.006, 0.006, 0, 0.17 + i * 0.016, 0.277, 0.002));
  a.mete('base', letras(banco, { h: 220 }), pl(0.4, 0.086, 0, 0.5, 0.2795));
  a.cerrar(); const g = a.grupo;
  const inclinado = new T.Group(); inclinado.position.set(0, 1.2025, 0.092); inclinado.rotation.x = -0.182; g.add(inclinado);
  const tarjeta = mallaTarjeta({ tipo: 'DÉBITO' }); tarjeta.rotation.set(-PI / 2, 0, -PI / 2); const ranura = new T.Group(); ranura.position.set(cx, 0.1, 0.036); ranura.rotation.x = 0.42; ranura.add(tarjeta); inclinado.add(ranura); // la tarjeta cuelga un poco: así se ve su cara desde arriba
  const rec = new T.Mesh(new T.PlaneGeometry(0.07, 0.11, 1, 12), new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.9, map: lienzo(256, 400, (c, w, h) => { c.fillStyle = '#faf9f4'; c.fillRect(0, 0, w, h); escribe(c, banco, w / 2, 50, 40, { color: '#333', peso: 800 }); c.fillStyle = '#8a8a86'; for (let i = 0; i < 8; i += 1) c.fillRect(24, 100 + i * 32, 90 + 110 * azar(i), 8); }) })); { const p = rec.geometry.attributes.position; for (let i = 0; i < p.count; i += 1) { const s = (p.getY(i) + 0.055) / 0.11; p.setXYZ(i, p.getX(i), -0.045 * s * s, s * 0.1); } rec.geometry.computeVertexNormals(); } inclinado.add(rec); rec.material.map.center.set(0.5, 0.5); rec.material.map.rotation = PI; rec.castShadow = true;
  const din = new T.Group(); for (let i = 0; i < 4; i += 1) { const b = new T.Mesh(new T.BoxGeometry(0.156, 0.0012, 0.066), papelBillete(valor, 'verde')); b.position.set((azar(i) - 0.5) * 0.006, (i - 1.5) * 0.0022, (azar(i + 5) - 0.5) * 0.008); b.castShadow = true; din.add(b); } g.add(din);
  const poner = (v = {}) => {
    const e = estado(v, { tarjeta: 0, billetes: 0, recibo: 0, pantalla }, (u) => ({ tarjeta: u < 0.02 ? 1 : 1 - paso(u, 0.02, 0.2), pantalla: u < 0.2 ? 'bienvenida' : u < 0.42 ? 'pin' : u < 0.6 ? 'procesando' : 'retire', billetes: paso(u, 0.6, 0.76), recibo: paso(u, 0.82, 0.98) }));
    tarjeta.visible = e.tarjeta > 0.001; tarjeta.position.z = mez(-0.047, 0.026, e.tarjeta); rec.visible = e.recibo > 0.001; rec.position.set(cx, -0.03, mez(-0.08, 0.02, e.recibo)); din.visible = e.billetes > 0.001; din.position.set(0, 0.84, mez(0.3, 0.408, e.billetes));
    if (puesta !== e.pantalla) { puesta = e.pantalla; tex.repintar((c, w, h) => pintaPantalla(c, w, h, e.pantalla, { banco, saldo, acento })); }
  };
  poner(); return { grupo: g, poner, sitio: [0, 0, 0.85] };
}

/** Terminal para pagar con tarjeta, acostada en el mostrador: crearTerminalPago({ monto: '$ 48.50' }). poner(0..1): entra la tarjeta, aprueba y sale el recibo; poner({ tarjeta, recibo, pantalla: 'cobrar' | 'aprobada' | 'rechazada' }). familia: terminal */
export function crearTerminalPago({ monto = '$ 48.50', color = '#262c33' } = {}) {
  const a = crearArmador(); const cuerpo = acabado('pintura', color); const negro = plasticoNegro(); const goma = acabado('pintura', '#e8ebec');
  a.mete('base', cuerpo, perfil([[-0.095, 0], [0.09, 0], [0.095, 0.012], [0.088, 0.024], [-0.03, 0.04], [-0.085, 0.056], [-0.098, 0.05]], 0.08, { bisel: 0.005 })); // baja hacia quien paga
  const A = tablero(PI / 2 - 0.139, 0.0325, 0.03); const B = tablero(PI / 2 - 0.283, 0.0485, -0.0575); a.mete('base', negro, B(cj(0.07, 0.052, 0.004, 0, 0, 0.0005, 0.002)));
  const tex = lienzo(512, 360, () => {}); let puesta = null; a.mete('base', luzDe(tex, 1), B(pl(0.062, 0.0436, 0, 0, 0.0028)));
  const c3 = [acabado('pintura', '#cf3b31'), acabado('pintura', '#e6b02a'), acabado('pintura', '#2f9e5b')]; const N = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#', '✕', '‹', '○'];
  N.forEach((_, i) => a.mete('base', i > 11 ? c3[i - 12] : goma, A(cj(0.017, 0.0125, 0.005, ((i % 3) - 1) * 0.0215, 0.035 - Math.floor(i / 3) * 0.0172, 0.0015, 0.002))));
  a.mete('base', new T.MeshStandardMaterial({ transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, map: lienzo(384, 512, (g) => N.forEach((t, i) => escribe(g, t, 64 + (i % 3) * 128, 52 + Math.floor(i / 3) * 102, 62, { color: i > 11 ? '#fff' : '#1b2026', peso: 800 }))) }), A(pl(0.0645, 0.0865, 0, 0.0006, 0.0045)));
  a.mete('base', negro, cj(0.06, 0.004, 0.012, 0, 0.0145, 0.0925, 0.001)); a.cerrar(); const g = a.grupo;
  const tarjeta = mallaTarjeta({ color: '#a33a2c', color2: '#4d130d' }); tarjeta.rotation.set(-PI / 2, 0, PI / 2); g.add(tarjeta);
  const rec = new T.Mesh(new T.PlaneGeometry(0.056, 0.1, 1, 14), new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.9, map: lienzo(256, 460, (c, w, h) => { c.fillStyle = '#fbfaf5'; c.fillRect(0, 0, w, h); escribe(c, 'RECIBO', w / 2, 56, 44, { color: '#333', peso: 800 }); escribe(c, monto, w / 2, 130, 50, { color: '#222', peso: 800 }); c.fillStyle = '#8d8d88'; for (let i = 0; i < 7; i += 1) c.fillRect(24, 190 + i * 32, 80 + 120 * azar(i), 8); }) })); { const p = rec.geometry.attributes.position; for (let i = 0; i < p.count; i += 1) { const s = (p.getY(i) + 0.05) / 0.1; p.setXYZ(i, p.getX(i), s * 0.09, -0.03 * s * s); } rec.geometry.computeVertexNormals(); } rec.castShadow = true; g.add(rec);
  const VE = { cobrar: ['#12466b', 'TOTAL', monto], aprobada: ['#1d8a4c', 'APROBADA', '✓'], rechazada: ['#b3281f', 'RECHAZADA', '✕'] };
  const poner = (v = {}) => {
    const e = estado(v, { tarjeta: 0, recibo: 0, pantalla: 'cobrar' }, (u) => ({ tarjeta: 1 - paso(u, 0.05, 0.3), recibo: paso(u, 0.65, 1), pantalla: u < 0.55 ? 'cobrar' : 'aprobada' }));
    tarjeta.visible = typeof v === 'number' || e.tarjeta > 0.001; tarjeta.position.set(0, 0.0146, mez(0.106, 0.146, e.tarjeta)); rec.visible = e.recibo > 0.001; rec.scale.setScalar(1); rec.scale.y = Math.max(0.01, e.recibo); rec.scale.z = Math.max(0.01, e.recibo ** 2); rec.position.set(0, 0.048, -0.09);
    if (puesta !== e.pantalla) { puesta = e.pantalla; const [f, t, k] = VE[e.pantalla]; tex.repintar((c, w, h) => { c.fillStyle = f; c.fillRect(0, 0, w, h); escribe(c, t, w / 2, 96, 66, { peso: 700, ancho: w - 40 }); escribe(c, k, w / 2, 226, 128, { peso: 800, ancho: w - 40 }); }); }
  };
  poner(); return { grupo: g, poner };
}

/* ---------- guardar dinero */
/** Alcancía de cerdito de cerámica con una moneda en la ranura: crearAlcanciaCerdito({ color }). poner(0..1) hace caer la moneda dentro. familia: alcancia */
export function crearAlcanciaCerdito({ color = '#f08fa0' } = {}) {
  const a = crearArmador(); const loza = new T.MeshPhysicalMaterial({ color, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 }); const oscuro = new T.MeshStandardMaterial({ color: '#4a1a24', roughness: 0.6 }); const ojo = new T.MeshPhysicalMaterial({ color: '#160d10', roughness: 0.1, clearcoat: 1 }); const hoja = new T.MeshPhysicalMaterial({ color: new T.Color(color).multiplyScalar(0.82), roughness: 0.35, clearcoat: 0.8 });
  const silueta = new T.CatmullRomCurve3([[-0.128, 0], [-0.124, 0.034], [-0.1, 0.07], [-0.045, 0.094], [0.02, 0.095], [0.068, 0.079], [0.097, 0.054], [0.114, 0.038], [0.134, 0.034], [0.141, 0.031], [0.143, 0.02], [0.1432, 0]].map(([x, r]) => new T.Vector3(x, r, 0)), false, 'centripetal'); const alto = (x) => 0.123 + 0.012 * paso(x, 0, 0.12);
  a.mete('base', loza, chapa(72, 48, (u, v) => { const p = silueta.getPoint(u); const w = v * PI * 2; return [p.x, alto(p.x) + p.y * 0.96 * Math.cos(w), p.y * Math.sin(w)]; }, { centro: (p) => [p[0] * 0.9, alto(p[0]), 0] }));
  for (const s of [-1, 1]) {
    for (const x of [-0.066, 0.052]) a.mete('base', loza, new T.LatheGeometry([[0, 0], [0.021, 0], [0.025, 0.004], [0.026, 0.012], [0.0275, 0.045], [0.0275, 0.066], [0.02, 0.084]].map((q) => new T.Vector2(...q)), 28).translate(x, 0, s * 0.043));
    const oreja = new T.SphereGeometry(1, 28, 20); { const p = oreja.attributes.position; for (let i = 0; i < p.count; i += 1) { const y = p.getY(i); const k = 1 - 0.55 * lim(y) ** 1.4; p.setXYZ(i, p.getX(i) * 0.0075 + 0.016 * lim(y) ** 2, y * 0.031, p.getZ(i) * 0.024 * k); } oreja.computeVertexNormals(); }
    a.mete('base', hoja, oreja.rotateX(s * 0.38).rotateY(-s * 0.35).translate(0.058, 0.213, s * 0.05));
    a.mete('base', ojo, new T.SphereGeometry(0.0085, 24, 18).translate(0.0955, 0.165, s * 0.034)); a.mete('base', new T.MeshBasicMaterial({ color: '#ffffff' }), new T.SphereGeometry(0.0024, 10, 8).translate(0.1025, 0.169, s * 0.0365));
    a.mete('base', oscuro, new T.SphereGeometry(1, 16, 12).scale(0.003, 0.0085, 0.0055).translate(0.1428, 0.136, s * 0.0115));
  }
  a.mete('base', loza, cano(Array.from({ length: 26 }, (_, i) => { const k = i / 25; return [-0.122 - 0.034 * k, 0.142 + 0.011 * Math.sin(k * 12), 0.011 * Math.cos(k * 12) * Math.min(1, k * 5)]; }), 0.0042, 80, 10), new T.SphereGeometry(0.0042, 12, 10).translate(-0.156, 0.142 + 0.011 * Math.sin(12), 0.011 * Math.cos(12)));
  a.mete('base', oscuro, cj(0.044, 0.006, 0.0058, -0.012, 0.2148, 0, 0.0025)); a.mete('base', hoja, new T.TorusGeometry(1, 0.055, 8, 40).rotateX(PI / 2).scale(0.0255, 0.03, 0.0062).translate(-0.012, 0.2165, 0)); a.cerrar();
  const m = crearMonedaRelieve(); m.grupo.scale.setScalar(1.15); a.grupo.add(m.grupo);
  const poner = (u = 0.45) => { const k = lim(u); m.grupo.position.set(-0.012, k < 0.45 ? mez(0.3, 0.208, (k / 0.45) ** 2) : mez(0.208, 0.15, paso(k, 0.55, 0.85)), 0); m.grupo.visible = k < 0.86; };
  poner(); return { grupo: a.grupo, poner };
}

const lingoteGeo = (() => { let g; return () => { if (!g) { const [w, h, d, i] = [0.115, 0.042, 0.055, 0.011]; g = new RoundedBoxGeometry(w * 2, h, d, 2, 0.005); const p = g.attributes.position; for (let k = 0; k < p.count; k += 1) { const s = (p.getY(k) + h / 2) / h; p.setX(k, p.getX(k) * (1 - (i * s) / w)); p.setZ(k, p.getZ(k) * (1 - (i * s) / (d / 2))); } g.computeVertexNormals(); g.translate(0, h / 2, 0); } return g; }; })();
/** Lingotes de oro en `sitios` [x, y, z, giro], con dos mallas. */
export function ponerLingotes(sitios) {
  const g = new T.Group(); const sello = letras('ORO  999.9', { w: 512, h: 128, color: '#8a5a10', metal: 0.6 }); const M = new T.Matrix4(); const Q = new T.Quaternion(); const Y = new T.Vector3(0, 1, 0); const S = new T.Vector3(1, 1, 1);
  for (const [geo, mat] of [[lingoteGeo(), acabado('pintura', '#f2b233', { metalness: 1, roughness: 0.27, clearcoat: 0, envMap: reflejos('estudio'), envMapIntensity: 1.25 })], [pl(0.12, 0.022).rotateX(-PI / 2).translate(0, 0.0423, 0), sello]]) { const m = new T.InstancedMesh(geo, mat, sitios.length); sitios.forEach(([x, y, z, a = 0], i) => m.setMatrixAt(i, M.compose(new T.Vector3(x, y, z), Q.setFromAxisAngle(Y, a), S))); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); }
  return g;
}
/** Pirámide de lingotes de oro: crearLingotesOro({ base: 4 }); con base 1, uno solo. familia: lingote */
export function crearLingotesOro({ base = 4 } = {}) { const s = []; for (let n = base, y = 0; n > 0; n -= 1, y += 1) for (let i = 0; i < n; i += 1) s.push([(azar(i + y * 9) - 0.5) * 0.008, y * 0.0425, (i - (n - 1) / 2) * 0.058, (azar(i + y * 7 + 3) - 0.5) * 0.03]); return ponerLingotes(s); }

/** Caja fuerte de casa con dinero y oro dentro: crearCajaFuerte({ color, llena: true }). poner(0..1) gira el volante y abre la puerta. familia: cajafuerte */
export function crearCajaFuerte({ color = '#3b454f', llena = true } = {}) {
  const a = crearArmador(); const pin = acabado('pintura', color); const dentro = acabado('tela', '#5b2f34'); const crom = cromo(); const alu = aluminio(); const negro = plasticoNegro(); const [W, H, D, e] = [0.52, 0.56, 0.46, 0.05]; const y0 = 0.03;
  a.mete('base', pin, cj(W, e, D, 0, y0 + e / 2, 0, 0.012), cj(W, e, D, 0, y0 + H - e / 2, 0, 0.012), cj(e, H, D, -W / 2 + e / 2, y0 + H / 2, 0, 0.012), cj(e, H, D, W / 2 - e / 2, y0 + H / 2, 0, 0.012), cj(W, H, e, 0, y0 + H / 2, -D / 2 + e / 2, 0.012));
  a.mete('base', dentro, cj(W - e * 2, H - e * 2, 0.004, 0, y0 + H / 2, -D / 2 + e + 0.002, 0), cj(0.004, H - e * 2, D - e - 0.06, -W / 2 + e + 0.002, y0 + H / 2, -0.005, 0), cj(0.004, H - e * 2, D - e - 0.06, W / 2 - e - 0.002, y0 + H / 2, -0.005, 0), cj(W - e * 2, 0.004, D - e - 0.06, 0, y0 + e + 0.002, -0.005, 0)); a.mete('base', alu, cj(W - e * 2, 0.012, D - e - 0.09, 0, y0 + 0.3, -0.02, 0.002));
  for (const x of [-1, 1]) for (const z of [-1, 1]) a.mete('base', negro, cl(0.022, 0.026, 0.034, x * 0.2, 0.017, z * 0.17));
  const zf = D / 2; const px = W / 2 - 0.012; const puerta = a.parte('puerta', { eje: [px, 0, zf + 0.02] }); const cy = y0 + H / 2;
  a.mete('puerta', pin, cj(W - 0.03, H - 0.03, 0.045, 0, cy, zf + 0.0245, 0.012), cj(W - 0.12, H - 0.12, 0.012, 0, cy, zf + 0.05, 0.008)); a.mete('puerta', alu, cj(W - e * 2 - 0.014, H - e * 2 - 0.014, 0.034, 0, cy, zf - 0.015, 0.006)); a.mete('puerta', letras('SEGURIDAD', { h: 160, color: '#c9d0d6' }), pl(0.2, 0.031, 0, cy + 0.18, zf + 0.0565));
  for (const y of [-0.17, 0, 0.17]) a.mete('puerta', crom, cz(0.013, 0.013, 0.05, 0, 0, 0).rotateY(PI / 2).translate(-W / 2 + e + 0.008, cy + y, zf - 0.015)); for (const y of [-0.18, 0.18]) a.mete('puerta', crom, cl(0.012, 0.012, 0.08, px, cy + y, zf + 0.024));
  a.cerrar();
  const giro = (hacer, x, y) => { const m = crearArmador(); hacer(m); m.cerrar(); m.grupo.position.set(x - px, y, 0.036); puerta.add(m.grupo); return m.grupo; };
  const volante = giro((m) => { m.mete('base', crom, cz(0.022, 0.028, 0.04, 0, 0, 0.02), new T.TorusGeometry(0.066, 0.0075, 12, 48).translate(0, 0, 0.04)); for (let i = 0; i < 3; i += 1) m.mete('base', crom, cl(0.006, 0.006, 0.13, 0, 0, 0.04, 14).rotateZ((i * PI) / 3)); }, -0.09, cy - 0.03);
  const dial = giro((m) => { m.mete('base', crom, cz(0.05, 0.052, 0.012, 0, 0, 0.006)); m.mete('base', new T.MeshStandardMaterial({ roughness: 0.4, map: lienzo(512, 512, (c) => { c.fillStyle = '#14171b'; c.fillRect(0, 0, 512, 512); c.translate(256, 256); for (let i = 0; i < 50; i += 1) { c.save(); c.rotate((i / 50) * PI * 2); c.fillStyle = '#fff'; c.fillRect(-2, -246, 4, i % 5 ? 22 : 42); if (i % 5 === 0) escribe(c, String(i * 2), 0, -178, 40, { peso: 700 }); c.restore(); } }) }), new T.CircleGeometry(0.047, 48).translate(0, 0, 0.0125)); m.mete('base', crom, cz(0.017, 0.021, 0.026, 0, 0, 0.024)); }, 0.1, cy + 0.03);
  if (llena) { const f = ponerFajos(sitiosFajos(2, 7, 3).map(([x, y, z, r]) => [x, y + y0 + 0.307, z - 0.03, r])); const o = ponerLingotes([0, 1, 2, 3].map((i) => [i < 2 ? 0 : 0.01, y0 + e + 0.005 + (i > 1 ? 0.0425 : 0), (i % 2) * 0.075 - 0.06, 0])); a.grupo.add(f, o); }
  const poner = (u = 0) => { const k = lim(u); dial.rotation.z = -PI * 1.4 * paso(k, 0, 0.25); volante.rotation.z = -PI * paso(k, 0.22, 0.45); puerta.rotation.y = 1.95 * paso(k, 0.45, 1); };
  poner(0); return { grupo: a.grupo, poner };
}

/** Caja registradora con teclas, visor y cajón de billetes y monedas: crearCajaRegistradora({ total: '$ 86.40' }). poner(0..1) abre el cajón. familia: registradora */
export function crearCajaRegistradora({ total = '$ 86.40', color = '#39434c' } = {}) {
  const a = crearArmador(); const pin = acabado('pintura', color); const claro = acabado('pintura', '#e4e3dc'); const negro = plasticoNegro(); const alu = aluminio(); const crom = cromo();
  a.mete('base', pin, cj(0.44, 0.012, 0.42, 0, 0.006, 0), cj(0.44, 0.012, 0.42, 0, 0.118, 0), cj(0.014, 0.12, 0.42, -0.213, 0.062, 0), cj(0.014, 0.12, 0.42, 0.213, 0.062, 0), cj(0.44, 0.12, 0.014, 0, 0.062, -0.203));
  a.mete('base', claro, perfil([[-0.19, 0.122], [0.185, 0.122], [0.185, 0.15], [0.03, 0.225], [-0.02, 0.235], [-0.06, 0.3], [-0.19, 0.3]], 0.4, { bisel: 0.01 }));
  const K = tablero(PI / 2 - 0.451, 0.1885, 0.1075); a.mete('base', negro, K(cj(0.37, 0.15, 0.006, 0, 0, 0.0005, 0.003))); const colores = ['#f2f1ea', '#f2f1ea', '#f2f1ea', '#8fb9d8', '#8fb9d8', '#e7b33c', '#d1493d'].map((c) => acabado('pintura', c));
  for (let i = 0; i < 28; i += 1) { const c = i % 7; const f = Math.floor(i / 7); if (c === 6 && f === 3) continue; const doble = c === 6 && f === 2; a.mete('base', doble ? acabado('pintura', '#2f9a57') : colores[c], K(cj(0.038, doble ? 0.061 : 0.026, 0.014, (c - 3) * 0.05, (1.5 - f) * 0.035 - (doble ? 0.0175 : 0), 0.009, 0.005))); }
  a.mete('base', new T.MeshStandardMaterial({ transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, map: lienzo(600, 560, (g) => ['7', '8', '9', '4', '5', '6', '1', '2', '3', '0', '00', '.'].forEach((t, i) => escribe(g, t, 100 + (i % 3) * 200, 70 + Math.floor(i / 3) * 140, 88, { color: '#1d2329', peso: 800 }))) }), K(pl(0.15, 0.14, -0.1, 0, 0.0163)));
  const V = tablero(0.551, 0.268, -0.04); a.mete('base', negro, V(cj(0.25, 0.062, 0.008, -0.05, 0, 0.002, 0.004))); const visor = (w = 768) => luzDe(lienzo(w, 180, (g, x, y) => { g.fillStyle = '#04120c'; g.fillRect(0, 0, x, y); escribe(g, total, x - 36, y / 2 + 6, 142, { color: '#5cf2a4', lado: 'right', peso: 700, ancho: x - 60 }); }), 1.2); a.mete('base', visor(), V(pl(0.23, 0.05, -0.05, 0, 0.0066)));
  a.mete('base', negro, cj(0.07, 0.006, 0.006, 0.13, 0.302, -0.11, 0.001)); a.mete('base', new T.MeshStandardMaterial({ color: '#fbfaf4', roughness: 0.9, side: T.DoubleSide }), chapa(1, 16, (u, v) => [0.1 + 0.06 * u, 0.296 + 0.075 * v, -0.11 - 0.035 * v * v], { centro: [0.13, 0.3, -0.5] }));
  a.mete('base', crom, cl(0.009, 0.009, 0.14, -0.13, 0.36, -0.14)); a.mete('base', negro, cj(0.17, 0.056, 0.035, -0.11, 0.445, -0.14, 0.01)); a.mete('base', visor(), pl(0.15, 0.038, -0.11, 0.445, -0.1222));
  const cajon = a.parte('cajon', { eje: [0, 0, 0] }); a.mete('cajon', pin, cj(0.412, 0.096, 0.016, 0, 0.062, 0.206, 0.005)); a.mete('cajon', alu, cj(0.12, 0.012, 0.014, 0, 0.082, 0.218, 0.004)); a.mete('cajon', crom, cz(0.011, 0.011, 0.008, 0.15, 0.062, 0.216)); a.mete('cajon', negro, cj(0.4, 0.006, 0.38, 0, 0.02, 0.01, 0.001), cj(0.006, 0.05, 0.38, -0.198, 0.044, 0.01, 0.001), cj(0.006, 0.05, 0.38, 0.198, 0.044, 0.01, 0.001), cj(0.4, 0.05, 0.006, 0, 0.044, -0.178, 0.001), cj(0.4, 0.05, 0.005, 0, 0.044, 0.085, 0.001));
  for (const x of [-0.12, -0.04, 0.04, 0.12]) a.mete('cajon', negro, cj(0.004, 0.05, 0.37, x, 0.044, 0.01, 0.001)); a.cerrar();
  const colBillete = ['verde', 'azul', 'morado', 'naranja', 'verde']; colBillete.forEach((c, i) => { const alto = 0.012 + 0.012 * azar(i + 4); const lados = CANTO(); const m = new T.Mesh(new T.BoxGeometry(0.156, alto, 0.066), [lados, lados, papelBillete([100, 50, 20, 10, 5][i], c), lados, lados, lados]); m.rotation.y = PI / 2; m.position.set((i - 2) * 0.08, 0.0235 + alto / 2, -0.03); m.receiveShadow = true; cajon.add(m); });
  const M = new T.Matrix4(); ['oro', 'plata', 'cobre', 'oro', 'plata'].forEach((t, i) => { const m = new T.InstancedMesh(geoMoneda(0.0135, 0.0021, 20), metalMoneda(t), 26); for (let k = 0; k < 26; k += 1) m.setMatrixAt(k, M.makeRotationFromEuler(new T.Euler((azar(k + i * 40) - 0.5) * 0.5, 0, (azar(k + i * 40 + 9) - 0.5) * 0.5)).setPosition((i - 2) * 0.08 + (azar(k * 3 + i) - 0.5) * 0.042, 0.029 + (k / 26) * 0.012, 0.142 + (azar(k * 5 + i) - 0.5) * 0.07)); m.castShadow = m.receiveShadow = true; cajon.add(m); });
  const poner = (u = 0) => { cajon.position.z = 0.3 * (1 - (1 - lim(u)) ** 3); }; poner(0); return { grupo: a.grupo, poner };
}

/** Maletín negro lleno de fajos: crearMaletinDinero({ color, abierto: 1 }). poner(0..1) lo abre. familia: maletin */
export function crearMaletinDinero({ color = '#1d1f24', abierto = 1, ...o } = {}) {
  const a = crearArmador(); const piel = acabado('tela', color, { roughness: 0.55 }); const crom = cromo(); const forro = acabado('tela', '#6b2530'); const [W, D] = [0.52, 0.36]; const h = 0.085;
  const media = (parte, y, s) => { a.mete(parte, piel, cj(W, 0.012, D, 0, y, 0, 0.005), ...[-1, 1].flatMap((k) => [cj(0.012, h, D, k * (W / 2 - 0.006), y + (s * h) / 2, 0, 0.005), cj(W, h, 0.012, 0, y + (s * h) / 2, k * (D / 2 - 0.006), 0.005)])); a.mete(parte, forro, cj(W - 0.024, 0.002, D - 0.024, 0, y + s * 0.0075, 0, 0)); for (const x of [-1, 1]) for (const z of [-1, 1]) a.mete(parte, crom, cj(0.03, 0.03, 0.03, x * (W / 2 - 0.013), y + s * 0.0085, z * (D / 2 - 0.013), 0.006)); };
  media('base', 0.006, 1); const y1 = h + 0.007; const tapa = a.parte('tapa', { eje: [0, y1, -D / 2] }); media('tapa', y1 + h - 0.004, -1);
  for (const s of [-1, 1]) { a.mete('base', crom, cj(0.045, 0.03, 0.006, s * 0.15, 0.07, D / 2 + 0.002, 0.002)); a.mete('tapa', crom, cj(0.03, 0.03, 0.007, s * 0.15, y1 + 0.016, D / 2 + 0.002, 0.002)); a.mete('base', crom, cj(0.016, 0.022, 0.016, s * 0.06, 0.05, D / 2 + 0.005, 0.003)); }
  a.mete('base', piel, cano([[-0.06, 0.05, D / 2 + 0.008], [-0.058, 0.046, D / 2 + 0.035], [-0.035, 0.044, D / 2 + 0.05], [0.035, 0.044, D / 2 + 0.05], [0.058, 0.046, D / 2 + 0.035], [0.06, 0.05, D / 2 + 0.008]], 0.0085, 40, 12)); a.cerrar();
  a.grupo.add(ponerFajos(sitiosFajos(3, 5, 4, 0.6).map(([x, y, z, r]) => [x, y + 0.0145, z, r]), o));
  const poner = (u = abierto) => { tapa.rotation.x = -1.85 * paso(lim(u), 0, 1); }; poner(abierto); return { grupo: a.grupo, poner };
}

/** Bolsa de tela atada, con el signo de dinero: crearBolsaDinero({ signo: '$', color }). familia: bolsadinero */
export function crearBolsaDinero({ signo = '$', color = '#c9ab78' } = {}) {
  const a = crearArmador(); const c = new T.CatmullRomCurve3([[0, 0], [0.1, 0], [0.145, 0.018], [0.172, 0.07], [0.176, 0.13], [0.15, 0.205], [0.1, 0.262], [0.052, 0.295], [0.04, 0.31], [0.052, 0.328], [0.085, 0.362], [0.098, 0.385], [0.09, 0.388], [0.045, 0.335], [0, 0.32]].map(([r, y]) => new T.Vector3(r, y, 0)), false, 'centripetal');
  const saco = (u, v) => { const p = c.getPoint(u); const w = (v - 0.5) * PI * 2; const pl0 = 0.02 + 0.16 * paso(p.y, 0.17, 0.3); const r = p.x * (1 + pl0 * (0.6 * Math.sin(w * 11 + 1.3) + 0.4 * Math.sin(w * 17 + p.y * 9)) + 0.035 * Math.sin(w * 3 + p.y * 14)); return [r * Math.sin(w), Math.max(0, p.y + 0.004 * Math.sin(w * 5) * paso(p.y, 0.03, 0.1)), r * Math.cos(w)]; };
  const mapa = lienzo(2048, 1024, (g, w, h) => { g.fillStyle = color; g.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i += 1) { g.fillStyle = `rgba(${azar(i) > 0.5 ? '70,45,15' : '255,240,205'},.07)`; if (i % 2) g.fillRect(azar(i + 1) * w, 0, 1.6, h); else g.fillRect(0, azar(i + 2) * h, w, 1.4); } escribe(g, signo, w / 2, h * (1 - 0.33), 330, { color: '#3b2a17', peso: 800 }); });
  a.mete('base', acabado('tela', '#ffffff', { map: mapa, side: T.DoubleSide }), chapa(90, 160, saco, { centro: (p) => [0, Math.min(p[1], 0.3) * 0.98, 0], uv: (u, v, p) => [v, p[1] / 0.39] }));
  const cuerda = acabado('tela', '#7a5a30'); for (const y of [0.304, 0.313]) a.mete('base', cuerda, new T.TorusGeometry(0.0455, 0.0055, 12, 48).rotateX(PI / 2).translate(0, y, 0)); a.mete('base', cuerda, new T.SphereGeometry(0.01, 16, 12).translate(0.008, 0.309, 0.052)); for (const s of [-1, 1]) a.mete('base', cuerda, cano([[0.008, 0.309, 0.052], [0.008 + s * 0.016, 0.29, 0.075], [0.008 + s * 0.022, 0.255, 0.108], [0.008 + s * 0.03, 0.215, 0.146]], 0.0045, 24, 8)); a.cerrar();
  return a.grupo;
}

/** Gráfica de barras con flecha, sobre una base: crearGraficaBarras({ datos: [2, 3, 5, 8], etiquetas: ['2020', …], color, flecha: true }). Si el último dato es menor que el primero, la flecha baja en rojo. poner(0..1) la dibuja. familia: grafica */
export function crearGraficaBarras({ datos = [2, 3.1, 4.4, 6.2, 9], etiquetas = [], color = '', flecha = true, alto = 0.5 } = {}) {
  const g = new T.Group(); const sube = datos.at(-1) >= datos[0]; const tono = color || (sube ? '#27a567' : '#d5443a'); const n = datos.length; const paso1 = 0.13; const W = n * paso1 + 0.07; const max = Math.max(...datos); const m0 = (geo, mat, padre = g) => { const m = new T.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; padre.add(m); return m; };
  m0(cj(W, 0.03, 0.2, 0, 0.015, 0, 0.01), acabado('marmol', '#eceae4')); const mat = new T.MeshPhysicalMaterial({ color: tono, roughness: 0.28, clearcoat: 0.9, clearcoatRoughness: 0.1 }); const x = (i) => (i - (n - 1) / 2) * paso1; const altos = datos.map((d) => Math.max(0.012, (d / max) * alto));
  const barras = altos.map((h, i) => { const m = m0(cj(0.085, h, 0.085, 0, h / 2, 0, 0.007), mat); m.position.set(x(i), 0.03, 0); if (etiquetas[i]) m0(pl(0.1, 0.022, x(i), 0.0155, 0.1006), letras(etiquetas[i], { w: 512, h: 112, color: '#2a2f36', alto: 0.9 })); return m; });
  let linea = null; let punta = null; let curva = null;
  if (flecha) { const f = new T.MeshPhysicalMaterial({ color: sube ? '#ffb72e' : '#8f1712', roughness: 0.3, clearcoat: 0.8 }); const P = altos.map((h, i) => new T.Vector3(x(i), h + 0.11, 0)); const d = P.at(-1).clone().sub(P.at(-2) || P[0].clone().sub(new T.Vector3(0.1, 0, 0))).normalize(); P.push(P.at(-1).clone().addScaledVector(d, 0.055)); curva = new T.CatmullRomCurve3(P, false, 'centripetal'); linea = m0(new T.TubeGeometry(curva, 120, 0.0095, 14), f); punta = m0(new T.ConeGeometry(0.029, 0.062, 28).translate(0, 0.02, 0), f); const cola = m0(new T.SphereGeometry(0.0095, 14, 10), f); cola.position.copy(P[0]); }
  const arriba = new T.Vector3(0, 1, 0); const poner = (u = 1) => { const k = lim(u); barras.forEach((b, i) => { const s = paso(k, (i / n) * 0.7, (i / n) * 0.7 + 0.3); b.scale.y = Math.max(0.001, s); b.visible = s > 0; }); if (linea) { const q = Math.round(120 * paso(k, 0.15, 1)); linea.geometry.setDrawRange(0, q * 14 * 6); const v = q / 120; punta.visible = linea.visible = q > 0; punta.position.copy(curva.getPointAt(v)); punta.quaternion.setFromUnitVectors(arriba, curva.getTangentAt(v)); } };
  poner(1); return { grupo: g, poner };
}
