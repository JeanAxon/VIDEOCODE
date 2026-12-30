// Mide sobre la superficie real de las mallas (metros del mundo): qué toca una mano, qué se cruza y qué atraviesa la ropa.
// Solo lo usa `revisar`; no cambia nada de lo que se dibuja.
import * as T from 'three';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const RAYOS = [[.31, .93, .17], [-.29, -.94, .19], [.95, .21, -.23], [-.94, .27, .2], [.22, -.19, .96], [-.18, .24, -.95]].map((d) => V(...d).normalize());
const EJES = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map((d) => V(...d));
const visto = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
export const raizDe = (o) => o.marco || o.grupo || o.g || o;

export function crearMedidor({ MeshBVH }) {
  const arboles = new WeakMap(), muestras = new WeakMap(), capas = new WeakMap(), parejas = new Map();
  const rayo = new T.Ray(), local = V(), cerca = { point: V(), distance: 0, faceIndex: 0 };
  const serie = (g) => g.attributes.position.version;
  /** Árbol de la geometría; si la tela se movió, se ajusta en vez de rehacerse. */
  const arbol = (g) => {
    let a = arboles.get(g);
    if (!a) { a = { bvh: new MeshBVH(g, { indirect: true, maxLeafSize: 4, maxLeafTris: 4 }), v: serie(g) }; g.computeBoundingBox(); arboles.set(g, a); }
    if (a.v !== serie(g)) { a.bvh.refit(); g.computeBoundingBox(); a.v = serie(g); }
    return a.bvh;
  };
  /** Mallas visibles de un objeto. Brillos, sombras pintadas y lo casi transparente no cuentan. */
  const partes = (obj) => {
    const r = [], o = raizDe(obj); if (!visto(o)) return r; o.updateWorldMatrix(true, true);
    o.traverseVisible((m) => {
      const mat = Array.isArray(m.material) ? m.material[0] : m.material;
      if (!m.isMesh || !m.geometry.attributes.position?.count || !mat?.visible || mat.depthWrite === false || (mat.transparent && mat.opacity < .15)) return;
      const poner = (M) => { if (Math.abs(M.determinant()) < 1e-12) return; arbol(m.geometry); r.push({ g: m.geometry, M, inv: M.clone().invert(), caja: m.geometry.boundingBox.clone().applyMatrix4(M) }); };
      if (m.isInstancedMesh) for (let i = 0, q = new T.Matrix4(); i < Math.min(m.count, 200); i++) { m.getMatrixAt(i, q); poner(m.matrixWorld.clone().multiply(q)); }
      else poner(m.matrixWorld.clone());
    });
    return r;
  };
  const lejos = (p, { g, M, inv }) => { const h = arbol(g).closestPointToPoint(local.copy(p).applyMatrix4(inv), cerca); return h ? h.point.applyMatrix4(M).distanceTo(p) : Infinity; };
  /** Dentro = rodeado: en las seis direcciones se cruza la superficie un número impar de veces. Una tela abierta nunca encierra. */
  const dentro = (p, q) => {
    if (!q.caja.containsPoint(p)) return false;
    rayo.origin.copy(p).applyMatrix4(q.inv); const b = arbol(q.g);
    return RAYOS.every((d) => { rayo.direction.copy(d); return b.raycast(rayo, T.DoubleSide).length % 2 === 1; });
  };
  const hondura = (p, ps) => { let h = 0; for (const q of ps) if (dentro(p, q)) h = Math.max(h, lejos(p, q)); return h; };
  /** Puntos repartidos por la superficie, siempre los mismos. */
  const puntosDe = (g, n = 260) => {
    let m = muestras.get(g); if (m && m.v === serie(g)) return m.l;
    const p = g.attributes.position, ix = g.index, caras = (ix ? ix.count : p.count) / 3, a = V(), b = V(), c = V(), suma = [], l = []; let S = 0;
    const lee = (f) => [a, b, c].forEach((v, k) => v.fromBufferAttribute(p, ix ? ix.getX(f * 3 + k) : f * 3 + k));
    for (let f = 0; f < caras; f++) { lee(f); S += b.clone().sub(a).cross(c.clone().sub(a)).length(); suma.push(S); }
    for (let i = 0, f = 0; i < n && S > 0; i++) {
      while (f < caras - 1 && suma[f] < (i + .5) / n * S) f++;
      lee(f); let u = (i * .7548776662) % 1, w = (i * .5698402909) % 1; if (u + w > 1) { u = 1 - u; w = 1 - w; }
      l.push(a.clone().multiplyScalar(1 - u - w).addScaledVector(b, u).addScaledVector(c, w));
    }
    muestras.set(g, { v: serie(g), l }); return l;
  };
  /** Piel de la mano, sin la muñeca, en el mundo. */
  const piel = (mano) => {
    const l = []; mano.updateWorldMatrix(true, true);
    mano.interior.traverseVisible((m) => { const p = m.geometry?.attributes.position; if (!m.isMesh || !p) return; const paso = Math.max(1, Math.round(p.count / 60)); for (let i = 0; i < p.count; i += paso) { const v = V().fromBufferAttribute(p, i); if (v.z > .02) l.push(v.applyMatrix4(m.matrixWorld)); } });
    return l;
  };
  /** { hueco, hundido } en metros entre una mano y un objeto. hueco null: el objeto no se ve. */
  const contacto = (mano, obj) => {
    const ps = partes(obj), l = piel(mano); if (!ps.length || !l.length) return { hueco: null, hundido: 0 };
    let hundido = 0, hueco = Infinity; for (const p of l) hundido = Math.max(hundido, hondura(p, ps));
    if (!hundido) for (const p of l) for (const q of ps) if (q.caja.distanceToPoint(p) < hueco) hueco = Math.min(hueco, lejos(p, q));
    return { hueco: hundido ? 0 : hueco, hundido };
  };
  /** Cuánto se mete un objeto en otro. Si nada se movió entre los dos, repite la medida anterior. */
  const cruce = (A, B) => {
    const a = partes(A), b = partes(B); if (!a.length || !b.length) return 0;
    const clave = `${raizDe(A).id}-${raizDe(B).id}`, base = a[0].inv, firma = [...a, ...b].map((q) => `${q.g.id}.${serie(q.g)}:${base.clone().multiply(q.M).elements.map((x) => x.toFixed(4))}`).join('|');
    const antes = parejas.get(clave); if (antes?.firma === firma) return antes.h;
    let h = 0;
    for (const [x, y] of [[a, b], [b, a]]) for (const q of x) { const cs = y.filter((r) => r.caja.intersectsBox(q.caja)); if (cs.length) for (const p of puntosDe(q.g)) h = Math.max(h, hondura(p.clone().applyMatrix4(q.M), cs)); }
    // Lo fino (una tabla, un plato) no tiene hondura: se mide cuánto hay que apartarlo para que deje de cruzarse.
    { const corta = (d) => a.some((x) => b.some((y) => x.caja.clone().translate(d).intersectsBox(y.caja) && arbol(y.g).intersectsGeometry(x.g, y.inv.clone().multiply(new T.Matrix4().makeTranslation(d.x, d.y, d.z)).multiply(x.M))));
      const libre = (l) => EJES.some((e) => !corta(e.clone().multiplyScalar(l))); if (corta(V()) && !libre(.02)) h = Math.max(h, [.042, .062, .082, .102, .122, .162].find(libre) || .162); }
    parejas.set(clave, { firma, h }); return h;
  };

  /* ---------- cuerpo y ropa */
  /** Solo la cara de fuera de una prenda: el dobladillo vuelve por dentro y confundiría la cuenta. Se llama con la persona de pie. */
  const capa = (m) => {
    const p = m.geometry.attributes.position, ix = m.geometry.index, n = (ix ? ix.count : p.count) / 3, a = V(), b = V(), c = V(), signo = []; let S = 0;
    for (let f = 0; f < n; f++) { [a, b, c].forEach((v, k) => v.fromBufferAttribute(p, ix ? ix.getX(f * 3 + k) : f * 3 + k)); const s = b.clone().sub(a).cross(c.clone().sub(a)).dot(a.clone().add(b).add(c).setY(0).normalize()); signo.push(s); S += s; }
    const I = []; signo.forEach((s, f) => { if (s * S > 0) for (let k = 0; k < 3; k++) I.push(ix ? ix.getX(f * 3 + k) : f * 3 + k); });
    const g = new T.BufferGeometry(); g.setAttribute('position', p); g.setIndex(I); return { g, m };
  };
  /** Falda y torso de una persona que acaba de quedarse de pie. */
  const vestir = (p) => {
    const suyas = new Set(); for (const q of [...p.brazos, ...p.piernas]) for (const o of Object.values(q)) o?.isObject3D && o.traverse((x) => suyas.add(x));
    p.cabeza.traverse((x) => suyas.add(x)); const faldas = [], torso = [], enTorso = new Set(); p.torso.traverse((x) => enTorso.add(x));
    p.grupo.traverse((m) => {
      if (!m.isMesh || suyas.has(m) || !m.geometry.attributes.position?.count) return;
      const { min, max } = new T.Box3().setFromBufferAttribute(m.geometry.attributes.position).applyMatrix4(m.matrix), ancho = max.x - min.x;
      if (enTorso.has(m)) { if (max.y - min.y > .4 && ancho > .25) torso.push(capa(m)); } else if (min.y < -.3 && max.y > -.15 && ancho > .3) faldas.push(capa(m));
    });
    capas.set(p, { faldas, torso });
  };
  /** Ocho líneas a lo largo de un tubo (muslo, antebrazo...), en el mundo; `eje` es el centro de cada anillo. */
  const lineas = (m, desde = 0) => {
    const p = m.geometry.attributes.position, cols = m.geometry.index.getX(2), n = Math.floor(p.count / cols), i0 = Math.floor(n * desde), paso = Math.max(1, Math.round((n - i0) / 18)), l = Array.from({ length: 8 }, () => []), eje = [];
    for (let i = i0; i < n; i += paso) { const c = V(); for (let k = 0; k < 8; k++) { const v = V().fromBufferAttribute(p, i * cols + Math.floor(k / 8 * (cols - 1))).applyMatrix4(m.matrixWorld); l[k].push(v); c.addScaledVector(v, 1 / 8); } eje.push(c); }
    return { l, eje };
  };
  /** Lo más que se aleja una línea de la tela en los 12 cm que siguen a donde la atraviesa. Salir por el bajo no la atraviesa. */
  const atraviesa = (puntos, { g, m }, libre = 0) => {
    const inv = m.matrixWorld.clone().invert(), b = arbol(g), dir = V(); let fuera = false, h = 0, tras = 0;
    for (let i = 1; i < puntos.length; i++) {
      const A = rayo.origin.copy(puntos[i - 1]).applyMatrix4(inv), B = local.copy(puntos[i]).applyMatrix4(inv); dir.copy(B).sub(A); const d = dir.length(); if (d < 1e-6) continue; rayo.direction.copy(dir.divideScalar(d));
      if (b.raycast(rayo, T.DoubleSide, 0, d).length % 2) { fuera = !fuera; tras = 0; }
      if (fuera && i > libre && tras < .12) { h = Math.max(h, lejos(puntos[i], { g, M: m.matrixWorld, inv })); tras += puntos[i].distanceTo(puntos[i - 1]); }
    }
    return h;
  };
  /** [{ quien, prenda, h }] de piernas que salen de la falda y antebrazos que entran en el cuerpo. */
  const enSuRopa = (p) => {
    const { faldas, torso } = capas.get(p) || { faldas: [], torso: [] }, r = [], lado = (s) => (s > 0 ? 'izquierd' : 'derech'); p.grupo.updateWorldMatrix(true, true);
    const vistas = (l) => l.filter(({ m }) => visto(m) && m.geometry.attributes.position?.count);
    p.piernas.forEach((q, i) => { const muslo = lineas(q.muslo), baja = lineas(q.canilla, .12); for (const f of vistas(faldas)) { const h = Math.max(...muslo.l.map((x, k) => atraviesa([muslo.eje[4], ...x.slice(4), ...baja.l[k]], f, 3))); if (h) r.push({ quien: `la pierna ${lado(q.s ?? (i ? 1 : -1))}a`, prenda: 'su falda', h }); } });
    p.brazos.forEach((q, i) => { const ante = lineas(q.carne, .5); for (const [l, prenda] of [[torso, 'su cuerpo'], [faldas, 'su falda']]) for (const f of vistas(l)) { const h = Math.max(...ante.l.map((x) => atraviesa(x, f))); if (h) r.push({ quien: `el brazo ${lado(q.s ?? (i ? 1 : -1))}o`, prenda, h }); } });
    return r;
  };
  /**
   * Cuánto se ve un objeto desde la cámara: { hay, dentro, libre, alto, tapa }. dentro y libre: parte de su superficie en cuadro y sin nada delante (0 a 1);
   * alto: lo que ocupa, en partes de la pantalla. `mundo`: las raíces encendidas, que pueden taparlo.
   */
  const seVe = (obj, cam, mundo) => {
    const mallas = [], o = raizDe(obj); if (!visto(o)) return { hay: false }; o.updateWorldMatrix(true, true);
    o.traverseVisible((m) => { if (m.isMesh && m.geometry.attributes.position?.count && [m.material].flat()[0]?.visible !== false && [m.material].flat()[0]?.opacity !== 0) mallas.push(m); });
    const l = [], n = Math.max(6, Math.ceil(90 / Math.max(1, mallas.length)));
    for (const m of mallas.slice(0, 60)) {
      const poner = (M) => { if (Math.abs(M.determinant()) > 1e-12) for (const p of puntosDe(m.geometry, 260).filter((_, i) => i % Math.ceil(260 / n) === 0)) l.push(p.clone().applyMatrix4(M)); };
      if (m.isInstancedMesh) for (let i = 0, q = new T.Matrix4(); i < Math.min(m.count, 20); i++) { m.getMatrixAt(i, q); poner(m.matrixWorld.clone().multiply(q)); } else poner(m.matrixWorld);
    }
    if (!l.length) return { hay: false };
    const ojo = cam.getWorldPosition(V()), en = l.map((p) => [p, p.clone().project(cam)]).filter(([, q]) => Math.abs(q.x) < 1 && Math.abs(q.y) < 1 && q.z < 1 && q.z > -1);
    if (!en.length) return { hay: true, dentro: 0, libre: 0, alto: 0 };
    const propias = new Set(); o.traverse((x) => propias.add(x)); const delante = [], tapas = new Map(); let libres = 0; const suyos = [];
    for (const r of mundo) r.traverseVisible((m) => { const mat = [m.material].flat()[0]; if (m.isMesh && !m.isInstancedMesh && !propias.has(m) && m.geometry.attributes.position?.count && mat?.visible && mat.depthWrite !== false && !(mat.transparent && mat.opacity < .8) && Math.abs(m.matrixWorld.determinant()) > 1e-12) { arbol(m.geometry); delante.push({ m, inv: m.matrixWorld.clone().invert(), caja: m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld), r }); } });
    const vista = new T.Ray(), hay = V();
    for (const [p, q] of en) {
      vista.origin.copy(ojo); vista.direction.copy(p).sub(ojo).normalize(); const d = ojo.distanceTo(p) - .04;
      const t = delante.find(({ m, inv, caja }) => {
        if (!caja.containsPoint(ojo) && !(vista.intersectBox(caja, hay) && hay.distanceTo(ojo) < d)) return false;
        rayo.copy(vista).applyMatrix4(inv); const h = arbol(m.geometry).raycastFirst(rayo, T.DoubleSide); return h && h.point.applyMatrix4(m.matrixWorld).distanceTo(ojo) < d;
      });
      if (t) tapas.set(t.r, (tapas.get(t.r) || 0) + 1); else { libres += 1; suyos.push(q); }
    }
    const lado = (k) => (suyos.length ? Math.max(...suyos.map((q) => q[k])) - Math.min(...suyos.map((q) => q[k])) : 0) / 2;
    return { hay: true, dentro: en.length / l.length, libre: libres / en.length, alto: Math.max(lado('x'), lado('y')), tapa: [...tapas].sort((a, b) => b[1] - a[1])[0]?.[0] };
  };
  /** ¿Hay alguna superficie a menos de 3 cm de su caja? Cualquier cosa vale: una mesa, una pared, una mano. Mirar punto por punto tardaba 260 ms. */
  const apoyado = (obj, mundo, margen = .03) => {
    const a = partes(obj); if (!a.length) return true;
    const cajas = a.map((x) => x.caja.clone().expandByScalar(margen));
    return mundo.flatMap(partes).some((q) => cajas.some((c) => c.intersectsBox(q.caja) && arbol(q.g).intersectsBox(c, q.inv)));
  };
  const metido = (puntos, obj) => { const ps = partes(obj); let h = 0; for (const p of puntos) h = Math.max(h, hondura(p, ps)); return h; };
  /** Puntos de la superficie de un objeto, en el mundo. */
  const superficie = (obj, n = 90) => partes(obj).flatMap((q) => puntosDe(q.g).filter((_, i) => i % Math.ceil(260 / n) === 0).map((p) => p.clone().applyMatrix4(q.M)));
  return { superficie, contacto, cruce, vestir, enSuRopa, metido, piel, seVe, apoyado };
}

/** Cuenta cuántas veces sale cada gesto en todo el video. Un gesto que sigue tras un corte es el mismo. Devuelve los que acaban de salir por tercera vez o más. */
export function contarGestos(max = 2) {
  const veces = new Map();
  return (t, activos) => activos.flatMap(({ p, gesto }) => {
    const l = veces.get(gesto) || []; veces.set(gesto, l); const ya = l.find((x) => x.p === p && t - x.fin < .5);
    if (ya) { ya.fin = t; return []; }
    l.push({ p, fin: t }); return l.length > max ? [{ gesto, vez: l.length }] : [];
  });
}
/** ¿Tiene las dos manos abiertas y en alto? `hecho`: lo último que se le pidió a posar(). */
export function dosManosAbiertas(hecho, alturaDe) {
  const abierta = (m) => m && (m.pose === 'abierta' || (m.pose?.d && m.pose.d.every(([a, b]) => a < .2 && b < .3)));
  return Boolean(hecho) && ['manoI', 'manoD'].every((k) => abierta(hecho[k]) && alturaDe(k) > .12);
}
