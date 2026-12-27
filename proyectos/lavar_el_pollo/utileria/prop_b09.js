// Parte 09 (y 10): cocina en penumbra para que solo brille la bacteria, agarre de tela y mano apoyada en la cubierta.
import * as THREE from 'three';
import { MESON } from './cocina_casa.js';
import { crearHoja } from './ensalada.js';
import { muñecaEn } from './manos.js';
const mez = (a, b, k) => a + (b - a) * k; const AZUL = new THREE.Color('#a9bfe8');
/** Baja las luces de la casa y pone un anochecer tras la ventana. Se llama justo después de `C.limpio`, que lo deshace en el fotograma siguiente. */
export function penumbra(C, ctx, k = 1, { queda = 0.36, ambiente = 0.20 } = {}) {
  C.luz.forEach(({ o }) => { o.intensity *= mez(1, queda, k); o.color.lerp(AZUL, 0.45 * k); }); ctx.escena.environmentIntensity = mez(0.55, ambiente, k); if (k < 0.01) return;
  noche(C).material.opacity = 0.88 * k;
}
/** Anochecer tras la ventana, sin tocar ninguna luz. */
export function noche(C) {
  const n = C.tener('noche', () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 2.5), new THREE.MeshBasicMaterial({ color: '#2c405f', transparent: true })); m.position.set(0.04, 2.95, -3.2); return m; }); n.material.opacity = 0.88; return n;
}
/** El «casi»: una hoja grande y a la vista, delante del plato, que nunca se enciende. Devuelve la función que hay que llamar después de `brillar`. */
export function hojaSana(plato, { giro = 0.72, inclina = 0.86 } = {}) {
  const R = plato.R; const sana = crearHoja(4.4, R * 0.82, R * 0.36); const q = sana.geometry.attributes.color; const verde = new THREE.Color('#5fae22'); const c = new THREE.Color(); for (let i = 0; i < q.count; i += 1) { c.setRGB(q.getX(i), q.getY(i), q.getZ(i)).lerp(verde, 0.62); q.setXYZ(i, c.r, c.g, c.b); } /* sin nervio blanco: la luz violeta lo volvía gris */ sana.rotation.order = 'YXZ'; sana.rotation.set(inclina, giro, 0); sana.position.set(Math.sin(giro) * R * 0.20, R * 0.70, Math.cos(giro) * R * 0.20); sana.material.emissive = new THREE.Color('#3f8f14'); plato.grupo.add(sana);
  const otra = plato.hojas[plato.hojas.length - 1]; return (k) => { otra.material.emissiveIntensity = 2.6 * Math.min(1, Math.max(0, k * 8 - 7)); sana.material.emissiveIntensity = 0.45 * Math.min(1, k * 1.5); };
}
/** Puño que agarra una punta de tela en `punto` (el centro del puño cae ahí). */
export const agarraTela = (p, s, punto, dedos, palma, codo) => ({ en: muñecaEn(p, s, punto, [0, -0.045, 0.085], dedos, palma), dedos, palma, pose: 'agarre', codo });
/** Mano plana en la cubierta; `x`, `z`: la muñeca. */
export const enCubierta = (s, x, z = 0.13) => ({ en: [x, MESON + 0.050, z], dedos: [-s * 0.18, -0.06, 1], palma: [0, -1, -0.04], pose: 'apoyada', codo: [s * 0.7, -0.4, -0.6] });
/** Trapo a cuadros sin el hilo fino de la tela: de cerca y en movimiento hacía rayitas (mismo arreglo que en la 08). */
export function sinHilo(trapo) {
  const l = document.createElement('canvas'); l.width = l.height = 256; const g = l.getContext('2d'); g.fillStyle = '#fff8ea'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#d5342a'; g.globalAlpha = 0.70; g.fillRect(0, 0, 128, 256); g.fillRect(0, 0, 256, 128);
  const m = trapo.malla.material; const x = new THREE.CanvasTexture(l); x.colorSpace = THREE.SRGBColorSpace; x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.copy(m.map.repeat); x.anisotropy = 16; m.map = x; m.needsUpdate = true; return trapo;
}
