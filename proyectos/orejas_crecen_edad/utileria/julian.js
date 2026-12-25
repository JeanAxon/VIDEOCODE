// Julián completo: carga las mallas horneadas, les pone gesto, pelo, ojos y mano.
import * as THREE from 'three';
import { Z0, cabezaF, zonaPiel, OJO, R_OJO, bordeArriba, bordeAbajo } from './anatomia_cabeza.js';
import { pabellonF, baja } from './anatomia_oreja.js';
import { manoF, enUna, zonaMano, TIRA } from './anatomia_mano.js';
import { gesto, mueve, giroMandibula } from './gestos.js';
import { piel, pelo, tela, texturaIris, texturaBlanco } from './materiales.js';
import { cabellera, cejas, pestanas, cintas, pelusa } from './pelo.js';
import { sacoBoca } from './boca.js';
import { azar, lim, mez, paso } from './escultor.js';
export { Z0 };

async function lee(nombre) {
  const b = await (await fetch(new URL(`./mallas/${nombre}.bin`, import.meta.url))).arrayBuffer(); const [N, I] = new Uint32Array(b, 0, 2); const g = new THREE.BufferGeometry(); const pos = new Float32Array(b, 8, N * 3); g.setAttribute('position', new THREE.BufferAttribute(pos.slice(), 3)); g.setAttribute('base', new THREE.BufferAttribute(pos, 3)); const n8 = new Int8Array(b, 8 + N * 12, N * 4); const nor = new Float32Array(N * 3); for (let i = 0; i < N; i += 1) for (let k = 0; k < 3; k += 1) nor[i * 3 + k] = n8[i * 4 + k] / 127; g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(b, 8 + N * 16, N * 4), 4, true)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(b, 8 + N * 20, I), 1)); return g;
}
const nombres = ['cara', 'nuca', 'oreja', 'mano', 'jersey', 'manga', 'dientes_arriba', 'dientes_abajo'];
const con = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; return o; };
/** Deforma una malla con `f(p, n) → p` y corrige sus normales solo donde cambió. */
function deformable(g) {
  const base = g.attributes.base.array; const n0 = g.attributes.normal.array.slice(); g.computeVertexNormals(); const r0 = g.attributes.normal.array.slice(); g.attributes.normal.array.set(n0);
  return (f) => { const p = g.attributes.position.array; const n = g.attributes.normal.array; let cambia = false; for (let i = 0; i < p.length; i += 3) { const q = f([base[i], base[i + 1], base[i + 2]], [n0[i], n0[i + 1], n0[i + 2]]); p[i] = q[0]; p[i + 1] = q[1]; p[i + 2] = q[2]; if (!cambia && (q[0] !== base[i] || q[1] !== base[i + 1])) cambia = true; } g.attributes.position.needsUpdate = true; if (cambia) { g.computeVertexNormals(); for (let i = 0; i < n.length; i += 1) n[i] += n0[i] - r0[i]; } else n.set(n0); g.attributes.normal.needsUpdate = true; };
}
/** Lengua: ancha, con la punta redonda y un surco al centro. */
function geoLengua() { const g = new THREE.SphereGeometry(1, 64, 40); const p = g.attributes.position; for (let i = 0; i < p.count; i += 1) { const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)]; p.setXYZ(i, x * 1.95, y * 0.55 - (y > 0 ? 0.14 * y * Math.exp(-((z / 0.16) ** 2)) : 0) + 0.12 * Math.max(0, x), z * 1.6 * (1 - 0.12 * Math.max(0, -x))); } g.computeVertexNormals(); return g; }
/** Sombra de contacto: oscurece los puntos según `dist(p)` a lo que tocan; con `null` vuelve al color original. */
function contacto(g, dist, hasta = 1.1) {
  const c = g.attributes.color; g.userData.color ??= c.array.slice(); c.array.set(g.userData.color); const p = g.attributes.position.array;
  if (dist) for (let i = 0; i < p.length / 3; i += 1) { const d = dist(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); if (d >= hasta) continue; const s = mez(0.3, 1, paso(-0.1, hasta, d)); for (let k = 0; k < 3; k += 1) c.array[i * 4 + k] = g.userData.color[i * 4 + k] * s ** [0.3, 0.5, 0.54][k]; }
  c.needsUpdate = true;
}
const PIVOTE = [1.5, -9.5, 0];
export async function crearJulian() {
  const G = Object.fromEntries(await Promise.all(nombres.map(async (n) => [n, await lee(n)]))); const g = new THREE.Group(); for (const [n, f] of [['cara', zonaPiel], ['nuca', zonaPiel], ['oreja', zonaPiel], ['mano', zonaMano]]) { const b = G[n].attributes.base.array; const q = new Float32Array((b.length / 3) * 4); for (let i = 0; i < q.length / 4; i += 1) q.set(f(b[i * 3], b[i * 3 + 1], b[i * 3 + 2]), i * 4); G[n].setAttribute('zona', new THREE.BufferAttribute(q, 4)); }
  const mp = piel(); const mt = tela(); const cabeza = new THREE.Group(); cabeza.position.set(...PIVOTE); const dentro = new THREE.Group(); dentro.position.set(-PIVOTE[0], -PIVOTE[1], 0); cabeza.add(dentro); g.add(cabeza);
  const cara = con(G.cara, mp); const nuca = con(G.nuca, mp); const oreja = con(G.oreja, mp); const otraGeo = G.oreja.clone(); const otra = con(otraGeo, mp); otra.scale.z = -1; g.add(nuca); dentro.add(cara, oreja, otra);
  { const b = G.mano.attributes.base.array; const u = new Float32Array((b.length / 3) * 2); for (let i = 0; i < u.length / 2; i += 1) u.set(enUna(b[i * 3], b[i * 3 + 1], b[i * 3 + 2]), i * 2); G.mano.setAttribute('una', new THREE.BufferAttribute(u, 2)); } const mano = con(G.mano, piel({ unas: true })); mano.position.z = Z0 + TIRA; const manga = con(G.manga, mt); manga.position.z = TIRA; const jersey = con(G.jersey, mt); g.add(mano, manga, jersey);
  const mpelo = pelo(); dentro.add(con(cabellera(), mpelo)); const Hc = cejas(); const Hp = pestanas(); let pelitos = null; let vello = null;
  // Barba de un día en canas y vello claro en mejilla y oreja: a contraluz rompen el contorno liso.
  const tonos = ['#a0978e', '#b3aba2', '#4a403a', '#7c726a'].map((c) => new THREE.Color(c)); const rubio = new THREE.Color('#c39c80'); const zc = G.cara.attributes.zona.array; const zo = G.oreja.attributes.zona.array;
  const Hv = [pelusa(G.cara, 7000, 11, (v, p, i) => (zc[v * 4 + 1] > 0.25 + 0.7 * azar(i + 0.4) ? { L: 0.04 + 0.05 * azar(i + 0.2), r: 0.0042, caida: 0.6, col: tonos[Math.floor(azar(i + 0.7) * 4)] } : null)), pelusa(G.cara, 2600, 5011, (v, p, i) => (p[0] < -3.8 && zc[v * 4] > 0.15 && zc[v * 4 + 1] < 0.5 && p[0] > -9.4 && p[1] < 6 ? { L: 0.12 + 0.14 * azar(i + 0.2), r: 0.0022, caida: 0.8, col: rubio } : null)), pelusa(G.oreja, 2000, 9011, (v, p, i) => (zo[v * 4 + 2] > 0.1 + 0.4 * azar(i + 0.4) || (p[0] < -0.9 && azar(i + 0.9) > 0.6) ? { L: 0.09 + 0.16 * azar(i + 0.2) ** 2, r: 0.0015, caida: 0.75, col: rubio } : null))];
  for (const l of [1, -1]) { const negro = new THREE.Mesh(new THREE.SphereGeometry(0.8, 24, 16), new THREE.MeshBasicMaterial({ color: '#070201' })); negro.position.set(-1.0, 0.0, (Z0 - 2.3) * l); dentro.add(negro); } // el conducto se pierde en lo oscuro
  // Boca por dentro
  const md = piel({ poro: 0 }); const arriba = con(G.dientes_arriba, md); const quijada = new THREE.Group(); const abajo = con(G.dientes_abajo, md); const lengua = con(geoLengua(), new THREE.MeshPhysicalMaterial({ color: '#b0554f', roughness: 0.55, specularIntensity: 0.35, emissive: '#2a0b09' }));  lengua.position.set(-6.7, -5.35, 0); const saco = sacoBoca(); dentro.add(saco); quijada.add(abajo, lengua); dentro.add(arriba, quijada);
  // Ojos: globo quieto con sombra del párpado; el iris y la córnea giran.
  const iris = texturaIris(); const blanco = texturaBlanco(); const miradas = []; for (const l of [1, -1]) {
    const o = new THREE.Group(); o.position.set(OJO[0], OJO[1], OJO[2] * l); const eg = new THREE.SphereGeometry(R_OJO, 72, 48); const P = eg.attributes.position; const col = new Float32Array(P.count * 3); const C = new THREE.Color(); for (let i = 0; i < P.count; i += 1) { const el = Math.atan2(P.getY(i), -P.getX(i)); const u = (P.getZ(i) * l) / R_OJO; C.set('#ffffff').lerp(new THREE.Color('#e0a090'), 0.3 * paso(-0.1, -0.35, el)).multiplyScalar(mez(1, 0.34, paso(-0.05, 0.4, el)) * mez(1, 0.6, paso(0.6, 1, Math.abs(u)))); col.set([C.r, C.g, C.b], i * 3); } eg.setAttribute('color', new THREE.BufferAttribute(col, 3)); const globo = con(eg, new THREE.MeshPhysicalMaterial({ vertexColors: true, map: blanco, roughness: 0.34, specularIntensity: 0.45, envMapIntensity: 0.6 })); globo.castShadow = false; o.add(globo);
    const giro = new THREE.Group(); const ig = new THREE.SphereGeometry(R_OJO + 0.012, 64, 16, 0, Math.PI * 2, 0, 0.47); const ip = ig.attributes.position; const uv = ig.attributes.uv; const m = (R_OJO + 0.012) * Math.sin(0.47); for (let i = 0; i < ip.count; i += 1) uv.setXY(i, 0.5 + ip.getX(i) / m / 2, 0.5 + ip.getZ(i) / m / 2); const disco = new THREE.Mesh(ig, new THREE.MeshPhysicalMaterial({ map: iris, roughness: 0.35 })); disco.receiveShadow = true; const cor = new THREE.Mesh(new THREE.SphereGeometry(0.86, 48, 24, 0, Math.PI * 2, 0, 0.9), new THREE.MeshPhysicalMaterial({ color: '#000', roughness: 0.06, specularIntensity: 0.8, envMapIntensity: 0.45, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); cor.position.y = R_OJO - 0.86 + 0.13; const eje = new THREE.Group(); eje.rotation.z = Math.PI / 2; eje.add(disco, cor); giro.add(eje); o.add(giro); dentro.add(o); miradas.push([giro, l]);
  }
  const defCara = deformable(G.cara); const defNuca = deformable(G.nuca); const defOreja = deformable(G.oreja); let ultimo = '';
  /** `gesto`: nombre o lista de músculos. `edad`: 0 oreja de los veinte (65 mm), 1 la de hoy (70 mm). `conMano`: la mano pellizca el lóbulo. */
  g.pon = ({ gesto: ge = 'reposo', edad = 1, conMano = false } = {}) => {
    const clave = JSON.stringify([ge, edad, conMano]); if (clave === ultimo) return; ultimo = clave; const M = gesto(ge); mano.visible = conMano; manga.visible = conMano;
    const [cab, gir, lad] = M.cabeza; cabeza.rotation.set(lad, gir, -cab); cabeza.updateMatrix(); const q = new THREE.Vector3(); const mat = new THREE.Matrix4().makeTranslation(...PIVOTE).multiply(new THREE.Matrix4().makeRotationFromEuler(cabeza.rotation)).multiply(new THREE.Matrix4().makeTranslation(-PIVOTE[0], -PIVOTE[1], 0));
    defCara((p, n) => mueve(p, M, n)); // La piel cede donde el pulgar aprieta detrás de la oreja: baja hasta quedar justo debajo de la mano.
    const cede = (a) => { if (!conMano || a[0] < -6 || a[0] > 5 || a[1] > -1.2 || a[1] < -15 || a[2] < Z0 - 4) return a; let z = a[2] - Z0 - TIRA; let d = manoF(a[0], a[1], z) - 0.01; if (d >= 0) return a; for (let i = 0; i < 60 && d < 0; i += 1) { z -= Math.max(0.01, -d * 0.6); d = manoF(a[0], a[1], z) - 0.01; } return [a[0], a[1], z + Z0 + TIRA]; };
    defNuca((p0, n) => { const p = cede(p0); const a = mueve(p, M, n); const k = paso(-17.5, -9, p[1]); if (!k || (!cab && !gir && !lad)) return a; q.set(...a).applyMatrix4(mat); return [mez(a[0], q.x, k), mez(a[1], q.y, k), mez(a[2], q.z, k)]; });
    const estira = (p) => { const lz = p[2] - Z0; if (lz < -0.6) return p; const k = paso(0.42, 0.04, pabellonF(p[0], p[1], lz)) * paso(-0.35, 0.12, lz); return k ? [p[0], p[1] - baja(p[1]) * edad * k, p[2]] : p; };
    defOreja((p) => estira(p)); const pq = G.oreja.attributes.position.array; otraGeo.attributes.position.array.set(pq); otraGeo.attributes.normal.array.set(G.oreja.attributes.normal.array); otraGeo.attributes.position.needsUpdate = true; otraGeo.attributes.normal.needsUpdate = true;
    if (conMano) defOreja((p) => {
      const a = estira(p); const lz = p[2] - Z0; const k = paso(0.42, 0.04, pabellonF(p[0], p[1], lz)) * paso(-0.35, 0.12, lz); if (a[1] > -0.7 || !k) return cede(a);
      const e = 0.03; let [x, y, z] = [a[0], a[1], lz + TIRA * k * paso(-1.3, -2.7, a[1]) - TIRA]; if (a[1] > -1.5 ) return [x, y, z + Z0 + TIRA]; if (k < 0.35) return x > -0.3 ? cede([x, y, z + Z0 + TIRA]) : [x, y, z + Z0 + TIRA];
      { const rx = x + 0.12; const ry = y + 3.0; const rho = Math.hypot(rx, ry) || 1; const anillo = Math.exp(-(((rho - 1.2) / 0.36) ** 2)) * paso(-1.7, -2.4, y); const centro = 0.795; z += (z - centro) * 0.75 * anillo; x += (rx / rho) * 0.2 * anillo; y += (ry / rho) * 0.2 * anillo; } // lo que sale de entre las yemas se abomba
      for (let i = 0; i < 5; i += 1) { const d = manoF(x, y, z) - 0.004; if (d >= 0) break; let nx = manoF(x + e, y, z) - manoF(x - e, y, z); let ny = manoF(x, y + e, z) - manoF(x, y - e, z); let nz = manoF(x, y, z + e) - manoF(x, y, z - e); const l = Math.hypot(nx, ny, nz) || 1; x -= (d * nx) / l; y -= (d * ny) / l; z -= (d * nz) / l; } return [x, y, z + Z0 + TIRA];
    });
    const manoEn = conMano ? (x, y, z) => (x < -7 || x > 6 || y > 0 || y < -17 || z < Z0 - 4.5 ? 9 : manoF(x, y, z - Z0 - TIRA)) : null; contacto(G.nuca, manoEn, 1.9); contacto(G.oreja, manoEn); if (conMano) contacto(G.mano, (x, y, z) => (y > -9 ? cabezaF(x, y, z + Z0 + TIRA) + 0.35 : 9), 0.8);
    if (pelitos) { dentro.remove(pelitos); pelitos.geometry.dispose(); } saco.pon(M);
    const cierre = (h) => { // cada pestaña gira con su párpado; con el ojo cerrado las de arriba caen y las de abajo se esconden
      const a = mueve(h.ancla, M); const f = Math.sqrt(1 - h.u * h.u); const abre = paso(0, 0.22, bordeArriba(h.u) - bordeAbajo(h.u) + (M.parpado - M.parpadoAbajo) * f); const e0 = Math.atan2(h.ancla[1] - OJO[1], OJO[0] - h.ancla[0]); const e1 = Math.atan2(a[1] - OJO[1], OJO[0] - a[0]) - (h.abajo ? 0 : 0.75 * (1 - abre));
      const c = h.c.map((p) => { const dx = p[0] - h.ancla[0]; const dy = p[1] - h.ancla[1]; const r = -dx * Math.cos(e0) + dy * Math.sin(e0); const t = dx * Math.sin(e0) + dy * Math.cos(e0); return [a[0] - r * Math.cos(e1) + t * Math.sin(e1), a[1] + r * Math.sin(e1) + t * Math.cos(e1), p[2] + a[2] - h.ancla[2]]; }); return { ...h, c, r: h.abajo ? h.r * abre : h.r };
    }; pelitos = con(cintas([...Hc.map((h) => ({ ...h, c: h.c.map((p) => mueve(p, M)) })), ...Hp.map(cierre)]), mpelo); dentro.add(pelitos); if (vello) { dentro.remove(vello); vello.geometry.dispose(); } vello = new THREE.Mesh(cintas(Hv.flatMap((f) => f())), mpelo); vello.receiveShadow = true; vello.frustumCulled = false; dentro.add(vello);
    const j = giroMandibula(M); quijada.position.set(j.eje[0], j.eje[1] - 0.2 * M.redonda - 0.08 * M.tensa, 0); quijada.rotation.z = j.angulo; for (const c of [abajo]) c.position.set(-j.eje[0], -j.eje[1], 0); lengua.position.set(-6.05 + 0.5 * M.tensa - j.eje[0], -5.4 - 0.2 * M.tensa - j.eje[1], 0); for (const [o] of miradas) { o.rotation.set(0, M.mira[0], -M.mira[1]); o.children[0].children[1].visible = M.parpado - M.parpadoAbajo > -0.4; } // ojo cerrado: sin reflejo entre las pestañas
  };
  /** Largo real de la oreja, de punta a punta, en cm. */
  g.medidaOreja = () => { let a = -9; let b = 9; const p = G.oreja.attributes.position.array; const q = G.oreja.attributes.base.array; for (let i = 0; i < p.length; i += 3) { if (q[i + 2] < Z0 + 0.6 || pabellonF(q[i], q[i + 1], q[i + 2] - Z0) > 0.08) continue; a = Math.max(a, p[i + 1]); b = Math.min(b, p[i + 1]); } return a - b; };
  g.pon(); return g;
}
