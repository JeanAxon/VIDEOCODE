// Pantalla partida arriba y abajo: dos lugares a la vez, cada uno dibujado con su propia cámara (beat 13).
// Uso en un plano: const m = mitades(e); m.pintar(0, (cam) => { e.lado(…); …; cam(pos, mira) }, ambiente); m.pintar(1, …); e.lado('nada'); m.poner(camara(...), 0.5)
import * as THREE from 'three';
import { V3 } from './malla.js';

export function mitades(e) {
  if (e.mitades) return e.mitades; const r = e.base.renderizador; const escena = e.base.escena; const g = e.extra(new THREE.Group());
  const lados = [0, 1].map(() => { const rt = new THREE.WebGLRenderTarget(1080, 1920, { type: THREE.HalfFloatType, samples: 4 }); const cam = new THREE.PerspectiveCamera(34, 9 / 16, 0.03, 60); const p = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: rt.texture, depthTest: false, depthWrite: false })); p.renderOrder = 900; p.frustumCulled = false; g.add(p); return { rt, cam, p }; });
  const banda = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, depthTest: false, depthWrite: false })); banda.renderOrder = 901; banda.frustumCulled = false; g.add(banda);
  /** i: 0 arriba, 1 abajo. Lo que se mira queda en el centro de su mitad; `cam(pos, mira, fov)` usa la misma escala que un plano a cuadro completo. */
  g.pintar = (i, montar, ambiente = 0.34) => { const { rt, cam } = lados[i]; const antes = escena.environmentIntensity; escena.environmentIntensity = ambiente; montar((pos, mira, fov = 34) => { cam.position.set(...pos); cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(...mira); cam.updateMatrixWorld(true); return cam; }); escena.updateMatrixWorld(true); const previo = r.getRenderTarget(); r.setRenderTarget(rt); r.clear(true, true, true); r.render(escena, cam); r.setRenderTarget(previo); escena.environmentIntensity = antes; };
  /** corte: parte del alto que ocupa la mitad de arriba (0 a 1). */
  g.poner = (c, corte = 0.5) => { g.visible = true; const d = 1; const H = 2 * d * Math.tan((c.fov * Math.PI) / 360); const W = H * 9 / 16; g.position.copy(c.position).add(V3(0, 0, -d).applyQuaternion(c.quaternion)); g.quaternion.copy(c.quaternion); [[corte, 0.5 - corte / 2], [1 - corte, -corte / 2]].forEach(([h, y], i) => { const { p, rt } = lados[i]; p.visible = h > 0.001; p.scale.set(W, H * Math.max(h, 1e-4), 1); p.position.set(0, y * H, 0); rt.texture.repeat.set(1, h); rt.texture.offset.set(0, 0.5 - h / 2); }); banda.scale.set(W, H * 0.008, 1); banda.position.set(0, (0.5 - corte) * H, 0); banda.visible = corte < 0.999; g.updateMatrixWorld(true); }; e.mitades = g; return g;
}
