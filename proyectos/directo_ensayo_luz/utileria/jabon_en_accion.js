// Cómo limpia el jabón, contado con cosas: una tela tendida, un pedacito de jabón con dos manos y una gota de agua.
import * as T from 'three';
import { mesh, mat, rr } from '../motor/web/formas.js';
import { tela } from './_reuso/llamada_voz_clonada/utileria/ropa.js';
const V = (...a) => new T.Vector3(...a), Y = V(0, 1, 0);

/** Mesa de madera con la túnica tendida encima; la tela queda en y = 0. → {grupo, y(x, z), grasa(x, z, k, hasta)} familia: tela */
export function crearTelaTendida({ color = '#efe2c4', franja = '#a8324a' } = {}) {
  const grupo = new T.Group(), g = new T.PlaneGeometry(1.9, 1.0, 200, 110).rotateX(-Math.PI / 2), p = g.attributes.position, c = [], A = new T.Color(color), B = new T.Color(franja), q = new T.Color();
  const y = (x, z) => .006 * Math.sin(x * 7 + 2 * Math.sin(z * 5)) + .004 * Math.sin(z * 17 + x * 4);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, y(x, z) - .22 * Math.max(0, (z - .43) / .07) ** 2); q.copy(Math.abs(z - .33) < .035 || Math.abs(z - .26) < .012 ? B : A); c.push(q.r, q.g, q.b); }
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); mesh(g, tela('#ffffff', { rx: 12, ry: 7, side: T.DoubleSide, vertexColors: true }), null, grupo);
  const madera = mat({ color: '#8a5a2e', roughness: .8 }); mesh(rr(2.1, .07, .78, .02), madera, [0, -.085, 0], grupo); for (const x of [-.9, .9]) for (const z of [-.3, .3]) mesh(new T.BoxGeometry(.09, .9, .09), madera, [x, -.56, z], grupo);
  // huella de la grasa: charco brillante y los hilos que la sujetan a la tela
  const m = new T.MeshPhysicalMaterial({ color: '#cf8a14', roughness: .2, clearcoat: 1 }), charco = mesh(new T.SphereGeometry(1, 40, 20), m, null, grupo), hilos = Array.from({ length: 5 }, () => mesh(new T.CylinderGeometry(.6, 1, 1, 12), m, null, grupo));
  /** x, z: dónde está pegada; k: 1 pegada, 0 limpio. hasta(i): punto [x, y, z] de la grasa del que tira cada hilo, o null si ya se rompió. */
  const grasa = (x, z, k, hasta = null) => {
    charco.visible = k > .01; charco.position.set(x, .004, z); charco.scale.set(.21 * k + .001, .012, .13 * k + .001);
    hilos.forEach((o, i) => { const B = hasta?.(i); o.visible = !!B; if (!B) return; const A = V(x + (i - 2) * .06, .005, z + (i % 2 ? .03 : -.02)), d = V(...B).sub(A), l = d.length(); o.position.copy(A).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(Y, d.normalize()); const g = .02 / (1 + l * 7); o.scale.set(g, l, g); });
  };
  return { grupo, y, grasa };
}
/** Mano de cuatro dedos que abraza una bola de radio r; mira hacia +Y, con la palma en el origen. */
function crearManita(m, r) {
  const g = new T.Group(); mesh(new T.SphereGeometry(.027, 20, 16), m, [0, -.012, 0], g).scale.y = .7;
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + .6, v = Array.from({ length: 9 }, (_, k) => { const f = k / 8 * 1.05; return V(Math.sin(f) * r * Math.cos(a), r - Math.cos(f) * r, Math.sin(f) * r * Math.sin(a)); }); mesh(new T.TubeGeometry(new T.CatmullRomCurve3(v), 14, .0115, 10), m, null, g); mesh(new T.SphereGeometry(.0135, 14, 10), m, v[8].toArray(), g); }
  return g;
}
/**
 * Pedacito de jabón con ojos y dos brazos que se estiran: azul para el agua, naranja para la grasa.
 * alcanza(cual, punto | null): cual 0 agua, 1 grasa; punto en el mundo, o null con el brazo recogido. familia: jabon
 */
export function crearPedacito({ color = '#f58fb0' } = {}) {
  const grupo = new T.Group(), cuerpo = new T.Group(); grupo.add(cuerpo); mesh(rr(.17, .15, .09, .05), new T.MeshPhysicalMaterial({ color, roughness: .32, clearcoat: .6 }), [0, .085, 0], cuerpo);
  const negro = mat({ color: '#1b0d12', roughness: .25 }), blanco = mat({ color: '#fffdf8', roughness: .2 }), ojos = [-1, 1].map((s) => { const o = new T.Group(); o.position.set(s * .033, .108, .05); cuerpo.add(o); mesh(new T.SphereGeometry(.0235, 20, 16), blanco, null, o).scale.z = .55; const n = mesh(new T.SphereGeometry(.012, 16, 12), negro, [0, 0, .011], o); n.scale.z = .6; return n; });
  mesh(new T.TorusGeometry(.024, .0048, 8, 24, Math.PI), negro, [0, .07, .053], cuerpo).rotation.z = Math.PI;
  const brazos = ['#2f9be0', '#f08a24'].map((c, i) => { const m = mat({ color: c, roughness: .5 }), tubo = mesh(new T.CylinderGeometry(.0135, .0135, 1, 14), m, null, grupo), mano = crearManita(m, .078), s = i ? 1 : -1; grupo.add(mano); mesh(new T.SphereGeometry(.02, 16, 12), m, [s * .083, .08, 0], cuerpo); return { tubo, mano, s }; });
  const alcanza = (i, punto, mira = null) => { const { tubo, mano, s } = brazos[i]; grupo.updateWorldMatrix(true, true); const A = grupo.worldToLocal(cuerpo.localToWorld(V(s * .083, .08, 0))), B = punto ? grupo.worldToLocal(V(...punto)) : A.clone().add(V(s * .035, .03, .01)), d = B.clone().sub(A), l = d.length(); tubo.position.copy(A).addScaledVector(d, .5); tubo.scale.y = l; tubo.quaternion.setFromUnitVectors(Y, d.clone().normalize()); mano.position.copy(B); mano.quaternion.setFromUnitVectors(Y, (mira ? V(...mira) : d).normalize()); };
  const mirar = (x, y = 0) => ojos.forEach((o) => { o.position.x = x * .009; o.position.y = y * .009; });
  return { grupo, cuerpo, alcanza, mirar };
}
/** Gota de agua posada, con brillo. Radio .078, base en y = 0. familia: agua */
export function crearGotaAgua() {
  const grupo = new T.Group(), cuerpo = new T.Group(); grupo.add(cuerpo); const pts = Array.from({ length: 41 }, (_, i) => { const a = i / 40 * Math.PI, r = .078; return new T.Vector2(Math.max(.0001, r * Math.sin(a) * (a > 2 ? 1 - .5 * ((a - 2) / 1.14) ** 1.3 : 1)), .078 - r * Math.cos(a) + (a > 2 ? .05 * ((a - 2) / 1.14) ** 1.6 : 0)); });
  mesh(new T.LatheGeometry(pts, 48), new T.MeshPhysicalMaterial({ color: '#35aeee', roughness: .06, clearcoat: 1, transparent: true, opacity: .9 }), null, cuerpo); const b = mesh(new T.SphereGeometry(.016, 14, 10), new T.MeshBasicMaterial({ color: '#ffffff' }), [-.03, .115, .052], cuerpo, false); b.scale.set(.8, 1.3, .4); b.rotation.z = -.4;
  return { grupo, cuerpo };
}
