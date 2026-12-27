// Marcas invisibles para los controles (`ritmo`, `auditar:visual`), medidas en cada fotograma: C.cam las pone solas.
// En cada plano: `C.plano({ tipo: 'PM', nombre: 'fregadero' })` justo después de `C.limpio` (tipo: PG, PM, PP, PD, PR, POV u OTS).
// Rostro y boca: puntos reales de la cara pasados por la cámara. Apoyo: base real del objeto; superficie: donde un rayo hacia abajo
// toca de verdad lo que tiene debajo. Si el objeto flota, los dos puntos se separan en pantalla y el control lo dice.
// No saben si un objeto 3D tapa una cara (la marca sigue puesta): eso se mira en las fotos.
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z); const W = 720; const H = 1280; const NS = 'http://www.w3.org/2000/svg';
let raiz = null; const puestas = {};
const caja = (padre, atributo, id) => { const d = document.createElement('div'); d.setAttribute(atributo, id); d.style.cssText = 'position:absolute;pointer-events:none'; padre.appendChild(d); return d; };
/** Capa única de textos y marcas del video. */
export function crearCapa(contenedor) { raiz = document.createElement('div'); raiz.style.cssText = 'position:absolute;inset:0;pointer-events:none'; contenedor.appendChild(raiz); ponerPlano(null); return raiz; }
export function ponerPlano(p) { raiz.dataset.vcPlano = p ? `${p.tipo}_${p.nombre}` : 'sin_plano'; }
const grupoDe = (clave, atributo) => puestas[clave] ??= (() => { const d = caja(raiz, atributo, clave); Object.assign(d.style, { left: 0, top: 0, width: 0, height: 0, zIndex: 4 }); return { d }; })();
/** Pasa puntos del mundo a píxeles. `dentroDe`: la cara se ve en una pantalla { cam, plano } de la escena. */
const aPantalla = (camara, dentroDe) => (p) => {
  const q = p.clone(); if (dentroDe) { q.project(dentroDe.cam); const g = dentroDe.geometry.parameters; q.set(q.x * g.width / 2, q.y * g.height / 2, 0).applyMatrix4(dentroDe.matrixWorld); }
  q.project(camara); return { x: (q.x * 0.5 + 0.5) * W, y: (0.5 - q.y * 0.5) * H, z: q.z };
};
function encuadrar(d, ps) {
  const X = ps.map((p) => p.x); const Y = ps.map((p) => p.y); const x0 = Math.min(...X); const x1 = Math.max(...X); const y0 = Math.min(...Y); const y1 = Math.max(...Y); const ve = ps.every((p) => p.z > -1 && p.z < 1) && x1 > 0 && x0 < W && y1 > 0 && y0 < H;
  Object.assign(d.style, { display: ve ? 'block' : 'none', left: `${x0}px`, top: `${y0}px`, width: `${x1 - x0}px`, height: `${y1 - y0}px` }); return ve;
}
export function marcarCaras(personas, camara, dentroDe = null) {
  const px = aPantalla(camara, dentroDe); const ojo = (dentroDe?.cam || camara).position; if (dentroDe) dentroDe.updateWorldMatrix(true, false);
  for (const [nombre, p] of personas) {
    const m = grupoDe(nombre, 'data-vc-personaje'); m.rostro ??= caja(m.d, 'data-vc-rostro', nombre); m.boca ??= caja(m.d, 'data-vc-boca', nombre);
    const e = p.expresion; const F = p.ficha; const en = (x, y) => p.punto([x, y, p.zCara(x, y)]); const frente = (x, y) => p.direccion([0, 0, 1]).dot(ojo.clone().sub(en(x, y)).normalize());
    const hay = (p.grupo.visible || dentroDe) && e; const ve = hay && frente(0, 0) > 0; m.d.style.display = ve ? 'block' : 'none'; if (!ve) continue;
    // de la barbilla a las cejas y de mejilla a mejilla: sin pelo, para no agrandarla
    const a = F.R * F.cara.ancho; const h = F.R * F.cara.alto; const ps = []; for (const y of [-0.88 * h, -0.55 * h, -0.2 * h, 0.15 * h, 0.21]) for (const u of [-0.88, -0.45, 0, 0.45, 0.88]) ps.push(px(en(u * a * Math.sqrt(Math.max(0.05, 1 - (y / h) ** 2)), y))); encuadrar(m.rostro, ps);
    const alto = e.abreBoca / 2 + 0.018; if (frente(0, F.bocaY) > 0.1 && (!p.cubrebocas?.children.length || !p.cubrebocas.visible)) encuadrar(m.boca, [[-e.ancho, 0], [e.ancho, 0], [0, alto], [0, -alto - 0.05 * (e.lengua || 0)]].map(([x, y]) => px(en(x, F.bocaY + y)))); else m.boca.style.display = 'none';
  }
}
const medidos = new Map(); const rayo = new THREE.Raycaster();
/** `lista`: [id, objeto, [superficies]]. La base se mide una vez por postura del objeto. */
export function marcarApoyos(lista, camara) {
  const px = aPantalla(camara, null); for (const [k, m] of Object.entries(puestas)) if (k.startsWith('apoyo_')) m.d.style.display = 'none';
  for (const [id, objeto, sobre] of lista) {
    objeto.updateWorldMatrix(true, false); const clave = `${id}|${objeto.matrixWorld.elements.map((v) => v.toFixed(3)).join()}`; let r = medidos.get(clave);
    if (!r) { const b = new THREE.Box3().setFromObject(objeto, true); const c = b.getCenter(V(0, 0, 0)); const base = V(c.x, b.min.y, c.z); rayo.set(V(c.x, b.min.y + 0.04, c.z), V(0, -1, 0)); rayo.far = 2; const t = rayo.intersectObjects(sobre, true)[0]; r = { base, toca: t?.point || null }; medidos.set(clave, r); }
    const m = grupoDe(`apoyo_${id}`, 'data-vc-objeto'); m.apoyo ??= caja(m.d, 'data-vc-apoyo', id); m.piso ??= caja(m.d, 'data-vc-superficie', id); m.d.style.display = 'block';
    const q = px(r.base); encuadrar(m.apoyo, [{ ...q, x: q.x - 2, y: q.y - 2 }, { ...q, x: q.x + 2, y: q.y + 2 }]); if (r.toca) { const s = px(r.toca); encuadrar(m.piso, [{ ...s, x: s.x - 7, y: s.y - 7 }, { ...s, x: s.x + 7, y: s.y + 7 }]); } else m.piso.style.display = 'none';
  }
}
/* Rótulo en SVG: el control mide el texto que de verdad se ve (tamaño, cortes y si el subtítulo lo pisa). */
let svg = null; let lapiz = null; const LETRA = "'Bricolage Grotesque','Montserrat',sans-serif";
export function rotulo(texto, k = 1, { alto = 92, tam = 74 } = {}) {
  if (!svg) { svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width', W); svg.setAttribute('height', H); svg.style.cssText = 'position:absolute;left:0;top:0;z-index:6;pointer-events:none;overflow:visible'; raiz.appendChild(svg); lapiz = document.createElement('canvas').getContext('2d'); }
  svg.style.display = texto && k > 0.01 ? 'block' : 'none'; if (!texto) return;
  lapiz.font = `800 ${tam}px ${LETRA}`; const filas = []; for (const p of texto.split(' ')) { const u = filas.length - 1; if (u >= 0 && lapiz.measureText(`${filas[u]} ${p}`).width <= W - 72) filas[u] += ` ${p}`; else filas.push(p); }
  while (svg.children.length > filas.length) svg.lastChild.remove(); while (svg.children.length < filas.length) { const n = document.createElementNS(NS, 'text'); n.setAttribute('data-vc-letras', 'rotulo'); n.setAttribute('text-anchor', 'middle'); n.style.cssText = `font-family:${LETRA};font-weight:800;fill:#fff;stroke:#2a1710;stroke-width:14px;stroke-linejoin:round;paint-order:stroke fill`; svg.appendChild(n); }
  const cy = alto + filas.length * tam * 0.51; const s = 0.7 + 0.3 * k; filas.forEach((f, i) => { const n = svg.children[i]; n.textContent = f; n.style.fontSize = `${tam}px`; n.setAttribute('transform', `translate(360 ${cy}) scale(${s})`); n.setAttribute('x', 0); n.setAttribute('y', tam * ((i - (filas.length - 1) / 2) * 1.02 + 0.35)); }); svg.style.opacity = String(Math.min(1, k * 2));
}
