// Reloj abrazado a la Tierra (un día es una vuelta), detalle de la rendija de milésimas y la hoja LUNES que se estira. Beats 08 y 09.
import * as THREE from 'three';
import { solido, caja, mat, en, textura, plano, manchas, resplandor } from './malla.js';
import { TINTA } from './rasgos.js';
import { crearVuelta, rumbo } from './prop_b06.js';

export const placa = (s, ancho, alto, { px = 150, color = TINTA } = {}) => { const map = textura(Math.round(ancho * 256), Math.round(alto * 256), (x, W, H) => { x.font = `800 ${px}px SoraVideo`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = color; x.fillText(s, W / 2, H * 0.54); }); return new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false })); };

/** Aro con 24 rayas. `poner({ hora, cierra, sobra })`: hora en vueltas (0 arriba; avanza como gira la Tierra), cierra 0 a 1 dibuja el aro, sobra en grados. */
export function crearRelojDia(R = 2.2) {
  const g = new THREE.Group(), aro = crearVuelta(R, R, 90, 450, { color: 0xfff1d6, grosor: 0.17, borde: 0.06, tramos: 180 }), rayas = [], sobra = crearVuelta(R, R, 90, 130, { color: 0xff5c7f, grosor: 0.2, borde: 0.06, tramos: 60 }); g.add(aro, sobra); sobra.position.z = 0.14;
  for (let i = 0; i < 24; i += 1) { const gr = i % 6 === 0, o = new THREE.Mesh(new THREE.BoxGeometry(gr ? 0.3 : 0.2, gr ? 0.085 : 0.045, 0.02), plano(TINTA)); o.position.copy(rumbo(90 + i * 15, R)); o.position.z = 0.2; o.rotation.z = (90 + i * 15) * Math.PI / 180; g.add(o); rayas.push(o); }
  const aguja = new THREE.Group(), cono = solido(new THREE.ConeGeometry(0.2, 0.42, 3), mat(0xffd23f, { emissive: 0xffd23f, emissiveIntensity: 0.55 }), 0.05); cono.rotation.z = Math.PI; aguja.add(en(cono, 0, R + 0.42, 0.1, 0, 0, Math.PI)); g.add(aguja);
  g.poner = ({ hora = 0, cierra = 1, sobra: s = 0 }) => { aro.dibujar(cierra); rayas.forEach((o, i) => { o.visible = cierra > (i + 0.5) / 24; }); aguja.rotation.z = hora * 6.28318; sobra.dibujar(s / 40); };
  g.poner({}); return g;
}
/** Tramo del reloj entre dos rayas de un segundo (x = 0 y x = 4). `abrir(g)` separa la parte derecha y deja ver la luz. */
export function crearRendija() {
  const g = new THREE.Group(), der = new THREE.Group(), map = manchas('#fff1d6', ['#f3dcb4', '#fffaf0', '#ecd0a0'], 14, 120, 90), papel = new THREE.MeshBasicMaterial({ map, toneMapped: false }), A = 2.3, F = 0.4;
  g.add(en(caja(8, A, F, papel, 0.05), 0, 0, 0)); der.add(en(caja(6, A, F, papel, 0.05), 3, 0, 0)); g.add(der);
  const raya = (x, h, a, padre) => padre.add(en(new THREE.Mesh(new THREE.BoxGeometry(a, h, 0.02), plano(TINTA)), x, A / 2 - h / 2, F / 2 + 0.01));
  for (let i = -8; i <= 9; i += 1) { if (i % 10 === 0) raya(i * 0.4, 1.15, 0.13, g); else raya(i * 0.4, i % 5 === 0 ? 0.62 : 0.4, 0.05, g); } for (let i = 1; i < 12; i += 1) raya(i * 0.4, i % 5 === 0 ? 0.62 : 0.4, 0.05, der);
  raya(3.87, 1.15, 0.13, g); g.add(en(placa('0 s', 1.2, 0.7), 0, -0.28, F / 2 + 0.02), en(placa('1 s', 1.2, 0.7), 3.35, -0.02, F / 2 + 0.02));
  const luz = en(new THREE.Mesh(new THREE.PlaneGeometry(1, A), plano(0xffd23f)), 4, 0, F / 2 + 0.03), brillo = en(resplandor(0xffc23a, 1, 0.5), 4, 0, F / 2 + 0.2); g.add(luz, brillo);
  g.abrir = (a) => { der.position.x = 4 + a; luz.visible = brillo.visible = a > 0.002; luz.scale.x = Math.max(0.001, a); luz.position.x = 4 + a / 2; brillo.position.x = 4 + a / 2; brillo.scale.set(0.35 + a * 7, A * 1.15, 1); }; g.abrir(0); return g;
}
/** Hoja de calendario. `estirar(k)`: 0 normal, 1 chicle. El borde de arriba queda en y = 0. */
export function crearLunes({ ancho = 1.95, alto = 1.75, largo = 3.7 } = {}) {
  const map = textura(780, 700, (x, W, H) => { x.fillStyle = '#fffaf0'; x.fillRect(0, 0, W, H); x.fillStyle = '#e8384f'; x.fillRect(0, 0, W, 150); x.fillStyle = '#ffffff55'; x.fillRect(0, 138, W, 12); x.fillStyle = TINTA; for (const a of [190, W - 190]) { x.beginPath(); x.arc(a, 76, 26, 0, 7); x.fill(); } x.font = '800 212px SoraVideo'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.save(); x.translate(W / 2, 410); x.scale(Math.min(1, 700 / x.measureText('LUNES').width), 1.35); x.fillText('LUNES', 0, 0); x.restore(); x.fillStyle = '#d9cdb8'; x.fillRect(60, 620, W - 120, 14); });
  const hoja = (b, m, z) => { const geo = new THREE.PlaneGeometry(1, 1, 24, 48), p = geo.attributes.position, q = p.clone(); for (let i = 0; i < p.count; i += 1) { const u = p.getX(i), s = 0.5 - p.getY(i), y = (l) => b - s * (l + 2 * b); p.setXYZ(i, u * (ancho + 2 * b), y(alto), z); const c = 1 - 0.36 * Math.sin(Math.PI * Math.min(1, s * 1.02)) ** 1.4; q.setXYZ(i, u * (ancho * c + 2 * b), y(largo), z + 0.22 * Math.sin(s * 7) * s); } geo.morphAttributes.position = [q]; geo.computeVertexNormals(); const o = new THREE.Mesh(geo, m); o.morphTargetInfluences = [0]; o.frustumCulled = false; return o; };
  const g = new THREE.Group(), papel = hoja(0, new THREE.MeshBasicMaterial({ map, toneMapped: false, side: THREE.DoubleSide }), 0), borde = hoja(0.07, new THREE.MeshBasicMaterial({ color: TINTA, side: THREE.DoubleSide }), -0.05); g.add(papel, borde);
  for (const x of [-0.5, 0.5]) g.add(en(solido(new THREE.TorusGeometry(0.13, 0.035, 10, 24), mat(0xc9ccd8, { roughness: 0.3, metalness: 0.4 }), 0.025), x, 0.02, 0.06, 0, 0.5, 0));
  g.estirar = (k) => { papel.morphTargetInfluences[0] = borde.morphTargetInfluences[0] = k; }; return g;
}
