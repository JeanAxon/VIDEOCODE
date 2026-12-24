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
export function crearLuces(grupo, { lampara = [0, 1.75, 0.1] } = {}) {
  const sol = new THREE.DirectionalLight(0xffffff, 0); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -2.4, right: 2.4, top: 2.4, bottom: -2.4, near: 0.3, far: 12 }); sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.012; sol.shadow.radius = 5;
  const contra = new THREE.DirectionalLight(0xffffff, 0); const hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 0); const lamp = new THREE.PointLight(0xffc27a, 0, 6, 1.5); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.bias = -0.002; lamp.shadow.normalBias = 0.02; lamp.shadow.radius = 6; lamp.position.set(...lampara); const extra = new THREE.PointLight(0xffffff, 0, 3, 1.4);
  grupo.add(sol, sol.target, contra, contra.target, hemi, lamp, extra);
  /** modo o { modo, de, contra, a, extra: [color, fuerza, pos], amb, fuerza } */
  return { sol, contra, lamp, extra, poner(x = 'manana') { const o = typeof x === 'string' ? { modo: x } : x; const m = M[o.modo]; const f = o.fuerza ?? 1; sol.color.set(m.sol); sol.intensity = m.si * f; sol.position.set(...(o.de || [1.6, 3.0, 2.8])); sol.target.position.set(...(o.a || [0, 1.1, 0])); contra.color.set(m.contra); contra.intensity = m.ci; contra.position.set(...(o.contra || [-2.2, 2.4, -1.8])); contra.target.position.set(0, 1.3, 0); hemi.color.set(m.cielo); hemi.groundColor.set(m.suelo); hemi.intensity = m.hi; lamp.intensity = o.lamp ?? m.lamp ?? 0; lamp.visible = lamp.intensity > 0; const e = o.extra; extra.intensity = e ? e[1] : 0; if (e) { extra.color.set(e[0]); extra.position.set(...e[2]); } return o.amb ?? m.amb; } };
}
