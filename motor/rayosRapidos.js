// Acelera los rayos (THREE.Raycaster) contra mallas grandes sin cambiar ni un decimal del resultado.
//
// Three.js prueba cada rayo contra TODOS los triángulos. Asentar un cuello o una prenda lanza miles de rayos contra una
// cabeza de 83.000 triángulos: 10 s de CPU por personaje en cada navegador que se abre, con la tarjeta gráfica parada.
// Aquí un árbol de cajas descarta lo que el rayo no puede tocar y el cálculo ORIGINAL de three.js decide sobre el resto,
// en el mismo orden: por eso el resultado es idéntico y no parecido.
import * as THREE from 'three';

const MIN_TRIANGULOS = 600; // por debajo, el árbol no compensa
const RAYOS_ANTES = 3; // una malla consultada de paso no merece árbol
const POR_HOJA = 6;

/** Los mismos datos mirados de 8 en 8 bytes: comparar cuesta la mitad. Lo que no cuadra en 8 queda en `resto`. */
function mirada(arreglo) {
  const bytes = arreglo.byteLength;
  return arreglo.byteOffset % 8 === 0 && arreglo.BYTES_PER_ELEMENT === 4
    ? { doble: new Float64Array(arreglo.buffer, arreglo.byteOffset, Math.floor(bytes / 8)), resto: Math.floor(bytes / 8) * 2 }
    : { doble: new Float64Array(0), resto: 0 };
}

/**
 * ¿Son los mismos vértices que cuando se hizo el árbol? Se compara el contenido, porque hay código que mueve vértices sin
 * avisar. Los índices no se mueven así: basta su número de versión. Un valor NaN cuenta como cambio (solo hace ir más lento).
 */
function sinCambios(ficha, pos, ind) {
  if (ficha.pos !== pos || ficha.ind !== (ind?.array ?? null) || ficha.versionInd !== (ind?.version ?? 0)) return false;
  const a = ficha.vista.doble; const b = ficha.copia.doble;
  for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) return false;
  for (let i = ficha.vista.resto; i < pos.length; i += 1) if (pos[i] !== ficha.copiaPos[i]) return false;
  return true;
}

function construirArbol(pos, ind, total) {
  const min = new Float64Array(total * 3); const max = new Float64Array(total * 3); const medio = new Float64Array(total * 3);
  for (let t = 0; t < total; t += 1) {
    for (let e = 0; e < 3; e += 1) {
      let lo = Infinity; let hi = -Infinity;
      for (let v = 0; v < 3; v += 1) { const x = pos[(ind ? ind[t * 3 + v] : t * 3 + v) * 3 + e]; if (x < lo) lo = x; if (x > hi) hi = x; }
      min[t * 3 + e] = lo; max[t * 3 + e] = hi; medio[t * 3 + e] = Number.isFinite(lo + hi) ? (lo + hi) / 2 : 0;
    }
  }
  const orden = Uint32Array.from({ length: total }, (_, i) => i);
  const cajas = []; const nodos = []; // nodo: [inicio, fin, izquierda, derecha]; izquierda < 0 en las hojas
  const crear = (a, b) => {
    const n = nodos.length; const caja = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
    const cLo = [Infinity, Infinity, Infinity]; const cHi = [-Infinity, -Infinity, -Infinity];
    for (let i = a; i < b; i += 1) {
      const t = orden[i] * 3;
      for (let e = 0; e < 3; e += 1) {
        if (min[t + e] < caja[e]) caja[e] = min[t + e]; if (max[t + e] > caja[e + 3]) caja[e + 3] = max[t + e];
        if (medio[t + e] < cLo[e]) cLo[e] = medio[t + e]; if (medio[t + e] > cHi[e]) cHi[e] = medio[t + e];
      }
    }
    nodos.push([a, b, -1, -1]); cajas.push(caja);
    if (b - a <= POR_HOJA) return n;
    const largos = [cHi[0] - cLo[0], cHi[1] - cLo[1], cHi[2] - cLo[2]]; const e = largos.indexOf(Math.max(...largos));
    if (!(largos[e] > 0)) return n;
    const corte = (cLo[e] + cHi[e]) / 2; let m = a;
    for (let i = a; i < b; i += 1) if (medio[orden[i] * 3 + e] < corte) { const x = orden[i]; orden[i] = orden[m]; orden[m] = x; m += 1; }
    if (m === a || m === b) return n;
    nodos[n][2] = crear(a, m); nodos[n][3] = crear(m, b);
    return n;
  };
  if (total) crear(0, total);
  return { orden, nodos, cajas };
}

/** Triángulos cuya caja toca el rayo, en su orden original. El margen cubre de sobra el redondeo. */
function candidatos({ orden, nodos, cajas }, rayo) {
  const o = [rayo.origin.x, rayo.origin.y, rayo.origin.z]; const d = [rayo.direction.x, rayo.direction.y, rayo.direction.z];
  const salida = []; const pila = nodos.length ? [0] : [];
  while (pila.length) {
    const n = pila.pop(); const c = cajas[n]; let t0 = -Infinity; let t1 = Infinity; let toca = true;
    for (let e = 0; e < 3 && toca; e += 1) {
      const margen = 1e-6 * (1 + Math.abs(o[e]) + Math.abs(c[e]) + Math.abs(c[e + 3]));
      const lo = c[e] - margen - o[e]; const hi = c[e + 3] + margen - o[e];
      if (d[e] === 0) { if (lo > 0 || hi < 0) toca = false; continue; }
      const a = lo / d[e]; const b = hi / d[e]; t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b));
    }
    if (!toca || t1 < 0 || t0 > t1 + 1e-6 * (1 + Math.abs(t1))) continue;
    const [a, b, izq, der] = nodos[n];
    if (izq < 0) for (let i = a; i < b; i += 1) salida.push(orden[i]); else pila.push(izq, der);
  }
  return salida.sort((x, y) => x - y);
}

const fichas = new WeakMap();
const MARCA = Symbol.for('videocode.rayosRapidos');

/** Se instala una vez sobre THREE.Mesh. Todo lo que no encaja (esqueletos, morphs, grupos) sigue por el camino normal. */
export function instalarRayosRapidos() {
  const proto = THREE.Mesh.prototype; const original = proto._computeIntersections;
  if (proto[MARCA] || typeof original !== 'function') return;
  proto[MARCA] = true;
  proto._computeIntersections = function computar(raycaster, intersects, rayo) {
    const g = this.geometry; const p = g.attributes.position; const rango = g.drawRange;
    const normal = () => original.call(this, raycaster, intersects, rayo);
    if (this.isSkinnedMesh || Array.isArray(this.material) || !p || p.isInterleavedBufferAttribute || p.normalized || p.itemSize !== 3 || g.morphAttributes.position || rango.start !== 0 || rango.count !== Infinity) return normal();
    const total = Math.floor((g.index ? g.index.count : p.count) / 3);
    if (total < MIN_TRIANGULOS) return normal();
    const pos = p.array; const ind = g.index ? g.index.array : null;
    let f = fichas.get(g);
    if (!f || !sinCambios(f, pos, g.index)) {
      const copiaPos = pos.slice();
      f = { pos, ind, versionInd: g.index?.version ?? 0, copiaPos, vista: mirada(pos), copia: mirada(copiaPos), rayos: 0, arbol: null };
      fichas.set(g, f);
    }
    f.rayos += 1;
    if (f.rayos <= RAYOS_ANTES) return normal();
    f.arbol ||= construirArbol(pos, ind, total);
    try {
      for (const t of candidatos(f.arbol, rayo)) { rango.start = t * 3; rango.count = 3; original.call(this, raycaster, intersects, rayo); }
    } finally { rango.start = 0; rango.count = Infinity; }
    return undefined;
  };
}
