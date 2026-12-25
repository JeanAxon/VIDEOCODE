// Marco de la pared con los tres nietos que la suegra se imagina: tres niños de verdad, con la camisa y el bigote del novio.
// Se dibujan aparte y se pegan en la foto, así pueden parpadear a la vez sin salirse del marco.
import * as THREE from 'three';
import { crearPersona } from './persona.js';
import { caja, madera, lienzo, mate } from './malla.js';
import { renderizador } from './montaje.js';

export function crearMarcoNietos({ ancho = 1.5, alto = 1.12 } = {}) {
  // moldura de siempre por fuera; por dentro, filete dorado y paspartú claro: se lee como retrato de estudio enmarcado
  const grupo = new THREE.Group(); const m = madera('#7a4a2a'); const b = 0.09; const bm = 0.052; const W2 = ancho / 2 + b; const H2 = alto / 2 + b;
  for (const s of [-1, 1]) grupo.add(caja(W2 * 2, bm, 0.09, m, 0, s * (H2 - bm / 2), 0, 0.022), caja(bm, H2 * 2, 0.09, m, s * (W2 - bm / 2), 0, 0, 0.022));
  const dorado = mate('#c79a4a', { roughness: 0.4, metalness: 0.35 }); const carton = mate('#f6efe0', { roughness: 1, specularIntensity: 0.1 }); const bisel = mate('#ffffff', { roughness: 0.9 });
  const aro = (dx, dy, an, mat, z, fondo) => { for (const s of [-1, 1]) grupo.add(caja((dx + an) * 2, an, fondo, mat, 0, s * (dy + an / 2), z, 0.003), caja(an, dy * 2, fondo, mat, s * (dx + an / 2), 0, z, 0.003)); };
  aro(W2 - bm - 0.010, H2 - bm - 0.010, 0.012, dorado, 0.026, 0.03); const px = 0.012; aro(ancho / 2 - px, alto / 2 - px, b - bm + px, carton, 0.010, 0.02); aro(ancho / 2 - px - 0.005, alto / 2 - px - 0.005, 0.006, bisel, 0.008, 0.02);
  // telón de estudio pintado a brocha: claro detrás de las cabezas, oscuro en las esquinas
  const escena = new THREE.Scene(); escena.background = lienzo(768, 573, (g, W, H) => { g.fillStyle = '#8d7a63'; g.fillRect(0, 0, W, H); const az = (i) => { const v = Math.sin(i * 71.3 + 3.7) * 4173.1; return v - Math.floor(v); }; for (let i = 0; i < 230; i += 1) { const x = W * az(i); const y = H * az(i + 400); const r = 40 + 95 * az(i + 800); const f = g.createRadialGradient(x, y, 0, x, y, r); const c = i % 2 ? '222,202,168' : '84,64,50'; f.addColorStop(0, `rgba(${c},.13)`); f.addColorStop(1, `rgba(${c},0)`); g.fillStyle = f; g.fillRect(x - r, y - r, r * 2, r * 2); } const l = g.createRadialGradient(W / 2, H * 0.42, 20, W / 2, H * 0.42, W * 0.5); l.addColorStop(0, 'rgba(240,222,188,.55)'); l.addColorStop(1, 'rgba(240,222,188,0)'); g.fillStyle = l; g.fillRect(0, 0, W, H); const v = g.createRadialGradient(W / 2, H * 0.45, W * 0.28, W / 2, H * 0.5, W * 0.66); v.addColorStop(0, 'rgba(38,24,16,0)'); v.addColorStop(1, 'rgba(38,24,16,.62)'); g.fillStyle = v; g.fillRect(0, 0, W, H); });
  const luz = (c, i, p) => { const l = new THREE.DirectionalLight(c, i); l.position.set(...p); escena.add(l); }; luz('#fff0d6', 2.4, [2.4, 3.4, 4]); luz('#9fd0e6', 0.8, [-4, 2, 2]); luz('#ffc98a', 1.2, [1.5, 3, -3]); escena.add(new THREE.HemisphereLight('#fff3df', '#a86a48', 0.9));
  const nietos = [-0.93, 0, 0.93].map((x, i) => { const p = crearPersona('nieto', { ropa: 'camisa' }); escena.add(p.grupo); p.brilloOjos({ luz: 1, ventana: [0.5, 0.9, 0.9], reflejo: 0.9 }); p.sitio = [x, p.alto, i === 1 ? 0.12 : 0]; return p; });
  const camara = new THREE.PerspectiveCamera(21, ancho / alto, 0.1, 30); camara.position.set(0, 1.86, 5.9); camara.lookAt(0, 1.80, 0);
  const lamina = new THREE.WebGLRenderTarget(1200, Math.round((1200 * alto) / ancho), { type: THREE.HalfFloatType, samples: 4 });
  const foto = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), new THREE.MeshBasicMaterial({ map: lamina.texture })); foto.position.z = 0.012; grupo.add(foto);
  /** cierra 0..1: parpadeo de los tres a la vez. Hay que llamarlo en cada fotograma donde se vea. */
  grupo.pintar = ({ cierra = 0, cara = {} } = {}, ambiente = null) => {
    escena.environment = ambiente; escena.environmentIntensity = 0.3;
    for (const p of nietos) p.posar({ pos: p.sitio, cabeza: [0.02, 0, 0], cara: { pena: 0.1, ceja: 0.1, boca: -0.15, ancho: 0.05, ...cara, abre: 0.95 * (1 - cierra) } });
    const r = renderizador; const previo = r.getRenderTarget(); r.setRenderTarget(lamina); r.render(escena, camara); r.setRenderTarget(previo); return grupo;
  };
  grupo.nietos = nietos; return grupo;
}
