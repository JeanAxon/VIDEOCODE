// Beats 11 y 12: la varilla del eje, el hilo de luz que la sostiene y la nube donde la Tierra imagina que se tambalea.
import * as THREE from 'three';
import { solido, mat, plano, en, tinta } from './malla.js';
import { crearPlaneta } from './planeta.js';
import { V, paso, rebote, mez, parp } from './tiempo.js';

/** Varilla de trompo para meter dentro de `planeta.cabeza`: así se inclina con ella. `entra(0 a 1)` la clava desde abajo; `punta()` da su extremo. */
export function crearEje(radio) {
  const grupo = new THREE.Group(), vara = new THREE.Group(), L = radio * 1.36, g = radio * 0.05, oro = mat(0xffc52e, { roughness: 0.45, emissive: 0xffa800, emissiveIntensity: 0.25 }), b = radio * 0.035;
  vara.add(solido(new THREE.CylinderGeometry(g, g, 2 * L, 20), oro, b), en(solido(new THREE.SphereGeometry(g * 2.1, 24, 16), oro, b), 0, L, 0), en(solido(new THREE.ConeGeometry(g * 2.4, radio * 0.3, 24), oro, b), 0, -L - radio * 0.1, 0, Math.PI));
  const aros = [1, -1].map((s) => en(solido(new THREE.TorusGeometry(g * 2.3, g * 0.75, 12, 28), oro, b * 0.8), 0, s * radio * 1.0, 0, Math.PI / 2));
  grupo.add(vara, ...aros);
  return { grupo, entra(k) { vara.position.y = -(1 - k) * radio * 2.3; vara.visible = k > 0.01; aros.forEach((a, i) => a.scale.setScalar(Math.max(0.001, Math.min(1, i ? k * 3 : k * 3 - 2)))); }, punta: () => vara.localToWorld(V(0, L, 0)) };
}

/** Hilo de tramos con contorno. `poner(a, b, caida, avance)` en coordenadas de su padre: caída 0 = tenso. */
export function crearHilo(grosor = 0.035, borde = 0.03, n = 22) {
  const grupo = new THREE.Group(), Y = V(0, 1, 0), luz = plano(0xffe27a);
  const ts = Array.from({ length: n }, () => { const g = new THREE.Group(), a = new THREE.Mesh(new THREE.CylinderGeometry(grosor, grosor, 1, 10), luz), b = new THREE.Mesh(new THREE.CylinderGeometry(grosor + borde, grosor + borde, 1, 14, 1, true), tinta); g.add(a, b); grupo.add(g); return g; });
  const cuenta = new THREE.Mesh(new THREE.SphereGeometry(grosor * 2.4, 16, 12), plano(0xffffff)); grupo.add(cuenta);
  grupo.poner = (a, b, caida = 0, avance = 1, brillo = -1) => {
    grupo.visible = avance > 0.01; const P = (s) => a.clone().lerp(b, s * avance).add(V(0, -caida * 4 * s * (1 - s), 0));
    ts.forEach((g, i) => { const p = P(i / n), d = P((i + 1) / n).sub(p), l = d.length(); g.position.copy(p).addScaledVector(d, 0.5); g.quaternion.setFromUnitVectors(Y, d.normalize()); g.scale.set(1, l * 1.12, 1); });
    cuenta.visible = brillo >= 0; if (brillo >= 0) cuenta.position.copy(P(brillo));
  };
  return grupo;
}
export function crearEstrella(r = 0.12) {
  const f = (R) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i += 1) { const q = i / 10 * 6.2832 + Math.PI / 2, k = i % 2 ? R * 0.48 : R; s[i ? 'lineTo' : 'moveTo'](Math.cos(q) * k, Math.sin(q) * k); } return new THREE.ShapeGeometry(s); };
  const g = new THREE.Group(); g.add(new THREE.Mesh(f(r), plano(0xffd23f)), en(new THREE.Mesh(f(r * 1.5), plano(0x0d0a16)), 0, 0, -0.02)); return g;
}
// [x, y, ancho, alto] de cada bola de la nube.
const BOLAS = [[0, 0, 2.1, 1.45], [-1.75, 0.1, 1.05, 0.95], [1.75, 0.05, 1.1, 1.0], [-1.05, 0.95, 1.05, 0.85], [0.15, 1.2, 1.15, 0.85], [1.25, 0.95, 1.0, 0.8], [-1.0, -0.85, 1.05, 0.8], [0.3, -1.05, 1.2, 0.75], [1.35, -0.8, 0.95, 0.75]];
/** Nube de pensamiento con la escena pequeña dentro. */
export function crearNube() {
  const grupo = new THREE.Group(), geo = new THREE.SphereGeometry(1, 48, 32), blanco = mat(0xe9ebff, { emissive: 0xc9ccff, emissiveIntensity: 0.42, roughness: 1 });
  const bola = ([x, y, a, b]) => { const g = new THREE.Group(), m = new THREE.Mesh(geo, blanco), c = new THREE.Mesh(geo, tinta); m.scale.set(a, b, 0.42); c.scale.set(a + 0.08, b + 0.08, 0.36); c.position.z = -0.1; g.add(m, c); g.position.set(x, y, 0); grupo.add(g); return { g, x, y }; };
  const bolas = BOLAS.map(bola), cola = [[0.05, -2.2, 0.3], [-0.3, -2.75, 0.2], [-0.12, -3.12, 0.13]].map(([x, y, r]) => bola([x, y, r, r * 0.9]));
  const dentro = new THREE.Group(), tierra = crearPlaneta('tierra', 0.92, { halo: 0, borde: 0.075 }), luna = crearPlaneta('luna', 0.4, { halo: 0, borde: 0.1 }), eje = crearEje(0.92), hilo = crearHilo(0.026, 0.032), giros = [0, 1, 2, 3].map(() => crearEstrella(0.17));
  tierra.cabeza.add(eje.grupo); dentro.add(tierra.grupo, luna.grupo, hilo, ...giros); dentro.position.z = 1.1; grupo.add(dentro);
  return {
    grupo,
    /** nace y estalla 0 a 1; floja: el hilo se afloja; tumba: la Tierra se vuelca. */
    actualizar(t, { nace = 1, floja = 0, tumba = 0, estalla = 0 }) {
      cola.slice().reverse().forEach(({ g }, i) => g.scale.setScalar(Math.max(0.001, rebote(nace, i * 0.14, 0.25) * (1 - estalla))));
      bolas.forEach(({ g, x, y }, i) => { const k = rebote(nace, 0.4 + i * 0.03, 0.34, 1.3), f = 1 + 0.02 * Math.sin(t * 1.7 + i), s = 1 - estalla, L = Math.hypot(x, y) || 0.4; g.position.set(x + (x / L) * estalla * 2.4, y + ((y + 0.1) / L) * estalla * 2.4, 0); g.scale.setScalar(Math.max(0.001, k * f * s * (1 + 0.5 * Math.sin(estalla * Math.PI)))); });
      const k = Math.max(0.001, rebote(nace, 0.72, 0.28) * (1 - paso(estalla, 0, 0.45))); dentro.scale.setScalar(k);
      const lad = -0.41 + tumba * (-1.0 + 0.62 * Math.sin(t * 5.2)) + floja * 0.1 * Math.sin(t * 7);
      tierra.grupo.position.set(-0.55 + 0.12 * tumba * Math.sin(t * 5.2 + 1), -0.25, 0); luna.grupo.position.set(1.65 + 0.12 * floja, 0.85 + 0.12 * floja, 0);
      eje.entra(1);
      tierra.actualizar({ mira: [0.05, 0.05], ladeo: lad, gira: 0.4 + t * 1.3, gesto: { ojo: mez(1, 1.25, tumba), ojoD: mez(1, 0.62, tumba), ceja: 0.6, pena: 1, cae: 0.2 * tumba, boca: { curva: mez(-0.2, -0.9, tumba), abre: 0.3 * floja + 0.45 * tumba, ancho: 0.17, x: 0.03 * Math.sin(t * 9) * tumba } } });
      luna.actualizar({ mira: [-0.5, 0.25], gesto: { ojo: 0.8 * parp(t, 5.2), ceja: 0.7, pena: 0.8, boca: { curva: -0.4, abre: 0.3 * tumba, ancho: 0.12 } } });
      const a = dentro.worldToLocal(eje.punta()), b = luna.grupo.position.clone().add(V(-0.3, -0.27, 0)); hilo.poner(a, b, 0.75 * floja);
      giros.forEach((g, i) => { const q = t * 4.2 + i * 1.5708; g.visible = tumba > 0.15; g.position.copy(tierra.grupo.position).add(V(Math.cos(q) * 1.22, 0.75 + Math.sin(q) * 0.3, Math.sin(q) * -0.9 + 0.2)); g.scale.setScalar(paso(tumba, 0.15, 0.6)); });
    },
  };
}
export const NUBE = V(0.3, 2.75, 0), PIENSA = V(-1.45, -1.3, 0);
/** Encuadre de la Tierra que imagina: lo comparten el final del 11 y el arranque del 12. t es el segundo del beat 11. */
export function encuadreNube(camara, t) { const z = 19.2 - 0.12 * Math.min(t - 2.9, 5); return camara(V(0, 0.35, z), V(0, 0.35, 0)); }
