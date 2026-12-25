// Lo que comparten los beats 16 a 19: sentarse, tomar algo con la mano en el mundo y la llamada al banco.
import { actuar, sube } from './animar.js';
import { aCuerpo, posarConTelefono } from './elenco.js';
import { auricularEnMano } from './llamada.js';
import { pellizcar } from './agarres.js';
import { tarjeta } from './bolso.js';
import * as THREE from 'three';
import { V3, lienzo } from './malla.js';

/** Como posarConTelefono, pero con la altura de la cadera a la vista: pos = [x, y, z]. `manos()` da agarres en el mundo. */
export function posarEn(p, t, pose, { manos = null, parpadea = [], fase = 0.3, respira = 1 } = {}) {
  actuar(p, t, [pose], { parpadea, fase, respira, luego: (r) => { p.posar(r); const s = { ...r }; const m = manos?.(r) || {}; for (const k of ['manoI', 'manoD']) if (m[k]) s[k] = aCuerpo(p, r, m[k]); return s; } }); return p;
}
/** Ella con el auricular en la oreja (k = 1) y, si se pide, la tarjeta en la izquierda. */
export function alTelefono(e, t, k, pose, { tar = null, ...o } = {}) {
  const M = e.madre; const T = tar ? (e.tarjetaBanco || (e.tarjetaBanco = e.extra(tarjeta()))) : null;
  posarConTelefono(M, t, pose, { ...o, manos: () => { const r = { manoD: auricularEnMano(M, e.fijo, k) }; if (T) { T.visible = true; T.position.set(...tar.en); T.rotation.set(-0.10, tar.giro ?? 0.05, 0.08); T.scale.setScalar(1.35); T.updateMatrixWorld(true); r.manoI = pellizcar(M, 1, T.localToWorld(V3(0.045, -0.032, 0)), { dedos: [-0.45, 0.85, 0.25], palma: [-0.35, -0.10, 0.92], codo: [0.9, -1, 0.1] }); } return r; } });
  e.fijo.unir(0.22, 0.16); return M;
}
/** Luz de relleno para que de noche se lean las caras: sale del lado de la cámara. */
export const relleno = (e, p, i = 2.2) => { e.lNoche.celular.position.set(...p); e.lNoche.celular.intensity = i; };
/** La calle de noche detrás de la puerta abierta: casas en azul, ventanas y un farol encendidos. */
export function calleNoche(e) {
  if (!e.calleNoche) { const t = lienzo(768, 1024, (c, W, H) => { const f = c.createLinearGradient(0, 0, 0, 620); f.addColorStop(0, '#12204a'); f.addColorStop(1, '#3a5a96'); c.fillStyle = f; c.fillRect(0, 0, W, H); for (const [k, x, y, w] of [['#1f2f5c', 0, 440, 262], ['#273a6b', 262, 410, 150], ['#1c2b55', 412, 452, 190], ['#24366a', 602, 425, 170]]) { c.fillStyle = k; c.fillRect(x, y, w, 320); c.fillStyle = '#ffd98a'; for (const q of [0.14, 0.62]) c.fillRect(x + w * q, y + 50, w * 0.22, 76); } c.fillStyle = '#2b3550'; c.fillRect(0, 735, W, 300); c.fillStyle = '#4a5674'; c.fillRect(0, 875, W, 150); const g = c.createRadialGradient(520, 380, 8, 520, 380, 190); g.addColorStop(0, 'rgba(255,226,150,.95)'); g.addColorStop(1, 'rgba(255,210,120,0)'); c.fillStyle = g; c.fillRect(300, 180, 440, 420); c.fillStyle = '#10182e'; c.fillRect(515, 385, 11, 370); c.fillStyle = '#fff3cf'; c.beginPath(); c.arc(520, 378, 24, 0, 7); c.fill(); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 8.8), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); m.position.copy(e.casa.calle.position); e.calleNoche = e.extra(m); } e.calleNoche.visible = true;
}
/** Boca de quien habla sin ciclo visible. */
export const dice = (t, a, b, max = 0.030) => sube(t, a, 0.08) * (1 - sube(t, b - 0.1, 0.1)) * max * (0.3 + 0.7 * Math.abs(Math.sin(t * 13.1 + 1.3 * Math.sin(t * 4.7))));
