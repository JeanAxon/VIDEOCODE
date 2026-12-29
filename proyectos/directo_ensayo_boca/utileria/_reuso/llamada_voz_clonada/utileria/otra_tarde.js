// Otra tarde (06 y 07): la misma madre con suéter mostaza, luz naranja, el retrato de su nieto y, del lado gris, el suéter rojo sin usar.
import * as THREE from 'three';
import { V3, lienzo, malla, caja, bola, cilindro, mate, madera, tubo } from './malla.js';
import { crear, enPie } from './elenco.js';
import { retratar } from './telefono.js';
import { sueterSuelto } from './sueter_suelto.js';

export const CONSOLA = { x: -1.35, y: 1.355, z: -4.18 };
const marco = (foto) => { const g = new THREE.Group(); const t = new THREE.CanvasTexture(foto); t.colorSpace = THREE.SRGBColorSpace; g.add(caja(0.46, 0.52, 0.035, madera('#6d4326'), 0, 0.26, 0, 0.012), caja(0.40, 0.46, 0.010, mate('#fbf6ea', { roughness: 0.9 }), 0, 0.26, 0.016, 0.004)); const f = malla(new THREE.PlaneGeometry(0.34, 0.40), mate('#ffffff', { map: t, roughness: 0.6 }), 0, 0.26, 0.0225); f.castShadow = false; g.add(f); g.rotation.x = -0.10; return g; };
export function perchero() {
  const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: '#4c525a', metalness: 0.5, roughness: 0.45 }); g.add(cilindro(0.030, 0.030, 2.55, m, 0, 1.275, 0), cilindro(0.26, 0.28, 0.035, m, 0, 0.018, 0), bola(0.045, m, 0, 2.57, 0), tubo([V3(0, 2.40, 0), V3(0.14, 2.41, 0.02), V3(0.30, 2.40, 0.03), V3(0.40, 2.43, 0.03)], [0.020, 0.018], m, 30, 12)); const s = sueterSuelto(); s.scale.setScalar(1.18); s.position.set(0.27, 2.385, 0.03); g.add(s); g.sueter = s; return g;
}
export function otraTarde(e) {
  if (e.tarde) return e.tarde; const p = crear('madreTarde', 'sueter'); e.extra(p.grupo); e.marcas.rostros.push(p);
  const nino = crear('carlitos', 'casa'); nino.grupo.scale.setScalar(0.92); nino.posar({ pos: [0, enPie(nino), 0], giro: 0.10, cabeza: [0, 0, 0.05], cara: { boca: 0.95, ancho: 0.095, abre: 0.95, abajo: 0.3, ceja: 0.4, abreBoca: 0.035, dientes: 1, arriba: 0.3 } }).brilloOjos({ luz: 1, reflejo: 0.9 });
  const foto = retratar(e.base.renderizador, nino, { ambiente: e.base.escena.environment, fondo: '#8fd0b0' }); nino.grupo.removeFromParent(); const retrato = e.extra(marco(foto)); retrato.position.set(CONSOLA.x + 0.06, CONSOLA.y, CONSOLA.z - 0.02);
  const luz = e.extra(new THREE.Group()); const l = (color, i, de, a, sombra) => { const q = new THREE.DirectionalLight(color, i); q.position.set(...de); q.target.position.set(...a); if (sombra) { q.castShadow = true; q.shadow.mapSize.set(2048, 2048); Object.assign(q.shadow.camera, { left: -4.2, right: 4.2, top: 4.2, bottom: -4.2, near: 0.3, far: 22 }); q.shadow.bias = -0.0006; q.shadow.normalBias = 0.018; q.shadow.radius = 6; } luz.add(q, q.target); return q; };
  l('#ffb066', 2.5, [3.6, 3.6, 4.6], [-0.4, 1.5, -3.0], true); l('#ffd9a8', 0.75, [-3.2, 3.6, 4.4], [-0.3, 1.8, -3.0]); luz.add(new THREE.HemisphereLight('#ffe6c4', '#a8764c', 0.80));
  const per = e.extra(perchero(), e.gris);
  const pelvis = p.grupo.children.filter((o) => o !== p.torso && !p.brazos.some((b) => [b.carne, b.manga, b.mano, b.puño].includes(o)) && !p.piernas.some((q) => [q.muslo, q.canilla, q.pie, q.sombra].includes(o)));
  const t = {
    madre: p, retrato, perchero: per,
    /** La casa con luz de tarde. Se llama después de e.lado('dia'). */
    casa() { e.dia.visible = false; luz.visible = true; e.retrato.visible = false; retrato.visible = p.grupo.visible = true; t.entera(); },
    entera() { p.torso.visible = p.cabeza.visible = true; for (const o of pelvis) o.visible = true; for (const q of p.piernas) q.muslo.visible = q.pie.visible = true; for (const b of p.brazos) b.carne.visible = b.manga.visible = b.mano.visible = b.puño.visible = true; },
    /** Solo su brazo (0 derecho, 1 izquierdo): para que salga por la pantalla. */
    soloBrazo(i) { p.grupo.visible = true; p.torso.visible = false; for (const o of pelvis) o.visible = false; for (const q of p.piernas) q.muslo.visible = q.canilla.visible = q.pie.visible = q.sombra.visible = false; p.brazos.forEach((b, k) => { b.carne.visible = b.manga.visible = b.mano.visible = b.puño.visible = k === i; }); },
  }; e.tarde = t; return t;
}
