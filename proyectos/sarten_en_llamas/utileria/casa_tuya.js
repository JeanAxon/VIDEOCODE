// La casa del beat 11: otra casa, otra familia, de noche. Se crea con crearCocina(base, { extras: [crearCasaTuya] }) y queda en C.extras[0].
import * as THREE from 'three';
import { crearCasa } from '@libreria/casa3d/index.js';
import { crearFuegoAceite } from './fuego_aceite.js';
import { crearTapa } from './sarten_carmen.js';

export const FAMILIA = {
  madre: { nombre: 'madre_tuya', base: 'mujer', piel: '#a9714a', pelo: '#1f1410', peinado: 'cola', forma: 'larga', ropa: 'casa', colores: { ropa: '#3f7f9a', pantalon: '#2f3f55' } },
  abuelo: { nombre: 'abuelo_tuyo', base: 'abuelo', piel: '#a9714a', pelo: '#c9c5be', peinado: 'corto', bigote: true, forma: 'cuadrada', ropa: 'sueter', colores: { ropa: '#6f7d4a' } },
  hija: { nombre: 'hija_tuya', base: 'nina', estatura: 1.18, piel: '#b57c54', pelo: '#2a1812', peinado: 'trenzas', forma: 'peque', ropa: 'camisa', colores: { ropa: '#e8879a', pantalon: '#e9d9c4' } },
};
export function crearCasaTuya(A) {
  const casa = crearCasa({ tema: 'barrio', estudio: true, techo: 'tejas', colores: { fachada: '#6b8f9c', puerta: '#a8432f' } }); A.pieza(casa); const gente = Object.fromEntries(Object.entries(FAMILIA).map(([k, f]) => [k, A.persona(f)]));
  const fuego = crearFuegoAceite({ radio: 0.24, alto: 0.95, altoSalto: 1.2, borde: 0.02, radioBorde: 0.5, techo: 1.5, lenguas: 17 }), tapa = crearTapa(); A.pieza(fuego.grupo); A.pieza(tapa.grupo);
  const raya = new THREE.Mesh(new THREE.PlaneGeometry(0.93, 0.020), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uK: { value: 0 } }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: 'varying vec2 vU; uniform float uT, uK; void main(){ float f = .70 + .18*sin(vU.x*21. + uT*7.) + .12*sin(vU.x*47. - uT*11.); gl_FragColor = vec4(vec3(1.6,.55,.07) * f * 1.3, uK * smoothstep(0.,.04,vU.x) * smoothstep(1.,.96,vU.x));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); raya.renderOrder = 6;
  const luzRaya = new THREE.PointLight('#ff8a3c', 0, 2.2, 1.6), lampara = new THREE.PointLight('#ffd9a0', 0, 9, 1.2); lampara.position.set(-2.4, 2.35, 1.2); casa.grupo.add(raya, luzRaya, lampara); raya.position.set(-1, 0.012, 6.125); luzRaya.position.set(-1, 0.10, 6.45);
  const W = (x, y, z) => casa.grupo.localToWorld(new THREE.Vector3(...(Array.isArray(x) ? x : [x, y, z]))).toArray();
  return { casa, gente, fuego, tapa, W, estufa: [-4.67, 0.95, -4.05],
    /** Primera llamada del plano. puerta: 0 cerrada..1 abierta · fuego: 0..1 (se sale del sartén) · raya: 0..1, naranja bajo la puerta · centro: cuarto o sitio que se alumbra. */
    preparar({ t = 0, centro = 'cocina', fuego: f = 1, puerta = 0, raya: k = 0, maqueta = true, luz = { modo: 'noche', fuerza: 0.6 } } = {}) {
      A.mundo({ luz, fondo: '#0b1428', ver: [casa, ...Object.values(gente), fuego, tapa] }); casa.centrar(centro).poner({ hora: 'noche', t, puerta_entrada: puerta, lamparas: { cocina: 1, sala: 1, pasillo: 0.8 } }); lampara.intensity = maqueta ? 5 : 0;
      fuego.poner({ en: W([-4.67, 0.95, -4.05]), t: t + 1.7, intensidad: f, humo: { cantidad: 0.5 * f, ancho: 0.2, tono: 0.1 }, brillo: 4 }); raya.material.uniforms.uT.value = t; raya.material.uniforms.uK.value = k; raya.visible = k > 0.01; luzRaya.intensity = 0.5 * k * (0.9 + 0.1 * Math.sin(t * 21)); } };
}
