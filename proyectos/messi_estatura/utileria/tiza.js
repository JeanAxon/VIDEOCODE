// Silueta dibujada con tiza: relleno liso con trazos diagonales y un contorno claro. No es una persona presente ni un recorte: es un dibujo.
import * as THREE from 'three';

const RUIDO = 'float ruidoT(vec2 p){ return 0.5 + 0.25 * sin(p.x * 41.0 + 3.0 * sin(p.y * 23.0)) + 0.25 * sin(p.y * 57.0 + 2.0 * sin(p.x * 31.0)); }';
const conMundo = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vMundo;').replace('#include <project_vertex>', '#include <project_vertex>\n vMundo = (modelMatrix * vec4(transformed, 1.0)).xy;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vMundo;\n${RUIDO}`); };

/** Cambia toda la persona por su dibujo. `fuera(o)` dice qué mallas no se tocan (sombras de contacto). */
export function pintarTiza(raiz, color, fuera, { linea = '#f1ead6', px = 3.2 } = {}) {
  const relleno = new THREE.MeshBasicMaterial({ color }); const claro = new THREE.Color(linea);
  relleno.onBeforeCompile = (s) => { conMundo(s); s.uniforms.uClaro = { value: claro }; s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform vec3 uClaro;\nvoid main() {').replace('#include <color_fragment>', '#include <color_fragment>\n float q = (vMundo.x + vMundo.y) * 11.0 + 0.10 * sin(vMundo.y * 9.0); float an = fwidth(q); float raya = smoothstep(0.17 + an, 0.17 - an, abs(fract(q) - 0.5)); diffuseColor.rgb = mix(diffuseColor.rgb, uClaro, raya * (0.05 + 0.11 * ruidoT(vMundo)));'); };
  // contorno: la misma malla, un poco más ancha en pantalla y detrás del relleno
  const borde = new THREE.MeshBasicMaterial({ color: linea, side: THREE.BackSide });
  borde.onBeforeCompile = (s) => { conMundo(s); s.vertexShader = s.vertexShader.replace('vMundo = (', `vec2 nT = (normalMatrix * normal).xy; float lT = length(nT); mvPosition.z -= 0.035; gl_Position = projectionMatrix * mvPosition; if (lT > 1e-5) gl_Position.xy += (nT / lT) * vec2(${(px * 2 / 720).toFixed(6)}, ${(px * 2 / 1280).toFixed(6)}) * gl_Position.w;\n vMundo = (`); s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= 0.74 + 0.26 * ruidoT(vMundo * 1.7);'); };
  const mallas = []; raiz.traverse((o) => { if (o.isMesh && !fuera(o)) mallas.push(o); });
  for (const o of mallas) { o.material = relleno; o.castShadow = false; const b = new THREE.Mesh(o.geometry, borde); b.frustumCulled = false; b.onBeforeRender = () => { if (b.geometry !== o.geometry) b.geometry = o.geometry; }; o.add(b); }
}
