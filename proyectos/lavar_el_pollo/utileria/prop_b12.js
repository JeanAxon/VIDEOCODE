// Parte 12: la fuente donde la suegra «cura» el pollo, con su jugo, y las bacterias que se bañan en él tan tranquilas.
import * as THREE from 'three';
import { crearBacteria } from './bacteria.js';
import { M, V, al, sombra, suave, torno } from './base_objetos.js';
export const FUENTE = { A: 0.56, B: 0.54, jugo: 0.062 };
const giroA = (n) => new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(...n).normalize());
/** Fuente ovalada de peltre blanco con filo azul, medio llena de jugo de limón y vinagre. Su fondo está en y = 0. */
export function crearFuente() {
  const { A, B, jugo } = FUENTE; const grupo = new THREE.Group(); const loza = M('#fbf7ee', 0.26, { clearcoat: 0.9, clearcoatRoughness: 0.12, side: THREE.DoubleSide }); const filo = M('#2f6fae', 0.3, { clearcoat: 0.8, side: THREE.DoubleSide }); const cuerpo = new THREE.Group(); cuerpo.scale.set(A, 1, B); grupo.add(cuerpo);
  cuerpo.add(torno([[0, 0.004], [0.70, 0.004], [0.84, 0.020], [0.92, 0.085], [0.985, 0.108], [1.0, 0.100], [0.945, 0.070], [0.86, 0.0], [0.70, -0.004], [0, -0.004]], loza, 110), torno([[0.972, 0.107], [0.990, 0.113], [1.008, 0.104], [0.998, 0.095]], filo, 110));
  const agua = new THREE.Mesh(new THREE.CircleGeometry(0.905, 96), new THREE.MeshPhysicalMaterial({ color: '#ecd070', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.66, depthWrite: false, envMapIntensity: 1.5 })); agua.rotation.x = -Math.PI / 2; agua.position.y = jugo; agua.receiveShadow = true; cuerpo.add(agua); return { grupo, agua, cuerpo };
}
/** Bacteria con sonrisa: solo para cuando está a gusto. `boca_arriba`: la cara va en el lomo, para verla acostada o de pie frente a la cámara. */
export function crearFeliz({ boca_arriba = false, ...o }) {
  const b = crearBacteria(o); const boca = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.034, 10, 24, Math.PI), M('#140326', 0.4)); boca.rotation.set(-0.35, 0, Math.PI); boca.position.set(0, 0.66, 0.985); if (boca_arriba) { const d = b.grupo.children[0].children; for (const [i, s] of [[1, -1], [3, 1]]) { d[i].position.set(s * 0.235, 0.86, 0.48); d[i].scale.set(0.235, 0.20, 0.27); d[i + 1].position.set(s * 0.215, 1.02, 0.50); d[i + 1].scale.set(0.125, 0.08, 0.15); } boca.rotation.set(-Math.PI / 2, 0, 0); boca.scale.setScalar(1.25); boca.position.set(0, 0.965, 0.12); } b.grupo.children[0].add(boca); return b;
}
/** Burbujas pegadas a la superficie del jugo. `poner(t, k)`: k = 1 las hace crecer hasta tapar el cuadro. */
export function crearBurbujas({ n = 70, ancho = 0.42, hondo = 0.26 } = {}) {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 22, 16), new THREE.MeshPhysicalMaterial({ color: '#f6dc86', roughness: 0.04, clearcoat: 1, transparent: true, opacity: 0.42, depthWrite: false, envMapIntensity: 2.2 }), n); m.frustumCulled = false; const o = new THREE.Object3D(); const grupo = new THREE.Group(); grupo.add(m);
  return { grupo, poner(t, k = 0) { for (let i = 0; i < n; i += 1) { const vida = (t * (0.25 + 0.3 * al(i, 7)) + al(i)) % 1; const e = suave(k * 1.6 - 0.6 * al(i, 8)); const r = (0.0025 + 0.006 * al(i, 5) ** 2) * suave(vida * 5) * (vida > 0.96 ? 0 : 1) + 0.030 * e; o.position.set((al(i, 3) - 0.5) * ancho, 0.10 * e * al(i, 6), (al(i, 4) - 0.5) * hondo); o.scale.set(r, r * 0.8, r); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; } };
}
/** Paso de la 12 a la 13: una ola de jugo con burbujas de aire sube por la lente y sigue de largo. `tau` = segundos respecto al corte (negativo en la 12,
 *  positivo en la 13): todo sale de ese único reloj, así que color, tamaños y lugares son los mismos a los dos lados. Lleno entre −0,06 y +0,06. */
export const PASO = { antes: 0.52, despues: 0.54 };
const NIVEL = /* glsl */ `
  float suavec(float k){ k = clamp(k, 0.0, 1.0); return k * k * (3.0 - 2.0 * k); }
  float azar(float n){ return fract(sin(n * 127.1 + 3.7) * 43758.5453); }
  float ola(float x, float f){ return 0.022 * sin(x * 13.0 + tau * 9.0 + f) + 0.012 * sin(x * 29.0 - tau * 13.0 + f * 2.0); }`;
export function crearCortina() {
  const lin = (h) => new THREE.Color(h);
  const material = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: { tau: { value: -1 }, jugo: { value: lin('#f7ec9c') }, jugoHondo: { value: lin('#e2c654') }, grasa: { value: lin('#eda63a') }, grasaHonda: { value: lin('#a95a12') } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `
  varying vec2 vUv; uniform float tau; uniform vec3 jugo, jugoHondo, grasa, grasaHonda; ${NIVEL}
  vec3 liquido(vec2 p, float m){ // claro arriba, hondo abajo, con luz que ondula
    float h = clamp(p.y + 0.06 * sin(p.x * 7.0 + tau * 2.0), 0.0, 1.0); vec3 c = mix(mix(jugoHondo, grasaHonda, m), mix(jugo, grasa, m), 0.18 + 0.82 * h);
    float a = sin(p.x * 17.0 + 2.2 * sin(p.y * 9.0 + tau * 2.4)) * sin(p.y * 13.0 + 2.0 * sin(p.x * 11.0 - tau * 1.9)); return c * (1.0 + 0.10 * a) + 0.16 * mix(jugo, grasa, m) * pow(max(0.0, a), 4.0);
  }
  void main(){
    vec2 p = vec2(vUv.x * 0.5625, vUv.y); float m = suavec((tau + 0.50) / 1.0);
    float techo = mix(-0.20, 1.20, suavec((tau + 0.52) / 0.46)); float suelo = mix(-0.20, 1.24, suavec((tau - 0.06) / 0.46));
    float dT = techo + ola(p.x, 0.0) - p.y; float dS = p.y - (suelo + ola(p.x, 2.0)); float dentro = min(dT, dS);
    float a = smoothstep(0.0, 0.003, dentro); vec3 c = liquido(p, m);
    float orilla = a * (1.0 - smoothstep(0.003, 0.020, dentro)); c = mix(c, mix(jugo, grasa, m) * 1.25 + 0.22, 0.75 * orilla); c *= 1.0 - 0.22 * smoothstep(0.014, 0.024, dentro) * (1.0 - smoothstep(0.024, 0.075, dentro));
    vec3 claro = mix(jugo, grasa, m) * 0.35 + 0.72; vec3 hondo = mix(jugoHondo, grasaHonda, m);
    for (int i = 0; i < 84; i++) {
      float n = float(i); float s = (n + 0.5) / 84.0; float r = 0.0045 + 0.110 * pow(1.0 - s, 6.0) + 0.012 * azar(n + 9.0) * (1.0 - s);
      float vel = 0.16 + 0.55 * sqrt(r) + 0.18 * azar(n + 31.0); float y = fract(azar(n * 1.7 + 11.0) + vel * tau * 0.8) * 1.36 - 0.18; float x = (azar(n * 2.3 + 5.0) * 1.16 - 0.08) * 0.5625 + 0.007 * sin(tau * 5.0 + n);
      float v = min(techo - y, y - suelo); r *= suavec((v + 0.07) / 0.10); if (r < 0.0008) continue; // nacen y revientan en la orilla de la ola
      vec2 q = p - vec2(x, y); q.x *= 1.0 + 0.05 * sin(tau * 8.0 + n * 1.3); float L = length(q); if (L > r * 1.05) continue;
      vec2 u = q / r; float d = L / r; float w = 0.0016 / r; float masc = 1.0 - smoothstep(1.0 - w, 1.0, d); float ang = dot(u / max(d, 0.001), normalize(vec2(-0.55, 0.83)));
      vec3 b = mix(c, liquido(vec2(x, y) - q * 1.6, m), 0.55 * a); // por dentro se ve el líquido de atrás, volteado como en una lente
      b = mix(b, hondo * 0.75, 0.50 * smoothstep(0.62, 0.97, d) * (0.65 - 0.35 * ang)); // el canto se oscurece
      float g = max(0.0014 / r, 0.028); float filo = smoothstep(1.0 - 2.4 * g, 1.0 - 1.4 * g, d) * (1.0 - smoothstep(1.0 - 0.9 * g, 1.0, d)); b = mix(b, claro, filo * (0.42 + 0.50 * abs(ang)));
      float arco = smoothstep(0.68, 0.73, d) * (1.0 - smoothstep(0.80, 0.86, d)) * smoothstep(0.80, 0.93, ang); b = mix(b, vec3(1.0), 0.88 * arco);
      float rebote = smoothstep(0.70, 0.84, d) * (1.0 - smoothstep(0.86, 0.93, d)) * smoothstep(0.72, 0.98, -ang); b = mix(b, claro, 0.55 * rebote);
      float cubre = clamp(0.16 + 0.45 * smoothstep(0.60, 0.97, d) + filo + arco + rebote, 0.0, 1.0); float af = masc * mix(cubre, 1.0, a); float an = af + a * (1.0 - af); c = (b * af + c * a * (1.0 - af)) / max(an, 0.001); a = an;
    }
    if (a < 0.002) discard; gl_FragColor = vec4(c, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }` });
  const grupo = new THREE.Group(); const tela = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material); tela.renderOrder = 60; tela.frustumCulled = false; grupo.add(tela);
  return { grupo, fuera: true, poner(camara, tau) { grupo.visible = tau > -PASO.antes && tau < PASO.despues; if (!grupo.visible) return; const D = 0.36; const h = 2 * Math.tan((camara.fov * Math.PI) / 360) * D; tela.position.z = -D; tela.scale.set(h * camara.aspect, h, 1); grupo.position.copy(camara.position); grupo.quaternion.copy(camara.quaternion); material.uniforms.tau.value = tau; } };
}
/** Cuánta lente tapa la ola (0..1): el desenfoque óptico se abre con ella para no emborronar las burbujas. */
export const enPaso = (tau) => (tau <= 0 ? suave((tau + PASO.antes) / 0.14) : 1 - suave((tau - PASO.despues + 0.14) / 0.14));
/** El baño entero: cuatro flotan y una se recarga en su rodaja de limón. Local a la fuente. */
export function crearBano(crearRodaja) {
  const grupo = new THREE.Group(); const y = FUENTE.jugo; const flota = [[-0.118, 0.330, 0.7], [0.122, 0.345, -0.6], [-0.086, 0.428, 0.25], [0.094, 0.432, -0.3]].map(([x, z, g], i) => { const b = crearFeliz({ largo: 0.052, semilla: i + 1, brillo: 0.55 }); grupo.add(b.grupo); return { b, x, z, g }; });
  const balsa = new THREE.Group(); const rod = crearRodaja({ R: 0.068, g: 0.014 }); balsa.add(rod); const reina = crearFeliz({ boca_arriba: true, largo: 0.090, semilla: 6, brillo: 0.55 }); reina.apoyar(V(0, 0.010, 0.012), V(0, 0.80, 0.60), V(0.10, 0.60, -0.80)); balsa.add(reina.grupo); grupo.add(balsa);
  return { grupo, reina, /** `salta`: 0 dentro del jugo, 1 de pie en la rodaja; `echa`: 1 recostada. */ poner(t, { salta = 1, echa = 1 } = {}) { const mz = (a, b, k) => V(...a).lerp(V(...b), k); const cae = Math.sin(Math.PI * Math.min(1, Math.max(0, (salta - 0.7) / 0.3))) * 0.003; const bai = (1 - echa) * 0.10 * Math.sin(t * 9); reina.apoyar(mz(mz([0.0, -0.014, 0.080], [0, 0.052, 0.022], salta).add(V(0, 0.075 * Math.sin(Math.PI * salta), 0)).toArray(), [0, 0.010, 0.012], echa), mz(mz([0, 1, 0.25], [0, 0.12, 1], salta).toArray(), [0, 0.80, 0.60], echa), mz(mz([1, 0.10, 0.30], [bai, 1, -0.10], salta).toArray(), [0.10, 0.60, -0.80], echa)); flota.forEach(({ b, x, z, g }, i) => { const d = 0.008 * Math.sin(t * 1.3 + i * 2); b.apoyar(V(x + d, y - 0.012 + 0.004 * Math.sin(t * 2.4 + i * 1.7), z + d * 0.5), V(0.10 * Math.sin(t * 1.9 + i), 1, 0.25), V(g + 0.15 * Math.sin(t * 0.9 + i), 0.05, 1)); b.mover(t * 0.45); }); balsa.position.set(0.012 + 0.006 * Math.sin(t * 1.1), y + 0.004 + 0.003 * Math.sin(t * 2.1) - cae, 0.345); balsa.rotation.set(0.10 + 0.05 * Math.sin(t * 2.1), 0.25 * Math.sin(t * 0.6), 0.05 * Math.sin(t * 1.7)); reina.mover(t * 0.35); } };
}
export { giroA };
