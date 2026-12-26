// Muestra «Planetas 3D»: la ruptura contada con la distancia; la cámara se queda con la Tierra y la Luna se hace pequeña.
import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { crearPlaneta, crearEspacio } from './planeta3d.js';
import { crearRotulos, paso, mez } from '../comun/rotulos.js';
import manifiesto from './proyecto.json';
import anclas from './anclas.json';

const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0x0a0d3a, tipoCamara: 'perspectiva', fov: 36, grosorContorno: 0 });
base.renderizador.toneMapping = THREE.NoToneMapping; // blancos y colores planos, como un dibujo
base.escena.traverse((o) => { if (o.isLight) { o.intensity = 0; o.castShadow = false; } });
const { id, duracion } = manifiesto.beats[0], { palabras } = anclas[id];
const T = (txt) => palabras.find((p) => p.txt.startsWith(txt)).t0;

const sol = new THREE.DirectionalLight(0xffe0b0, 3.6); sol.position.set(-6, 4, 6);
const contra = new THREE.DirectionalLight(0x6f7bff, 2.4); contra.position.set(6, 1, -4);
const ambiente = new THREE.HemisphereLight(0x8fa4ff, 0x5a1f6a, 0.75);
base.escena.add(sol, contra, ambiente, crearEspacio(base.escena));

const tierra = crearPlaneta('tierra', 1.6, { giraBase: 1.2 }), luna = crearPlaneta('luna', 0.8, { borde: 0.06 });
base.escena.add(tierra.grupo, luna.grupo);
// Marcas de la distancia que se abre entre las dos.
const marcas = Array.from({ length: 26 }, () => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffd23f, toneMapped: false }));
  base.escena.add(m); return m;
});

// Suelo de noche: la curva de la Tierra con una casa encendida y árboles.
const suelo = new THREE.Group(); base.escena.add(suelo);
const negro = new THREE.MeshBasicMaterial({ color: 0x0d0a16, side: THREE.BackSide });
const mat = (c, e = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, emissive: e ? c : 0, emissiveIntensity: e });
function pon(geo, m, x, y, z, borde = 0.05, giro = 0) {
  geo.computeBoundingBox();
  const s = geo.boundingBox.getSize(new THREE.Vector3()), o = new THREE.Mesh(geo, m), b = new THREE.Mesh(geo, negro);
  b.scale.set(1 + borde * 2 / s.x, 1 + borde * 2 / s.y, 1 + borde * 2 / s.z);
  for (const q of [o, b]) { q.position.set(x, y, z); q.rotation.y = giro; suelo.add(q); }
}
pon(new THREE.SphereGeometry(9, 96, 64), mat(0x2f7d4a), 0, -9, 0, 0.09);
pon(new THREE.BoxGeometry(1.5, 1.15, 1.1), mat(0xe8a07a), -0.75, 0.42, 0);
pon(new THREE.CylinderGeometry(0.02, 1.15, 0.75, 4, 1), mat(0xb03a4a), -0.75, 1.36, 0, 0.05, Math.PI / 4);
pon(new THREE.BoxGeometry(0.36, 0.36, 0.06), mat(0xffd76a, 1.6), -1.1, 0.55, 0.64, 0.035);
pon(new THREE.BoxGeometry(0.34, 0.66, 0.06), mat(0x6b3b2a), -0.42, 0.24, 0.64, 0.035);
for (const [x, z, k] of [[1.0, -0.2, 1], [1.75, 0.3, 0.72], [-2.3, -0.3, 0.85]]) {
  const y = Math.sqrt(81 - x * x - z * z) - 9;
  pon(new THREE.CylinderGeometry(0.08 * k, 0.11 * k, 0.7 * k, 10), mat(0x6b3b2a), x, y + 0.25 * k, z, 0.04);
  pon(new THREE.IcosahedronGeometry(0.5 * k, 3), mat(0x3fa65a), x, y + 0.95 * k, z);
}
const lampara = new THREE.PointLight(0xffc860, 5, 5); lampara.position.set(-1.0, 0.6, 1.3); suelo.add(lampara);

const TU = T('Tú') - 0.04, YA = T('ya'), ESP = T('espacio');
const rotular = await crearRotulos(contenedor, palabras, { rotulos: [{ t0: YA - 0.2, t1: TU, texto: 'SE ESTÁ YENDO' }, { t0: T('no'), t1: 99, texto: '¿LO NOTASTE?' }] });
const globo = document.createElement('div');
globo.style.cssText = 'position:absolute;left:50px;top:150px;padding:18px 34px 22px;background:#fff;border:8px solid #0d0a16;border-radius:46px;font:800 54px/1.05 SoraMuestra,sans-serif;color:#0d0a16;text-align:center;z-index:8000;transform-origin:80% 100%';
globo.innerHTML = 'Necesito<br>espacio.<svg width="90" height="80" viewBox="0 0 90 80" style="position:absolute;right:30px;bottom:-78px"><path d="M4 0L80 72L52 0" fill="#fff" stroke="#0d0a16" stroke-width="8" stroke-linejoin="round"/><rect x="0" y="-8" width="60" height="12" fill="#fff"/></svg>';
contenedor.append(globo);

const V = (...a) => new THREE.Vector3(...a), mzv = (a, b, k) => a.clone().lerp(b, k);
const parp = (t, ...ks) => ks.reduce((v, k) => Math.min(v, Math.min(1, Math.abs(t - k) / 0.08)), 1);

function enElEspacio(cam, t) {
  const va = paso(t, 1.5, TU), susto = paso(t, ESP, ESP + 0.35);
  tierra.grupo.position.set(-0.5, -1.15 + 0.05 * Math.sin(t * 2), -1.2);
  const pl = mzv(V(0.72, 1.0, 1.6), V(2.6, 4.6, -13), va); pl.y += 0.05 * Math.sin(t * 2 + 2); luna.grupo.position.copy(pl);
  tierra.actualizar({ mira: [mez(0.45, 0.62, va), mez(-0.2, -0.42, va)], gira: t * 0.1, gesto: { ojo: mez(1, 1.2, susto), ceja: mez(0.5, 0.8, susto), pena: mez(0.2, 1, susto), rubor: 0.5 * (1 - susto), boca: { curva: mez(1, -0.7, susto), abre: mez(0.4, 0.75, susto), ancho: mez(0.24, 0.17, susto) } } });
  luna.actualizar({ mira: [mez(0.12, -0.35, va), 0.06], ladeo: -0.08, gesto: { ojo: 0.52 * parp(t, 0.9), cae: 0.35, ceja: 0.3, cejaD: 0.8, pena: 0.6, boca: { curva: -0.5, abre: t < 1.5 ? 0.45 * Math.abs(Math.sin(t * 9)) : 0, ancho: 0.13 } } });
  const a = tierra.grupo.position, dir = pl.clone().sub(a), largo = dir.length(); dir.normalize();
  cam.fov = 36;
  cam.position.copy(mzv(V(0.2, 0.1, 10.6), V(-0.3, -0.2, 11.4), va));
  cam.lookAt(mzv(V(0.05, -0.1, 0), V(0.25, 0.35, 0), va));
  // Una marca que quedaría delante de la cara de la Luna no se dibuja.
  const haciaLuna = pl.clone().sub(cam.position), tapa = Math.asin(1.0 / haciaLuna.length());
  marcas.forEach((m, i) => { const d = 1.95 + i * 0.62; m.position.copy(a).addScaledVector(dir, d); m.visible = d < largo && va > 0.05 && m.position.clone().sub(cam.position).angleTo(haciaLuna) > tapa; });
}
function desdeElSuelo(cam, t) {
  const q = (t - TU) / (duracion - TU), ve = paso(t, T('no') - 0.05, T('no') + 0.3);
  luna.grupo.position.set(mez(-0.7, 1.5, q), mez(4.4, 5.3, q), mez(-3, -11, q));
  luna.actualizar({ mira: [mez(0.7, 0, ve), mez(0.1, 0.2, ve)], ladeo: mez(-0.1, 0.05, ve), gesto: { ojo: mez(0.7, 1.05, ve) * parp(t, 5.0), ceja: 0.8, cejaD: mez(0.8, 0.2, ve), pena: 0.6, boca: { dientes: ve, curva: -0.4, ancho: mez(0.12, 0.2, ve) } } });
  cam.fov = 42;
  cam.position.set(-0.25, 1.5, mez(10.4, 9.6, q));
  cam.lookAt(-0.25, 1.9, 0);
}

const gancho = {
  id, duracion,
  actualizar(ctx, t) {
    const abajo = t >= TU;
    tierra.grupo.visible = !abajo; suelo.visible = abajo;
    if (abajo) marcas.forEach((m) => { m.visible = false; });
    globo.style.opacity = t < 1.7 ? 1 : 0;
    globo.style.transform = `scale(${mez(0.7, 1, paso(t, -0.1, 0.18)).toFixed(3)})`;
    sol.intensity = abajo ? 1.7 : 2.9; ambiente.intensity = abajo ? 1.0 : 0.9; base.escena.backgroundIntensity = abajo ? 0.24 : 0.5;
    (abajo ? desdeElSuelo : enElEspacio)(ctx.camara, t);
    ctx.camara.updateProjectionMatrix();
    rotular(t);
  },
};
crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([gancho], manifiesto), { fpsPorDefecto: 30, postproceso: 'ninguno' });
