// Pintar un carro por capas, en la propia chapa: daño, lijado, masilla, fondo, color y barniz. Sirve para un golpe o para el carro entero.
import * as THREE from 'three';
import { RUIDO } from './materiales.js';

/** Se engancha a una `pinturaMetal`. `grupo`: el objeto en cuyas medidas se da la zona. */
export function crearPinturaCapas(material, grupo, { largo = 4.8 } = {}) {
  const u = { uInvP: { value: new THREE.Matrix4() }, uZona: { value: new THREE.Vector4(0, 0, 0, 0.3) }, uCapas: { value: new THREE.Vector4() }, uFin: { value: new THREE.Vector3() }, uNuevo: { value: new THREE.Color() }, uTodo: { value: 0 }, uActiva: { value: 0 } };
  const antes = material.onBeforeCompile; const clave = material.customProgramCacheKey.bind(material);
  material.onBeforeCompile = (s, r) => {
    antes.call(material, s, r); Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vZona; uniform mat4 uInvP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvZona = (uInvP * modelMatrix * vec4(position, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vZona; uniform vec4 uZona, uCapas; uniform vec3 uFin, uNuevo; uniform float uTodo, uActiva; float gBarniz = 1.;\n${RUIDO}
        float capaP(float k, float tam, float borde){ if (k <= 0.) return 0.; vec3 d = vZona - uZona.xyz; float r = uZona.w * (uTodo > .5 ? 1. : tam), n = ruM(vZona * (uTodo > .5 ? 3. : 14.)) - .5; float dentro = uTodo > .5 ? 1. : 1. - smoothstep(1. - borde, 1., length(d) / r + n * .22); float avance = d.x / r * .5 + .5 + n * .06; return dentro * (1. - smoothstep(k * 1.25 - .12, k * 1.25, avance + .06)); }`)
      .replace('#include <clearcoat_normal_fragment_maps>', `#include <clearcoat_normal_fragment_maps>
        if (uActiva > .5) {
          vec3 d = vZona - uZona.xyz; float r = uZona.w; vec3 vieja = diffuseColor.rgb;
          float dano = uCapas.x;
          float lija = capaP(uCapas.y, 1., .35), masa = uTodo > .5 ? 0. : capaP(uCapas.z, .72, .25), fondo = capaP(uCapas.w, 1.08, .22), tinta = capaP(uFin.x, 1.75, .3), barniz = capaP(uFin.y, 2.05, .3);
          float sano = max(masa, max(fondo, tinta));
          // golpe: hundido liso con arruga; el raspón llega al metal y se oxida en el borde
          if (dano > 0. && uTodo < .5) {
            float q = length(d) / (r * .8), hondo = exp(-q * q * 4.5) * (1. - masa) * (1. - smoothstep(.6, 1., uCapas.z)) * dano;
            vec3 cuesta = (viewMatrix * vec4(d / (r * .8), 0.)).xyz * hondo * 2.6; float arr = ruM(vZona * vec3(9., 30., 9.)) - .5; cuesta += (viewMatrix * vec4(arr, -arr, arr, 0.)).xyz * hondo * .9;
            normal = normalize(normal - cuesta); clearcoatNormal = normalize(clearcoatNormal - cuesta);
            float raya = 0.; for (int i = 0; i < 9; i++) { float f = float(i), h1 = azM(vec3(f, 3., 1.)), h2 = azM(vec3(f, 7., 5.)), h3 = azM(vec3(f, 11., 2.)); float y = d.y - r * (.34 - .62 * h1 * h1 - .04 * f) - d.x * (.16 + .10 * (h2 - .5)) - .010 * (ruM(vec3(vZona.x * 7., f, 2.)) - .5), g = r * (.0016 + .011 * h3 * h3 * h3); float larga = 1. - smoothstep(.16 + .34 * h2, .24 + .36 * h2, abs(d.x / r + .5 * (h1 - .5))); raya = max(raya, larga * step(.18, ruM(vec3(vZona.x * 55., f * 3., 1.))) * (1. - smoothstep(g * .7, g * 1.15 + fwidth(y), abs(y) + g * .5 * (ruM(vZona * 210.) - .5)))); }
            float roce = exp(-pow((d.y - d.x * .16) / (r * .30), 2.) - pow(d.x / (r * .5), 2.)) * smoothstep(.52, .72, ruM(vec3(vZona.x * 14., (vZona.y - d.x * .16) * 330., 4.))) * dano * (1. - sano) * (1. - lija); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.30), roce * .5); roughnessFactor = mix(roughnessFactor, .8, roce);
            raya *= dano * (1. - sano) * (1. - smoothstep(r * .95, r * 1.25, length(d))); float oxido = raya * smoothstep(.42, .75, ruM(vZona * 23.)) * .85;
            diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.34), vec3(.13, .045, .018), oxido), raya * (1. - lija)); roughnessFactor = mix(roughnessFactor, mix(.5, .95, oxido), raya); metalnessFactor = mix(metalnessFactor, .8 * (1. - oxido), raya); gBarniz *= 1. - raya; }
          float hilo = ruM(vec3(vZona.x * 40., vZona.y * 700., vZona.z * 700.)); float metal = uTodo > .5 ? 0. : 1. - smoothstep(.35, .62, length(d) / r + (ruM(vZona * 25.) - .5) * .25);
          diffuseColor.rgb = mix(diffuseColor.rgb, mix(mix(vieja, vec3(.2), .38), vec3(.30, .305, .31), metal) * (.86 + .28 * hilo), lija); roughnessFactor = mix(roughnessFactor, .72, lija); metalnessFactor = mix(metalnessFactor, .55 * metal, lija); gBarniz *= 1. - lija;
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .27, .13) * (.9 + .2 * ruM(vZona * vec3(20., 90., 20.))), masa); roughnessFactor = mix(roughnessFactor, .9, masa); metalnessFactor *= 1. - masa; gBarniz *= 1. - masa;
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.125, .13, .137) * (.97 + .06 * hilo), fondo); roughnessFactor = mix(roughnessFactor, .82, fondo); metalnessFactor *= 1. - fondo; gBarniz *= 1. - fondo;
          float ladeoP = 1. - abs(dot(normalize(normal), normalize(vViewPosition)));
          diffuseColor.rgb = mix(diffuseColor.rgb, uNuevo * mix(1.22, .5, pow(ladeoP, 1.6)), tinta); roughnessFactor = mix(roughnessFactor, .62, tinta); metalnessFactor = mix(metalnessFactor, .45, tinta); gBarniz *= 1. - tinta;
          roughnessFactor = mix(roughnessFactor, .36, barniz); metalnessFactor = mix(metalnessFactor, .6, barniz); gBarniz = mix(gBarniz, 1., barniz);
        }`).replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat *= gBarniz;');
  };
  material.customProgramCacheKey = () => `${clave()}_capas`; material.needsUpdate = true;
  /**
   * zona: { centro: [x, y, z], radio } en medidas del grupo, o 'todo'. Cada capa va de 0 a 1 y avanza de atrás hacia delante:
   * dano, lijado, masilla, fondo, color, barniz. `tono`: color nuevo (sin él, el mismo).
   */
  const poner = (p) => {
    u.uActiva.value = p ? 1 : 0; if (!p) return; const { zona = 'todo', dano = 0, lijado = 0, masilla = 0, fondo = 0, color = 0, barniz = 0, tono = null } = p; grupo.updateWorldMatrix(true, false); u.uInvP.value.copy(grupo.matrixWorld).invert();
    const todo = zona === 'todo'; u.uTodo.value = todo ? 1 : 0; if (todo) u.uZona.value.set(0, 0.7, 0, largo / 2); else u.uZona.value.set(...zona.centro, zona.radio); u.uCapas.value.set(dano, lijado, masilla, fondo); u.uFin.value.set(color, barniz, 0); u.uNuevo.value.set(tono || material.color);
  };
  return { poner };
}
