// Reloj redondo. De pared (0,28 de diámetro, 0,04 de fondo): origen en su centro, tocando la pared; mira a +Z.
// crearReloj({ mesa: true, diametro: 0.14 }): el mismo con dos pies; origen en su apoyo. .hora(h, min) mueve las agujas (acepta decimales). Sin cable.
import * as THREE from 'three';
import { MAT, PALETA, cil, torno, pieza, grupo, lienzo } from './materiales.js';
import { sombraContacto } from './sombra.js';

const F = "'Bricolage Grotesque','Montserrat',sans-serif";
const aguja = (largo, ancho, cola, mat, z) => { const s = new THREE.Shape(); const a = ancho / 2; s.moveTo(-a, -cola); s.lineTo(a, -cola); s.lineTo(a * 0.72, largo - a); s.absarc(0, largo - a, a * 0.72, 0, Math.PI); s.closePath(); const g = grupo(pieza(new THREE.ExtrudeGeometry(s, { depth: 0.0012, bevelEnabled: true, bevelThickness: 0.0005, bevelSize: 0.0005, bevelSegments: 2, curveSegments: 12 }), mat)); g.position.z = z; return g; };
export function crearReloj({ mesa = false, diametro = mesa ? 0.14 : 0.28 } = {}) {
  const g = grupo(); const c = grupo(); const e = diametro / 0.28; c.scale.setScalar(e); g.add(c); const R = 0.14; const tinta = new THREE.MeshStandardMaterial({ color: PALETA.tinta, roughness: 0.45 });
  const aro = torno([[0.0001, 0], [R - 0.006, 0], [R - 0.001, 0.004], [R, 0.012], [R - 0.001, 0.028], [R - 0.006, 0.036], [R - 0.012, 0.038], [R - 0.017, 0.035], [R - 0.019, 0.028], [R - 0.0195, 0.014]], MAT.laton, 96); aro.rotation.x = Math.PI / 2; c.add(aro);
  const cara = lienzo(1024, 1024, (x) => { x.fillStyle = '#FFF8EA'; x.fillRect(0, 0, 1024, 1024); x.translate(512, 512); x.fillStyle = PALETA.tinta; for (let i = 0; i < 60; i += 1) { x.save(); x.rotate(i * Math.PI / 30); const g5 = i % 5 === 0; x.fillRect(g5 ? -8 : -2.5, -482, g5 ? 16 : 5, g5 ? 52 : 24); x.restore(); } x.font = `800 124px ${F}`; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 1; i <= 12; i += 1) { const a = i * Math.PI / 6; x.fillText(String(i), Math.sin(a) * 350, -Math.cos(a) * 350 + 8); } });
  c.add(pieza(new THREE.CircleGeometry(R - 0.018, 96), new THREE.MeshStandardMaterial({ map: cara, roughness: 0.7 }), 0, 0, 0.015)); const h = aguja(0.062, 0.0105, 0.016, tinta, 0.0185); const m = aguja(0.094, 0.0075, 0.018, tinta, 0.0225); const eje = cil(0.0075, 0.0075, 0.010, MAT.laton, 0, 0, 0.0215, 32); eje.rotation.x = Math.PI / 2; c.add(h, m, eje);
  const v = pieza(new THREE.CircleGeometry(R - 0.018, 64), MAT.vidrio, 0, 0, 0.031); v.castShadow = false; v.receiveShadow = false; c.add(v);
  if (mesa) { c.position.set(0, diametro / 2 + 0.014, -0.019 * e); for (const s of [-1, 1]) { const p = cil(0.012 * e, 0.0075 * e, 0.052 * e, MAT.laton, s * 0.062 * e, 0.024 * e, 0, 24); p.rotation.z = s * 0.42; g.add(p); } g.add(sombraContacto(0.10 * e, 0.045 * e, { fuerza: 0.55, y: 0.0007 })); }
  g.hora = (hh, mm = 0) => { m.rotation.z = -mm * Math.PI / 30; h.rotation.z = -(hh + mm / 60) * Math.PI / 6; return g; }; return g.hora(10, 10);
}
