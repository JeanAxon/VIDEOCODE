// Marcas invisibles que siguen a la escena 3D para que `auditar:visual` reconozca rostros, apoyos y superficies.
// Se calculan cada fotograma con la cámara real; no cambian la imagen.
import * as THREE from 'three';
import { V3, caja, mate, lienzo } from './malla.js';
let raiz = null; let svg = null; let caras = null;
const NS = 'http://www.w3.org/2000/svg';
const seVe = (o) => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
function recortar(puntos, cam) { // recorta contra el plano cercano y proyecta a píxeles
  const v = puntos.map((p) => p.clone().applyMatrix4(cam.matrixWorldInverse)); const z = -cam.near * 1.5; const r = [];
  v.forEach((a, i) => { const b = v[(i + 1) % v.length]; if (a.z <= z) r.push(a); if ((a.z <= z) !== (b.z <= z)) r.push(a.clone().lerp(b, (z - a.z) / (b.z - a.z))); });
  return r.map((p) => { p.applyMatrix4(cam.projectionMatrix); return [(p.x * 0.5 + 0.5) * 720, (0.5 - p.y * 0.5) * 1280]; });
}
/** Marca de estatura: raya punteada corta a la altura de la coronilla y una etiqueta con los centímetros. Cada una junto a su dueño, nunca de pared a pared. */
export function marcaEstatura(cm, color, alto) {
  const g = new THREE.Group(); const m = mate(color, { roughness: 0.9 }); for (let i = 0; i < 6; i += 1) g.add(caja(0.062, 0.022, 0.006, m, -0.47 + i * 0.094, 0, 0, 0.002));
  const t = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.17), mate('#ffffff', { roughness: 1, specularIntensity: 0.1, transparent: true, map: lienzo(512, 256, (c) => { c.fillStyle = color; c.beginPath(); c.roundRect(4, 4, 504, 248, 40); c.fill(); c.fillStyle = '#ffffff'; c.font = '800 168px SoraVideo, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(cm), 256, 138); }) })); t.position.set(0, 0.13, 0.004); g.add(t); g.position.y = alto; return g;
}
/** Rectángulo horizontal en el mundo: centro, ancho y fondo. */
export const mesaMarca = (id, x, y, z, w, d, de = null) => ({ id, y, de, puntos: () => [[-w, -d], [w, -d], [w, d], [-w, d]].map(([a, b]) => V3(x + a / 2, y, z + b / 2)) });
/** Objeto que se apoya: el punto sale de su caja real, no de un número escrito a mano. */
const caja3 = new THREE.Box3();
export const apoyoDe = (id, obj, y, tol = 0.03, si = null) => ({ id, obj, y, tol, si }); // si(): solo se mide cuando debe estar apoyado
export function pintarMarcas(contenedor, cam, plano, { rostros = [], apoyos = [], superficies = [] } = {}) {
  if (!raiz) { raiz = document.createElement('div'); raiz.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:50'; svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 720 1280'); svg.style.cssText = 'position:absolute;left:0;top:0;width:720px;height:1280px;overflow:hidden'; caras = document.createElement('div'); raiz.append(svg, caras); contenedor.append(raiz); }
  raiz.dataset.vcPlano = plano; const inf = { apoyos: [], rostros: [] };
  const sup = superficies.filter((s) => !s.de || seVe(s.de)).map((s) => { const p = recortar(s.puntos(), cam); return p.length > 2 ? `<polygon data-vc-superficie="${s.id}" points="${p.map((q) => q.map((n) => n.toFixed(1)).join(',')).join(' ')}" fill="#000" fill-opacity="0"/>` : ''; }).join('');
  const apo = apoyos.filter((a) => seVe(a.obj) && (!a.si || a.si())).map((a) => { let c; let y; if (a.punto) { c = a.punto(); y = c.y; } else { a.obj.updateWorldMatrix(true, true); caja3.setFromObject(a.obj, true); c = caja3.getCenter(V3()); y = caja3.min.y; } const v = V3(c.x, y, c.z).applyMatrix4(cam.matrixWorldInverse); const flota = Math.abs(y - a.y) > a.tol; inf.apoyos.push({ id: a.id, y: Number(y.toFixed(3)), piso: a.y, flota }); if (v.z > -cam.near) return ''; v.applyMatrix4(cam.projectionMatrix); const x = (v.x * 0.5 + 0.5) * 720; const Y = flota ? 4 : /* si flota, la marca sale de la superficie y la revisión falla */ (0.5 - v.y * 0.5) * 1280; return `<g><ellipse data-vc-apoyo="${a.id}" cx="${x.toFixed(1)}" cy="${Y.toFixed(1)}" rx="6" ry="3" fill="#000" fill-opacity="0"/></g>`; }).join('');
  svg.innerHTML = sup + apo;
  caras.innerHTML = rostros.filter((p) => seVe(p.cabeza)).map((p) => {
    const c = p.punto([0, -0.01, 0.12]); const d = p.direccion([0, 0, 1]); if (d.dot(cam.position.clone().sub(c).normalize()) < 0.15) return ''; const v = c.clone().applyMatrix4(cam.matrixWorldInverse); if (v.z > -0.3) return ''; const r = ((p.ficha.R * 0.98) / -v.z) * (1280 / 2 / Math.tan((cam.fov * Math.PI) / 360)); v.applyMatrix4(cam.projectionMatrix); const x = (v.x * 0.5 + 0.5) * 720; const y = (0.5 - v.y * 0.5) * 1280; inf.rostros.push({ id: p.tipo, x, y, r });
    return `<div data-vc-personaje="${p.tipo}" style="position:absolute;left:${(x - r).toFixed(1)}px;top:${(y - r).toFixed(1)}px;width:${(2 * r).toFixed(1)}px;height:${(2 * r).toFixed(1)}px"><div data-vc-rostro="${p.tipo}" style="position:absolute;inset:0;border-radius:50%"></div></div>`;
  }).join('');
  window.__MARCAS__ = inf; return inf;
}
