// Marea vista desde el polo norte: bulto de agua, giro de la Tierra como rueda, línea que se tuerce, flecha de giro y órbita en espiral. Beats 06 a 09.
// En esta vista el plano de la pantalla es el de la órbita: todo gira contra las agujas del reloj (Tierra, Luna y adelanto del bulto).
import * as THREE from 'three';
import { V, lim } from './tiempo.js';
import { tinta, plano } from './malla.js';

export const rumbo = (grados, r = 1) => V(Math.cos(grados * Math.PI / 180) * r, Math.sin(grados * Math.PI / 180) * r, 0);
const POLO = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), Math.PI / 2), Q = new THREE.Quaternion(), Z = V(0, 0, 1);
/** Tras `planeta.actualizar(...)`: pone el polo norte hacia la cámara y gira la superficie; la cara no se mueve. Usar un planeta solo para esta vista. */
export function girarPolar(planeta, angulo) { planeta.cabeza.children[0].quaternion.copy(Q.setFromAxisAngle(Z, angulo)).multiply(POLO); }

/** Manda el halo detrás del planeta, para que no lave el contorno del agua. */
export const haloAtras = (planeta) => { planeta.grupo.children[2].position.z = -planeta.radio * 1.3; return planeta; };

/** Bulto ancho de marea sobre `crearBrazoMar`. alto: cuánto sobresale; ancho: radio de la joroba. Conserva el brazo si se pasa `brazo`. */
export function marea(pieza, { t, centro, radio, base, alto = 0.5, ancho = 1.15, sol = null, brazo = {} }) {
  pieza.actualizar({ t, centro, radio, base, bulto: 0.3, sol, gotas: 0.8 * lim(alto * 3), ...brazo });
  const malla = pieza.grupo.children[0], u = malla.material.uniforms, c = centro.clone().addScaledVector(base, radio + alto - ancho);
  u.uBulto.value.set(c.x, c.y, c.z, ancho); pieza.grupo.visible = alto > 0.01;
  const caja = new THREE.Box3(u.uMin.value.clone(), u.uMax.value.clone()).union(new THREE.Box3().setFromCenterAndSize(c, V(1, 1, 1).multiplyScalar(2 * ancho + 1)));
  u.uMin.value.copy(caja.min); u.uMax.value.copy(caja.max); caja.getCenter(malla.position); caja.getSize(malla.scale);
}
/** Puntos de `crearMarcas` sobre una curva a → m → b. */
export function doblar(marcas, a, m, b, avance = 1, n = 9) {
  marcas.children.forEach((p, i) => { const s = (i + 0.5) / n, k = lim(avance * n - i); p.visible = i < n && k > 0; if (p.visible) { p.position.copy(a).multiplyScalar((1 - s) ** 2).addScaledVector(m, 2 * s * (1 - s)).addScaledVector(b, s * s); p.scale.setScalar(1.25 * k); } });
}
/** Trazo con contorno a lo largo de una curva; `dibujar(k)` lo saca de 0 a 1 y la punta va con él. */
export function crearTrazo(curva, { color = 0xffffff, grosor = 0.07, borde = 0.045, punta = 0, tramos = 160 } = {}) {
  const g = new THREE.Group(), capas = [[grosor + borde, tinta], [grosor, plano(color)]].map(([r, m]) => { const o = new THREE.Mesh(new THREE.TubeGeometry(curva, tramos, r, 10), m); g.add(o); return o; }), flecha = new THREE.Group();
  if (punta) { const f = (r, l, m, y) => { const o = new THREE.Mesh(new THREE.ConeGeometry(r, l, 24), m); o.position.y = y; flecha.add(o); }; f(punta, punta * 1.7, plano(color), punta * 0.6); f(punta + borde * 1.9, punta * 1.7 + borde * 5, tinta, punta * 0.6); g.add(flecha); }
  g.dibujar = (k, desde = 0) => {
    const total = tramos * 60, a = Math.floor(tramos * lim(desde)) * 60, b = Math.floor(tramos * lim(k)) * 60; for (const o of capas) o.geometry.setDrawRange(Math.min(a, total), Math.max(0, b - a));
    g.visible = k > desde + 0.004; if (punta) { flecha.scale.setScalar(Math.max(0.001, lim(k * 5))); flecha.position.copy(curva.getPoint(lim(k))); flecha.quaternion.setFromUnitVectors(V(0, 1, 0), curva.getTangent(lim(k, 0.001))); }
  };
  g.dibujar(1); return g;
}
class Vuelta extends THREE.Curve { getPointAt(u, o) { return this.getPoint(u, o); } constructor(r0, r1, a0, a1) { super(); Object.assign(this, { r0, r1, a0, a1 }); } getPoint(s, o = V()) { const a = this.a0 + (this.a1 - this.a0) * s, r = this.r0 + (this.r1 - this.r0) * s; return o.set(Math.cos(a) * r, Math.sin(a) * r, 0); } }
/** Arco en el plano XY, en grados; con r1 distinto de r0 es una espiral. */
export const crearVuelta = (r0, r1, a0, a1, op) => { const c = new Vuelta(r0, r1, a0 * Math.PI / 180, a1 * Math.PI / 180), g = crearTrazo(c, op); g.curva = c; return g; };
/** Circunferencia de rayitas: la órbita vieja. */
export function crearOrbitaVieja(r, n = 44) {
  const g = new THREE.Group(), geo = new THREE.CapsuleGeometry(0.035, r * 6.2832 / n * 0.42, 4, 8), m = plano(0xb9b4ff, { transparent: true, opacity: 0.75 });
  for (let i = 0; i < n; i += 1) { const a = i / n * 6.2832, o = new THREE.Mesh(geo, m); o.position.set(Math.cos(a) * r, Math.sin(a) * r, 0); o.rotation.z = a; g.add(o); } return g;
}
