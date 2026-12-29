// Ciudad por manzanas: se construye y se dibuja solo lo que sale en cámara (y lo que da sombra dentro del cuadro).
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Lote, sorteo } from './lote.js';
import { crearMateriales } from './materiales.js';
import { COLORES, edificio, rascacielos, puente } from './construcciones.js';
import { FRENTE, barrio } from './barrio.js';

const PASO = 62, ACERA = 50, SOLAR = 44, ORILLA = 13; // metros: de calle a calle, manzana con acera, zona construida y malecón
const CERCA = 95, MEDIO = 420; // hasta dónde llega cada capa de detalle
/** Copa con bultos de follaje, no una bola lisa. */
function hacerCopa() {
  const g = mergeVertices(new THREE.IcosahedronGeometry(1, 3).deleteAttribute('normal').deleteAttribute('uv')), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 1) { v.fromBufferAttribute(p, i); v.multiplyScalar(1 + 0.09 * Math.sin(v.x * 7 + v.y * 4) * Math.sin(v.y * 8 + 1) + 0.07 * Math.sin(v.z * 9 + v.x * 6) + 0.05 * Math.sin(v.y * 15 + v.z * 13)); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
}
const cil = new THREE.CylinderGeometry(1, 1, 1, 10).translate(0, 0.5, 0), copa = hacerCopa();
const pon = (x, y, z, sx, sy = sx, sz = sx, g = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(g, g * 2, 0)), new THREE.Vector3(sx, sy, sz));

const NADA = { geo() {} }; // gasta el mismo sorteo sin dibujar: lo demás de la manzana no cambia
function arbol(L, x, z, az, e = 1) {
  const h = az.entre(2.2, 3) * e; L.geo(1, 'liso', cil, pon(x, 0, z, 0.16 * e, h + 1, 0.16 * e), '#5d4636'); const c = az.de(['#7d9a5c', '#8aa564', '#6f8f58', '#97a866']);
  for (let i = 0; i < 5; i += 1) { const a = i * 1.257 + az(), r = i ? 0.95 * e : 0; L.geo(1, 'hoja', copa, pon(x + Math.cos(a) * r, h + (i ? 0.7 + az() * 0.9 : 2.1) * e, z + Math.sin(a) * r, az.entre(1.15, 1.5) * e, az.entre(1.05, 1.4) * e, az.entre(1.15, 1.5) * e, az() * 3), i ? c : '#a3b878'); }
}
function farola(L, x, z, giro) {
  L.en(x, 0.16, z, giro, () => { L.caja(1, 'metal', 0, 0, 0, 0.3, 0.6, 0.3, '#2f3437'); L.caja(1, 'metal', 0, 0.6, 0, 0.13, 6, 0.13, '#2f3437'); L.viga(1, 'metal', [0, 6.5, 0], [0, 6.8, 2], 0.1, '#2f3437'); L.caja(1, 'metal', 0, 6.76, 2.1, 0.34, 0.14, 0.9, '#2f3437'); L.caja(1, 'foco', 0, 6.7, 2.1, 0.26, 0.07, 0.75, '#fff2d8', true); L.cuad(1, 'charco', [-5.5, 0, 8], [5.5, 0, 8], [5.5, 0, -3.5], [-5.5, 0, -3.5], '#ffffff'); });
}
/** Auto estacionado; el frente mira a +x. */
export function auto(L, x, z, giro, color) {
  const tira = (mat, pts, w, c) => { const n = pts.length; for (let i = 0; i < n - 1; i += 1) { const [a, b] = pts[i], [d, e] = pts[i + 1]; L.cuad(1, mat, [a, b, w], [d, e, w], [d, e, -w], [a, b, -w], c); } };
  L.en(x, 0, z, giro, () => {
    const lado = (mat, q, w, c) => { L.cuad(1, mat, ...q.map(([a, b]) => [a, b, w]), c); L.cuad(1, mat, ...q.map(([a, b]) => [a, b, -w]).reverse(), c); };
    tira('pintado', [[-2.15, 0.35], [-2.2, 0.85], [-2.1, 1.0], [2.0, 0.94], [2.2, 0.7], [2.18, 0.35]], 0.9, color); lado('pintado', [[-2.15, 0.35], [2.18, 0.35], [2.2, 0.7], [-2.2, 0.85]], 0.9, color); lado('pintado', [[-2.2, 0.85], [2.2, 0.7], [2.0, 0.94], [-2.1, 1.0]], 0.9, color);
    tira('metal', [[-1.75, 1.0], [-1.25, 1.47]], 0.78, '#1d262d'); tira('pintado', [[-1.25, 1.47], [0.35, 1.47]], 0.74, color); tira('metal', [[0.35, 1.47], [1.1, 0.97]], 0.78, '#1d262d'); lado('metal', [[-1.75, 1.0], [1.1, 0.97], [0.35, 1.47], [-1.25, 1.47]], 0.76, '#1d262d');
    for (const a of [-1.35, 1.38]) for (const s of [-1, 1]) L.geo(1, 'liso', cil, new THREE.Matrix4().makeRotationX(Math.PI / 2).multiply(pon(0, 0, 0, 0.33, 0.24, 0.33)).setPosition(a, 0.33, s * 0.82 - 0.12), '#17181a');
    for (const s of [-1, 1]) { L.caja(1, 'liso', 2.16, 0.62, s * 0.62, 0.1, 0.15, 0.34, '#fbf7e8'); L.caja(1, 'liso', -2.17, 0.7, s * 0.62, 0.1, 0.14, 0.34, '#a3231c'); }
  });
}

function parque(L, az) {
  L.caja(0, 'liso', 0, 0.16, 0, SOLAR, 0.1, SOLAR, '#7f9c52'); for (const g of [0.785, -0.785]) L.en(0, 0, 0, g, () => L.caja(0, 'liso', 0, 0.17, 0, 58, 0.11 + (g > 0 ? 0.01 : 0), 3, '#d8c9a6'));
  L.geo(0, 'liso', cil, pon(0, 0.16, 0, 7, 0.16, 7), '#d8c9a6'); L.geo(0, 'liso', cil, pon(0, 0.2, 0, 3.4, 0.7, 3.4), '#c9c2b4'); L.geo(1, 'agua', cil, pon(0, 0.3, 0, 3, 0.64, 3), '#4f8fa0'); L.geo(1, 'liso', cil, pon(0, 0.3, 0, 0.5, 2.2, 0.5), '#c9c2b4'); L.geo(1, 'liso', cil, pon(0, 2.3, 0, 1.2, 0.2, 1.2), '#c9c2b4');
  for (let i = 0; i < 26; i += 1) { const x = az.entre(-20, 20), z = az.entre(-20, 20); if (Math.hypot(x, z) > 9 && Math.abs(Math.abs(x) - Math.abs(z)) > 3.4) arbol(L, x, z, az, az.entre(1, 1.5)); }
}

/** Hilera de edificios pegados, de esquina a esquina, con el frente a +z. */
function hilera(L, az, alto) {
  const anchos = []; let queda = SOLAR; while (queda > 0) { const w = queda < 20 ? queda : az.entero(10, 14); if (queda - w < 9 && queda !== w) { anchos.push(queda / 2, queda / 2); break; } anchos.push(w); queda -= w; }
  let x = -SOLAR / 2; const n = anchos.length; let previo = -1;
  anchos.forEach((w, i) => { let p = Math.max(2, Math.round(alto * az.entre(0.65, 1.3))); if (p === previo) p += 1; previo = p; const estilo = p > 9 ? az.de(['oficinas', 'piedra', 'oficinas']) : az.de(['ladrillo', 'estuco', 'ladrillo', 'estuco', 'piedra']);
    L.en(x + w / 2, 0.16, 12.5, 0, () => edificio(L, { ancho: w, fondo: 19 - (i && i < n - 1 ? az.entre(0, 0.6) : 0), plantas: p, estilo, techo: az() < 0.6 ? 'cornisa' : 'plano', lados: [1, i === n - 1, 1, !i], semilla: az.entero(1, 1e6) })); x += w; });
}

/**
 * manzanas: [a lo ancho (par), a lo largo (par)] · rio: parte la ciudad en dos y pone puentes · anchoRio en metros
 * libre: [[x0, z0, x1, z1], …] tramos de calle o de acera sin autos ni árboles, para poner ahí carros, personas y animales
 * casas: true convierte una manzana en barrio de casas con jardín y deja un solar para `crearCasa` (`ciudad.solar`); o [[columna, fila], …] para elegir cuáles
 * centro: 0 (barrio bajo) a 1 (muchos rascacielos) · alrededores: anillos de manzanas sencillas para que no se vea el final
 */
export function crearCiudad({ manzanas = [6, 6], rio = true, anchoRio = 120, centro = 0.6, alrededores = 9, tipoPuente = 'colgante', semilla = 1, realce = true, libre = [], casas = false } = {}) {
  const [nx, nz] = manzanas.map((n) => Math.max(2, Math.round(n / 2) * 2)), { M, luces, agua } = crearMateriales({ realce }), grupo = new THREE.Group(); grupo.name = 'ciudad';
  const mitadRio = rio ? anchoRio / 2 + ORILLA : 0, xDe = (i) => { const s = i < 0 ? -1 : 1, k = i < 0 ? -i - 1 : i; return s * (mitadRio + (k + 0.5) * PASO); };
  const orden = Object.values(M); // se pinta siempre en el mismo orden, se haya visto antes lo que se haya visto
  const bajas = casas === true ? [[nx / 2 - 1, 0]] : casas || []; // manzanas de casas
  const zonas = [], foco = [xDe(nx > 3 ? 1 : 0), 0]; // el centro alto queda junto al río, a la derecha
  /** Una zona guarda cómo hacerse; sus mallas nacen la primera vez que hacen falta. */
  const zona = (nombre, caja, tope, hacer) => { const g = new THREE.Group(); g.name = nombre; g.visible = false; grupo.add(g); const z = { n: zonas.length, nombre, caja, tope, hacer, g, capas: [null, null, null], nivel: null }; zonas.push(z); return z; };
  const mostrar = (z, nivel) => {
    const n = Math.min(nivel, z.tope), falta = z.capas.indexOf(null); let L = null; if (falta >= 0 && falta <= n) { L = new Lote(falta, n); z.hacer(L); }
    for (let c = 0; c < 3; c += 1) { if (c <= n && !z.capas[c]) { const k = z.capas[c] = new THREE.Group(); k.matrixAutoUpdate = false; const m = L.mallas(c, M); m.forEach((o) => { o.renderOrder = -1e6 + orden.indexOf(o.material) * 3000 + z.n * 3 + c; }); if (m.length) k.add(...m); z.g.add(k); } if (z.capas[c]) z.capas[c].visible = c <= n; }
  };

  const mx = nx / 2 + alrededores, mz = nz / 2 + alrededores;
  for (let i = -mx; i < mx; i += 1) for (let j = -mz; j < mz; j += 1) {
    const dentro = i >= -nx / 2 && i < nx / 2 && j >= -nz / 2 && j < nz / 2, cx = xDe(i), cz = (j + 0.5) * PASO, az = sorteo(semilla * 7919 + (i + 50) * 131 + (j + 50)), d = Math.hypot(cx - foco[0], cz - foco[1]) / PASO;
    const altura = Math.exp(-((d / (1.1 + centro * 1.6)) ** 2)) * centro, casitas = bajas.findIndex(([a, b]) => a === i && b === j), torre = az() < altura * 1.5 - 0.12 && casitas < 0, verde = !torre && dentro && az() < 0.09, plantas = 3.4 + altura * 13 + az() * 1.6, pisos = Math.round(26 + altura * 46 * az.entre(0.7, 1.15)), tipo = az.de(['escalonado', 'cristal', 'redondo', 'cristal', 'escalonado']);
    const techo = torre ? pisos * 3.3 + 50 : plantas * 1.3 * 3.3 + 16;
    zona(`manzana_${i}_${j}`, new THREE.Box3(new THREE.Vector3(cx - PASO / 2 - 2, -1, cz - PASO / 2 - 2), new THREE.Vector3(cx + PASO / 2 + 6, techo, cz + PASO / 2 + 6)) /* los pasos de peatones y la luz de las farolas sobresalen de la manzana */, dentro ? 2 : 1, (L) => L.en(cx, 0, cz, 0, () => {
      const az = sorteo(semilla * 104729 + (i + 50) * 977 + (j + 50) * 13); // sorteo propio y desde cero: cada capa se construye aparte y debe dar los mismos edificios
      const h = PASO / 2, a = ACERA / 2; L.cuad(0, 'asfalto', [-h, 0, h], [h, 0, h], [h, 0, -h], [-h, 0, -h], '#6a6b6b'); L.caja(0, 'liso', 0, 0, 0, ACERA, 0.16, ACERA, '#bdb6a9');
      const estorba = (u, v) => { const p = new THREE.Vector3(u, 0, v).applyMatrix4(L.m); return libre.some(([x0, z0, x1, z1]) => p.x > x0 && p.x < x1 && p.z > z0 && p.z < z1); };
      const blanco = '#ece8dc', raya = (x, z, w, l) => L.cuad(1, 'pintura', [x - w / 2, 0.02, z + l / 2], [x + w / 2, 0.02, z + l / 2], [x + w / 2, 0.02, z - l / 2], [x - w / 2, 0.02, z - l / 2], blanco);
      for (let k = -a + 7; k < a - 6; k += 4) { raya(k + 1, h, 2, 0.14); raya(h, k + 1, 0.14, 2); }
      for (const s of [-1, 1]) for (let k = 0; k < 9; k += 1) { const q = a + 1 + k * 1.25; raya(s * (a - 2.4), q, 2.8, 0.6); raya(q, s * (a - 2.4), 0.6, 2.8); }
      for (let k = 0; k < 3; k += 1) for (const g of [0, 1, 2, 3]) L.en(0, 0, 0, g * Math.PI / 2, () => {
        const x = (k - 1) * 15; farola(L, x, a - 0.6, 0); if (!torre && az() < 0.8) arbol(estorba(x + 7, a - 1.3) ? NADA : L, x + 7, a - 1.3, az, 0.85);
        for (const o of [0, 5.6]) if (az() < 0.55) { const giro = az() < 0.5 ? 0 : Math.PI, color = az.de(['#b9322b', '#e8e6e0', '#2c4a6b', '#26292c', '#c9ccce', '#d9a53a', '#4c6b57']); if (!estorba(x + o - 1, a + 1.25)) auto(L, x + o - 1, a + 1.25, giro, color); }
      });
      if (casitas >= 0) barrio(L, az, arbol, casitas ? -1 : 1); else if (torre) { L.caja(0, 'liso', 0, 0.16, 0, SOLAR, 0.06, SOLAR, '#cfc8ba'); L.en(0, 0.2, 0, az.entero(0, 1) * Math.PI / 2, () => rascacielos(L, { tipo, plantas: pisos, ancho: az.entre(27, 33), fondo: az.entre(24, 30), semilla: az.entero(1, 1e6) })); for (const x of [-19, 19]) for (const z of [-19, 19]) arbol(L, x, z, az); } else if (verde) parque(L, az); else for (const g of [0, Math.PI]) L.en(0, 0, 0, g, () => hilera(L, az, plantas));
    }));
  }
  const largoZ = mz * PASO, tinta = '#c4bdb0';
  if (rio) {
    for (let j = -mz; j < mz; j += 2) { const z0 = j * PASO, z1 = z0 + 2 * PASO, cruza = z0 <= 0 && z1 >= 0;
      zona(`rio_${j}`, new THREE.Box3(new THREE.Vector3(-mitadRio, -8, z0), new THREE.Vector3(mitadRio, 9, z1)), 1, (L) => {
        const w = anchoRio / 2, m = mitadRio; L.cuad(0, 'agua', [-w - 1, -5, z1], [w + 1, -5, z1], [w + 1, -5, z0], [-w - 1, -5, z0], '#2f6473', [-w / 15, z1 / 15, w / 15, z0 / 15]);
        for (const s of [-1, 1]) L.en(0, 0, (z0 + z1) / 2, s > 0 ? 0 : Math.PI, () => {
          L.caja(0, 'liso', w + 0.6, -8, 0, 1.2, 8.3, z1 - z0, tinta); L.caja(0, 'liso', w + 3.4, -1, 0, 5.2, 1.16, z1 - z0, '#cdc5b6'); L.cuad(0, 'asfalto', [w + 6, 0, PASO], [m, 0, PASO], [m, 0, -PASO], [w + 6, 0, -PASO], '#6a6b6b');
          for (let k = -PASO + 2; k < PASO; k += 4) { if (cruza && Math.abs((z0 + z1) / 2 + s * k) < 10.5) continue; L.caja(1, 'metal', w + 0.6, 0.3, k, 0.12, 1, 0.12, '#2f3437'); L.caja(1, 'metal', w + 0.6, 1.25, k + 2, 0.1, 0.08, 4, '#2f3437', true); L.caja(1, 'metal', w + 0.6, 0.75, k + 2, 0.05, 0.05, 4, '#2f3437', true); }
          const az = sorteo(j * 7 + s + 900); for (let k = -PASO + 8; k < PASO; k += 15.5) if (!cruza || Math.abs((z0 + z1) / 2 + s * k) > 13) { farola(L, w + 5.2, k, Math.PI / 2); arbol(L, w + 3.6, k + 7, az, 0.9); }
        });
      }); }
    const lp = anchoRio + 14, pon2 = (z, tipo) => { const a = 15, alto = anchoRio * 0.24 + 8; zona(`puente_${z}`, new THREE.Box3(new THREE.Vector3(-lp / 2 - 5, -9, z - a), new THREE.Vector3(lp / 2 + 5, tipo === 'colgante' ? alto : 8, z + a)), 2, (L) => L.en(0, 0.02, z, 0, () => puente(L, { largo: lp, ancho: 15, tipo }))); };
    pon2(0, tipoPuente); for (const s of [-1, 1]) for (let k = 3; k < mz; k += 3) pon2(s * k * PASO, 'vigas');
  }
  { // terreno que sigue hasta el horizonte
    const L = new Lote(), X = mitadRio + mx * PASO, F = 5000, W = anchoRio / 2; for (const s of [-1, 1]) L.en(0, 0, 0, s > 0 ? 0 : Math.PI, () => { L.cuad(0, 'asfalto', [X, -0.1, F], [F, -0.1, F], [F, -0.1, -F], [X, -0.1, -F], '#8d9079'); for (const [a, b] of [[F, largoZ], [-largoZ, -F]]) L.cuad(0, 'asfalto', [rio ? W : 0, -0.1, a], [X, -0.1, a], [X, -0.1, b], [rio ? W : 0, -0.1, b], '#8d9079'); if (rio) L.cuad(0, 'agua', [-W, -5, F], [W, -5, F], [W, -5, largoZ], [-W, -5, largoZ], '#2f6473', [-W / 15, F / 15, W / 15, largoZ / 15]); });
    grupo.add(...L.mallas(0, M));
  }

  const vista = new THREE.Frustum(), proy = new THREE.Matrix4(), caja = new THREE.Box3(), haciaSol = new THREE.Vector3(), corre = new THREE.Vector3(); let recorte = true, ultimo = {};
  const nivelA = (dist) => (dist < CERCA ? 2 : dist < MEDIO ? 1 : 0);
  const api = {
    grupo, materiales: M,
    /** Solar vacío del primer barrio: ciudad.solar.poner(casa) la coloca con el frente a la calle. */
    solar: bajas.length ? (() => { const x = xDe(bajas[0][0]), z = (bajas[0][1] + 0.5) * PASO + SOLAR / 2 - FRENTE; return { x, y: 0.17, z, giro: 0, poner(casa) { casa.grupo.position.set(x, 0.17 + grupo.position.y, z); casa.grupo.updateMatrixWorld(true); return casa; } }; })() : null,
    /** Fija el detalle de cada manzana para toda la toma. puntos: [[x, y, z], ...] por donde pasa la cámara (inicio, medio y final bastan). */
    toma(puntos) { const P = puntos.map((p) => (p.isVector3 ? p : new THREE.Vector3(...p))); for (const z of zonas) z.nivel = nivelA(Math.min(...P.map((p) => z.caja.distanceToPoint(p)))); return api; },
    /** Antes de dibujar cada fotograma: enciende lo que ve la cámara y lo que da sombra dentro del cuadro. */
    ver(camara, sol = null) {
      camara.updateMatrixWorld(); vista.setFromProjectionMatrix(proy.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse)); if (sol) { haciaSol.copy(sol.position).sub(sol.target.position).normalize(); if (sol.castShadow) sol.shadow.updateMatrices(sol); }
      let vistas = 0, sombra = 0;
      for (const z of zonas) {
        let si = !recorte || vista.intersectsBox(z.caja); const dist = z.caja.distanceToPoint(camara.position);
        if (si) vistas += 1; else if (sol?.castShadow && haciaSol.y > 0.05 && sol.shadow.getFrustum().intersectsBox(z.caja)) { // su sombra barre desde la caja hasta el suelo
          corre.copy(haciaSol).multiplyScalar(-(z.caja.max.y + 8) / haciaSol.y); caja.copy(z.caja).translate(corre).union(z.caja); if (vista.intersectsBox(caja)) { si = true; sombra += 1; }
        }
        z.g.visible = si; if (si) mostrar(z, z.nivel ?? nivelA(dist));
      }
      ultimo = { zonas: zonas.length, vistas, soloSombra: sombra }; return api;
    },
    /** 0 día · 1 noche: ventanas y farolas. */
    luces(k) { luces(k); return api; },
    /** Movimiento del agua, por segundo del video. */
    actualizar(t) { agua(t); return api; },
    datos: () => ultimo,
    /** Solo para medir: false dibuja también lo que queda fuera de cámara, con el mismo detalle. */
    recortar(si) { recorte = si; return api; },
  };
  return api;
}

/** Pieza suelta, sin ciudad: mallas de las capas 0 a `nivel`. */
function suelta(hacer, nivel = 2) {
  const L = new Lote(), { M, luces, agua } = crearMateriales(), grupo = new THREE.Group(); hacer(L); for (let c = 0; c <= nivel; c += 1) { const m = L.mallas(c, M); if (m.length) grupo.add(...m); }
  return { grupo, materiales: M, luces, actualizar: agua };
}
export const crearEdificio = (ficha = {}, nivel) => suelta((L) => edificio(L, ficha), nivel);
export const crearRascacielos = (ficha = {}, nivel) => suelta((L) => rascacielos(L, ficha), nivel);
export const crearPuente = (ficha = {}, nivel) => suelta((L) => puente(L, ficha), nivel);
export { COLORES };
