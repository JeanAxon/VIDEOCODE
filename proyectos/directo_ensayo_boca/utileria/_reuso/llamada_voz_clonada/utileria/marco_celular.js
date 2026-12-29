// El borde del celular enmarcando el cuadro: se ve que miramos por dentro de la llamada. Va pegado a la cámara.
import * as THREE from 'three';
import { lienzo } from './malla.js';

/** casa: lienzo con la casa vista desde el mismo sitio (se desenfoca y queda fuera del aparato). `.ajustar(camara)` lo coloca. */
export function marcoCelular(casa, { reloj = '00:21', nombre = 'HIJO' } = {}) {
  const W = 1080; const H = 1920; const t = lienzo(W, H, (c) => {
    c.filter = 'blur(16px)'; c.drawImage(casa, -40, -40, W + 80, H + 80); c.filter = 'none'; c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 40; c.fillStyle = '#15181e'; c.beginPath(); c.roundRect(62, 54, W - 124, H - 108, 118); c.fill(); c.shadowBlur = 0;
    const m = c.createLinearGradient(62, 0, W - 62, 0); m.addColorStop(0, '#6d7683'); m.addColorStop(0.04, '#2b3038'); m.addColorStop(0.96, '#2b3038'); m.addColorStop(1, '#59616d'); c.strokeStyle = m; c.lineWidth = 12; c.beginPath(); c.roundRect(68, 60, W - 136, H - 120, 112); c.stroke();
    c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.roundRect(106, 98, W - 212, H - 196, 78); c.fill(); c.globalCompositeOperation = 'source-over';
    const s = c.createLinearGradient(0, 98, 0, 430); s.addColorStop(0, 'rgba(16,30,44,.86)'); s.addColorStop(1, 'rgba(16,30,44,0)'); c.fillStyle = s; c.beginPath(); c.roundRect(106, 98, W - 212, 340, [78, 78, 0, 0]); c.fill();
    c.fillStyle = '#0a0c10'; c.beginPath(); c.roundRect(W / 2 - 90, 122, 180, 40, 20); c.fill(); c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '800 84px SoraVideo, sans-serif'; c.fillText(nombre, W / 2, 262); c.fillStyle = '#9fe0b4'; c.font = '800 48px SoraVideo, sans-serif'; c.fillText(reloj, W / 2, 332);
    c.fillStyle = '#e2483a'; c.beginPath(); c.arc(W / 2, H - 226, 74, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 18; c.lineCap = 'round'; c.beginPath(); c.arc(W / 2, H - 190, 46, Math.PI * 1.2, Math.PI * 1.8); c.stroke();
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthTest: false, depthWrite: false })); m.renderOrder = 999; m.frustumCulled = false;
  const foto = new THREE.Mesh(new THREE.PlaneGeometry((W - 212) / W, (H - 196) / H), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, depthTest: false, depthWrite: false })); foto.renderOrder = 998; foto.frustumCulled = false; foto.visible = false; m.add(foto);
  /** escala: 1 = enmarca el cuadro; más = ya lo cruzamos. pantalla/k: la foto de la llamada encima del cristal, con opacidad k. */
  m.ajustar = (cam, escala = 1, pantalla = null, k = 0) => { foto.visible = k > 0; if (pantalla && foto.material.map !== pantalla) { foto.material.map = pantalla; foto.material.needsUpdate = true; } foto.material.opacity = k; const d = 0.5; const h = 2 * d * Math.tan((cam.fov * Math.PI) / 360); m.scale.set(h * (9 / 16) * escala, h * escala, 1); m.position.copy(cam.position).add(new THREE.Vector3(0, 0, -d).applyQuaternion(cam.quaternion)); m.quaternion.copy(cam.quaternion); }; return m;
}
/** Copia de lo que dibuja el renderizador con esa escena y cámara. */
export function copiarCuadro(renderizador, escena, camara) { renderizador.setRenderTarget(null); renderizador.render(escena, camara); const d = renderizador.domElement; const c = document.createElement('canvas'); c.width = d.width; c.height = d.height; c.getContext('2d').drawImage(d, 0, 0); return c; }
