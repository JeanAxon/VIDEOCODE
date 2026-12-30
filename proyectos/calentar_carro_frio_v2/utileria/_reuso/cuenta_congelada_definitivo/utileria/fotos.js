// Fotos de la familia: se retratan con los mismos personajes del video y se reutilizan en cartera y portarretratos.
import * as THREE from 'three';
import { V3, lienzo } from './malla.js';
import { crearPersona } from './persona.js';
import { taller } from './montaje.js';
const PAPEL = '#fff4dc'; const hechas = {};
const telones = {
  jardin: (g, w, h) => { const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#e08a3a'); d.addColorStop(0.55, '#c9a045'); d.addColorStop(1, '#3f6a35'); g.fillStyle = d; g.fillRect(0, 0, w, h); g.filter = 'blur(6px)'; g.fillStyle = '#4c7f3c'; for (let i = 0; i < 9; i += 1) { g.beginPath(); g.arc(i * 34, 250 + (i % 3) * 14, 40, 0, 7); g.fill(); } g.fillStyle = 'rgba(255,240,200,.7)'; g.beginPath(); g.arc(200, 60, 30, 0, 7); g.fill(); },
  estudio: (g, w, h) => { const d = g.createRadialGradient(w / 2, h * 0.4, 20, w / 2, h * 0.4, h * 0.75); d.addColorStop(0, '#f0c987'); d.addColorStop(1, '#b9793f'); g.fillStyle = d; g.fillRect(0, 0, w, h); },
  viejo: (g, w, h) => { const d = g.createRadialGradient(w / 2, h * 0.4, 20, w / 2, h * 0.4, h * 0.75); d.addColorStop(0, '#c9a878'); d.addColorStop(1, '#7d5f3e'); g.fillStyle = d; g.fillRect(0, 0, w, h); },
};
/** quien: [{ ficha, x, giro, lado, hueco }] · una foto por clave, guardada para no repetirla. */
export function fotografiar(clave, quien, { telon = 'estudio', mira = 1.50, lejos = 2.35, ancho = 860, alto = 1000 } = {}) {
  if (hechas[clave]) return hechas[clave]; const r = taller.render; const esc = new THREE.Scene(); esc.environment = taller.entorno; esc.environmentIntensity = 0.45;
  const f = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 4.2), new THREE.MeshBasicMaterial({ map: lienzo(256, 320, telones[telon]) })); f.position.set(0, 1.5, -1.2); esc.add(f); const papel = new THREE.MeshBasicMaterial({ color: PAPEL, side: THREE.DoubleSide });
  for (const q of quien) { const p = crearPersona(q.ficha); p.poner({ pos: [q.x, q.y || 0, q.z ?? 0], giro: q.giro || 0, cabeza: [0, 0, q.lado || 0], cara: { sonrisa: 1, abre: 0.72, ...q.cara } }); if (q.hueco) p.grupo.traverse((o) => { if (o.isMesh) o.material = papel; }); esc.add(p.grupo); }
  const sol = new THREE.DirectionalLight(0xffe6bd, 2.6); sol.position.set(-1.5, 3, 3); esc.add(sol); const cam = new THREE.PerspectiveCamera(24, ancho / alto, 0.1, 20); cam.position.set(0, mira + 0.06, lejos); cam.lookAt(0, mira, 0);
  const rt = new THREE.WebGLRenderTarget(ancho, alto, { type: THREE.HalfFloatType, samples: 4 }); const antes = r.getRenderTarget(); r.setRenderTarget(rt); r.clear(); r.render(esc, cam); r.setRenderTarget(antes); esc.traverse((o) => { o.geometry?.dispose(); }); hechas[clave] = rt.texture; return rt.texture;
}
const DOS = (hueco) => [{ ficha: 'papa', x: -0.19, z: 0.05, giro: 0.14, lado: -0.10, hueco }, { ficha: 'hijo', x: 0.21, z: -0.05, giro: -0.16, lado: 0.12 }];
export const FOTOS = {
  juntos: () => fotografiar('juntos', DOS(false), { telon: 'jardin' }), sinPapa: () => fotografiar('sinPapa', DOS(true), { telon: 'jardin' }),
  parejaJoven: () => fotografiar('parejaJoven', [{ ficha: 'papaJoven', x: -0.19, giro: 0.16, lado: -0.08 }, { ficha: 'parejaJoven', x: 0.20, y: -0.05, z: 0.04, giro: -0.16, lado: 0.12 }], { telon: 'jardin' }),
  parejaHoy: () => fotografiar('parejaHoy', [{ ficha: 'papa', x: -0.19, giro: 0.16, lado: -0.08 }, { ficha: 'pareja', x: 0.20, y: -0.05, z: 0.04, giro: -0.16, lado: 0.12 }], { telon: 'jardin' }),
  hijosNinos: () => fotografiar('hijosNinos', [{ ficha: 'hijoNino', x: -0.17, giro: 0.12, lado: -0.08 }, { ficha: 'hermanaNina', x: 0.17, y: -0.04, z: 0.04, giro: -0.12, lado: 0.10 }], { telon: 'jardin', mira: 1.12, lejos: 1.95 }),
  hijosHoy: () => fotografiar('hijosHoy', [{ ficha: 'hijo', x: -0.19, giro: 0.14, lado: -0.08 }, { ficha: 'hermana', x: 0.20, y: -0.05, z: 0.04, giro: -0.16, lado: 0.12 }], { telon: 'jardin' }),
  antiguo: () => fotografiar('antiguo', [{ ficha: 'parejaJoven', x: 0, hueco: true, lado: 0.05 }], { telon: 'viejo', lejos: 2.0 }),
};
void V3;
