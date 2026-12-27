// Fotos impresas con los personajes de verdad: se posan, se retratan una vez en una lámina y la lámina va dentro de un marco.
// La usan la foto familiar (escena 10) y el retrato antiguo (escena 15).
import * as THREE from 'three';
import { caja, madera, mate, malla, lienzo } from './malla.js';
import { renderizador } from './montaje.js';

const raizDe = (o) => { let r = o; while (r.parent) r = r.parent; return r; };

/** Jardín de domingo desenfocado, detrás del grupo; el pasto llega hasta los pies. */
export function telonJardin() {
  const g = new THREE.Group(); const az = (i) => { const v = Math.sin(i * 53.3 + 2.9) * 6131.7; return v - Math.floor(v); };
  const fondo = lienzo(1024, 768, (c, W, H) => { const f = c.createLinearGradient(0, 0, 0, H); f.addColorStop(0, '#bfe0ea'); f.addColorStop(0.30, '#dcebd0'); f.addColorStop(0.42, '#7fa65c'); f.addColorStop(1, '#5d8a45'); c.fillStyle = f; c.fillRect(0, 0, W, H); for (let i = 0; i < 260; i += 1) { const x = W * az(i); const y = H * (0.26 + 0.66 * az(i + 300)); const r = 26 + 70 * az(i + 600); const q = c.createRadialGradient(x, y, 0, x, y, r); const t = ['150,190,96', '74,118,54', '196,214,130', '58,98,52'][i % 4]; q.addColorStop(0, `rgba(${t},.34)`); q.addColorStop(0.75, `rgba(${t},.24)`); q.addColorStop(1, `rgba(${t},0)`); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); } });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 5.2), new THREE.MeshBasicMaterial({ map: fondo })); p.position.set(0, 2.3, -2.4); g.add(p);
  const suelo = malla(new THREE.PlaneGeometry(9, 5), mate('#6f9a4c', { roughness: 1, specularIntensity: 0.1 }), 0, 0.0, 0); suelo.rotation.x = -Math.PI / 2; g.add(suelo); g.visible = false; return g;
}

/** Marco con cristal: `ancho` y `alto` son los de la foto; `paspartu`, el cartón claro que la rodea. La foto mira a +Z. */
export function crearFoto({ ancho, alto, paspartu = 0.05, px = 1100, sepia = false, color = '#7a4a2a', moldura = 0.045 }) {
  const g = new THREE.Group(); const lamina = new THREE.WebGLRenderTarget(px, Math.round((px * alto) / ancho), { type: THREE.HalfFloatType, samples: 4 }); const m = madera(color); const W = ancho / 2 + paspartu; const H = alto / 2 + paspartu;
  const mat = new THREE.MeshBasicMaterial({ map: lamina.texture });
  if (sepia) mat.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
    float vcL = dot(diffuseColor.rgb, vec3(.30, .59, .11)); vec2 vcC = vMapUv - .5; diffuseColor.rgb = mix(vec3(.055, .028, .014), vec3(.98, .76, .47), smoothstep(0., .85, vcL)) * (1. - 1.1 * dot(vcC, vcC));`); };
  g.add(caja(W * 2, H * 2, 0.02, mate(sepia ? '#cdb68c' : '#f6efe0', { roughness: 1, specularIntensity: 0.1 }), 0, 0, -0.012, 0.002));
  for (const s of [-1, 1]) g.add(caja((W + moldura) * 2, moldura, 0.055, m, 0, s * (H + moldura / 2), 0, 0.014), caja(moldura, H * 2, 0.055, m, s * (W + moldura / 2), 0, 0, 0.014));
  const foto = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), mat); foto.position.z = 0.002; g.add(foto); g.foto = foto; g.lista = false;
  /** Retrata una sola vez: `prepara()` deja la escena como en la foto. Después, quien llama vuelve a montar su plano. */
  g.retratar = (e, camaraFoto, prepara) => { if (g.lista) return g; g.lista = true; const visto = g.visible; g.visible = false; prepara(); const esc = raizDe(e.grupo); esc.updateMatrixWorld(true); camaraFoto.updateMatrixWorld(true); const r = renderizador; const previo = r.getRenderTarget(); r.setRenderTarget(lamina); r.clear(); r.render(esc, camaraFoto); r.setRenderTarget(previo); g.visible = visto; return g; };
  return g;
}

/** Cámara de retrato: encuadra exactamente de y0 a y1 en el plano z = zPlano, sin inclinarse, para que las alturas no se deformen. */
export function camaraRetrato({ x = 0, y0, y1, ancho, zPlano, d = 9 }) { const h = y1 - y0; const c = new THREE.PerspectiveCamera((2 * Math.atan(h / 2 / d) * 180) / Math.PI, ancho / h, 0.1, 40); c.position.set(x, (y0 + y1) / 2, zPlano + d); c.lookAt(x, (y0 + y1) / 2, zPlano); return c; }

/** Raya punteada horizontal de `largo` metros. */
export function rayaPunteada(largo, { color = '#d8402f', grueso = 0.007, paso = 0.034 } = {}) { const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color }); const n = Math.round(largo / paso); for (let i = 0; i < n; i += 1) { const q = new THREE.Mesh(new THREE.BoxGeometry(paso * 0.62, grueso, 0.003), m); q.position.x = -largo / 2 + (i + 0.5) * (largo / n); g.add(q); } return g; }
