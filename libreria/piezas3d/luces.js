// Luz por momento del día: atardecer = lo que pasaría sin ti; mañana = hoy; noche = dilema y susto; sol = los vecinos.
import * as THREE from 'three';
const M = {
  atardecer: { sol: 0xffbf85, si: 2.9, contra: 0xff8a55, ci: 1.3, cielo: 0xffd9b0, suelo: 0x8a5a48, hi: 0.12, amb: 0.34 },
  manana: { sol: 0xfff0d2, si: 2.5, contra: 0xbfe0ff, ci: 0.7, cielo: 0xeaf4ff, suelo: 0xd9b98c, hi: 0.25, amb: 0.34 },
  banco: { sol: 0xffe6c0, si: 2.4, contra: 0xffb884, ci: 0.8, cielo: 0xfff0da, suelo: 0xb08a68, hi: 0.18, amb: 0.34 },
  sol: { sol: 0xfff3d6, si: 3.3, contra: 0xcfe8ff, ci: 0.4, cielo: 0xdff0ff, suelo: 0xe6c48e, hi: 0.35, amb: 0.34 },
  noche: { sol: 0x7f97d6, si: 0.5, contra: 0x6f88d8, ci: 0.75, cielo: 0x5a6aa8, suelo: 0x3a2a30, hi: 0.42, amb: 0.17, lamp: 5.2 },
  oscuro: { sol: 0x7f97d6, si: 0.55, contra: 0x6f88d8, ci: 0.5, cielo: 0x5a6aa8, suelo: 0x2a2436, hi: 0.40, amb: 0.11 },
};
/**
 * Luz con relieve (`relieve: true`): el sol entra de lado respecto a la cámara, hay poco relleno y la luz de atrás recorta.
 * lado: grados entre la cámara y el sol · alto: altura del sol · frente: relleno suave sin sombra para que la cara no quede negra.
 */
const RELIEVE = {
  atardecer: { lado: 62, alto: 20, sol: 0xff9a4d, si: 5.0, contra: 0x9aa6ff, ci: 2.0, cielo: 0xb9b2e6, hi: 0.12, amb: 0.13, frente: 0.40 },
  manana: { lado: 58, alto: 36, si: 4.6, contra: 0xb4d4ff, ci: 2.1, hi: 0.14, amb: 0.17, frente: 0.45 },
  banco: { lado: 52, alto: 42, si: 3.8, contra: 0xffd2a8, ci: 1.7, hi: 0.12, amb: 0.20, frente: 0.45 },
  sol: { lado: 52, alto: 48, si: 5.6, contra: 0xcfe8ff, ci: 1.8, hi: 0.18, amb: 0.17, frente: 0.45 },
  noche: { lado: 62, alto: 38, si: 1.9, contra: 0x7f9bff, ci: 1.8, hi: 0.26, amb: 0.12, frente: 0.45 },
  oscuro: { lado: 66, alto: 38, si: 0.9, contra: 0x7f9bff, ci: 1.4, hi: 0.22, amb: 0.08, frente: 0.08 },
};
const desde = (luz, a, az, el, d) => { const r = Math.PI / 180; luz.position.set(a.x + d * Math.sin(az * r) * Math.cos(el * r), a.y + d * Math.sin(el * r), a.z + d * Math.cos(az * r) * Math.cos(el * r)); };
export function crearLuces(grupo, { lampara = [0, 1.75, 0.1], relieve = false } = {}) {
  const sol = new THREE.DirectionalLight(0xffffff, 0); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -2.4, right: 2.4, top: 2.4, bottom: -2.4, near: 0.3, far: 12 }); sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.012; sol.shadow.radius = 5;
  const contra = new THREE.DirectionalLight(0xffffff, 0); const hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 0); const lamp = new THREE.PointLight(0xffc27a, 0, 6, 1.5); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.bias = -0.002; lamp.shadow.normalBias = 0.02; lamp.shadow.radius = 6; lamp.position.set(...lampara); const extra = new THREE.PointLight(0xffffff, 0, 3, 1.4);
  grupo.add(sol, sol.target, contra, contra.target, hemi, lamp, extra);
  const frente = relieve ? new THREE.DirectionalLight(0xffffff, 0) : null; if (frente) grupo.add(frente, frente.target);
  let puesto = {};
  /**
   * Con relieve: coloca las luces según el ángulo de la cámara (grados; 0 = de frente). El sol entra por la izquierda y, si la cámara
   * ya mira desde ese lado, por la derecha: así nunca alumbra de frente ni por detrás de las paredes. Lo pedido en `de` y `contra` manda.
   */
  const seguir = (az = 0) => {
    if (!relieve) return; const { o, m } = puesto, l = az < -20 ? 1 : -1, a = sol.target.position;
    if (!o.de) desde(sol, a, az + l * m.lado, m.alto, 4.2);
    if (!o.contra) desde(contra, contra.target.position, az - l * 142, 32, 4);
    frente.target.position.copy(a); desde(frente, a, az - l * 28, 12, 4);
  };
  /** modo o { modo, de, contra, a, extra: [color, fuerza, pos], amb, fuerza } */
  return { sol, contra, lamp, extra, seguir, poner(x = 'manana') { const o = typeof x === 'string' ? { modo: x } : x; const m = relieve ? { ...M[o.modo], ...RELIEVE[o.modo] } : M[o.modo]; const f = o.fuerza ?? 1; sol.color.set(m.sol); sol.intensity = m.si * f; sol.position.set(...(o.de || [1.6, 3.0, 2.8])); sol.target.position.set(...(o.a || [0, 1.1, 0])); contra.color.set(m.contra); contra.intensity = m.ci; contra.position.set(...(o.contra || [-2.2, 2.4, -1.8])); contra.target.position.set(0, 1.3, 0); hemi.color.set(m.cielo); hemi.groundColor.set(m.suelo); hemi.intensity = m.hi; lamp.intensity = o.lamp ?? m.lamp ?? 0; lamp.visible = lamp.intensity > 0; const e = o.extra; extra.intensity = e ? e[1] : 0; if (e) { extra.color.set(e[0]); extra.position.set(...e[2]); } puesto = { o, m }; if (frente) { frente.color.set(m.sol); frente.intensity = m.frente * f; seguir(0); } return o.amb ?? m.amb; } };
}
