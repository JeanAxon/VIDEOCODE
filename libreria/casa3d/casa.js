// Casa habitable de un piso, en metros, con el suelo en y = 0 y el frente a +z. Basta con leer GUIA.md.
import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { ALTO, CUARTOS, DENTRO, FUERA, MUEBLES, MUROS, USOS, SACA, cuartoEn, ruta as rutaPlano, sitio as sitioPlano } from './planta.js';
import { crearMateriales } from './materiales.js';
import { Obra, matriz } from './obra.js';
import { DIBUJOS } from './muebles.js';
import { jardin, techo } from './exterior.js';

const PI = Math.PI, lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), suave = (x) => { const k = lim(x); return k * k * (3 - 2 * k); };
/** Colores de cada casa. Se puede partir de uno y cambiar lo que haga falta: crearCasa({ tema: 'moderna', colores: { sofa: '#a33' } }). */
export const TEMAS = {
  calida: { fachada: '#e8b878', moldura: '#fbf3e2', puerta: '#8a4b2c', teja: '#c8643c', pasto: '#7f9f4c', madera: '#c99a66', maderaOscura: '#8a5c3a', laca: '#e9dfc9', tirador: 'cromo', piedra: '#efe9de', azulejo: '#f3efe4', piso: '#cf9f6e', piso2: '#e6dccb', sofa: '#c8b79c', acento: '#c65d3b', acento2: '#4f7f7a', alfombra: '#ead9bd', cortina: '#f4ead6', colcha: '#d98a5b', colcha2: '#6fa3b5', cabecera: '#b99f80', refri: '#e8ebe9', sala: '#f1dfc2', cocina: '#f3e8d2', pasillo: '#f1e4cc', dormitorio: '#dfc7ae', dormitorio2: '#bcd3d2', bano: '#f0ece2', lavadero: '#e9e6da' },
  moderna: { fachada: '#e9e7e2', moldura: '#5d6165', puerta: '#2f4a5c', teja: '#5b5f64', pasto: '#78984a', madera: '#b98f66', maderaOscura: '#4a3a30', laca: '#52656b', tirador: 'cromo', piedra: '#f1f1ee', azulejo: '#dfe7e6', piso: '#b99572', piso2: '#cfd3d2', sofa: '#6d7f8c', acento: '#d8a53a', acento2: '#3d5a66', alfombra: '#dcdad3', cortina: '#e9ebea', colcha: '#5f7f8f', colcha2: '#d8a53a', cabecera: '#7d8a90', refri: '#aeb4b7', sala: '#e6e6e1', cocina: '#e9eae6', pasillo: '#e3e3de', dormitorio: '#a9bcc0', dormitorio2: '#e8d5a6', bano: '#e4eaea', lavadero: '#e3e6e4' },
  barrio: { fachada: '#5fa3a3', moldura: '#f6efdd', puerta: '#b8432f', teja: '#b85a3a', pasto: '#8aa452', madera: '#b07b4c', maderaOscura: '#6f4629', laca: '#7fae9c', tirador: 'hierro', piedra: '#d9cfbf', azulejo: '#f1ead8', piso: '#b87a50', piso2: '#d8b99a', sofa: '#a8533f', acento: '#e0a02f', acento2: '#3f7f6a', alfombra: '#e6d2a8', cortina: '#f6ecd0', colcha: '#c9483a', colcha2: '#4f8fb0', cabecera: '#8a5f45', refri: '#a9d3c4', sala: '#f3d59a', cocina: '#cfe3cf', pasillo: '#f4e3bf', dormitorio: '#efc3ad', dormitorio2: '#a9cfe0', bano: '#eaf0e6', lavadero: '#eee5cc' },
};
const LAMPARAS = { sala: [-2.9, 2.9], cocina: [-2.35, -2.1], pasillo: [0.62, 0.1], dormitorio: [2.3, 4.2], dormitorio2: [2.3, -4.1], bano: [2.9, -0.9], lavadero: [3, 1.5] };
/** Por dónde entra la claridad de día en cada cuarto. */
const CLARIDAD = { sala: [-3.3, 1.7, 5], cocina: [-3.1, 1.75, -4.9], pasillo: [0.62, 1.9, 0.5], dormitorio: [2.8, 1.7, 5.2], dormitorio2: [2.6, 1.7, -5.2], bano: [4.6, 1.9, -0.1], lavadero: [4.6, 1.8, 1.4] };

function pantallaTv() { // un paisaje al atardecer
  const c = document.createElement('canvas'); c.width = 640; c.height = 360; const g = c.getContext('2d'), f = g.createLinearGradient(0, 0, 0, 230); f.addColorStop(0, '#24508f'); f.addColorStop(0.6, '#e88a5a'); f.addColorStop(1, '#ffd58a'); g.fillStyle = f; g.fillRect(0, 0, 640, 360); g.fillStyle = '#fff2c4'; g.beginPath(); g.arc(420, 190, 30, 0, 7); g.fill();
  for (const [k, y, a] of [['#7a4a6a', 200, 40], ['#4a3358', 235, 30], ['#241d38', 275, 22]]) { g.fillStyle = k; g.beginPath(); g.moveTo(0, 360); for (let x = 0; x <= 640; x += 8) g.lineTo(x, y - a * Math.abs(Math.sin(x * 0.011 + y)) - a * 0.4 * Math.sin(x * 0.043 + y)); g.lineTo(640, 360); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/** tema: calida moderna barrio · colores: cambia los que nombres · techo: 'plano' | 'tejas' · jardin: false la deja sin terreno · luces: false si no quieres las suyas. */
export function crearCasa({ tema = 'calida', colores = {}, techo: tipoTecho = 'plano', jardin: conJardin = true, luces: conLuces = true, estudio = false } = {}) {
  if (!TEMAS[tema]) throw new Error(`[casa3d] Tema «${tema}»: hay ${Object.keys(TEMAS).join(', ')}`);
  const c = { ...TEMAS[tema], ...colores }, M = crearMateriales(), grupo = new THREE.Group(); grupo.name = 'casa';
  M.tambor = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.85, roughness: 0.35, side: THREE.DoubleSide }); M.cristalOscuro = new THREE.MeshPhysicalMaterial({ color: '#5d6f78', transparent: true, opacity: 0.35, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false });
  const focos = {}, pantallas = {}, deCuarto = {}; for (const k of [...Object.keys(CUARTOS), 'fuera']) { focos[k] = M.foco.clone(); pantallas[k] = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide, emissive: '#ffcf8f', emissiveIntensity: 0 }); deCuarto[k] = Object.assign(Object.create(M), { foco: focos[k], pantalla: pantallas[k] }); }

  const moviles = {}, agarres = {}, cosas = {}, espejos = [], vivos = []; // vivos: agua, fuego y pantallas, que dependen del segundo
  const partes = []; // { grupo, cajas, tipo }: lo que `ver` puede apartar de la cámara
  /** Lo que recibe cada mueble para dibujarse. */
  const taller = (id, G, cuarto) => {
    const mats = deCuarto[cuarto] || M, K = {
      id, c, M: mats, O: new Obra(mats),
      movil(k, eje, dibujar, mover) { const g = new THREE.Group(), Q = new Obra(mats); g.position.set(...eje); dibujar(Q); g.add(Q.cerrar(k)); G.add(g); (moviles[k] ??= []).push({ g, mover }); return g; },
      libre(k, o, mover) { G.add(o); (moviles[k] ??= []).push({ g: o, mover: (_, v) => mover(v) }); mover(0); },
      agarre(k, punto, movil = null) { agarres[k] = { g: movil ? moviles[movil][0].g : G, punto }; },
      chorro(k, [x, y, z], hasta) { const g = new THREE.LatheGeometry([[0.0085, 0], [0.007, -0.3], [0.0062, -0.7], [0.0075, -0.97], [0.03, -1]].map(([r, h]) => new THREE.Vector2(r, h * (y - hasta))), 16), p = g.attributes.position; for (let i = 0; i < p.count; i += 1) { const a = 1 + 0.16 * Math.sin(p.getY(i) * 60 + Math.atan2(p.getZ(i), p.getX(i)) * 2); p.setX(i, p.getX(i) * a); p.setZ(i, p.getZ(i) * a); } g.computeVertexNormals(); const o = new THREE.Mesh(g, M.agua), s = new THREE.Mesh(new THREE.RingGeometry(0.012, 0.06, 32).rotateX(-PI / 2), M.agua); o.position.set(x, y, z); s.position.set(x, hasta + 0.004, z); G.add(o, s); vivos.push((e, t) => { const v = lim(e[k] || 0); o.visible = s.visible = v > 0.02; o.scale.set(0.5 + 0.5 * v, 1, 0.5 + 0.5 * v); o.rotation.y = t * 9; const q = 0.75 + 0.5 * ((t * 3.1) % 1); s.scale.set(q, 1, q); }); },
      lluvia(k, [x, y, z], r) { const n = 130, o = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0016, 0.0022, 0.13, 6), new THREE.MeshPhysicalMaterial({ color: '#e6f5fb', transparent: true, opacity: 0.55, roughness: 0.05, emissive: '#9fc4d4', emissiveIntensity: 0.22, depthWrite: false }), n), m = new THREE.Matrix4(); o.frustumCulled = false; G.add(o); vivos.push((e, t) => { const v = lim(e[k] || 0); o.visible = v > 0.02; if (!o.visible) return; for (let i = 0; i < n; i += 1) { const a = i * 2.39996, q = Math.sqrt((i + 0.5) / n) * r, f = (t * 1.9 + Math.abs(Math.sin(i * 127.1) * 43758.5453)) % 1, cae = y * (0.25 * f + 0.75 * f * f), ab = 1 + 0.55 * f; m.makeScale(v, 0.6 + f, v).setPosition(x + Math.cos(a) * q * ab, y - 0.06 - cae * 0.96, z + Math.sin(a) * q * ab); o.setMatrixAt(i, m); } o.instanceMatrix.needsUpdate = true; }); },
      llamas(k, centros, r) { const n = 14, g = new THREE.ConeGeometry(0.0065, 0.03, 8).translate(0, 0.015, 0), o = new THREE.InstancedMesh(g, M.llama, n * centros.length), m = new THREE.Matrix4(); o.frustumCulled = false; G.add(o); vivos.push((e, t) => { const v = lim(e[k] || 0); o.visible = v > 0.02; if (!o.visible) return; centros.forEach(([x, y, z], j) => { for (let i = 0; i < n; i += 1) { const a = i / n * PI * 2, h = v * (0.8 + 0.22 * Math.sin(t * 23 + i * 2.7) + 0.12 * Math.sin(t * 41 + i * 5.1)); m.makeScale(1, h, 1).setPosition(x + Math.cos(a) * r, y, z + Math.sin(a) * r); o.setMatrixAt(j * n + i, m); } }); o.instanceMatrix.needsUpdate = true; }); },
      pantalla(k, w, h, [x, y, z], rx = 0) { const t = pantallaTv(), m = new THREE.MeshStandardMaterial({ color: '#050607', roughness: 0.18, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0 }), o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.name = `pantalla_${k}`; o.position.set(x, y, z); o.rotation.x = rx; G.add(o); (api.pantallas ??= {})[k] = m; vivos.push((e, s) => { m.emissiveIntensity = (e[k] || 0) * (0.85 + 0.04 * Math.sin(s * 9)); }); },
      espejo(tam, [x, y, z]) { const g = Array.isArray(tam) ? new THREE.PlaneGeometry(...tam) : new THREE.CircleGeometry(tam, 64), o = new Reflector(g, { textureWidth: 1024, textureHeight: 1024, color: 0xb8bcbc, multisample: 4 }), pinta = o.onBeforeRender; o.position.set(x, y, z); G.add(o); if (Array.isArray(tam)) K.O.caja('cromo', [tam[0] + 0.03, tam[1] + 0.03, 0.01], [x, y - tam[1] / 2 - 0.015, z - 0.007], '#cfd3d5', { r: 0.004 }); const p = new THREE.Vector3(), q = new THREE.Vector3(); o.onBeforeRender = (r, s, cam) => { if (enfoque ? enfoque !== cuarto : p.setFromMatrixPosition(o.matrixWorld).distanceTo(q.setFromMatrixPosition(cam.matrixWorld)) > 7) return; const l = [...escondidos]; l.forEach((k2) => esconder(k2, false)); pinta.call(o, r, s, cam); l.forEach((k2) => esconder(k2, true)); }; espejos.push(o); },
    }; return K;
  };
  let enfoque = null; const escondidos = new Set(), fantasma = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  /** Deja de verse, pero sigue dando sombra: la luz del cuarto no cambia al apartar un muro. */
  const esconder = (q, si) => { if (si) escondidos.add(q); else escondidos.delete(q); q.grupo.traverse((o) => { if (!o.isMesh || o.isReflector) { if (o.isReflector) o.visible = !si; return; } if (si) { if (o.userData.real) return; o.userData.real = o.material; if (o.material.transparent) o.visible = false; else o.material = fantasma; } else if (o.userData.real) { o.material = o.userData.real; delete o.userData.real; if (o.material.transparent) o.visible = true; } }); };
  const api = { grupo, materiales: M, colores: c };

  /* ---------- suelos */
  { const O = new Obra(M); for (const [k, [x0, z0, x1, z1]] of Object.entries(CUARTOS)) { const m = k === 'bano' ? 'mosaico' : k === 'cocina' || k === 'lavadero' ? 'loseta' : 'duela'; O.losa(m, [x1 - x0, 0.1, z1 - z0], [(x0 + x1) / 2, -0.1, (z0 + z1) / 2], m === 'duela' ? c.piso : c.piso2, m === 'duela' ? 2 : null); } for (const [x, z, w, d] of [[0, 6.05, 10.6, 0.1], [0, -6.05, 10.6, 0.1], [5.25, 0, 0.1, 12], [-5.25, 0, 0.1, 12]]) O.losa('cemento', [w, 0.1, d], [x, -0.1, z], '#cbc4b6'); grupo.add(O.cerrar('suelo', false)); }

  /* ---------- muros: se dibujan a lo largo de x; los del eje z van girados */
  const colorDe = (k) => c[k] || c.sala;
  for (const m of MUROS) {
    const G = new THREE.Group(), girado = m.eje === 'z', sg = girado ? -1 : 1, g = m.fuera ? FUERA : DENTRO, K = taller(`muro_${m.id}`, G, null), { O } = K; if (girado) { G.position.set(m.en, 0, 0); G.rotation.y = -PI / 2; } else G.position.set(0, 0, m.en); grupo.add(G);
    const a0 = m.de - (m.fuera && !girado ? 0.1 : 0), a1 = m.a + (m.fuera && !girado ? 0.1 : 0), cajas = [];
    for (const lado of [-1, 1]) { // cada cara del muro lleva el color de su cuarto
      const afuera = m.fuera && lado === m.fuera * sg, cuartoDe = (s) => { const t = m.en + lado * sg * 0.3; return girado ? cuartoEn(t, s) : cuartoEn(s, t); };
      const cortes = [...new Set([a0, a1, ...m.huecos.flatMap((h) => [h.en - h.ancho / 2, h.en + h.ancho / 2]), ...(afuera ? [] : Object.values(CUARTOS).flatMap(([x0, z0, x1, z1]) => (girado ? [z0, z1] : [x0, x1])))].map((x) => +x.toFixed(4)))].filter((s) => s >= a0 && s <= a1).sort((x, y) => x - y);
      for (let i = 1; i < cortes.length; i += 1) {
        const s0 = cortes[i - 1], s1 = cortes[i], s = (s0 + s1) / 2, h = m.huecos.find((q) => Math.abs(q.en - s) < q.ancho / 2), cuarto = afuera ? null : cuartoDe(lim(s, m.de + 0.05, m.a - 0.05)), tramos = h ? [[0, h.y0], [h.y1, ALTO]] : [[0, ALTO]];
        for (const [y0, y1] of tramos) { if (y1 - y0 < 0.01) continue; const pon = (mat, b0, b1, col) => b1 > b0 && O.losa(mat, [s1 - s0, b1 - b0, g / 2], [s, b0, lado * g / 4], col);
          if (afuera) { pon('estuco', Math.max(y0, 0.55), y1, c.fachada); if (y0 < 0.55) { pon('estuco', y0, Math.min(y1, 0.55), c.moldura); } } else if (cuarto === 'bano') { pon('azulejo', y0, Math.min(y1, 2.1), c.azulejo); pon('pared', Math.max(y0, 2.1), y1, colorDe(cuarto)); } else pon('pared', y0, y1, colorDe(cuarto));
          if (!afuera && y0 === 0 && cuarto !== 'bano' && s1 - s0 > 0.03) O.caja('laca', [s1 - s0, 0.085, 0.013], [s, 0, lado * (g / 2 + 0.0065)], '#fbf8f0', { r: 0.003 }); if (!afuera && y1 === ALTO) O.caja('laca', [s1 - s0, 0.05, 0.03], [s, ALTO - 0.05, lado * (g / 2 + 0.015)], '#fbf8f0', { r: 0.006 }); if (lado === 1) cajas.push([s0, y0, -g / 2, s1, y1, g / 2]); }
      }
    }
    const afueraZ = (m.fuera || 0) * sg, blanco = '#fbf8f0';
    for (const h of m.huecos) {
      const w = h.ancho, H = h.y1 - h.y0, x = h.en;
      for (const l of [-1, 1]) { const ext = l === afueraZ, col = ext ? c.moldura : blanco, mat = ext ? 'estuco' : 'laca', an = ext ? 0.12 : 0.075, z = l * (g / 2 + 0.009); for (const s of [-1, 1]) O.caja(mat, [an, H + (h.y0 ? 0 : 0), 0.022], [x + s * (w / 2 + an / 2 - 0.012), h.y0, z], col, { r: 0.004 }); O.caja(mat, [w + 2 * an - 0.024, an, 0.024], [x, h.y1 - 0.012, z], col, { r: 0.004 }); if (h.y0) O.caja(mat, [w + 2 * an + 0.04, 0.045, ext ? 0.1 : 0.07], [x, h.y0 - 0.035, l * (g / 2 + 0.03)], col, { r: 0.008 }); }
      for (const s of [-1, 1]) O.caja('laca', [0.014, H, g + 0.004], [x + s * (w / 2 - 0.005), h.y0, 0], blanco, { r: 0 }); O.caja('laca', [w, 0.014, g + 0.004], [x, h.y1 - 0.012, 0], blanco, { r: 0 });
      if (h.tipo === 'ventana') {
        const zz = afueraZ * 0.03, f = c.moldura === '#5d6165' ? '#3a3d40' : blanco; O.caja('laca', [w, 0.014, g], [x, h.y0, 0], blanco, { r: 0 }); for (const s of [-1, 1]) O.caja('laca', [0.045, H, 0.05], [x + s * (w / 2 - 0.028), h.y0, zz], f); for (const y of [h.y0 + 0.008, h.y1 - 0.055]) O.caja('laca', [w, 0.045, 0.05], [x, y, zz], f); if (w > 0.7) O.caja('laca', [0.05, H, 0.045], [x, h.y0, zz], f); if (w > 0.7 && H > 1) O.caja('laca', [w, 0.025, 0.03], [x, h.y1 - 0.42, zz], f); O.caja(h.id === 'bano' ? 'esmerilado' : 'vidrio', [w - 0.05, H - 0.05, 0.006], [x, h.y0 + 0.02, zz], '#fff', { r: 0 });
        if (h.cortina) { const li = -afueraZ, zc = li * (g / 2 + 0.085), y1 = h.y1 + 0.16; O.tubo('hierro', [[x - w / 2 - 0.28, y1, zc], [x + w / 2 + 0.28, y1, zc]], 0.011, '#3a332c', { curva: false }); for (const s of [-1, 1]) { O.bola('hierro', 0.024, [x + s * (w / 2 + 0.29), y1, zc], '#3a332c').caja('hierro', [0.014, 0.014, 0.09], [x + s * (w / 2 + 0.2), y1 - 0.007, zc - li * 0.045], '#3a332c');
          const W = w / 2 + 0.24, hc = y1 - 0.04, pg = new THREE.PlaneGeometry(W, hc, 90, 10), p = pg.attributes.position; for (let i = 0; i < p.count; i += 1) { const u = p.getX(i) / W + 0.5, v = p.getY(i) / hc + 0.5; p.setZ(i, (0.03 + 0.012 * (1 - v)) * Math.sin(u * PI * 2 * 8 + 0.5 * Math.sin(v * 2 + u * 9))); p.setX(i, -s * u * W); } pg.computeVertexNormals();
          K.movil('cortinas', [x + s * (w / 2 + 0.24), 0.03, zc], (Q) => Q.geo('visillo', pg, matriz(0, hc / 2, 0), c.cortina), (q, k) => { q.scale.x = 1 - 0.7 * suave(k); }); } }
      }
      if (h.tipo === 'puerta') {
        const d0 = -h.bisagra, id = `puerta_${h.id}`, L = w - 0.03, A = H - 0.02, col = m.fuera ? c.puerta : '#f5efe2', mat = m.fuera ? 'madera' : 'laca';
        K.movil(id, [x + h.bisagra * (w / 2 - 0.012), 0.008, 0], (Q) => { Q.caja(mat, [L, A, 0.032], [d0 * L / 2, 0, 0], col, { r: 0.004 }); for (const z of [-1, 1]) { const vid = h.id === 'patio'; for (const [y, a] of [[0.14, 0.72], [0.98, A - 1.12]]) { for (const s of [-1, 1]) Q.caja(mat, [0.022, a, 0.012], [d0 * L / 2 + s * (L / 2 - 0.12), y, z * 0.018], col, { r: 0.004 }).caja(mat, [L - 0.24, 0.022, 0.012], [d0 * L / 2, s < 0 ? y : y + a - 0.022, z * 0.018], col, { r: 0.004 }); Q.caja(vid && y > 0.5 ? 'cristalOscuro' : mat, [L - 0.33, a - 0.09, 0.01], [d0 * L / 2, y + 0.045, z * 0.018], vid && y > 0.5 ? '#fff' : col, { r: 0.004 }); } Q.cilindro('cromo', 0.026, 0.026, 0.008, [d0 * (L - 0.065), 1.0, z * 0.02], '#d9c9a0', { rx: PI / 2, centro: true }).cilindro('cromo', 0.009, 0.009, 0.045, [d0 * (L - 0.065), 1.0, z * 0.04], '#d9c9a0', { rx: PI / 2, centro: true }).caja('cromo', [0.12, 0.016, 0.014], [d0 * (L - 0.115), 0.992, z * 0.062], '#d9c9a0', { r: 0.006 }); } }, (q, k) => { q.rotation.y = -h.hacia * sg * d0 * k * 1.53; });
        K.agarre(id, [d0 * (L - 0.12), 1.0, -h.hacia * sg * 0.062], id); K.agarre(`${id}_dentro`, [d0 * (L - 0.12), 1.0, h.hacia * sg * 0.062], id);
      }
    }
    cuadros(m, O, sg, g); G.add(O.cerrar(`muro_${m.id}`)); partes.push({ grupo: G, id: m.id, tipo: 'muro', cajas });
  }
  function cuadros(m, O, sg, g) { // cuadros colgados: [muro, a lo largo, altura, cara (±1 hacia x o z), ancho, alto, dibujo]
    for (const [id, s, y, cara, w, h, n] of [['sala_cocina', -3.95, 1.62, 1, 0.95, 0.5, 0], ['centro', 2.6, 1.35, -1, 0.5, 0.68, 1], ['derecha', 4.2, 1.5, -1, 0.9, 0.55, 2], ['dormitorio2', 4.1, 1.5, -1, 0.42, 0.56, 3], ['centro', -4.4, 1.62, -1, 0.7, 0.5, 4], ['izquierda', -1.4, 1.4, 1, 0.9, 0.62, 5]]) {
      if (id !== m.id) continue; const l = cara * sg, z = l * (g / 2 + 0.014); O.caja('madera', [w, h, 0.026], [s, y, z], c.maderaOscura, { r: 0.004 }).caja('mate', [w - 0.05, h - 0.05, 0.004], [s, y + 0.025, z + l * 0.013], '#f7f1e2', { r: 0 }); const r = [c.acento, c.acento2, '#e0b04a', '#2f4a5c'], a = w - 0.14, b = h - 0.14, y0 = y + 0.07, zz = z + l * 0.0155;
      O.caja('mate', [a, b * 0.36, 0.002], [s, y0, zz], r[(n + 1) % 4], { r: 0 }).caja('mate', [a, b * 0.64, 0.002], [s, y0 + b * 0.36, zz], n % 2 ? '#f1d9b0' : '#cfe0df', { r: 0 }).geo('mate', new THREE.CircleGeometry(Math.min(a, b) * 0.2, 32), matriz(s + a * 0.18, y0 + b * 0.62, zz + l * 0.0018, 0, l > 0 ? 0 : PI), r[(n + 2) % 4]).geo('mate', new THREE.CircleGeometry(a * 0.3, 32, 0, PI), matriz(s - a * 0.16, y0 + b * 0.355, zz + l * 0.0016, 0, l > 0 ? 0 : PI), r[n % 4]);
    }
  }

  /* ---------- muebles */
  for (const [id, m] of Object.entries(MUEBLES)) { const G = new THREE.Group(); G.position.set(m.x, 0, m.z); G.rotation.y = m.giro; const K = taller(id, G, m.cuarto); DIBUJOS[id](K); G.add(K.O.cerrar(id)); G.name = id; grupo.add(G); cosas[id] = G; if (!m.libre) partes.push({ grupo: G, id, tipo: 'mueble', caja: null }); }

  /* ---------- techo y lámparas */
  const G1 = new THREE.Group(); { const O = new Obra(M); techo(O, c, tipoTecho); G1.add(O.cerrar('techo')); for (const [k, [x, z]] of Object.entries(LAMPARAS)) { const Q = new Obra(deCuarto[k]); if (k === 'cocina') { Q.tubo('hierro', [[x, ALTO, z], [x, 1.93, z]], 0.005, '#26231f', { curva: false }).cilindro('hierro', 0.05, 0.05, 0.02, [x, ALTO - 0.02, z], '#26231f').torno('pantalla', [[0.23, 1.62], [0.2, 1.75], [0.09, 1.88], [0.03, 1.93], [0.025, 1.93], [0.085, 1.875], [0.195, 1.745], [0.226, 1.62]], [x, 0, z], c.acento).bola('foco', 0.05, [x, 1.75, z], '#fff'); } else Q.torno('foco', [[0, -0.075], [0.09, -0.07], [0.145, -0.045], [0.155, -0.02], [0, -0.02]], [x, ALTO, z], '#fff').torno('laca', [[0, -0.02], [0.17, -0.02], [0.17, 0], [0, 0]], [x, ALTO, z], '#e6dfcf'); G1.add(Q.cerrar(`lampara_${k}`, false)); } grupo.add(G1); }
  const parteTecho = { grupo: G1, id: 'techo', tipo: 'techo', cajas: [[-5.3, ALTO, -6.1, 5.3, ALTO + 0.3, 6.1]] }; partes.push(parteTecho);
  if (conJardin) { const G = new THREE.Group(), K = taller('jardin', G, 'fuera'); jardin(K); G.add(K.O.cerrar('jardin')); grupo.add(G); api.jardin = G; }

  /* ---------- luz del cuarto que se mira */
  const lamp = new THREE.SpotLight('#ffcf94', 0, 9, 1.25, 1, 1.6), relleno = new THREE.PointLight('#ffd9ae', 0, 8, 1.6), claridad = new THREE.PointLight('#fff3e2', 0, 12, 0.8); lamp.castShadow = true; lamp.shadow.mapSize.set(1536, 1536); lamp.shadow.bias = -0.0006; lamp.shadow.normalBias = 0.015; lamp.shadow.radius = 5; lamp.shadow.camera.near = 0.15; if (conLuces) grupo.add(lamp, lamp.target, relleno, claridad);

  const DEFECTO = { inodoro: 0, cortinas: 1 }; let estado = {}, hora = 'dia', t = 0;
  const v = new THREE.Vector3(), inv = new THREE.Matrix4();
  const aMundo = ([x, z], y = 0) => { grupo.updateWorldMatrix(true, false); return v.set(x, y, z).applyMatrix4(grupo.matrixWorld).toArray(); };
  const giroMundo = () => { grupo.updateWorldMatrix(true, false); const e = grupo.matrixWorld.elements; return Math.atan2(e[8], e[10]); };
  const enMundo = (p) => { const q = aMundo(p); return [q[0], q[2]]; };
  /** Cuánto hay que inclinarse (radianes) y agacharse (metros) para que la mano llegue sin estirar el brazo. Adulto de 1,65. */
  function postura(en, giro, p, lado) {
    const f = (p[0] - en[0]) * Math.sin(giro) + (p[2] - en[1]) * Math.cos(giro), l = (p[0] - en[0]) * Math.cos(giro) - (p[2] - en[1]) * Math.sin(giro) - (lado === 'I' ? 0.19 : -0.19), h = p[1] - aMundo([0, 0])[1];
    const lejos = (b, i) => Math.hypot(f - 0.41 * Math.sin(i) + b * 0.15, l, h - (0.95 - b + 0.41 * Math.cos(i))) - 0.6;
    // para cada altura de cadera, lo mínimo que hay que inclinarse; de todas, la postura más cómoda. Exacto, para que la mano siga una puerta sin saltos
    const minimo = (b) => { let a = 0, d = lejos(b, 0), cerca = [d, 0]; if (d <= 0) return [0, 0]; for (let i = 0.03; i <= 0.7501; i += 0.03) { d = lejos(b, i); if (d <= 0) { let c = i; for (let k = 0; k < 14; k += 1) { const m = (a + c) / 2; if (lejos(b, m) <= 0) c = m; else a = m; } return [0, c]; } if (d < cerca[0]) cerca = [d, i]; a = i; } return cerca; };
    const cuesta = (b) => { const [d, i] = minimo(b); return d * 50 + i * i + b * b * 4; }; let B = 0, coste = 1e9; for (let b = 0; b <= 0.4501; b += 0.015) { const q = cuesta(b); if (q < coste) { coste = q; B = b; } }
    let x0 = Math.max(0, B - 0.015), x1 = Math.min(0.45, B + 0.015); for (let k = 0; k < 18; k += 1) { const m = (x1 - x0) / 3; if (cuesta(x0 + m) < cuesta(x1 - m)) x1 -= m; else x0 += m; } B = (x0 + x1) / 2; const I = minimo(B)[1];
    return { inclina: +I.toFixed(3), baja: +B.toFixed(3), falta: +Math.max(0, lejos(B, I)).toFixed(3) };
  }
  /** Mano que llega mejor a un asa durante casi todo su recorrido: no se cambia de mano a mitad. */
  const manos = {};
  function manoDe(n, toca) {
    const k = `${n}|${toca}`; if (manos[k]) return manos[k]; const m = moviles[toca] || [], s = sitioPlano(n), en = enMundo(s.en), g = s.giro + giroMundo(), peor = { D: 0, I: 0 };
    for (const q of [0, 0.3, 0.6]) { for (const o of m) o.mover(o.g, q); const p = api.punto(toca); for (const l of ['D', 'I']) { const c = postura(en, g, p, l); peor[l] = Math.max(peor[l], c.falta * 50 + c.inclina + c.baja); } }
    for (const o of m) o.mover(o.g, estado[toca] || 0); return (manos[k] = peor.I < peor.D - 0.02 ? 'I' : 'D');
  }
  function alumbrar() {
    const k = enfoque || 'sala', dia = { dia: 1, atardecer: 0.55, noche: 0 }[hora] ?? 1, brillo = estudio ? 0.45 : 1, L = estado.lamparas ?? (dia > 0.8 ? 0 : 1), de = (q) => (typeof L === 'number' ? L : L[q] || 0), [x, z] = LAMPARAS[k], amplio = k === 'sala' || k === 'cocina' ? 1.5 : 1;
    lamp.position.set(x, k === 'cocina' ? 1.7 : ALTO - 0.1, z); lamp.target.position.set(x, 0, z); relleno.position.set(x, 1.95, z); claridad.position.set(...CLARIDAD[k]); lamp.intensity = 15 * amplio * de(k) * brillo; relleno.intensity = 3.2 * amplio * de(k) * brillo; claridad.intensity = 2.4 * amplio * dia * (estudio ? 0.2 : 1); claridad.color.set(hora === 'atardecer' ? '#ffc08e' : '#fff0dc');
    if (!enfoque && dia < 0.8) { claridad.position.set(...CLARIDAD.dormitorio); claridad.color.set('#ffc583'); claridad.intensity = 3 * de('dormitorio'); } // vista desde la calle: también se ve encendida la otra ventana
    for (const q of Object.keys(CUARTOS)) { focos[q].emissiveIntensity = 2.6 * de(q); pantallas[q].emissiveIntensity = 0.9 * de(q); } focos.fuera.emissiveIntensity = dia < 0.8 ? 2.6 : 0;
  }
  Object.assign(api, {
    cuartos: Object.keys(CUARTOS), sitios: Object.keys(USOS), abre: Object.keys(moviles), muebles: cosas,
    /** Estado completo de la casa en este fotograma; lo que no se nombra vuelve a su reposo. Todo de 0 a 1 salvo `girando` (vueltas en radianes). */
    poner(e = {}) { const { hora: h = 'dia', t: s = 0, ...r } = e; for (const k in r) if (k !== 'lamparas' && !moviles[k] && !['tv', 'laptop', 'hornilla'].includes(k)) throw new Error(`[casa3d] «${k}» no se abre ni se enciende. Hay: ${[...Object.keys(moviles), 'tv', 'laptop', 'hornilla', 'lamparas'].join(', ')}`);
      for (const q of [...escondidos]) esconder(q, false); G1.visible = true; enfoque = null; // cada fotograma empieza entera; `ver` la abre
      hora = h; t = s; estado = { ...DEFECTO, ...r }; for (const [k, l] of Object.entries(moviles)) for (const m of l) m.mover(m.g, estado[k] || 0); for (const f of vivos) f(estado, t); alumbrar(); return api; },
    /** Dónde se pone alguien para usar algo, en el mundo: { en: [x, z], giro, alto, punto }. Una silla apartada cuenta donde esté. */
    sitio(n, asa = null) { const s = sitioPlano(n), toca = asa || s.agarra, g = giroMundo(), aparta = /^silla/.test(s.mueble) ? (estado[s.mueble] || 0) * SACA : 0, p = [s.en[0] - Math.sin(s.giro) * aparta, s.en[1] - Math.cos(s.giro) * aparta]; const en = enMundo(p); if (s.tipo === 'acostarse') return { en: [en[0], s.alto, en[1]], giro: s.giro + g }; return { en, giro: s.giro + g, ...(s.alto && { alto: s.alto }), ...(toca && { agarra: toca, mano: manoDe(n, toca), ...postura(en, s.giro + g, api.punto(toca), manoDe(n, toca)) }) }; },
    /** Punto exacto del asa, tirador o llave, donde esté ahora (se mueve con la puerta). Llámalo después de poner(). */
    punto(n) { const a = agarres[n]; if (!a) throw new Error(`[casa3d] No hay de dónde agarrar «${n}»: ${Object.keys(agarres).join(', ')}`); a.g.updateWorldMatrix(true, false); return v.set(...a.punto).applyMatrix4(a.g.matrixWorld).toArray(); },
    /** Camino de un sitio, cuarto o puerta de la calle a otro, para `camina`. `puertas`: las que hay que abrir. */
    ruta(de, a) { const r = rutaPlano(de, a), g = giroMundo(); return { de: enMundo(r.de), por: r.por.map(enMundo), a: enMundo(r.a), ...(r.giro1 !== undefined && { giro1: r.giro1 + g }), puertas: r.puertas }; },
    /** Mueve la casa para que ese cuarto (o sitio) quede en el centro del mundo, donde las luces de Flash alumbran y dan sombra. Antes de pedir sitios y rutas. */
    centrar(k) { const [a, b, d, e] = CUARTOS[k] || [], p = aMundo(CUARTOS[k] ? [(a + d) / 2, (b + e) / 2] : sitioPlano(k).en); grupo.position.x -= p[0]; grupo.position.z -= p[2]; grupo.updateMatrixWorld(true); return api; },
    /** Punto en el centro de un cuarto a cierta altura, para apuntar la cámara. */
    centro(k, y = 1.1) { const [a, b, d, e] = CUARTOS[k]; return aMundo([(a + d) / 2, (b + e) / 2], y); },
    /**
     * Aparta lo que estorba entre la cámara y lo que se mira, y enciende la luz de ese cuarto. camara: cámara, [x, y, z] o lista de puntos de toda la toma
     * (así nada aparece ni desaparece a mitad del plano). mira: [x, y, z], persona u objeto. maqueta: true levanta el techo para verla desde arriba.
     */
    ver(camara, mira, { maqueta = false, cuarto = null } = {}) {
      for (const q of [...escondidos]) esconder(q, false); G1.visible = !maqueta; grupo.updateWorldMatrix(true, true); inv.copy(grupo.matrixWorld).invert();
      const punto = (p) => { if (Array.isArray(p)) return new THREE.Vector3(...p); const o = p.marco || p.grupo || p; o.updateWorldMatrix(true, false); if (p.isCamera) return new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); const b = p.cabeza ? p.cabeza.getWorldPosition(new THREE.Vector3()) : new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()); if (p.cabeza) b.y -= 0.35; return b; };
      const deja = Array.isArray(mira) ? 0.45 : 0, ancho = deja ? 0.3 : 0.55, ojos = (Array.isArray(camara) && typeof camara[0] !== 'number' ? camara : [camara]).map((p) => punto(p).applyMatrix4(inv)), m = punto(mira).applyMatrix4(inv); enfoque = cuarto || cuartoEn(m.x, m.z); alumbrar(); if (maqueta) return api;
      const d = new THREE.Vector3(), lado = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), caja = new THREE.Box3(), rayo = new THREE.Ray(), hit = new THREE.Vector3(), corta = (o, f, x) => { d.subVectors(f, o); const l = d.length(); rayo.set(o, d.normalize()); return x.containsPoint(o) || (rayo.intersectBox(x, hit) && hit.distanceTo(o) < l - deja); };
      for (const q of partes) { let si = false; for (const o of ojos) { d.subVectors(m, o); lado.set(-d.z, 0, d.x).normalize();
        if (q.tipo === 'mueble') { if (!q.caja) { const antes = estado; q.caja = new THREE.Box3().setFromObject(q.grupo).applyMatrix4(inv); void antes; } if (q.caja.distanceToPoint(m) > 0.35) { caja.copy(q.caja).expandByScalar(0.12); if (caja.containsPoint(o)) si = true; else for (const h of [0, 0.3]) if (corta(o, b.copy(m).setY(m.y + h), q.caja)) si = true; } }
        else for (const [x0, y0, z0, x1, y1, z1] of q.cajas) { const w = MUROS.find((k) => k.id === q.id); if (w?.eje === 'z') caja.set(a.set(w.en + z0, y0, x0), b.set(w.en + z1, y1, x1)); else if (w) caja.set(a.set(x0, y0, w.en + z0), b.set(x1, y1, w.en + z1)); else caja.set(a.set(x0, y0, z0), b.set(x1, y1, z1)); if (caja.clone().expandByScalar(0.15).containsPoint(o)) si = true; for (const s of [-ancho, 0, ancho]) for (const h of [-0.75, 0, 0.55]) if (corta(o, hit.clone().copy(m).addScaledVector(lado, s).setY(Math.max(0.1, m.y + h)), caja)) si = true; } }
        if (si) esconder(q, true); }
      return api;
    },
    /** Nombres de lo que `ver` apartó, para comprobar un plano. */
    apartado: () => [...escondidos].map((q) => q.id),
  });
  if (estudio) for (const g of [...partes.filter((q) => q.tipo !== 'mueble').map((q) => q.grupo), api.jardin]) g?.traverse((o) => { o.castShadow = false; }); // la luz de un estudio entra por donde no hay ventana
  api.poner(); return api;
}
