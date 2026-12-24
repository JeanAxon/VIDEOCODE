// La prueba de las franjas (beats 07 y 08) y dos ayudas de mirada y dedo.
import * as THREE from 'three';
import { lienzo, caja, mate } from './malla.js';

/** Dirección [x, y] para `cara.mira` que lleva los ojos de alguien ya posado hacia un punto del mundo. */
export function miraHacia(p, punto) { const v = p.cabeza.worldToLocal(new THREE.Vector3(...punto)); const z = v.z - 0.30; return [Math.atan2(v.x, z), Math.atan2(v.y, Math.hypot(v.x, z))]; }
/** Lleva la yema del índice (`pose: 'uno'`) a un punto. `posar(en)` posa a la persona con la muñeca en `en`; devuelve la muñeca buscada. */
export function yemaEn(p, lado, meta, en, posar) { let m = [...en]; for (let i = 0; i < 4; i += 1) { posar(m); const y = p.enMano(lado, [0.037, -0.006, 0.182]); m = m.map((v, k) => v + meta[k] - y.getComponent(k)); } posar(m); return m; }

/** Pantalla de franjas acostadas que suben despacio: `.fase(f)`. Poco contraste y sin parpadeo; la franja oscura es morada, no negra. */
export function pantalla({ w = 6.4, h = 4.4, n = 7 } = {}) {
  const t = lienzo(16, 512, (c) => { for (let y = 0; y < 512; y += 1) { const s = 0.5 + 0.5 * Math.sin((y / 512) * Math.PI * 2); const k = s * s * (3 - 2 * s); const v = [[70, 176], [50, 152], [98, 178]].map(([a, b]) => Math.round(a + (b - a) * k)); c.fillStyle = `rgb(${v})`; c.fillRect(0, y, 16, 1); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, n);
  const g = new THREE.Group(); g.add(caja(w + 0.16, h + 0.16, 0.10, mate('#17131f', { roughness: 0.7 }), 0, 0, -0.06, 0.03), new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }))); g.fase = (f) => { t.offset.y = -f; return g; }; return g;
}
/** Reflejo suave de las franjas sobre la ropa. `limpio`: parte de arriba del haz sin franjas, para que nunca crucen una cara (parecen bigote o quemadura). */
export function luzFranjas(grupo, desde, hacia, { fuerza = 34, n = 7, angulo = 0.42, color = '#efe4ff', limpio = 0.55 } = {}) {
  const t = lienzo(16, 1024, (c) => { for (let y = 0; y < 1024; y += 1) { const s = 0.5 + 0.5 * Math.sin((y / 1024) * Math.PI * 2 * n); const q = Math.min(1, Math.max(0, (y / 1024 - limpio) / 0.06)); const v = Math.round(205 + q * (80 * s * s * (3 - 2 * s) - 40)); c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(0, y, 16, 1); } });
  const l = new THREE.SpotLight(color, fuerza, 12, angulo, 0.25, 1.6); l.position.set(...desde); l.target.position.set(...hacia); l.map = t; l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.camera.near = 0.3; l.shadow.bias = -0.0006; l.shadow.normalBias = 0.02; l.shadow.radius = 5; grupo.add(l, l.target); return l;
}
