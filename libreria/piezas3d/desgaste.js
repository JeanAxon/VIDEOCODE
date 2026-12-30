// Desgaste compartido: nada sale de fábrica recién comprado. Brillo desigual de tanto tocarlo, manchas leves, polvo en lo que mira
// arriba, rayones finos y cantos gastados. Se calcula en el material, sobre la propia pieza: no añade triángulos ni órdenes de dibujo,
// no resbala cuando la pieza se mueve y sale igual en cualquier fotograma. Ciudad y campo ya traen el suyo (ciudad3d/realce.js).
import { dibujoRuido } from '../ciudad3d/realce.js';

/** Fuerza general, compartida por todo lo gastado: 0 lo apaga sin rehacer materiales. */
export const FUERZA = { value: 1 };
const PROPIOS = /^(casa_|pinturaMetal|tejido|material )/; // materiales con código propio que admiten desgaste encima; piel, pelo, ojos, agua y ciudad, no
const DE_VIVO = /^(cine_|capas_pelo|hilos_pelo|insecto_)/;

const CABEZA = `varying vec3 vGasP, vGasN; varying float vGasY; uniform sampler2D uGasR; uniform float uGasF, uGasK; float gGasPul = 0.;
vec4 gasTri(vec3 p, vec3 w) { return texture2D(uGasR, p.zy) * w.x + texture2D(uGasR, p.xz + .31) * w.y + texture2D(uGasR, p.xy + .67) * w.z; }`;
const CUERPO = (tela) => `{ float gF = uGasF * uGasK; if (gF > 0.) {
  vec3 w = pow(abs(normalize(vGasN)), vec3(4.)); w /= w.x + w.y + w.z; vec4 a = gasTri(vGasP * .42, w), b = gasTri(vGasP * 1.9, w); float cerca = smoothstep(.012, .002, length(fwidth(vGasP)));
  ${tela ? `float uso = smoothstep(.38, .66, a.r * .6 + b.g * .4); diffuseColor.rgb *= 1. + gF * ((a.g - .5) * .16 + (b.r - .5) * .10); // lavada: unas zonas más claras y apagadas que otras
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(.3, .55, .15))) * 1.12, gF * .12 * uso);` : `
  float pul = 1. - smoothstep(.25, .85, roughnessFactor), mano = smoothstep(.44, .64, b.g * .55 + a.g * .45), raya = texture2D(uGasR, vec2(dot(vGasP, vec3(7.3, .37, 5.1)), dot(vGasP, vec3(.31, 1.1, -.42)))).b;
  gGasPul = gF * ((mano - .4) * .30 + (raya - .5) * .16 * cerca) * mix(.45, 1., pul); roughnessFactor = clamp(roughnessFactor + gGasPul, .05, 1.);
  diffuseColor.rgb *= 1. + gF * ((a.r - .5) * .055 + (b.r - .5) * .025 + (b.b - .5) * .05 * cerca); // color nunca del todo parejo
  float sucio = smoothstep(.45, .85, a.g * .5 + b.a * .5) * uGasK * uGasK; // manchas: apenas en lo cuidado, claras desde nivel 1.6 diffuseColor.rgb *= mix(vec3(1.), vec3(.80, .765, .70), min(sucio * uGasF * .13, .8));
  float polvo = smoothstep(.75, .98, vGasY) * (.35 + .65 * smoothstep(.4, .62, a.a)) * gF; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .39, .35), polvo * .05); roughnessFactor = mix(roughnessFactor, .85, polvo * .22);
  #ifdef FLAT_SHADED
  vec3 vNormal = cross(dFdx(vViewPosition), dFdy(vViewPosition)); // un material de caras planas no trae normal: sin esto no se dibuja
  #endif
  vec3 P = -vViewPosition, N = normalize(vNormal), px = dFdx(P), py = dFdy(P); float curva = (dot(dFdx(N), px) + dot(dFdy(N), py)) / max(dot(px, px) + dot(py, py), 1e-9);
  float canto = smoothstep(30., 110., curva) * smoothstep(.47, .60, b.g * .6 + b.b * .4) * cerca * gF; // solo cantos hacia fuera, a trozos
  vec3 debajo = mix(diffuseColor.rgb * 1.25 + .05, vec3(dot(diffuseColor.rgb, vec3(.3, .55, .15))) * 1.1 + .06, .45); diffuseColor.rgb = mix(diffuseColor.rgb, debajo, canto * .4);`}
} }`;

function clave(m) { return Object.hasOwn(m, 'customProgramCacheKey') ? m.customProgramCacheKey() : ''; }
function admite(m, vivo) {
  if (!m?.isMeshStandardMaterial || m.transparent || m.toneMapped === false || m.userData.gastado || m.emissiveMap || (m.emissive && m.emissive.getHex() && m.emissiveIntensity > 0)) return false;
  if (vivo) return Boolean(m.userData.tela) || (m.specularIntensity <= .2 && Boolean(m.map)); // de una persona, solo la ropa
  return !Object.hasOwn(m, 'onBeforeCompile') || PROPIOS.test(clave(m));
}
/**
 * Gasta todo lo que haya en `raiz` (una pieza ya montada). nivel: 0 nuevo · 1 usado (normal) · 1.6 muy vivido.
 * Reconoce solo a personas y animales, y de ellos toca nada más que la ropa. Devuelve cuántos materiales cambió.
 */
export function gastar(raiz, { nivel = 1 } = {}) {
  let vivo = false; const lista = new Set();
  raiz.traverse((o) => { for (const m of [o.material].flat()) if (m) { lista.add(m); if (DE_VIVO.test(clave(m))) vivo = true; } });
  let n = 0;
  for (const m of lista) {
    if (!admite(m, vivo)) continue;
    const tela = Boolean(m.userData.tela) || vivo || (m.roughness > .85 && !m.metalness && Boolean(m.map)), antes = m.onBeforeCompile, k = clave(m); m.userData.gastado = nivel; n += 1; const cuanto = nivel * (m.userData.desgaste ?? 1); /* una pieza puede pedir menos: la pintura de un carro no se mancha como una pared */
    m.onBeforeCompile = (s, R) => {
      antes.call(m, s, R); Object.assign(s.uniforms, { uGasR: { value: dibujoRuido() }, uGasF: FUERZA, uGasK: { value: cuanto } });
      s.vertexShader = `varying vec3 vGasP, vGasN; varying float vGasY;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\nvGasP = position * length(modelMatrix[0].xyz); vGasN = normal; vGasY = normalize(mat3(modelMatrix) * normal).y;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${CABEZA}`).replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\n${CUERPO(tela)}`)
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoatRoughness = clamp(material.clearcoatRoughness + max(gGasPul, 0.) * .8, .0525, 1.);\n#endif');
    };
    m.customProgramCacheKey = () => `${k}|gasta${tela ? 't' : 'd'}`; m.needsUpdate = true;
  }
  return n;
}
