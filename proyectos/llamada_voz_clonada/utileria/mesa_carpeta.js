// La mesa donde guardan las pruebas: carpeta que se abre y se cierra, y dos hojas, MENSAJES y COMPROBANTE. También la mochila del hijo.
import * as THREE from 'three';
import { V3, mez, malla, caja, mate, madera, lienzo, tubo } from './malla.js';

export const MESA = { x: 0, y: 1.20, z: -1.95 }; const AN = 0.42; const AL = 0.62;
const hoja = (titulo, pintar) => { const t = lienzo(720, 1000, (c, W, H) => { c.fillStyle = '#fffdf6'; c.fillRect(0, 0, W, H); c.fillStyle = titulo === 'MENSAJES' ? '#1f3f73' : '#1f7a4c'; c.fillRect(0, 0, W, 170); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${titulo === 'MENSAJES' ? 108 : 82}px SoraVideo, sans-serif`; c.fillText(titulo, W / 2, 90); pintar(c, W, H); }); const g = new THREE.Group(); const m = malla(new THREE.PlaneGeometry(0.36, 0.50), mate('#ffffff', { map: t, roughness: 0.9, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; g.add(m); return g; };
export function mesaCarpeta(e) {
  if (e.mesaCarpeta) return e.mesaCarpeta; const mueble = e.extra(new THREE.Group()); const m = madera('#9a6a42', 1, 1); mueble.add(caja(2.0, 0.07, 1.0, m, MESA.x, MESA.y - 0.035, MESA.z, 0.02), caja(1.84, 0.14, 0.86, m, MESA.x, MESA.y - 0.14, MESA.z, 0.02)); for (const x of [-0.9, 0.9]) for (const z of [-0.40, 0.40]) mueble.add(caja(0.08, MESA.y - 0.1, 0.08, m, MESA.x + x, (MESA.y - 0.1) / 2, MESA.z + z, 0.02));
  for (const x of [-0.42, 0.42]) { const s = madera('#7a4b2a', 1, 1); mueble.add(caja(0.56, 0.06, 0.52, s, x, 0.66, MESA.z - 0.86, 0.02)); for (const q of [-0.25, 0.25]) mueble.add(caja(0.05, 1.62, 0.05, s, x + q, 0.81, MESA.z - 1.12, 0.015)); for (const y of [1.15, 1.45]) mueble.add(caja(0.50, 0.12, 0.035, s, x, y, MESA.z - 1.12, 0.015)); }
  const carton = mate('#e0a23a', { roughness: 0.85, side: THREE.DoubleSide }); const dentro = mate('#f0c878', { roughness: 0.9 }); const carpeta = e.extra(new THREE.Group()); const base = new THREE.Group(); base.add(caja(AN, 0.010, AL, carton, AN / 2, 0, 0, 0.004), malla(new THREE.PlaneGeometry(AN - 0.02, AL - 0.02), dentro, AN / 2, 0.0056, 0)); base.children[1].rotation.x = -Math.PI / 2; base.add(caja(0.13, 0.008, 0.05, carton, AN * 0.78, 0, -AL / 2 - 0.018, 0.004)); const tapa = new THREE.Group(); const cubierta = caja(AN, 0.010, AL, carton, AN / 2, 0.004, 0, 0.004); tapa.add(cubierta); const eti = malla(new THREE.PlaneGeometry(0.24, 0.11), mate('#fffdf6', { roughness: 0.9 }), AN / 2, 0.0098, -0.10); eti.rotation.x = -Math.PI / 2; tapa.add(eti); tapa.position.y = 0.014; carpeta.add(base, tapa);
  const mensajes = hoja('MENSAJES', (c) => { for (const [x, y, w, k] of [[60, 230, 420, '#dfe6ee'], [240, 350, 420, '#bfe3c8'], [60, 470, 480, '#dfe6ee'], [300, 590, 360, '#bfe3c8'], [60, 710, 380, '#dfe6ee'], [220, 830, 440, '#bfe3c8']]) { c.fillStyle = k; c.beginPath(); c.roundRect(x, y, w, 90, 30); c.fill(); c.fillStyle = 'rgba(40,50,60,.35)'; c.fillRect(x + 34, y + 38, w - 110, 14); } });
  const comprobante = hoja('COMPROBANTE', (c, W) => { c.strokeStyle = '#1f7a4c'; c.lineWidth = 26; c.lineCap = 'round'; c.beginPath(); c.arc(W / 2, 340, 96, 0, 7); c.stroke(); c.beginPath(); c.moveTo(W / 2 - 42, 344); c.lineTo(W / 2 - 8, 378); c.lineTo(W / 2 + 48, 304); c.stroke(); c.fillStyle = 'rgba(40,50,60,.35)'; for (let i = 0; i < 6; i += 1) { c.fillRect(90, 520 + i * 70, 220, 20); c.fillRect(420, 520 + i * 70, 210, 20); } });
  e.extra(mensajes); e.extra(comprobante); const HOJAS = { mensajes: V3(AN / 2, 0.010, -0.050), comprobante: V3(AN / 2, 0.013, 0.042) };
  const M = {
    carpeta, tapa, mensajes, comprobante,
    /** Punto del borde libre de la tapa, en el mundo. */
    borde: (z = 0.05) => tapa.localToWorld(V3(AN - 0.01, 0.006, z)),
    /** cierra: 0 abierta, 1 cerrada. m y c: 0 lejos, 1 dentro. en: { pos, rot } de la carpeta (por defecto, en la mesa). */
    poner({ cierra = 0, m = 0, c = 0, mueble: ver = true, en = null } = {}) {
      mueble.visible = ver; carpeta.visible = mensajes.visible = comprobante.visible = true; carpeta.position.set(-0.10, MESA.y + 0.006, MESA.z + 0.12); carpeta.rotation.set(0, 0, 0); if (en) { carpeta.position.copy(en.pos); carpeta.quaternion.copy(en.rot); } tapa.rotation.z = mez(Math.PI, 0.0, cierra) - 0.03 * (1 - cierra); carpeta.updateMatrixWorld(true);
      for (const [h, k, lejos, g] of [[mensajes, m, V3(0.74, 0.002, -0.10), 0.16], [comprobante, c, V3(-0.24, 0.030, 0.06), -0.10]]) { const d = h === mensajes ? HOJAS.mensajes : HOJAS.comprobante; const p = lejos.clone().lerp(d, k); p.y += 0.05 * Math.sin(Math.PI * k); h.position.copy(carpeta.localToWorld(p)); h.quaternion.copy(carpeta.quaternion).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, g * (1 - k), 0))); h.updateMatrixWorld(true); }
    },
  };
  e.mesaCarpeta = M; return M;
}
/** Mochila puesta: va colgada del torso, con sus dos correas por delante. */
export function mochila(e) {
  if (e.mochila) return e.mochila; const g = new THREE.Group(); const t = mate('#2f7f93', { roughness: 0.85 }); const o = mate('#1f5a6a', { roughness: 0.85 }); g.add(caja(0.46, 0.62, 0.22, t, 0, 0.42, -0.36, 0.09), caja(0.34, 0.26, 0.08, o, 0, 0.30, -0.48, 0.035)); for (const s of [-1, 1]) g.add(tubo([V3(s * 0.13, 0.72, -0.27), V3(s * 0.165, 0.842, -0.09), V3(s * 0.175, 0.825, 0.09), V3(s * 0.185, 0.66, 0.250), V3(s * 0.190, 0.42, 0.272), V3(s * 0.235, 0.20, 0.200), V3(s * 0.300, 0.12, -0.04), V3(s * 0.19, 0.14, -0.27)], [0.030, 0.030], o, 70, 12)); e.mochila = e.extra(g, e.hijo.torso); return g;
}
