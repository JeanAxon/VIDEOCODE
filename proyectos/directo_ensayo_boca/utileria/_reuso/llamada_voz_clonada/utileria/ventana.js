// El celular enorme que separa los dos lados de la llamada: su pantalla muestra, en vivo, el otro lado. Los dos se ven a la vez.
// Uso en un plano: V.pintar((cam2) => { e.lado('gris'); …; cam2(pos, mira) }, ambiente); e.lado('dia', …); …; const c = camara(…); V.poner(c, { x, y, alto })
import * as THREE from 'three';
import { V3, aV3, mate, caja, lienzo, suave } from './malla.js';

const W = 0.50; const H = 1; const D = 0.05; const BORDE = 0.020; // en alturas de pantalla
export const ASPECTO = W / H;
/** Alto en píxeles con el que la pantalla llena el cuadro de 720 × 1280 de lado a lado: ahí se cruza sin salto. */
export const LLENA = 720 / ASPECTO;
/** Señal, batería y llamada activa arriba; silenciar, colgar y altavoz abajo. Sin hora: la escena puede ser de día o de noche. */
/** parte: 'estado' (señal y batería, siempre) o 'llamada' (píldora verde y botones, solo mientras hay llamada). */
const pintarInterfaz = (parte) => lienzo(1000, 2000, (c) => {
  const franja = (y0, y1, k) => { const d = c.createLinearGradient(0, y0, 0, y1); d.addColorStop(0, `rgba(8,12,20,${k})`); d.addColorStop(1, 'rgba(8,12,20,0)'); c.fillStyle = d; c.fillRect(0, Math.min(y0, y1), 1000, Math.abs(y1 - y0)); }; if (parte === 'estado') franja(0, 170, 0.62); else franja(2000, 1760, 0.72);
  const auricular = (x, y, l, giro) => { c.save(); c.translate(x, y); c.rotate(giro); c.strokeStyle = '#fff'; c.lineCap = 'round'; c.lineWidth = l * 0.30; c.beginPath(); c.arc(0, l * 0.62, l, Math.PI * 1.22, Math.PI * 1.78); c.stroke(); c.lineWidth = l * 0.42; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * l * 0.70, -l * 0.06); c.lineTo(s * l * 0.76, l * 0.16); c.stroke(); } c.restore(); };
  if (parte === 'llamada') { c.fillStyle = '#2fb463'; c.beginPath(); c.roundRect(105, 34, 150, 54, 27); c.fill(); auricular(180, 58, 21, -2.2); }
  if (parte === 'estado') {
  c.fillStyle = '#fff'; for (let i = 0; i < 4; i += 1) { c.beginPath(); c.roundRect(712 + i * 17, 74 - 11 * i - 8, 11, 11 * i + 14, 3); c.fill(); } c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.roundRect(802, 42, 72, 38, 11); c.stroke(); c.beginPath(); c.roundRect(810, 50, 44, 22, 5); c.fill(); c.beginPath(); c.roundRect(879, 53, 7, 16, 3); c.fill(); return; }
  const y = 1938; for (const [x, col] of [[290, 'rgba(255,255,255,.26)'], [500, '#e2382c'], [710, 'rgba(255,255,255,.26)']]) { c.fillStyle = col; c.beginPath(); c.arc(x, y, 45, 0, 7); c.fill(); } auricular(500, y, 25, 0); c.translate(0, y); c.scale(1, 0.8); c.translate(0, -y);
  c.strokeStyle = c.fillStyle = '#fff'; c.lineCap = 'round'; c.lineWidth = 6; c.beginPath(); c.roundRect(279, y - 32, 22, 40, 11); c.fill(); c.beginPath(); c.arc(290, y - 6, 21, 0, Math.PI); c.stroke(); c.beginPath(); c.moveTo(290, y + 16); c.lineTo(290, y + 30); c.stroke(); c.beginPath(); c.moveTo(264, y - 28); c.lineTo(316, y + 26); c.stroke();
  c.beginPath(); c.moveTo(684, y - 9); c.lineTo(696, y - 9); c.lineTo(712, y - 24); c.lineTo(712, y + 24); c.lineTo(696, y + 9); c.lineTo(684, y + 9); c.closePath(); c.fill(); for (const q of [14, 26]) { c.beginPath(); c.arc(714, y, q, -0.8, 0.8); c.stroke(); }
});
export function ventana(e) {
  if (e.ventana) return e.ventana; const r = e.base.renderizador; const escena = e.base.escena; const g = e.extra(new THREE.Group());
  const rt = new THREE.WebGLRenderTarget(1000, 2000, { type: THREE.HalfFloatType, samples: 4 }); const cam = new THREE.PerspectiveCamera(34, ASPECTO, 0.03, 60);
  const forma = (m, R) => { const s = new THREE.Shape(); const a = W / 2 + m; const b = H / 2 + m; s.moveTo(-a + R, -b); s.lineTo(a - R, -b); s.absarc(a - R, -b + R, R, -Math.PI / 2, 0); s.lineTo(a, b - R); s.absarc(a - R, b - R, R, 0, Math.PI / 2); s.lineTo(-a + R, b); s.absarc(-a + R, b - R, R, Math.PI / 2, Math.PI); s.lineTo(-a, -b + R); s.absarc(-a + R, -b + R, R, Math.PI, Math.PI * 1.5); return s; };
  const R = 0.062; const vidrio = () => { const geo = new THREE.ShapeGeometry(forma(0, R), 24); const p = geo.attributes.position; const uv = geo.attributes.uv; for (let i = 0; i < p.count; i += 1) uv.setXY(i, p.getX(i) / W + 0.5, p.getY(i) / H + 0.5); return geo; };
  // cuerpo de metal de una pieza con las esquinas redondas; delante, un cristal negro entero: por las esquinas nunca se ve la casa ni su reflejo
  const canto = mate('#8b95a3', { roughness: 0.34, metalness: 0.75 }); const negro = new THREE.MeshBasicMaterial({ color: '#07080b' }); const F = D / 2; const cuerpo = new THREE.ExtrudeGeometry(forma(BORDE, R + BORDE), { depth: D - 0.010, bevelEnabled: true, bevelSize: 0.007, bevelThickness: 0.005, bevelSegments: 5, curveSegments: 24 }); cuerpo.translate(0, 0, -F + 0.005);
  const frente = new THREE.Mesh(new THREE.ShapeGeometry(forma(BORDE, R + BORDE), 24), negro); frente.position.z = F + 0.0006;
  const cristal = new THREE.Mesh(vidrio(), new THREE.MeshBasicMaterial({ map: rt.texture })); cristal.position.z = F + 0.0015;
  // interfaz de llamada en curso: vive en las franjas de arriba y de abajo, que quedan fuera del cuadro cuando la pantalla lo llena
  const capaPantalla = (parte, z) => { const m = new THREE.Mesh(vidrio(), new THREE.MeshBasicMaterial({ map: pintarInterfaz(parte), transparent: true, depthWrite: false, toneMapped: false })); m.position.z = F + z; return m; }; const estado = capaPantalla('estado', 0.0024); const llamada = capaPantalla('llamada', 0.0027); let activa = 1;
  const isla = new THREE.Mesh(new THREE.ShapeGeometry((() => { const s = new THREE.Shape(); const l = 0.056; const q = 0.0135; s.absarc(-l + q, 0, q, Math.PI / 2, Math.PI * 1.5); s.absarc(l - q, 0, q, -Math.PI / 2, Math.PI / 2); return s; })(), 20), new THREE.MeshBasicMaterial({ color: '#040507' })); isla.position.set(0, H / 2 - 0.030, F + 0.0032);
  const disco = (r, c, x, z) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 28), new THREE.MeshBasicMaterial({ color: c })); m.position.set(x, 0, z); return m; }; isla.add(disco(0.0080, '#1b2a44', 0.040, 0.0006), disco(0.0042, '#3f6ea8', 0.040, 0.0010));
  const X = W / 2 + BORDE + 0.010; const boton = (x, y, l) => caja(0.014, l, 0.020, canto, x, y, 0, 0.005); g.add(new THREE.Mesh(cuerpo, canto), frente, cristal, estado, llamada, isla, boton(X, 0.17, 0.12), boton(-X, 0.29, 0.035), boton(-X, 0.205, 0.075), boton(-X, 0.110, 0.075));
  g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = false; }); g.isla = isla;
  /** Dibuja el otro lado. `montar(cam2)` posa todo y llama a cam2(pos, mira, fov): encuadra lo mismo que ese plano a cuadro completo, a lo ancho. */
  g.pintar = (montar, ambiente = 0.20) => {
    cristal.material.color.setScalar(1); estado.material.color.setScalar(1); llamada.material.color.setScalar(1); activa = 1; // la 20 lo apaga al colgar: cada cuadro empieza encendido, venga de donde venga
    const antes = escena.environmentIntensity; escena.environmentIntensity = ambiente;
    montar((pos, mira, fov = 34, giro = 0) => { cam.position.set(...pos); cam.up.set(Math.sin(giro), Math.cos(giro), 0); cam.fov = (Math.atan(Math.tan((fov * Math.PI) / 360) * (9 / 16) / ASPECTO) * 360) / Math.PI; cam.updateProjectionMatrix(); cam.lookAt(...mira); cam.updateMatrixWorld(true); return cam; });
    escena.updateMatrixWorld(true); const previo = r.getRenderTarget(); r.setRenderTarget(rt); r.clear(true, true, true); r.render(escena, cam); r.setRenderTarget(previo); escena.environmentIntensity = antes;
  };
  /** k = 0: ya no hay llamada (sin píldora verde ni botones). Va entre `pintar`, que la repone, y `poner`. */
  g.enLlamada = (k) => { activa = k; };
  /** x, y: centro en píxeles; alto: de la pantalla, en píxeles; d: metros a la cámara; giro: enseña el canto. */
  g.poner = (c, { x = 505, y = 700, alto = 900, d = 2.2, giro = 0, ladeo = 0 }) => {
    g.visible = true; estado.material.opacity = 1 - suave((alto - 1160) / 220); llamada.material.opacity = estado.material.opacity * activa; const px = (2 * d * Math.tan((c.fov * Math.PI) / 360)) / 1280; g.scale.setScalar(alto * px); g.position.copy(V3((x - 360) * px, (640 - y) * px, -d).applyQuaternion(c.quaternion)).add(c.position); g.quaternion.copy(c.quaternion).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, giro, ladeo))); g.updateMatrixWorld(true); return g;
  };
  /** Punto del cristal, en el mundo de fuera, donde se ve un punto del otro lado. `sale`: cuánto se despega (en alturas de pantalla). */
  g.sitio = (q, sale = 0.004) => { const v = aV3(q).project(cam); return g.localToWorld(V3((v.x * W) / 2, (v.y * H) / 2, D / 2 + sale)); };
  /** Punto del cristal por posición: u, v de −0,5 a 0,5. */
  g.enCristal = (u, v, sale = 0.004) => g.localToWorld(V3(u * W, v * H, D / 2 + sale)); g.camara = cam; e.ventana = g; return g;
}
