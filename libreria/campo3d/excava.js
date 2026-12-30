// Obras en el campo: trozos del terreno, con sus mismos surcos y su misma tierra, que la retroexcavadora abre, raspa y amontona.
// Cada obra es una zanja (brazo trasero) o una franja raspada (cucharón delantero). Las que se tocan comparten suelo («parche»), así una zanja puede seguir a otra.
import * as THREE from 'three';
import { crearTrabajo, crearTrabajoRaspado, formaRaspado, formaZanja } from '../piezas3d/excavacion.js';
import { apoyar } from '../piezas3d/rodar.js';
import { crearAzar } from '../piezas3d/naturaleza/comun.js';
import { TIERRAS, materialAgua, materialCorte, materialPiedra, materialSuelo } from './materiales.js';
import { crearRodadas } from './huellas.js';
import { formaPiedra } from './piedras.js';
import { mez, suave } from './plano.js';

/** Altura del agua entre los surcos de una parcela regada, y su aspecto. */
export const NIVEL_SURCO = -0.052;
export const aguaDeSurco = (huecos = [], cae = false) => materialAgua({ corriente: 0.16, turbidez: 0.85, color: '#3a2e1d', turbia: '#4d3b24', onda: 0.2, huecos, cae });

/** Dónde queda la máquina y qué rectángulo del terreno se recorta. x cae siempre en el fondo de surco más cercano si trabaja a lo largo de ellos. */
export function medirExcavacion({ tipo = 'zanja', x = 3.2, z = 0, rumbo = Math.PI / 2, zanja, monton, lado = 1, largo, hondo, agua = null } = {}, M) {
  if (!['zanja', 'raspado'].includes(tipo)) throw new Error(`[campo3d] Obra de tipo «${tipo}» no existe: zanja, raspado`);
  const alLargo = Math.abs(Math.sin(rumbo)) > 0.98; const ini = x > M.xCam ? M.x1 : M.x0; const cx = alLargo ? ini + (Math.round((x - ini) / 0.8 - 0.5) + 0.5) * 0.8 : x; const forma = tipo === 'zanja' ? formaZanja({ zanja, monton, lado }) : formaRaspado({ largo, hondo, monton }); const [c, s] = [Math.cos(rumbo), Math.sin(rumbo)];
  const alMundo = (a, b) => [cx + a * c + b * s, z - a * s + b * c]; const aLocal = (X, Z) => { const p = X - cx; const q = Z - z; return [p * c - q * s, p * s + q * c]; };
  const [a0, b0, a1, b1] = forma.caja; const esq = [[a0, b0], [a0, b1], [a1, b0], [a1, b1]].map((p) => alMundo(...p)); const xs = esq.map((p) => p[0]); const zs = esq.map((p) => p[1]);
  /** Donde no debe haber plantas: lo que se abre, el montón y el sitio de la máquina. */
  const Q = forma.monton; const estorba = tipo === 'zanja' ? (a, b) => (a > forma.zanja.x[0] - 0.4 && a < forma.zanja.x[1] + 0.4 && Math.abs(b) < forma.zanja.ancho / 2 + 0.35) || (a > -3.7 && a < 4.4 && Math.abs(b) < 1.65) : (a, b) => a > -4.4 && a < Q.en[0] && Math.abs(b) < 1.65;
  const ocupa = (X, Z) => { const [a, b] = aLocal(X, Z); return estorba(a, b) || Math.hypot(a - Q.en[0], b - Q.en[1]) < Q.radio + 0.25; };
  return { tipo, x: cx, z, rumbo, lado, agua, forma, alMundo, aLocal, ocupa, x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) };
}

export const seTocan = (a, b, aire = 0) => a.x0 < b.x1 + aire && b.x0 < a.x1 + aire && a.z0 < b.z1 + aire && b.z0 < a.z1 + aire;
/** Junta las obras cuyos rectángulos se tocan. Devuelve [{ x0, x1, z0, z1, obras }]. */
export function agrupar(obras) {
  let l = obras.map((o) => ({ x0: o.x0, x1: o.x1, z0: o.z0, z1: o.z1, obras: [o] }));
  for (let sigue = true; sigue;) { sigue = false; for (let i = 0; i < l.length && !sigue; i += 1) for (let j = i + 1; j < l.length && !sigue; j += 1) if (seTocan(l[i], l[j], 0.2)) { const [a, b] = [l[i], l[j]]; l = [...l.filter((q) => q !== a && q !== b), { x0: Math.min(a.x0, b.x0), x1: Math.max(a.x1, b.x1), z0: Math.min(a.z0, b.z0), z1: Math.max(a.z1, b.z1), obras: [...a.obras, ...b.obras] }]; sigue = true; } }
  return l;
}

/** Un trozo de suelo con una o varias obras. `campo`: { altura(x, z), avisar() }, el suelo de hoy en cualquier sitio y qué hacer cuando cambia. */
export function crearParche({ x0, x1, z0, z1, obras }, plano, campo, { tierra, verdor, semilla }) {
  const paso = 0.05; const nx = Math.ceil((x1 - x0) / paso); const nz = Math.ceil((z1 - z0) / paso); const L = nx + 3; const ex = (x1 - x0) / nx; const ez = (z1 - z0) / nz; const nv = (nx + 1) * (nz + 1); const grupo = new THREE.Group(); grupo.name = 'excava';
  // Se guarda cada punto con un borde de más, para medir la pendiente igual que el terreno y que no se note la unión.
  const D = []; for (let j = 0; j < nz + 3; j += 1) for (let i = 0; i < L; i += 1) { const x = x0 + (i - 1) * ex; const z = z0 + (j - 1) * ez; const o = plano.punto(x, z, {}); const lomo = o.amp ? plano.lomo(o) : 0; const q = []; obras.forEach((E, n) => { const [a, b] = E.aLocal(x, z); const [a0, b0, a1, b1] = E.forma.caja; if (a > a0 && a < a1 && b > b0 && b < b1) q.push([n, E.forma.medir(a, b)]); }); D.push({ x, z, o, lomo, q, boca: o.agua ? Math.min(1, Math.max(0, (NIVEL_SURCO - o.h - lomo) / 0.04)) : 0 }); }
  const P = new Float32Array(nv * 3); const N = new Float32Array(nv * 3); const A = new Float32Array(nv * 4); const B = new Float32Array(nv * 4); const C = new Float32Array(nv * 3); const H = new Float32Array(nv); const I = []; for (let j = 0; j < nz; j += 1) for (let i = 0; i < nx; i += 1) { const a = j * (nx + 1) + i; const b = a + 1; const c = a + nx + 1; const d = c + 1; if ((i + j) % 2) I.push(a, c, b, b, c, d); else I.push(a, c, d, a, d, b); }
  const g = new THREE.BufferGeometry(); g.setIndex(I); for (const [n, d, k] of [['position', P, 3], ['normal', N, 3], ['aSuelo', A, 4], ['aSurco', B, 4], ['aExtra', C, 3], ['aProf', H, 1]]) g.setAttribute(n, new THREE.BufferAttribute(d, k));
  const mPared = materialCorte({ tierra, desde: 0.07 }); const suelo = new THREE.Mesh(g, materialSuelo({ tierra, verdor })); const paredes = new THREE.Mesh(g, mPared); suelo.castShadow = suelo.receiveShadow = paredes.receiveShadow = true; suelo.frustumCulled = paredes.frustumCulled = false; paredes.renderOrder = 1; grupo.add(suelo, paredes);

  // Agua: la de los surcos que quedan en este trozo y la que entra en las zanjas. Es una sola lámina; donde no hay agua no se ve.
  let mAgua = null; const PA = new Float32Array(nv * 3); const HA = new Float32Array(nv); const CA = new Float32Array(nv); const gA = new THREE.BufferGeometry();
  if (obras.some((E) => E.agua !== null) || D.some((d) => d.o.agua && d.o.parcela)) {
    mAgua = aguaDeSurco([], true); mAgua.side = THREE.DoubleSide; const NA = new Float32Array(nv * 3); const F = new Float32Array(nv * 2); const R = new Float32Array(nv * 2); const M = plano.medidas;
    for (let j = 0; j <= nz; j += 1) for (let i = 0; i <= nx; i += 1) { const v = j * (nx + 1) + i; const { x, z, o } = D[(j + 1) * L + i + 1]; const ini = x > M.xCam ? M.x1 : M.x0; const k = Math.round(z / M.fila); NA[v * 3 + 1] = 1; F[v * 2] = z - k * M.fila + M.lP / 2 - 1.2; F[v * 2 + 1] = x - (ini + (Math.floor((x - ini) / o.paso) + 0.5) * o.paso); R[v * 2 + 1] = -1; } // igual que las cintas de los surcos, para que la onda siga de largo
    gA.setIndex(I); for (const [n, d, k] of [['position', PA, 3], ['normal', NA, 3], ['aHondo', HA, 1], ['aCae', CA, 1], ['aFlujo', F, 2], ['aRumbo', R, 2]]) gA.setAttribute(n, new THREE.BufferAttribute(d, k));
    const m = new THREE.Mesh(gA, mAgua); m.receiveShadow = true; m.renderOrder = 2; m.frustumCulled = false; grupo.add(m);
  }

  // Terrones: van montados en la superficie; bajan con la zanja y suben con el montón. Los del montón brotan con él.
  const r = crearAzar(semilla * 131 + 9); const T = []; const total = Math.round((x1 - x0) * (z1 - z0) * 34); for (let k = 0; k < total; k += 1) { const x = mez(x0 + 0.05, x1 - 0.05, r()); const z = mez(z0 + 0.05, z1 - 0.05, r()); const o = plano.punto(x, z, {}); if (o.parcela && o.amp > 0.02 && !o.agua) T.push({ x, z, r: r() ** 4 * 0.032 + 0.007, de: -1 }); }
  obras.forEach((E, n) => { const Q = E.forma.monton; for (let k = 0; k < 900; k += 1) { const a = r() * 6.2832; const d = Math.sqrt(r()) * Q.radio * 1.12; const [x, z] = E.alMundo(Q.en[0] + Math.cos(a) * d, Q.en[1] + Math.sin(a) * d); T.push({ x, z, r: r() ** 3 * 0.06 + 0.010, de: n, d: d / Q.radio }); } });
  const mat = materialPiedra({ tierra }); const formas = Array.from({ length: 6 }, (_, f) => { const l = T.filter((_, i) => i % 6 === f); const m = new THREE.InstancedMesh(formaPiedra('terron', semilla * 10 + f + 3, 2), mat, l.length); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; grupo.add(m); return { m, l: l.map((t) => ({ ...t, giro: new THREE.Quaternion().setFromEuler(new THREE.Euler((r() - 0.5) * 0.8, r() * 6.283, (r() - 0.5) * 0.8)) })) }; });
  const enRejilla = (V, k, x, z) => { const u = (x - x0) / ex; const v = (z - z0) / ez; const i = Math.min(nx - 1, Math.max(0, Math.floor(u))); const j = Math.min(nz - 1, Math.max(0, Math.floor(v))); const p = u - i; const q = v - j; const a = (j * (nx + 1) + i) * k + (k === 3 ? 1 : 0); const b = a + (nx + 1) * k; return mez(mez(V[a], V[a + k], p), mez(V[b], V[b + k], p), q); };
  const dentro = (x, z) => x > x0 && x < x1 && z > z0 && z < z1; const altura = (x, z) => enRejilla(P, 3, x, z);

  /** Estado de cada obra: lo que recibe su `cambio`, cuánto lleva cavado (0–1) y cuánta agua tiene (0–1). */
  const estados = obras.map((E) => ({ c: E.tipo === 'zanja' ? [0, 0] : [0, 1, null, 0], cava: 0, monton: 0, agua: 0, clave: '' }));
  const Y = new Float32Array(D.length); const S = new Float32Array(D.length); const U = new Float32Array(D.length); const Z = new Float32Array(D.length); const nivel = new Float32Array(D.length); const Vieja = new Float32Array(nv); const M4 = new THREE.Matrix4(); const p = new THREE.Vector3(); const s = new THREE.Vector3(); let hecho = false;
  const rehacer = () => {
    for (let i = 0; i < D.length; i += 1) {
      const { o, q, boca } = D[i]; let quita = 0; let suma = 0; let alisa = 0; let abre = 0; let y = -9; let tapa = 0;
      for (const [n, medida] of q) {
        const e = estados[n]; const c = obras[n].forma.cambio(medida, ...e.c); let mas = c.suma; if (boca > 0) mas -= c.labio * boca; // el agua se lleva la tierra floja de la boca del surco
        if (q.length > 1) for (const [k, otra] of q) if (k !== n) mas *= 1 - suave(0.02, 0.15, obras[k].forma.cambio(otra, ...estados[k].c).quita); // lo que otra obra abre no guarda el montón de esta
        quita = Math.max(quita, c.quita); suma = Math.max(suma, mas); if (c.alisa) alisa = Math.max(alisa, c.alisa);
        if (obras[n].tipo === 'zanja') { if (c.quita > abre) { abre = c.quita; const fondo = -obras[n].forma.zanja.hondo * e.cava; y = e.agua > 0.001 ? mez(fondo, Math.max(fondo, NIVEL_SURCO), e.agua) : -9; } tapa = Math.max(tapa, c.quita, mas); }
      }
      Y[i] = o.h - quita + suma; U[i] = quita; S[i] = Math.max(suave(0.01, 0.10, Math.max(quita, suma * 1.4)), alisa); Z[i] = abre; nivel[i] = y; if (i >= L && i % L > 0 && i % L <= nx + 1) { const j = Math.floor(i / L) - 1; if (j <= nz) Vieja[j * (nx + 1) + (i % L) - 1] = tapa; }
    }
    for (let j = 0; j <= nz; j += 1) for (let i = 0; i <= nx; i += 1) {
      const c = (j + 1) * L + i + 1; const v = j * (nx + 1) + i; const { x, z, o, lomo, boca } = D[c]; const k = S[c]; const queda = 1 - k; P[v * 3] = x; P[v * 3 + 1] = Y[c] + lomo * queda; P[v * 3 + 2] = z; const a = (Y[c - 1] - Y[c + 1]) / (2 * ex); const b = (Y[c - L] - Y[c + L]) / (2 * ez); const l = Math.hypot(a, 1, b); N[v * 3] = a / l; N[v * 3 + 1] = 1 / l; N[v * 3 + 2] = b / l;
      A[v * 4] = mez(o.tierra, 1, k); A[v * 4 + 1] = o.grava * queda; A[v * 4 + 2] = o.camino * queda; A[v * 4 + 3] = o.concreto * queda; B[v * 4] = o.fase; B[v * 4 + 1] = o.amp * queda; B[v * 4 + 2] = mez(o.moja, Math.max(o.moja, 0.5), k); B[v * 4 + 3] = o.planta * queda; C[v * 3] = o.grieta * queda; C[v * 3 + 1] = o.tono; C[v * 3 + 2] = o.paso; H[v] = U[c];
      if (mAgua) {
        const y = P[v * 3 + 1]; const zanja = suave(0.03, 0.12, Z[c]); const surco = o.agua && o.parcela ? NIVEL_SURCO : -9; let w = zanja > 0 ? Math.max(nivel[c], zanja < 1 ? surco : -9) : surco; let hondo = w - y; CA[v] = 0;
        if (boca > 0 && Z[c] > 0.02 && nivel[c] > -8 && y > nivel[c]) { w = Math.min(NIVEL_SURCO, y + 0.022); hondo = 0.11 * boca; CA[v] = boca * suave(0.05, 0.20, Z[c]); } // cae por la boca del surco
        PA[v * 3] = x; PA[v * 3 + 1] = hondo > -0.3 ? w : y - 0.3; PA[v * 3 + 2] = z; HA[v] = Math.max(-0.3, hondo);
      }
    }
    for (const n of Object.keys(g.attributes)) g.attributes[n].needsUpdate = true; if (mAgua) { gA.attributes.position.needsUpdate = gA.attributes.aHondo.needsUpdate = gA.attributes.aCae.needsUpdate = true; } mPared.userData.u.uRiego.value = estados.some((e) => e.agua > 0.001) ? 1 : 0;
    for (const { m, l } of formas) { l.forEach((t, i) => { const y = altura(t.x, t.z); const monton = t.de < 0 ? 0 : estados[t.de].monton; const kk = Math.max(0, monton) ** 0.45; const sale = t.de < 0 ? 1 : monton > 0 ? suave(0, 0.12, 0.35 + 0.65 * kk - t.d + 0.05) : 0; m.setMatrixAt(i, M4.compose(p.set(t.x, y + t.r * 0.2, t.z), t.giro, s.setScalar(Math.max(1e-5, t.r * sale)))); }); m.instanceMatrix.needsUpdate = true; }
    hecho = true; campo.avisar();
  };
  const fijar = (n, c, cava, monton, agua) => { const e = estados[n]; const clave = [...c, cava, agua].join('|'); if (hecho && clave === e.clave) return; Object.assign(e, { c, cava, monton, agua, clave }); rehacer(); };
  const [seca, mojada] = TIERRAS[tierra]; const color = `#${new THREE.Color(seca).lerp(new THREE.Color(mojada), 0.55).getHexString()}`;

  const apis = obras.map((E, n) => {
    const F = E.forma; const conAgua = E.agua !== null || D.some((d) => d.o.agua && d.o.parcela && d.q.some(([k, q]) => k === n && q.dentro > 0.5)); let pide = null; const comun = { grupo, tipo: E.tipo, color, lugar: { x: E.x, z: E.z, rumbo: E.rumbo }, monton: F.monton, alMundo: E.alMundo, conAgua };
    if (E.tipo === 'zanja') {
      const agua = (cava, de) => (conAgua ? Math.min(1, Math.max(0, pide ?? E.agua ?? de)) * Math.min(1, cava * 6) : 0);
      const aplicar = (hoyo, monton, pasada = null) => { const cava = pasada ? mez(pasada[0], pasada[1], pasada[2]) : hoyo; fijar(n, [hoyo, monton, pasada], cava, monton, agua(cava, 0.4 * cava)); };
      const W = crearTrabajo({ forma: F, aplicar, alturaMundo: campo.altura }, mat); grupo.add(W.malla);
      const api = { ...comun, zanja: F.zanja,
        /** Solo el suelo: 0 intacto · 1 zanja y montón terminados. agua 0–1: cuánto se llenó (en parcela regada, llena si no se dice). */
        poner({ avance = 0, agua: k = null } = {}) { pide = k; W.nada(); fijar(n, [avance, avance, null], avance, avance, agua(avance, avance)); return api; }, trabajo(m, ciclo, { agua: k = null, ...o } = {}) { pide = k; return W.trabajo(m, ciclo, o); } }; return api;
    }
    const via = (m) => { const [x, z] = E.alMundo(m, 0); return { x, z, rumbo: E.rumbo }; }; let rodadas = null; const con = (m) => { if (!rodadas) { rodadas = crearRodadas({ ruedas: m.ruedas, largo: F.vacia, en: via, atras: 0, plano, campo, tierra, verdor }); grupo.add(rodadas.grupo); } return rodadas; }; let maquina = null;
    const W = crearTrabajoRaspado({ forma: F, aplicar: (...c) => fijar(n, c, 0, c[3], 0), alturaMundo: campo.altura, enFranja: E.alMundo, marcar: (...k) => con(maquina).tramo(...k), colocar: (m, a) => asentar(campo.altura, m, via(a)) }, mat); grupo.add(W.malla);
    const api = { ...comun, franja: F.franja, avanza: F.vacia,
      /** Solo el suelo: 0 intacto · 1 franja raspada y montón terminados. */
      poner({ avance = 0 } = {}) { W.nada(); fijar(n, [avance, 1, null, avance], 0, avance, 0); rodadas?.tramo(avance >= 1 ? F.vacia : 0, 1e6, 0); return api; }, trabajo(m, ciclo, o) { maquina = m; return W.trabajo(m, ciclo, o); } }; return api;
  });
  const api = { grupo, altura, dentro, apis, agua: mAgua, /** Metros que una zanja o su montón cambiaron este punto: ahí no quedan huellas. */ tapado: (x, z) => enRejilla(Vieja, 1, x, z) };
  return api;
}

/** Asienta una máquina con ruedas, quieta: altura, cabeceo y ladeo salen de lo que pisa cada rueda, y los apoyos buscan el suelo. */
export function asentar(altura, maquina, { x = 0, z = 0, rumbo = 0, hunde = 0.035 } = {}) {
  const [c, s] = [Math.cos(rumbo), Math.sin(rumbo)]; const { P: [y, sube, ladea] } = apoyar(altura, maquina, { x, z, rumbo }, { hunde });
  maquina.enTerreno?.((a, b) => altura(x + a * c + b * s, z - a * s + b * c) - (y - hunde + sube * a + ladea * b)); return maquina;
}
