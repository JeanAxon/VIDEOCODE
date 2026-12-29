// Acabado de cómic impreso para cualquier material: luz en tres planos, trama de puntos en la sombra, color corrido en el filo y tinta en el contorno.
import * as THREE from 'three';

const TRAMA = `
  { vec3 b0 = max(diffuseColor.rgb, vec3(.02)); float l0 = dot(outgoingLight, vec3(.3,.59,.11)) / dot(b0, vec3(.3,.59,.11));
    float p1 = smoothstep(.30,.34,l0), p2 = smoothstep(.72,.77,l0);
    vec2 gi = mat2(.707,-.707,.707,.707) * gl_FragCoord.xy / uTrama; float pu = length(fract(gi) - .5); float gr = clamp((.80 - l0) * .9, 0., .46);
    vec3 som = b0 * vec3(.44,.34,.62), med = b0 * vec3(.84,.80,.88), luz = b0 * 1.12 + .03;
    vec3 cc = mix(som, med, p1); cc = mix(cc, som * 1.12, (1. - smoothstep(gr - .06, gr + .06, pu)) * (1. - p2) * p1 * .75); cc = mix(cc, luz, p2);
    float fr = pow(1. - abs(dot(normalize(normal), normalize(vViewPosition))), 3.); cc += (normal.x > 0. ? vec3(.05,.55,.75) : vec3(.85,.08,.45)) * smoothstep(.35,.55,fr) * .55;
    outgoingLight = cc; }
  #include <opaque_fragment>`;

/** Aplica el acabado a todo lo que cuelga de `raiz`. tinta: grosor del contorno (0 lo quita). */
export function comic(raiz, { trama = 7, tinta = 0.0055 } = {}) {
   const mallas = []; raiz.traverse((o) => { if (o.isMesh && o.material?.isMeshStandardMaterial && !o.userData.tinta && !o.userData.comic) { o.userData.comic = true; mallas.push(o); }; });
  for (const o of mallas) {
    const m = o.material; if (!m.userData.comic) { m.userData.comic = true; const antes = m.onBeforeCompile; const clave = m.customProgramCacheKey?.bind(m); m.onBeforeCompile = (s, r) => { antes?.call(m, s, r); s.uniforms.uTrama = { value: trama }; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTrama;').replace('#include <opaque_fragment>', TRAMA); }; m.customProgramCacheKey = () => `${clave ? clave() : ''}_comic`; m.needsUpdate = true; }
    if (tinta && !o.isInstancedMesh && !o.userData.sinTinta) { const c = new THREE.MeshBasicMaterial({ color: '#160b1c', side: THREE.BackSide }); c.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normalize(normal) * ${tinta.toFixed(5)};`).replace('#include <project_vertex>', '#include <project_vertex>\ngl_Position.z += .0009 * gl_Position.w;'); }; /* algo más lejos: en los pliegues no mancha */ c.customProgramCacheKey = () => `tinta_${tinta}`; const t = new THREE.Mesh(o.geometry, c); t.userData.tinta = true; t.castShadow = false; t.frustumCulled = false; o.add(t); }
  }
  return raiz;
}
