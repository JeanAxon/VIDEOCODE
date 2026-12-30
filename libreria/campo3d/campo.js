// El campo entero: terreno, río, canales, parcelas, piedras, pasto y árboles, todo sobre el mismo plano.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { crearArbol } from '../piezas3d/naturaleza/arboles.js';
import { crearPasto } from '../piezas3d/naturaleza/flores.js';
import { crearAzar, crearViento } from '../piezas3d/naturaleza/comun.js';
import { crearPlano, ESTADOS, NIVEL_CANAL, NIVEL_RIO } from './plano.js';
import { crearTerreno } from './terreno.js';
import { materialAgua, materialPiedra, materialSuelo, sombraConHueco } from './materiales.js';
import { crearCorte, medirCorte } from './corte.js';
import { formaPiedra, repartirPiedras } from './piedras.js';
import { agrupar, aguaDeSurco, asentar, crearParche, medirExcavacion, NIVEL_SURCO, seTocan } from './excava.js';
import { crearRuta, medirRuta } from './huellas.js';

/** Cinta de agua: filas a lo largo (centro, dirección) y columnas a lo ancho. */
function cinta(filas, medioAncho, nivel, altura, mat, columnas = 14) {
  const P = [], H = [], F = [], D = [], I = []; let largo = 0;
  filas.forEach(([x, z, nx, nz], j) => { if (j) largo += Math.hypot(x - filas[j - 1][0], z - filas[j - 1][1]); const w = typeof medioAncho === 'function' ? medioAncho(z) : medioAncho; for (let i = 0; i <= columnas; i += 1) { const k = (i / columnas * 2 - 1) * w, a = x + nx * k, b = z + nz * k; P.push(a, nivel, b); H.push(nivel - altura(a, b)); F.push(largo, k); D.push(nz, -nx); if (j && i) { const v = P.length / 3 - 1, q = v - columnas - 1; I.push(v, q, v - 1, q, q - 1, v - 1); } } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aHondo', new THREE.Float32BufferAttribute(H, 1)); g.setAttribute('aFlujo', new THREE.Float32BufferAttribute(F, 2)); g.setAttribute('aRumbo', new THREE.Float32BufferAttribute(D, 2)); g.setIndex(I); g.computeVertexNormals(); const n = g.attributes.normal.array; for (let i = 0; i < n.length; i += 3) { n[i] = n[i + 2] = 0; n[i + 1] = 1; } g.computeBoundingSphere(); mat.side = THREE.DoubleSide;
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.renderOrder = 2; return m;
}
const caja = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);

/** Compuerta de riego: marco de concreto, hoja de metal que sube (abre 0–1) y tornillo con volante. Origen en el borde del agua; el agua cruza a lo largo de x. */
export function crearCompuerta({ ancho = 1.1, alto = 1.15, hondo = 0.65 } = {}) {
  const grupo = new THREE.Group(), cemento = materialPiedra({ cemento: true }), hierro = new THREE.MeshStandardMaterial({ color: '#3d5a4c', metalness: 0.55, roughness: 0.5 }), oxido = new THREE.MeshStandardMaterial({ color: '#6b4a35', metalness: 0.6, roughness: 0.6 }), a = ancho / 2, T = hondo + alto;
  const blanco = (g) => { g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(0.42), 3)); return g; };
  const marco = new THREE.Mesh(blanco(mergeGeometries([caja(0.24, T, 0.18, 0, T / 2 - hondo, -a - 0.09), caja(0.24, T, 0.18, 0, T / 2 - hondo, a + 0.09), caja(0.26, 0.16, ancho + 0.4, 0, alto + 0.02, 0), caja(0.2, hondo + 0.25, 0.9, 0, 0.125 - hondo / 2, -a - 0.6), caja(0.2, hondo + 0.25, 0.9, 0, 0.125 - hondo / 2, a + 0.6)])), cemento);
  const hoja = new THREE.Group(); hoja.add(new THREE.Mesh(mergeGeometries([caja(0.02, 0.78, ancho - 0.02, 0, 0.39, 0), caja(0.06, 0.05, ancho - 0.04, 0, 0.03, 0), caja(0.06, 0.05, ancho - 0.04, 0, 0.4, 0), caja(0.06, 0.05, ancho - 0.04, 0, 0.75, 0)]), hierro), new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.25, 16).translate(0, 1.35, 0), oxido));
  const volante = new THREE.Mesh(mergeGeometries([new THREE.TorusGeometry(0.2, 0.017, 12, 48).rotateX(Math.PI / 2), new THREE.CylinderGeometry(0.045, 0.045, 0.07, 20), caja(0.38, 0.022, 0.026, 0, 0, 0), caja(0.026, 0.022, 0.38, 0, 0, 0)].map((g) => (g.index ? g.toNonIndexed() : g))), oxido); volante.position.y = alto + 0.15; grupo.add(marco, hoja, volante);
  grupo.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); const poner = (abre = 1) => { hoja.position.y = -hondo + 0.55 * abre; volante.rotation.y = abre * 14; }; poner(); return { grupo, poner };
}

/** Encuadres probados: de dónde mira la cámara y hacia dónde. La altura se suma al suelo. */
const LUGARES = {
  surcos: { de: [2.4, 1.55, 17], a: [4.4, 0, -6] }, tierra: { de: [2.8, 0.55, 3.2], a: [3.2, 0.02, 0.6] }, canal: { de: [-16.2, 1.5, 11], a: [-17, -0.3, -4] }, compuerta: { de: [-19.6, 1.35, -21.6], a: [-15.6, 0.15, -25.6] },
  corte: { de: [3.6, 0.52, 5.75], a: [3.6, 0.5, 2] }, corte_cerca: { de: [3.6, 0.12, 3.95], a: [3.6, -0.02, 2] }, raices: { de: [3.6, -0.32, 3.2], a: [3.6, -0.36, 2] },
  rio: { de: [-31, 1.6, 13], a: [-41, -0.6, -12] }, lomas: { de: [-10, 2.2, 6], a: [-120, 12, -90] }, camino: { de: [25.6, 1.6, 22], a: [25.6, 1.1, -30] }, regada: { de: [40, 1.6, 17], a: [42, 0, -4] }, aerea: { de: [-62, 40, 72], a: [6, 0, -28] },
};

export function crearCampo({ foco = 'surcos', tierra = 'parda', verdor = 0.7, piedras = 0.6, arboles = 0.6, pasto = 1, fino = 1, corte = false, excava = false, ruta = null, viento = crearViento(), ...opciones } = {}) {
  const plano = crearPlano(opciones), { punto, altura, medidas: M } = plano, semilla = plano.semilla, r = crearAzar(semilla * 71 + 3), grupo = new THREE.Group(), o = {}; grupo.name = 'campo';
  const zanja = corte ? medirCorte(corte === true ? {} : corte, M) : null, enZanja = (x, z) => zanja && x > zanja.x0 - 0.05 && x < zanja.x1 + 0.05 && z > zanja.z0 - 0.05 && z < zanja.z1 + 0.05;
  // Obras: cada una con su sitio. Junto a un corte, la primera se coloca sola a su izquierda si no se dice dónde.
  const alLado = zanja ? { x: zanja.x0 - 2.6, lado: -1 } : {}, obras = (excava ? [excava].flat() : []).map((e, i) => medirExcavacion({ ...(i ? {} : alLado), ...(e === true ? {} : e) }, M)), parches = agrupar(obras), enObra = (x, z) => parches.some((q) => x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1), nombreObra = (i) => (i ? `excava${i + 1}` : 'excava'), lugares = { ...LUGARES };
  if (zanja) for (const [i, q] of parches.entries()) if (seTocan(q, zanja, 0.05)) throw new Error(`[campo3d] La obra ${i + 1} ocupa x ${q.x0.toFixed(1)}..${q.x1.toFixed(1)}, z ${q.z0.toFixed(1)}..${q.z1.toFixed(1)} y pisa el corte (x ${zanja.x0.toFixed(1)}..${zanja.x1.toFixed(1)}, z ${zanja.z0.toFixed(1)}..${zanja.z1.toFixed(1)}): sepáralos con x o z.`);
  for (const [i, E] of obras.entries()) {
    const n = nombreObra(i), de = (a, y, b) => { const [x, z] = E.alMundo(a, b * E.lado); return [x, y, z]; };
    if (E.tipo === 'zanja') Object.assign(lugares, { [n]: { de: de(-13.5, 2.6, 7.5), a: de(-2.6, 1.0, 0.7) }, [`${n}_cerca`]: { de: de(-8.6, 1.9, 2.6), a: de(-4.4, -0.1, 0.5) }, [`${n}_lado`]: { de: de(-3.2, 1.7, 15), a: de(-2.2, 1.3, 0) } });
    else { const l = E.forma.franja.largo, m = 3.8 + l / 2; Object.assign(lugares, { [n]: { de: de(m + 7.5, 3.0, 8.5), a: de(m - 1.2, 0.6, 0) }, [`${n}_cerca`]: { de: de(m + 3.2, 1.7, 4.2), a: de(m - 0.4, 0, 0) }, [`${n}_lado`]: { de: de(m + 1.2, 3.2, 21), a: de(m + 1.2, 1.0, 0) } }); }
  }
  if (zanja && obras.length) lugares.excava_corte = { de: [(obras[0].x + zanja.cx) / 2 + 0.6, 2.7, zanja.z0 + 13.5], a: [(obras[0].x + zanja.cx) / 2, 0.5, zanja.z0] };
  const rutas = (ruta ? (ruta.every((l) => Array.isArray(l) && typeof l[0] !== 'number') ? ruta : [ruta]) : []).map((l) => { const sitio = (q) => { if (typeof q !== 'string') return null; const E = obras.find((_, i) => nombreObra(i) === q); if (!E) throw new Error(`[campo3d] La ruta nombra «${q}» y no hay esa obra: ${obras.map((_, i) => nombreObra(i)).join(', ') || 'ninguna'}`); return E; }; const [a, b] = [sitio(l[0]), sitio(l[l.length - 1])]; return medirRuta(l.map((q) => { const E = sitio(q); return E ? [E.x, E.z] : q; }), a?.rumbo ?? null, b?.rumbo ?? null); });
  const rodado = new Set(); for (const R of rutas) for (let m = 0; m <= R.largo; m += 0.12) { const e = R.en(m), [c, s] = [Math.cos(e.rumbo), Math.sin(e.rumbo)]; for (const a of [1.4, -0.75]) for (const b of [-1.08, -0.88, -0.68, 0.68, 0.88, 1.08]) rodado.add(`${Math.round((e.x + a * c + b * s) * 5)}_${Math.round((e.z - a * s + b * c) * 5)}`); }
  /** Donde no debe haber plantas ni piedras: obras y rodadas. */
  const huella = (x, z) => obras.some((E) => E.ocupa(x, z)) || (rodado.size > 0 && rodado.has(`${Math.round(x * 5)}_${Math.round(z * 5)}`));
  const lugar = (n) => { const l = lugares[n]; if (!l) throw new Error(`[campo3d] Lugar «${n}» no existe: ${Object.keys(lugares).join(', ')}`); const y = (p) => [p[0], altura(p[0], p[2]) + p[1], p[2]]; return n === 'aerea' ? { camara: l.de, mira: l.a } : { camara: y(l.de), mira: y(l.a) }; };
  const focos = []; for (const f of [foco].flat(typeof foco === 'object' && typeof foco[0] === 'number' ? 0 : 1)) { if (typeof f === 'string') { const l = lugares[f] || lugar(f), k = Math.min(1, 9 / Math.hypot(l.a[0] - l.de[0], l.a[2] - l.de[2])); focos.push([l.de[0], l.de[2]]); if (f !== 'aerea') focos.push([l.de[0] + (l.a[0] - l.de[0]) * k, l.de[2] + (l.a[2] - l.de[2]) * k]); } }
  if (typeof foco === 'object' && typeof foco[0] === 'number') focos.push(foco); else for (const f of [foco].flat()) if (Array.isArray(f)) focos.push(f);
  for (const E of obras) focos.push([E.x, E.z], E.tipo === 'zanja' ? E.alMundo(-4.6, 1.4 * E.lado) : E.alMundo(3.8 + E.forma.franja.largo / 2, 0));
  const alto = [foco].flat().includes('aerea');
  const huecos = [...(zanja ? [[zanja.x0 - 0.02, zanja.x1 + 0.02, zanja.z0 - 0.02, zanja.z1 + 0.02]] : []), ...parches.map((q) => [q.x0 + 0.04, q.x1 - 0.04, q.z0 + 0.04, q.z1 - 0.04])];
  const suelo = materialSuelo({ tierra, verdor, huecos }), roca = materialPiedra({ musgo: 0.6 }), canto = materialPiedra({}), terron = materialPiedra({ tierra }), aguas = []; if (zanja) suelo.side = THREE.DoubleSide; // en el borde de la zanja se ve un poco por debajo: ahí debe haber tierra, no cielo
  const terreno = crearTerreno(plano, suelo, [...focos, ...rutas.flatMap((R) => R.puntos)], { fino }); grupo.add(terreno); let pared = null; if (huecos.length) { const s = sombraConHueco(huecos); for (const q of terreno.children) q.customDepthMaterial = s; }
  // Suelo de hoy: el del plano, salvo donde hay una obra. Las huellas escuchan sus cambios.
  const trozos = [], oyen = [], hoy = { altura: (x, z) => { for (const q of trozos) if (q.dentro(x, z)) return q.altura(x, z); return altura(x, z); }, tapado: (x, z) => { for (const q of trozos) if (q.dentro(x, z)) return q.tapado(x, z); return 0; }, avisar: () => { for (const f of oyen) f(); }, alCambiar: (f) => oyen.push(f) }, hechas = [];
  for (const q of parches) { const p = crearParche(q, plano, hoy, { tierra, verdor, semilla }); trozos.push(p); grupo.add(p.grupo); if (p.agua) aguas.push(p.agua); q.obras.forEach((E, i) => { hechas[obras.indexOf(E)] = p.apis[i].poner(); }); }
  const caminos = rutas.map((R) => crearRuta(R, { plano, campo: hoy, tierra, verdor, grupo })); if (zanja) { pared = crearCorte(zanja, altura, { tierra, semilla }); grupo.add(pared.grupo); }

  // Agua
  if (plano.rio) { const m = materialAgua({ corriente: 1, turbidez: 0.22 }), f = []; for (let z = -900; z <= 900; z += Math.abs(z) < 90 ? 0.8 : 6) { const d = (plano.cx(z + 1) - plano.cx(z - 1)) / 2, l = Math.hypot(1, d); f.push([plano.cx(z), z, 1 / l, -d / l]); } aguas.push(m); grupo.add(cinta(f, (z) => plano.medio(z) * 1.9, NIVEL_RIO, altura, m, 44)); }
  if (plano.canal) {
    const m = materialAgua({ corriente: 0.5, turbidez: 0.75, color: '#4a4a30', turbia: '#78643f', onda: 0.4 }); aguas.push(m); const f = []; for (let z = -M.tope; z <= M.tope; z += 1.5) f.push([M.xCanal, z, 1, 0]); grupo.add(cinta(f, 1.15, NIVEL_CANAL, altura, m, 16));
    const cemento = [], negro = []; for (let k = -4; k < 4; k += 1) { const z = (k + 0.5) * M.fila, tramos = plano.camino ? [[M.xCanal + 1, M.xCam - 2.75], [M.xCam + 2.75, M.fin]] : [[M.xCanal + 1, M.fin]]; for (const [a, b] of tramos) { const q = []; for (let x = a; x <= b; x += 1) q.push([x, z, 0, 1]); grupo.add(cinta(q, 0.75, NIVEL_CANAL - 0.004, altura, m, 12)); }
      const c = crearCompuerta({ ancho: 1.0, hondo: 0.62, alto: 1.05 }); c.grupo.position.set(M.xCanal + 1.75, 0, z); grupo.add(c.grupo);
      if (plano.camino) for (const s of [-1, 1]) { const x = M.xCam + s * 2.78; cemento.push(caja(0.22, 0.95, 2.5, x, -0.28, z)); negro.push(new THREE.CylinderGeometry(0.27, 0.27, 0.03, 32).rotateZ(Math.PI / 2).translate(x + s * 0.115, -0.22, z)); cemento.push(new THREE.TorusGeometry(0.3, 0.045, 12, 40).rotateY(Math.PI / 2).translate(x + s * 0.12, -0.22, z).toNonIndexed()); } }
    if (cemento.length) { const g = mergeGeometries(cemento.map((q) => (q.index ? q.toNonIndexed() : q))); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(0.42), 3)); const a = new THREE.Mesh(g, materialPiedra({ cemento: true })), b = new THREE.Mesh(mergeGeometries(negro), new THREE.MeshStandardMaterial({ color: '#0c0b09', roughness: 1 })); a.castShadow = a.receiveShadow = true; grupo.add(a, b); }
  }
  for (const col of [0, 1]) for (let k = -7; k < 8; k += 1) { const e = ESTADOS[plano.estadoDe(col, k)]; if (!e.agua) continue; const m = aguas.find((q) => q.userData.surco) || aguaDeSurco(parches.map((q) => [q.x0, q.x1, q.z0, q.z1])); if (!m.userData.surco) { m.userData.surco = true; aguas.push(m); } const x0 = col ? M.x1 : M.x0, n = Math.floor(M.aP / e.paso); for (let i = 0; i < n; i += 1) { const f = []; for (let z = -M.lP / 2 + 1.2; z <= M.lP / 2 - 1.2; z += 0.4) f.push([x0 + (i + 0.5) * e.paso, k * M.fila + z, 1, 0]); if (k >= -2 && k <= 1) grupo.add(cinta(f, e.paso * 0.36, NIVEL_SURCO, altura, m, 6)); } }
  const juntas = new Map(); for (const h of [...grupo.children]) if (h.material?.userData.surco) { if (!juntas.has(h.material)) juntas.set(h.material, []); juntas.get(h.material).push(h.geometry); grupo.remove(h); } for (const [m, l] of juntas) { const q = new THREE.Mesh(mergeGeometries(l), m); q.receiveShadow = true; q.renderOrder = 2; grupo.add(q); }

  // Piedras y terrones
  const cercaDe = (radio) => { const f = focos[Math.floor(r() * focos.length)], a = r() * 6.2832, d = Math.sqrt(r()) * radio; return [f[0] + Math.cos(a) * d, f[1] + Math.sin(a) * d]; };
  if (piedras > 0) {
    if (plano.rio) { const g = [], c = []; for (let i = 0; i < 230 * piedras; i += 1) { const z = (r() - 0.5) * 240, w = plano.medio(z), x = plano.cx(z) + (r() < 0.5 ? -1 : 1) * w * r.entre(0.72, 1.85), t = r() ** 4 * 0.75 + 0.14; g.push({ x, y: altura(x, z), z, r: t }); } for (let i = 0; i < 3600 * piedras; i += 1) { const z = (r() - 0.5) * 110, x = plano.cx(z) + (r() < 0.5 ? -1 : 1) * plano.medio(z) * r.entre(0.7, 1.7); punto(x, z, o); if (o.grava > 0.5) c.push({ x, y: o.h, z, r: r() ** 3 * 0.12 + 0.035 }); } grupo.add(repartirPiedras(g, roca, { semilla, detalle: 8 }), repartirPiedras(c, canto, { tipo: 'canto', semilla: semilla + 1, detalle: 4, hunde: 0.2 })); }
    const l = []; for (let i = 0; i < 1500 * piedras; i += 1) { const lado = r() < 0.5, x = lado ? -60 - r() ** 1.5 * 170 : M.fin + 12 + r() ** 1.5 * 170, z = (r() - 0.5) * 420; if (r() < 0.55 && ((x * 0.07 | 0) + (z * 0.06 | 0)) % 3) continue; punto(x, z, o); if (o.rio > 14) l.push({ x, y: o.h, z, r: r() ** 5 * 1.9 + 0.16 }); }
    for (let i = 0; i < 260 * piedras; i += 1) { const [x, z] = cercaDe(26); punto(x, z, o); if (!huella(x, z) && !o.parcela && o.tierra < 0.2 && o.concreto < 0.1 && o.moja < 0.1) l.push({ x, y: o.h, z, r: r() ** 3 * 0.16 + 0.03 }); } if (l.length) grupo.add(repartirPiedras(l, roca, { semilla: semilla + 2, detalle: 6 }));
  }
  { const t = []; for (let i = 0; i < 26000 && !alto; i += 1) { const [x, z] = cercaDe(15); punto(x, z, o); if (!enZanja(x, z) && !enObra(x, z) && o.parcela && o.amp > 0.02 && !(o.agua && Math.cos(o.fase * 7.854) < 0.2)) t.push({ x, y: o.h + plano.lomo(o), z, r: r() ** 4 * 0.032 + 0.007 }); } if (t.length) { const g = repartirPiedras(t, terron, { tipo: 'terron', formas: 6, semilla: semilla + 3, detalle: 2, hunde: 0.35 }); grupo.add(g); } }

  // Pasto: fino junto a la cámara, matas más grandes hasta media distancia
  const hayPasto = (x, z) => { if (huella(x, z)) return false; punto(x, z, o); return o.tierra < (o.parcela ? 0.25 : 0.75) && o.grava < 0.3 && o.camino < 0.25 && o.concreto < 0.02 && o.moja < 0.3; }, colores = verdor > 0.45 ? ['#2f451c', '#64803a', '#a89a58'] : ['#6b5f30', '#b09a55', '#d2bb7a'], matas = [];
  if (pasto > 0 && !alto) for (const [k, lado, densidad, alt] of [[1.6, 15, 580, 0.15], [3.2, 74, 26, 0.13]]) for (const [i, [fx, fz]] of focos.entries()) { if (i > 5) break; const q = crearPasto({ ancho: lado / k, fondo: lado / k, centro: [fx / k, fz / k], densidad: densidad * k * k * pasto, alto: alt, colores, semilla: semilla + i, viento, suelo: false, altura: (x, z) => altura(x * k, z * k) / k - 0.004, libre: (x, z) => { const a = x * k, b = z * k; for (let j = 0; j < i; j += 1) if (Math.max(Math.abs(a - focos[j][0]), Math.abs(b - focos[j][1])) < lado / 2) return false; return hayPasto(a, b); } }); q.grupo.scale.setScalar(k); q.grupo.name = k < 2 ? 'pasto_cerca' : 'pasto_lejos'; q.grupo.traverse((h) => { h.frustumCulled = false; }); matas.push(q); grupo.add(q.grupo); }

  // Árboles: los de verdad junto al río y las lindes; copas sencillas en las lomas
  const plantas = []; if (arboles > 0) {
    const cerca = (n, xs, sauce) => { const l = []; for (let i = 0; i < 300 && l.length < n; i += 1) { const z = 40 - r() * 150, x = xs(z); punto(x, z, o); if (o.tierra > 0.05 || o.grava > 0.2 || o.camino > 0 || o.concreto > 0 || focos.some(([a, b]) => Math.hypot(a - x, b - z) < 6) || l.some((q) => Math.hypot(q.x - x, q.z - z) < 7) || (sauce && !focos.some(([a, b]) => Math.hypot(a - x, b - z) < 48))) continue; l.push({ x, y: o.h - 0.05, z, giro: r() * 6.28, escala: r.entre(0.8, 1.25) }); } return l; };
    for (const [e, n, xs] of [['sauce', 3, (z) => plano.cx(z) + (r() < 0.5 ? -1 : 1) * plano.medio(z) * r.entre(1.9, 2.6)], ['roble', 10, (z) => (r() < 0.4 ? plano.cx(z) - plano.medio(z) * r.entre(2, 3) : r() < 0.5 ? r.entre(-70, -54) : r.entre(M.fin + 4, M.fin + 22))], ['arbusto', 9, (z) => (r() < 0.5 ? r.entre(-70, -54) : r.entre(M.fin + 4, M.fin + 22))]]) { if (e === 'sauce' && (!plano.rio || alto)) continue; const a = crearArbol(e, { semilla: semilla + 2, viento, sitios: cerca(Math.round(n * arboles / 0.6), xs, e === 'sauce') }); plantas.push(a); grupo.add(a.grupo); }
    const bolas = [0, 1, 2, 3, 4, 5].map((i) => { const g = formaPiedra('terron', i + 60, 7); g.scale(0.62, 0.62, 0.62); const a = i * 1.26; return i ? g.translate(Math.cos(a) * 0.52, 1.05 + (i % 2) * 0.36, Math.sin(a) * 0.52) : g.translate(0, 1.75, 0); }), copa = mergeGeometries([...bolas, (() => { const g = new THREE.CylinderGeometry(0.07, 0.12, 1.2, 10).translate(0, 0.5, 0); g.deleteAttribute('uv'); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3)); return g; })()]);
    { const a = copa.attributes.position, c = copa.attributes.color, q = new THREE.Color(); for (let i = 0; i < a.count; i += 1) { const y = a.getY(i), h = Math.hypot(a.getX(i), a.getZ(i)); if (y < 1.0 && h < 0.13) q.set('#4a3a2a'); else q.set('#2f5220').lerp(new THREE.Color('#6f9c3c'), Math.min(1, Math.max(0, (y - 0.7) / 1.6))); c.setXYZ(i, q.r, q.g, q.b); } }
    const l = []; for (let i = 0; i < 4200 && l.length < 900 * arboles; i += 1) { const a = r() * 6.2832, d = 110 + r() ** 1.4 * 620, x = Math.cos(a) * d, z = Math.sin(a) * d; punto(x, z, o); if (o.tierra > 0 || o.camino > 0 || o.rio < 16 || (x > M.xCanal - 6 && x < M.fin + 6 && Math.abs(z) < M.tope)) continue; const b = Math.sin(x * 0.021 + 1) * Math.sin(z * 0.017 + semilla) + 0.35; if (r() > b) continue; l.push([x, o.h - 0.2, z, r.entre(2.2, 4.2)]); }
    const m = new THREE.InstancedMesh(copa, materialPiedra({ hoja: true }), l.length), X = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0); l.forEach(([x, y, z, s], i) => m.setMatrixAt(i, X.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(Y, i * 2.4), new THREE.Vector3(s, s * (0.85 + (i % 5) * 0.08), s)))); m.computeBoundingSphere(); m.castShadow = m.receiveShadow = true; grupo.add(m);
  }
  const api = { grupo, altura: hoy.altura, corte: pared, excava: hechas[0] || null, obras: hechas, ruta: caminos[0] || null, rutas: caminos, enZanja: (x, z) => Boolean(enZanja(x, z) || huella(x, z)), asentar: (maquina, o2) => asentar(hoy.altura, maquina, o2 || hechas[0]?.lugar), punto: (x, z) => ({ ...punto(x, z) }), lugar, medidas: M, plano, viento, materiales: {}, luces: () => api, poner(t = 0, fuerza = 1) { for (const m of aguas) m.userData.u.uT.value = t; viento.poner(t, fuerza); for (const p of plantas) p.poner(t, fuerza); return api; }, datos: () => ({ ...terreno.userData }) };
  return api.poner(0);
}
