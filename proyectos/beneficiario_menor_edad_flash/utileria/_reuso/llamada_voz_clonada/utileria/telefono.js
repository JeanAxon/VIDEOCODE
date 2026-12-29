// Sostener el celular: la pantalla manda y la mano se acomoda detrás. También la foto del contacto, sacada del propio personaje.
import * as THREE from 'three';
import { V3, aV3, lienzo } from './malla.js';
import { escalaDe } from './agarres.js';

const PALMA = { d: [[0.50, 0.62, 0.42, 0.10], [0.46, 0.66, 0.46, 0.02], [0.48, 0.70, 0.48, -0.06], [0.58, 0.72, 0.48, -0.14]], p: [[0.80, -0.44, 0.40], [0.10, -0.42, 0.90]] };
/**
 * centro: dónde va el celular; mira: hacia dónde da la pantalla; arriba: eje largo. Coloca el objeto y devuelve la pose de la mano.
 * s: -1 mano derecha, 1 izquierda. angulo: entre los dedos y el eje largo.
 */
export function sostener(persona, s, celular, { centro, mira, arriba = [0, 1, 0], angulo = 1.0, baja = 0, q = [0.004, -0.040, 0.092], pose = PALMA, ...o }) {
  const n = aV3(mira).normalize(); const u = aV3(arriba); u.addScaledVector(n, -u.dot(n)).normalize(); const c = aV3(centro); celular.visible = true;
  celular.position.copy(c); celular.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(u.clone().cross(n), u, n)); celular.updateMatrixWorld(true);
  const Y = n.clone().negate(); const lado = s < 0 ? 1 : -1; const Z = u.clone().applyAxisAngle(Y, -lado * angulo); const m = new THREE.Matrix4().makeBasis(Y.clone().cross(Z), Y, Z);
  return { en: c.clone().addScaledVector(u, -baja).sub(V3(q[0] * lado, q[1], q[2]).multiplyScalar(escalaDe(persona)).applyMatrix4(m)).toArray(), dedos: Z.toArray(), palma: n.toArray(), pose, ...o };
}

/** Para que se vea la pantalla: el celular descansa sobre los dedos, las yemas asoman por un canto y el pulgar por el otro. */
export const MOSTRAR = { d: [[0.20, 0.42, 0.62, 0.06], [0.20, 0.46, 0.66, 0.0], [0.24, 0.50, 0.66, -0.06], [0.32, 0.54, 0.66, -0.13]], p: [[0.86, -0.34, 0.38], [0.42, -0.66, 0.62]] };

/** Retrato del personaje, dibujado una vez con el mismo renderizador: la foto del contacto es literalmente su cara. */
export function retratar(renderizador, persona, { fondo = '#f3c65a', ambiente = null } = {}) {
  const esc = new THREE.Scene(); esc.background = new THREE.Color(fondo); esc.environment = ambiente; esc.environmentIntensity = 0.35; const l = new THREE.DirectionalLight('#fff3df', 2.4); l.position.set(-2, 3, 4); esc.add(l, new THREE.HemisphereLight('#ffffff', '#c09a78', 1.0));
  const padre = persona.grupo.parent; esc.add(persona.grupo); persona.grupo.updateMatrixWorld(true); const c = persona.punto([0, -0.03, 0]); const cam = new THREE.PerspectiveCamera(20, 720 / 1280, 0.1, 30); cam.position.set(c.x, c.y + 0.05, c.z + 5.2); cam.lookAt(c.x, c.y - 0.05, c.z); cam.updateMatrixWorld(true);
  const previo = renderizador.getRenderTarget(); renderizador.setRenderTarget(null); renderizador.render(esc, cam); const f = document.createElement('canvas'); f.width = f.height = 512; const d = renderizador.domElement; const w = d.width; f.getContext('2d').drawImage(d, 0, (d.height - w) / 2, w, w, 0, 0, 512, 512); renderizador.setRenderTarget(previo); if (padre) padre.add(persona.grupo); return f;
}

/** Pantalla de llamada: foto grande, nombre y reloj. `t` cambia el reloj y la onda de la voz. */
export function pantallaLlamada(foto) {
  const pintar = (c, W, H, t = 12) => {
    const f = c.createLinearGradient(0, 0, 0, H); f.addColorStop(0, '#1d4f6e'); f.addColorStop(1, '#0d2233'); c.fillStyle = f; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.fillStyle = '#ffffff';
    c.font = '800 150px SoraVideo, sans-serif'; c.fillText('HIJO', W / 2, 160); c.font = '800 58px SoraVideo, sans-serif'; c.fillStyle = '#9fe0b4'; c.fillText(`00:${String(Math.floor(t)).padStart(2, '0')}`, W / 2, 232);
    c.save(); c.beginPath(); c.arc(W / 2, 470, 190, 0, 7); c.clip(); c.drawImage(foto, W / 2 - 200, 270, 400, 400); c.restore(); c.strokeStyle = '#ffffff'; c.lineWidth = 12; c.beginPath(); c.arc(W / 2, 470, 192, 0, 7); c.stroke();
    c.strokeStyle = '#ffb14a'; c.lineWidth = 12; c.lineCap = 'round'; for (let i = 0; i < 15; i += 1) { const a = 12 + 44 * Math.abs(Math.sin(i * 1.7 + t * 9) * Math.sin(i * 0.6 + t * 4)); c.beginPath(); c.moveTo(W / 2 - 154 + i * 22, 750 - a); c.lineTo(W / 2 - 154 + i * 22, 750 + a); c.stroke(); }
    c.fillStyle = '#e2483a'; c.beginPath(); c.arc(W / 2, 910, 66, 0, 7); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 17; c.beginPath(); c.arc(W / 2, 944, 42, Math.PI * 1.2, Math.PI * 1.8); c.stroke();
  };
  const tx = lienzo(512, 1040, (c, W, H) => pintar(c, W, H)); let ult = -1; tx.reloj = (t) => { const k = Math.round(t * 30); if (k !== ult) { ult = k; tx.repintar((c, W, H) => pintar(c, W, H, t)); } }; return tx;
}
