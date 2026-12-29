// La marca del dueño pintada o tallada en objetos 3D del propio video, elegidos por cálculo: sin agentes ni tokens.
// En cada objeto va su cara o su nombre, nunca los dos, y nunca los dos a la vez en pantalla. No es una pegatina: se dibuja con el
// mismo material del objeto (su color, su veta, su brillo), hundida si es tallada, y se mueve con él.
// Recorre el video, busca superficies lisas, sin dibujo y bien visibles, y se queda con uno o dos objetos. Nunca personas, telas,
// vidrios, hojas ni carteles. La elección se guarda como «instante + punto de la pantalla», así cada página que dibuja la repite.
import * as THREE from 'three';

const [ANCHO, ALTO] = [1080, 1920];
const COLUMNAS = 13; const FILAS = 23;
const DE_PIEL = /persona|mano|cabeza|cara|brazo|pierna|torso|pelo|ropa|tela|cortina|cuerpo/i;
/** Franjas de la pantalla (0 arriba, 1 abajo) donde un estampado estorbaría: rótulos de arriba, y subtítulos con su crédito. */
const enRotulos = (y) => y < 0.17;
const enSubtitulos = (y) => y > 0.66; // hasta abajo: ahí también tapa el texto de la red social
const V = () => new THREE.Vector3();

const material = (malla, hit) => (Array.isArray(malla.material) ? malla.material[hit?.face?.materialIndex ?? 0] : malla.material);
const seVe = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
const tapa = (m) => m && m.visible !== false && !(m.transparent && m.opacity < 0.35) && !(m.transmission > 0.3);

function mallasALaVista(escena) {
  const l = [];
  escena.traverseVisible((o) => { if (o.isMesh && !o.userData.marcaDelDueno && tapa(material(o))) l.push(o); });
  return l;
}

/** ¿Puede llevar un estampado? */
function sirve(malla, m, excluir) {
  if (malla.isSkinnedMesh || malla.isInstancedMesh || malla.morphTargetInfluences?.length || !m) return false;
  if (m.transparent || m.isShaderMaterial || m.isMeshBasicMaterial || m.transmission > 0 || m.alphaTest > 0 || m.wireframe || m.toneMapped === false) return false;
  if (m.emissive && m.emissiveIntensity * Math.max(m.emissive.r, m.emissive.g, m.emissive.b) > 0.25) return false;
  for (let p = malla; p; p = p.parent) if (DE_PIEL.test(p.name || '') || excluir?.(p)) return false;
  return true;
}

/**
 * Rayos rápidos: un árbol por malla, hecho una vez. Solo se rehace si sus vértices cambiaron, y eso se mira una vez por instante y no en
 * cada rayo: con 40 mallas densas era la diferencia entre dos minutos y unos segundos.
 */
let instante = 0; const arboles = new WeakMap();
const suma32 = (a) => { const v = new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2); let h = 7; for (let i = 0; i < v.length; i += 1) h = (Math.imul(h, 31) + v[i]) | 0; return h; };
function arbolDe(g, MeshBVH) {
  let a = arboles.get(g); if (a?.instante === instante) return a.bvh;
  const pos = g.attributes.position; const serie = pos.isInterleavedBufferAttribute ? pos.data.version : suma32(pos.array);
  if (!a || a.serie !== serie) { a = { bvh: pos.count > 2 ? new MeshBVH(g, { indirect: true }) : null, serie }; g.computeBoundingSphere(); arboles.set(g, a); }
  a.instante = instante; return a.bvh;
}

const lienzos = new WeakMap();
function pixeles(tex) {
  const img = tex?.image; if (!img?.width) return null;
  if (!lienzos.has(img)) {
    let d = null;
    try {
      const c = document.createElement('canvas'); c.width = Math.min(512, img.width); c.height = Math.min(512, img.height);
      const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, c.width, c.height); d = x.getImageData(0, 0, c.width, c.height);
    } catch { /* textura que no se puede leer */ }
    lienzos.set(img, d);
  }
  return lienzos.get(img);
}
const claridad = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
/** ¿Es una hoja, un cartel o una pantalla? Casi todo de un mismo tono y, encima, letras o dibujos que contrastan. La madera no cumple lo primero. */
const impresas = new WeakMap();
function impresa(d) {
  if (!impresas.has(d)) {
    const cuenta = new Array(32).fill(0); const paso = Math.max(1, Math.floor(d.data.length / 4 / 20000)); let n = 0;
    for (let i = 0; i < d.data.length; i += 4 * paso) { cuenta[Math.min(31, Math.floor(claridad(d.data[i], d.data[i + 1], d.data[i + 2]) / 8))] += 1; n += 1; }
    const k = cuenta.indexOf(Math.max(...cuenta)); const cerca = cuenta.slice(Math.max(0, k - 1), k + 2).reduce((a, b) => a + b, 0) / n;
    const lejos = cuenta.reduce((a, v, i) => a + (Math.abs(i - k) > 9 ? v : 0), 0) / n;
    impresas.set(d, cerca > 0.45 && lejos > 0.004);
  }
  return impresas.get(d);
}
/** Claridad de la superficie bajo el estampado y cuánto cambia. `hits`: rejilla de 5 × 3. */
function superficie(m, hits) {
  const c = m.color ? m.color.clone().convertLinearToSRGB() : new THREE.Color(1, 1, 1); const base = claridad(c.r, c.g, c.b);
  if (!m.map) return { clara: base, cambia: 0 };
  const d = pixeles(m.map); if (!d || impresa(d)) return null;
  const l = [];
  if (hits.some((h) => !h.uv)) return null;
  const a = hits[0].uv; const dx = hits[12].uv.clone().sub(a); const dy = hits[2].uv.clone().sub(a);
  for (let j = 0; j < 48 * 14; j += 1) { // también entre los puntos: una letra es más fina que la rejilla
    const q = a.clone().addScaledVector(dx, (j % 48) / 47).addScaledVector(dy, Math.floor(j / 48) / 13); m.map.transformUv(q);
    const i = (Math.min(d.height - 1, Math.floor(q.y * d.height)) * d.width + Math.min(d.width - 1, Math.floor(q.x * d.width))) * 4;
    l.push(claridad(d.data[i], d.data[i + 1], d.data[i + 2]) / 255);
  }
  l.sort((p, q) => p - q); return { clara: base * l.reduce((p, q) => p + q, 0) / l.length, cambia: l[Math.floor(l.length * 0.99)] - l[Math.floor(l.length * 0.01)] };
}

/**
 * El mismo material del objeto, solo donde hay sello. Tallada (superficies claras y medias): más oscura y hundida, con luz en un canto y
 * sombra en el otro. Pintada (superficies oscuras): pintura clara y gastada que deja ver lo de debajo.
 */
function tintaDe(m, h, tinta, sello) {
  const q = m.clone(); q.vertexColors = false; q.normalMap = null; q.alphaMap = sello; q.transparent = true; q.depthWrite = false;
  Object.assign(q, { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  const col = h.object.geometry.attributes.color;
  if (m.vertexColors && col) q.color.multiply(new THREE.Color().fromBufferAttribute(col, h.face.a));
  if (tinta === 'oscura') {
    q.color.multiplyScalar(0.34); q.opacity = 0.9; q.bumpMap = sello; q.bumpScale = -6;
    if ('envMapIntensity' in q) q.envMapIntensity *= 0.6; // el fondo del tallado recibe menos luz
  } else { q.map = null; q.bumpMap = null; q.color.lerp(new THREE.Color(0xe9e2d0), 0.7); q.opacity = 0.5; if ('roughness' in q) q.roughness = Math.max(q.roughness, 0.75); if ('metalness' in q) q.metalness = 0; }
  return q;
}

/** Paredes, suelos y techos: planos enormes y finos. La marca va en cosas, no en el lugar. */
function esLugar(malla, normal) {
  const q = new THREE.Box3().setFromObject(malla).getSize(V()); const l = [q.x, q.y, q.z].sort((a, b) => a - b);
  if (/pared|muro|suelo|piso|techo|fachada|zocalo|rodapie|wall|floor/i.test(malla.name || '')) return true;
  return l[1] > 1.6 && (l[0] < l[1] * 0.2 || normal.y > 0.8 || l[1] > 2.4);
}

/** Ejes del estampado sobre una superficie: derecho para quien mira. */
function ejes(normal, camara) {
  const arriba = Math.abs(normal.y) > 0.8 ? V().set(0, 1, 0).applyQuaternion(camara.quaternion) : V().set(0, 1, 0);
  arriba.addScaledVector(normal, -arriba.dot(normal)).normalize();
  return { x: arriba.clone().cross(normal).normalize(), y: arriba, z: normal.clone() };
}

/**
 * escena() y camara(): las del instante actual · irA(t): coloca el video en ese segundo, con sus matrices al día
 * excluir(objeto): true si es parte de una persona · sellos: { nombre, cara_clara, cara_oscura } (direcciones de imagen)
 * empieza: 'cara' o 'nombre', lo que lleva el primer objeto; el segundo lleva lo otro
 */
export function crearEstampador({ escena, camara, irA, excluir, sellos, empieza = 'nombre' }) {
  const rayo = new THREE.Raycaster();
  const PROPORCION = { nombre: 9.4, cara: 1 };
  const alDia = async (t) => { await cargar(); instante += 1; await irA(t); escena().updateMatrixWorld(true); camara().updateMatrixWorld(true); camara().matrixWorldInverse.copy(camara().matrixWorld).invert(); };
  let MeshBVH = null;
  const cargar = async () => { MeshBVH ??= (await (typeof window === 'undefined' ? import('three-mesh-bvh') : import(/* @vite-ignore */ '/node_modules/three-mesh-bvh/build/index.module.js'))).MeshBVH; };
  const inversa = new THREE.Matrix4(); const local = new THREE.Ray(); const bola = new THREE.Sphere();
  /** Lo primero que toca el rayo, o undefined. Las mallas con huesos o repetidas van por el camino normal de three.js. */
  const primero = (mallas) => {
    let mejor; let tope = rayo.far;
    for (const o of mallas) {
      const g = o.geometry; let h = null;
      if (o.isSkinnedMesh || o.isInstancedMesh || o.morphTargetInfluences?.length) h = rayo.intersectObject(o, false)[0];
      else {
        const bvh = arbolDe(g, MeshBVH); if (!bvh) continue;
        bola.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); if (!rayo.ray.intersectsSphere(bola)) continue;
        const m = Array.isArray(o.material) ? THREE.DoubleSide : o.material.side; inversa.copy(o.matrixWorld).invert(); local.copy(rayo.ray).applyMatrix4(inversa);
        h = bvh.raycastFirst(local, m); if (!h) continue;
        h.point = h.point.clone().applyMatrix4(o.matrixWorld); h.distance = h.point.distanceTo(rayo.ray.origin); h.object = o;
        if (Array.isArray(o.material)) { const i = h.faceIndex * 3; h.face.materialIndex = g.groups.find((q) => i >= q.start && i < q.start + q.count)?.materialIndex ?? 0; }
      }
      if (h && h.distance < tope && h.distance >= rayo.near && tapa(material(o, h))) { mejor = h; tope = h.distance; }
    }
    return mejor;
  };
  const desdePantalla = (x, y, mallas) => { rayo.near = 0; rayo.far = Infinity; rayo.setFromCamera(new THREE.Vector2(x, y), camara()); return primero(mallas); };
  const normalDe = (h) => {
    const n = h.face.normal.clone().transformDirection(h.object.matrixWorld);
    if (h.object.matrixWorld.determinant() < 0) n.negate();
    return n.dot(rayo.ray.direction) > 0 ? n.negate() : n;
  };
  /** Píxeles que ocupa un metro (o unidad) a la distancia de ese punto. */
  const porUnidad = (p) => { const c = camara(); const z = -p.clone().applyMatrix4(c.matrixWorldInverse).z; return ALTO / (2 * Math.tan(c.fov * Math.PI / 360) * Math.max(z, 1e-3)); };

  /** ¿Cabe un estampado de `ancho` centrado ahí? Todo el rectángulo tiene que ser del mismo objeto, liso y sin nada encima. */
  function cabe(h, normal, ancho, forma, mallas) {
    const alto = ancho / PROPORCION[forma]; const e = ejes(normal, camara()); const hits = [];
    const lejos = ancho * 0.35;
    for (const i of [-1, -0.5, 0, 0.5, 1]) for (const j of [-1, 0, 1]) {
      const p = h.point.clone().addScaledVector(e.x, i * ancho * 0.58).addScaledVector(e.y, j * alto * 0.68).addScaledVector(normal, lejos);
      rayo.set(p, normal.clone().negate()); rayo.near = 0; rayo.far = lejos * 1.2;
      const q = primero(mallas);
      if (!q || q.object !== h.object || Math.abs(q.distance - lejos) > ancho * 0.012 || normalDe(q).dot(normal) < 0.985) return null;
      hits.push(q);
    }
    if (esLugar(h.object, normal)) return null;
    const s = superficie(material(h.object, h), hits); if (!s || s.cambia > 0.3) return null;
    return { alto, e, hits, clara: s.clara, };
  }

  /** Cuánto vale un sitio en el instante actual. */
  function nota(c, mallas) {
    if (!c.malla.parent || !seVe(c.malla)) return 0;
    let raiz = c.malla; while (raiz.parent) raiz = raiz.parent; if (raiz !== escena()) return 0;
    const m = c.malla.matrixWorld.clone().multiply(c.local); const p = V().setFromMatrixPosition(m); const cam = camara();
    const x = V().setFromMatrixColumn(m, 0); const y = V().setFromMatrixColumn(m, 1); const n = V().setFromMatrixColumn(m, 2).normalize();
    const mira = V().setFromMatrixPosition(cam.matrixWorld).sub(p).normalize().dot(n); if (mira < 0.45) return 0;
    let libres = 0; let peor = 0; let total = 0;
    for (const i of [-0.5, -0.25, 0, 0.25, 0.5]) for (const j of [-0.45, 0.45]) {
      total += 1; const q = p.clone().addScaledVector(x, i).addScaledVector(y, j); const s = q.clone().project(cam);
      if (s.z > 1 || Math.abs(s.x) > 0.96 || Math.abs(s.y) > 0.96) continue;
      const alto = (1 - s.y) / 2; if (enSubtitulos(alto) || enRotulos(alto)) peor += 1;
      const h = desdePantalla(s.x, s.y, mallas); if (h && h.object === c.malla && h.point.distanceTo(q) < x.length() * 0.05) libres += 1;
    }
    if (!libres) return 0;
    if (libres < total) return -0.7; // a medio tapar o cortada por el borde parece un error
    if (peor) return -0.6; // junto a los subtítulos distrae
    // derecho y del derecho: ni de lado, ni boca abajo
    const a = p.clone().project(cam); const b = p.clone().add(x).project(cam); const dx = (b.x - a.x) * ANCHO; const dy = (b.y - a.y) * ALTO;
    if (dx <= 0 || Math.abs(dy / dx) > 0.6) return 0;
    const px = x.length() * porUnidad(p) * Math.min(1, mira + 0.1); if (y.length() * porUnidad(p) < (c.forma === 'cara' ? 88 : 24)) return 0; // no se reconocería
    const k = px / (c.forma === 'cara' ? 150 : 300); const talla = k > 1.9 ? -0.8 : k > 1.4 ? 0.15 : 1; // enorme en un primer plano deja de ser discreto
    return talla * mira * c.vale;
  }

  /** Busca dónde estampar. `momentos`: segundos que mira. Devuelve [{ t, x, y, ancho, forma, tinta, objeto, seVe }]. */
  async function elegir(momentos, { maximo = 2 } = {}) {
    const sitios = []; const vistos = new Set();
    // Lanzar rayos contra personas (decenas de miles de triángulos que cambian en cada instante) es lo caro: primero se busca solo entre
    // los objetos quietos, y a las personas se las mira al final, cuando quedan unos pocos sitios.
    const quietas = () => mallasALaVista(escena()).filter((o) => { if (o.isSkinnedMesh) return false; for (let p = o; p; p = p.parent) if (DE_PIEL.test(p.name || '') || excluir?.(p)) return false; return true; });
    for (const [i, t] of momentos.entries()) {
      if (i % 3 !== 1 && momentos.length > 12) continue;
      await alDia(t); const mallas = quietas();
      for (let f = 0; f < FILAS; f += 1) for (let k = 0; k < COLUMNAS; k += 1) {
        const x = (k + 0.5) / COLUMNAS * 1.8 - 0.9; const y = 0.94 - (f + 0.5) / FILAS * 1.88; const alto = (1 - y) / 2;
        if (enRotulos(alto) || enSubtitulos(alto)) continue;
        const h = desdePantalla(x, y, mallas); if (!h || !h.face || !sirve(h.object, material(h.object, h), excluir)) continue;
        const n = normalDe(h); if (n.dot(rayo.ray.direction) > -0.55) continue;
        const u = porUnidad(h.point); const g = h.object.worldToLocal(h.point.clone()); const paso = 45 / u;
        const clave = [h.object.uuid, ...g.toArray().map((v) => Math.round(v / paso))].join(); if (vistos.has(clave)) continue; vistos.add(clave);
        const hechas = new Set();
        for (const [forma, pixelesAncho] of [['nombre', 300], ['nombre', 235], ['cara', 150], ['cara', 110]]) {
          const ancho = pixelesAncho / u; if (hechas.has(forma)) continue; const r = cabe(h, n, ancho, forma, mallas); if (!r) continue; hechas.add(forma);
          const mundo = new THREE.Matrix4().makeBasis(r.e.x.clone().multiplyScalar(ancho), r.e.y.clone().multiplyScalar(r.alto), n).setPosition(h.point);
          const vale = n.y > 0.8 ? 0.4 : 1;
          sitios.push({ malla: h.object, local: h.object.matrixWorld.clone().invert().multiply(mundo), t, x, y, ancho, forma, tinta: r.clara < 0.28 ? 'clara' : 'oscura', vale, notas: [] });
        }
      }
    }
    const suma = (c) => c.notas.reduce((a, b) => a + b, 0);
    for (const [i, t] of momentos.entries()) { await alDia(t); const mallas = quietas(); for (const c of sitios) c.notas[i] = nota(c, mallas); }
    const porObjeto = new Map(); // finalistas: los mejores, sin que un objeto acapare la lista
    const finalistas = sitios.filter((c) => suma(c) > 0).sort((a, b) => suma(b) - suma(a)).filter((c) => { const k = c.malla.uuid + c.forma; const n = porObjeto.get(k) || 0; porObjeto.set(k, n + 1); return n < 4; });
    sitios.length = 0; for (const f of ['nombre', 'cara']) sitios.push(...finalistas.filter((c) => c.forma === f).slice(0, 14));
    for (const [i, t] of momentos.entries()) {
      const vivos = sitios.filter((c) => c.notas[i] > 0); if (!vivos.length) continue;
      await alDia(t); const mallas = mallasALaVista(escena()); for (const c of vivos) c.notas[i] = nota(c, mallas);
    }
    const elegidos = []; const cubre = momentos.map(() => 0);
    while (elegidos.length < maximo) {
      const busca = (forma) => {
        let mejor = null; let gana = 0;
        for (const c of sitios) {
          if (c.forma !== forma || elegidos.some((q) => q.malla === c.malla)) continue;
          const g = c.notas.reduce((s, v, i) => s + (v > 0 && cubre[i] ? -v : v), 0); // cara y nombre a la vez, no
          if (g > gana + 1e-9) { mejor = c; gana = g; }
        }
        return { mejor, gana };
      };
      const otra = (f) => (f === 'cara' ? 'nombre' : 'cara');
      let { mejor, gana } = busca(elegidos.length ? otra(elegidos[0].forma) : empieza);
      if (!elegidos.length) { const b = busca(otra(empieza)); if (b.gana > gana * 1.8) ({ mejor, gana } = b); } // lo que toca, salvo que el sitio sea mucho peor
      if (!mejor || (elegidos.length && gana < Math.max(1, momentos.length * 0.08))) break;
      mejor.notas.forEach((v, i) => { if (v > 0) cubre[i] = 1; }); elegidos.push(mejor);
    }
    const nombre = (o) => { for (let p = o; p; p = p.parent) if (p.name) return p.name; return ''; };
    return elegidos.map((c) => ({ t: c.t, x: c.x, y: c.y, ancho: c.ancho, forma: c.forma, tinta: c.tinta, objeto: nombre(c.malla), seVe: momentos.filter((_, i) => c.notas[i] > 0).map((t) => Number(t.toFixed(2))) }));
  }

  /** Pone los estampados elegidos. Falla si en esta página no aparece el mismo objeto. */
  async function poner(elegidos) {
    const cargador = new THREE.TextureLoader(); const listos = [];
    for (const c of elegidos) {
      await alDia(c.t); const mallas = mallasALaVista(escena()); const h = desdePantalla(c.x, c.y, mallas);
      const n = h && normalDe(h); const r = h && cabe(h, n, c.ancho, c.forma, mallas);
      if (!r) throw new Error(`[marca] En ${c.t.toFixed(2)} s ya no está la superficie elegida.`);
      const sello = await cargador.loadAsync(sellos[c.forma === 'nombre' ? 'nombre' : `cara_${c.tinta}`]); sello.channel = 1; sello.anisotropy = 8;
      const mundo = new THREE.Matrix4().makeBasis(r.e.x.clone().multiplyScalar(c.ancho), r.e.y.clone().multiplyScalar(r.alto), n).setPosition(h.point.clone().addScaledVector(n, c.ancho * 0.002));
      const marca = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), tintaDe(material(h.object, h), h, c.tinta, sello));
      // uv: las del objeto, para que su veta siga por dentro del dibujo · uv1: las del sello
      const g = marca.geometry; g.setAttribute('uv1', g.attributes.uv.clone());
      if (r.hits[0].uv) {
        const a = r.hits[0].uv; const dx = r.hits[12].uv.clone().sub(a); const dy = r.hits[2].uv.clone().sub(a); const P = g.attributes.position;
        for (let i = 0; i < 4; i += 1) { const q = a.clone().addScaledVector(dx, P.getX(i) / 1.16 + 0.5).addScaledVector(dy, P.getY(i) / 1.36 + 0.5); g.attributes.uv.setXY(i, q.x, q.y); }
      }
      marca.matrixAutoUpdate = false; marca.matrix.copy(h.object.matrixWorld).invert().multiply(mundo);
      marca.receiveShadow = h.object.receiveShadow; marca.castShadow = false; marca.raycast = () => {}; marca.name = 'marca_del_dueno'; marca.userData.marcaDelDueno = true;
      listos.push([h.object, marca]);
    }
    for (const [objeto, marca] of listos) objeto.add(marca);
    return listos.length;
  }
  return { elegir, poner };
}

export const sellosEn = (raiz = '/reglas/marca') => Object.fromEntries(['nombre', 'cara_clara', 'cara_oscura'].map((f) => [f, `${raiz}/${f}.png`]));

/** Para el render normal (Pesado): usa la escena que deja a la vista motor/escenaBase.js. Sin escena 3D devuelve null. */
export function estampadorDelMotor(opciones = {}, fps = 30) {
  const e = window.__VIDEOCODE_ESCENA__; if (!e) return null;
  return crearEstampador({ escena: () => e.escena, camara: () => e.camara, irA: (t) => window.irAFrame(Math.round(t * fps), fps), sellos: sellosEn(), ...opciones });
}
