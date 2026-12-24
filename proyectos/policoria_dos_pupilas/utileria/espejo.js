// El baño visto desde el espejo: marco alrededor del cuadro y luz cálida arriba. Lo comparten las escenas 4 y 6.
import * as THREE from 'three';
import { bano, luces } from './lugares.js';
import { mate, madera, caja, bola, cilindro, V3, tubo } from './malla.js';

export function montarEspejo(grupo, { soloFondo = false } = {}) {
  const g = new THREE.Group(); grupo.add(g); g.add(bano({ marco: false })); const l = soloFondo ? null : luces(g, { desde: [0.9, 4.2, 3.4], hacia: [0, 1.6, 0], sol: 2.0, colorSol: '#ffe6bd', contra: 1.0, contraDesde: [-2.6, 3, -1.2], colorContra: '#a9e0ea' });
  const foco = new THREE.PointLight('#ffe2b0', soloFondo ? 3 : 1.2, 6, 1.2); foco.position.set(0, 2.9, 0.9); g.add(foco);
  if (!soloFondo) { // lavabo, grifo y vaso con cepillos, delante del que se mira
    const bl = mate('#fbfaf5', { roughness: 0.2, clearcoat: 0.8 }); const me = mate('#dfe6ea', { roughness: 0.22, metalness: 0.35, clearcoat: 0.6 }); g.add(caja(2.6, 0.14, 0.62, bl, 0, 0.93, 0.62, 0.05), caja(2.6, 0.9, 0.5, madera('#c98f52', 2, 1), 0, 0.42, 0.6, 0.03));
    g.add(cilindro(0.03, 0.035, 0.2, me, 0, 1.08, 0.86), tubo([V3(0, 1.17, 0.86), V3(0, 1.22, 0.8), V3(0, 1.17, 0.66)], [0.024, 0.022, 0.02], me, 16)); const v = cilindro(0.062, 0.052, 0.15, new THREE.MeshPhysicalMaterial({ color: '#dff3f5', transparent: true, opacity: 0.55, roughness: 0.1 }), 0.16, 1.075, 0.92); g.add(v); for (const [x, c, r] of [[0.145, '#e8542f', 0.16], [0.18, '#2f9aa6', -0.2]]) { const q = cilindro(0.009, 0.009, 0.3, mate(c), x, 1.17, 0.92); q.rotation.z = r; g.add(q, bola(0.017, mate('#ffffff'), x - Math.sin(r) * 0.15, 1.17 + 0.15, 0.92, 1, 1.6, 1)); }
  }
  // marco redondeado que rodea el cuadro: se coloca delante de la cámara
  const W = 0.344; const H = 0.6114; const redondo = (s, w, h, r) => { s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.absarc(w - r, -h + r, r, -Math.PI / 2, 0); s.lineTo(w, h - r); s.absarc(w - r, h - r, r, 0, Math.PI / 2); s.lineTo(-w + r, h); s.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI); s.lineTo(-w, -h + r); s.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5); return s; };
  const sh = redondo(new THREE.Shape(), W * 0.56, H * 0.54, 0.02); sh.holes.push(redondo(new THREE.Path(), W * 0.462, H * 0.479, 0.055)); const marco = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.006, bevelSegments: 4, curveSegments: 24 }), mate('#c98f52', { roughness: 0.45, clearcoat: 0.4 })); marco.visible = false; if (!soloFondo) g.add(marco);
  const enmarcar = (camara) => { marco.visible = Boolean(camara); if (camara) { const e = Math.tan((camara.fov * Math.PI) / 360) / 0.3057; marco.scale.set(e, e, 1); marco.position.copy(g.worldToLocal(camara.localToWorld(V3(0, 0, -1)))); marco.quaternion.copy(camara.quaternion); } };
  return { g, foco, enmarcar, encender(k) { foco.intensity = 0.4 + 1.2 * k; if (l) l.sol.intensity = 1.2 + 1.0 * k; } };
}
