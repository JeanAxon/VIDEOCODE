// La columna recién colada, vista de fuera: lisa, sin grieta, con sus fierros y el tubo blanco asomando arriba. Se moja de verdad.
import * as THREE from 'three';
import { caja } from './malla.js';
import { concreto } from './obra.js';
import { A, HC } from './columna.js';
import { crearArmado } from './cimbra.js';

/** Vuelve mojable cualquier material: `.agua({ sube, en, radio })`. sube = altura de la mancha desde el pie (m); en/radio = donde pega el chorro. */
export function mojable(m, { pie = 0, oscuro = [0.50, 0.53, 0.58], liso = 0.22, U = { uSube: { value: 0 }, uEn: { value: new THREE.Vector3() }, uRadio: { value: 0 } } } = {}) {
  const propio = { uPie: { value: pie }, uOscuro: { value: new THREE.Vector3(...oscuro) }, uLiso: { value: liso } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, propio); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPosL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPosL = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPosL; uniform float uPie; uniform float uSube; uniform vec3 uEn; uniform float uRadio; uniform vec3 uOscuro; uniform float uLiso;')
      .replace('#include <map_fragment>', `#include <map_fragment>
      vec3 pm = vPosL + vec3(0., uPie, 0.); float rz = .5*sin(pm.x*11.+pm.z*8.+2.*sin(pm.y*5.))+.3*sin(pm.x*27.-pm.z*19.)+.2*sin(pm.x*61.+pm.z*47.);
      float mojA = smoothstep(-.035,.035,uSube*(1.+.13*rz)-pm.y)*step(.001,uSube);
      vec3 dd = pm-uEn; dd.y = dd.y>0. ? dd.y : dd.y*.35; float mojB = (1.-smoothstep(uRadio*.8,uRadio*1.05+.001,length(dd)*(1.+.10*rz)))*step(.001,uRadio);
      float moj = max(mojA,mojB); diffuseColor.rgb *= mix(vec3(1.),uOscuro,moj);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, uLiso, moj);');
  }; m.customProgramCacheKey = () => 'mojable'; m.agua = ({ sube = 0, en = [0, 0, 0], radio = 0 } = {}) => { U.uSube.value = sube; U.uEn.value.set(...en); U.uRadio.value = radio; }; m.U = U; return m;
}
export function crearColumnaNueva({ tubo = true } = {}) {
  const g = new THREE.Group(); const m = mojable(concreto('#c4c0b6', { rep: [0.9, 0.9] }), { pie: HC / 2 }); g.add(caja(A, HC, A, m, 0, HC / 2, 0, 0.018));
  for (const y of [1.42, 2.86]) g.add(caja(A + 0.010, 0.020, A + 0.010, mojable(concreto('#b5b0a5', { rep: [0.6, 0.1] }), { pie: y, U: m.U }), 0, y, 0, 0.007));
  const a = crearArmado({ desde: HC - 0.05, tubo }); g.add(a); g.agua = m.agua; return g;
}
