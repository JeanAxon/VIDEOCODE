// Retrovisor que refleja de verdad el asiento de atrás: dibuja la misma escena desde el espejo y la voltea.
import * as THREE from 'three';
import { caja, mate } from './malla.js';

/** `muestra` (y `.muestra`, que se puede llenar después): lo que solo se ve reflejado; déjalo invisible en la escena. `oculta`: lo que estorba delante del espejo. `luz` y `fuerza`: una luz que solo alumbra el reflejo. `sinSombra`: luz que en el reflejo no proyecta sombra (los asientos rayaban las caras). Mira hacia -Z. */
export function espejoAtras({ muestra, oculta = [], ancho = 0.80, alto = 0.36, desde = [0, 1.76, 0.35], hacia = [0, 1.63, -1.2], media = 0.55, luz = null, fuerza = 1, sinSombra = null }) {
  const g = new THREE.Group(); const rt = new THREE.WebGLRenderTarget(1280, Math.round((1280 * alto) / ancho), { type: THREE.HalfFloatType, samples: 4 }); rt.texture.wrapS = THREE.RepeatWrapping; rt.texture.repeat.x = -1;
  const d = Math.hypot(...desde.map((v, i) => v - hacia[i])); const cam = new THREE.PerspectiveCamera(THREE.MathUtils.radToDeg(2 * Math.atan((media * alto) / ancho / d)), ancho / alto, 0.05, 60); cam.position.set(...desde); cam.lookAt(...hacia);
  g.add(caja(ancho + 0.05, alto + 0.05, 0.05, mate('#17171c', { roughness: 0.5 }), 0, 0, 0.030, 0.02));
  const luna = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), new THREE.MeshBasicMaterial({ map: rt.texture })); luna.rotation.y = Math.PI; luna.position.z = 0.002; luna.frustumCulled = false; g.add(luna);
  g.muestra = []; let dentro = false; const pon = (l, v) => l.map((o) => { const q = o.grupo || o; const a = q.visible; q.visible = v; return () => { q.visible = a; }; });
  luna.onBeforeRender = (r, escena) => {
    if (dentro) return; dentro = true; const deshacer = [...pon([...muestra, ...g.muestra], true), ...pon([...oculta, g], false)]; if (luz) luz.intensity = fuerza; const dura = sinSombra?.shadow.intensity; if (sinSombra) sinSombra.shadow.intensity = 0; const antes = r.getRenderTarget(); const sombra = r.shadowMap.autoUpdate;
    r.shadowMap.autoUpdate = false; r.setRenderTarget(rt); r.clear(); r.render(escena, cam); r.setRenderTarget(antes); r.shadowMap.autoUpdate = sombra; deshacer.forEach((f) => f()); if (luz) luz.intensity = 0; if (sinSombra) sinSombra.shadow.intensity = dura; dentro = false;
  };
  return g;
}
