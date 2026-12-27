// La casa entera, construida una sola vez para todos los beats: cocina, las dos mujeres, pollo, ensalada, agua y lo que cada beat añada.
// Cada fotograma: casa().limpio({...qué se ve}) y luego se posan personas y cámara.
import * as THREE from 'three';
import { crearGancho, PUESTA } from './gancho.js';
import { escalaDe } from './_reuso/estatura_hijos_pareja/utileria/agarres.js';
import { M, MESON, TARJA, lienzo } from './cocina_casa.js';
import { crearCapa, marcarApoyos, marcarCaras, ponerPlano, rotulo } from './marcas.js';
import { subtitulo } from './subtitulos.js';
export { rotulo };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const OJOS = { luz: 1, ventana: [-0.5, 0.9, 0.9], reflejo: 0.9 };
let base = null; let K = null; let capa = null;
export const montar = (b, contenedor) => { base = b; capa = crearCapa(contenedor); subtitulo.capa = capa; };

/** Lo que falta de la cocina cuando se mira desde dentro o desde arriba: piso, mueble bajo la tarja y pared del fregadero. */
function crearRespaldo() {
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), M('#ffffff', 0.55, { clearcoat: 0.2, map: lienzo(512, 512, (g) => { for (let i = 0; i < 2; i += 1) for (let j = 0; j < 2; j += 1) { g.fillStyle = (i + j) % 2 ? '#c77a4c' : '#bd6c40'; g.fillRect(i * 256, j * 256, 256, 256); g.strokeStyle = '#e3c39a'; g.lineWidth = 9; g.strokeRect(i * 256, j * 256, 256, 256); } }, 8, 8) })); piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true;
  const sifon = new THREE.Mesh(new THREE.CircleGeometry(0.08, 32), M('#3c4043', 0.5, { metalness: 0.7 })); sifon.rotation.x = -Math.PI / 2; sifon.position.set(TARJA.x, MESON - TARJA.hondo * 1.032, TARJA.z); 
  const dentro = new THREE.Group(); const mad = M('#c98d4e', 0.6); const osc = M('#a8692f', 0.6); const panel = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.32, 0.04), mad); panel.position.set(0, 0.66, 0.31); panel.receiveShadow = true; dentro.add(panel);
  for (let i = -2; i <= 2; i += 1) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.02, 0.03), osc); p.position.set(i * 0.82, 0.68, 0.285); p.castShadow = p.receiveShadow = true; const b = new THREE.Mesh(new THREE.SphereGeometry(0.026, 18, 14), M('#e6c078', 0.3, { metalness: 0.7 })); b.position.set(i * 0.82 + 0.28, 1.02, 0.255); dentro.add(p, b); }
  const muro = new THREE.Mesh(new THREE.PlaneGeometry(9, 5), M('#f4d3a2', 0.92)); muro.position.set(0, 2.5, 1.93); muro.rotation.y = Math.PI; dentro.add(muro);
  const az = new THREE.Mesh(new THREE.PlaneGeometry(6, 0.72), M('#ffffff', 0.3, { clearcoat: 0.6, map: lienzo(256, 256, (g) => { for (let i = 0; i < 2; i += 1) for (let j = 0; j < 2; j += 1) { g.fillStyle = (i + j) % 2 ? '#f8ecd2' : '#f3e2c0'; g.fillRect(i * 128, j * 128, 128, 128); if (i === j) { g.save(); g.translate(i * 128 + 64, j * 128 + 64); g.fillStyle = '#d9772f'; for (let k = 0; k < 4; k += 1) { g.rotate(Math.PI / 2); g.beginPath(); g.ellipse(0, -27, 11, 21, 0, 0, 7); g.fill(); } g.fillStyle = '#f0b23c'; g.beginPath(); g.arc(0, 0, 13, 0, 7); g.fill(); g.restore(); } g.strokeStyle = '#d6bf98'; g.lineWidth = 5; g.strokeRect(i * 128, j * 128, 128, 128); } }, 16, 2) })); az.position.set(0, MESON + 0.36, 1.92); az.rotation.y = Math.PI; az.receiveShadow = true; dentro.add(az);
  const cielo = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.3), new THREE.MeshBasicMaterial({ map: lienzo(256, 256, (g) => { const f = g.createLinearGradient(0, 0, 0, 256); f.addColorStop(0, '#bfe3f2'); f.addColorStop(0.6, '#f3f6e4'); f.addColorStop(1, '#cfe0a0'); g.fillStyle = f; g.fillRect(0, 0, 256, 256); }) })); cielo.position.set(0, 2.95, 1.915); cielo.rotation.y = Math.PI; dentro.add(cielo);
  for (const [w, h, x, y] of [[0.07, 1.42, -0.77, 2.95], [0.07, 1.42, 0.77, 2.95], [0.05, 1.3, 0, 2.95], [1.6, 0.07, 0, 3.62], [1.7, 0.08, 0, 2.27]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.09), osc); m.position.set(x, y, 1.90); dentro.add(m); }
  return { piso, dentro, cielo, sifon };
}
function construir(escena) {
  const g = crearGancho({ renderizador: base.renderizador }); escena.add(g.grupo); const r = crearRespaldo(); g.cocina.add(r.sifon); g.grupo.add(r.piso, r.dentro); g.cocina.updateMatrixWorld(true);
  const fondo = g.cocina.children.filter((o) => new THREE.Box3().setFromObject(o).getCenter(V(0, 0, 0)).z < -1); const luz = []; g.luces.traverse((o) => { if (o.isLight) luz.push({ o, i: o.intensity, c: o.color.clone() }); });
  // ropa que cambia de domingo en domingo: mandil de la suegra y blusa de la nuera
  const mandil = g.suegra.torso.children.find((o) => o.geometry?.type === 'PlaneGeometry')?.material; const blusa = new Set(); g.nuera.grupo.traverse((o) => { const c = o.material?.color; if (!c) return; const h = c.getHSL({}, THREE.SRGBColorSpace); if (h.h > 0.5 && h.h < 0.68 && h.s > 0.25 && h.l > 0.35) blusa.add(o.material); });
  const ropa = [mandil && [mandil, mandil.color.clone()], ...[...blusa].map((m) => [m, m.color.clone()])].filter(Boolean);
  K = { ...g, base, escena, ...r, fondo, luz, mandil, ropa, extras: {}, camaraGancho: g.camara, /** Quién lleva marca de rostro y boca: añade aquí a la científica cuando enseñe la cara. */ personas: [['suegra', g.suegra], ['nuera', g.nuera]] };
  /** Pieza propia de un beat: se construye la primera vez y solo se ve si se pide en ese fotograma. */
  K.tener = (n, fn) => { const q = K.extras[n] ??= (() => { const x = fn(); (x.fuera ? escena : g.grupo).add(x.grupo || x); return x; })(); (q.grupo || q).visible = true; return q; };
  K.limpio = ({ pollo = true, agua = pollo, bichos = false, sola = false, ensalada = true, suegra = true, nuera = true, dentro = false, sinFondo = false, llave = true, prueba = 0, sol = null, enTarja = false } = {}) => {
    for (const q of Object.values(K.extras)) (q.grupo || q).visible = false; g.grupo.visible = g.cocina.visible = r.piso.visible = true; g.ensalada.grupo.position.x = PUESTA.ensalada[0]; g.tabla.position.x = PUESTA.ensalada[0]; g.ensalada.grupo.position.z = g.tabla.position.z = PUESTA.ensalada[2]; g.pollo.grupo.position.set(...(enTarja ? [TARJA.x + 0.02, MESON - TARJA.hondo + 0.224, TARJA.z] : PUESTA.pollo)); g.pollo.grupo.updateMatrixWorld(true); g.pollo.grupo.visible = pollo || enTarja; g.agua.grupo.visible = agua; g.bichos.forEach((b) => { b.grupo.visible = b === g.sola ? sola : bichos; }); g.ensalada.grupo.visible = g.tabla.visible = ensalada; g.suegra.grupo.visible = suegra; g.nuera.grupo.visible = nuera; g.llave.visible = llave; r.dentro.visible = dentro; fondo.forEach((o) => { o.visible = !sinFondo; });
    const fria = new THREE.Color('#dcecff'); luz.forEach(({ o, i, c }) => { o.intensity = i * (o.isHemisphereLight ? 1 + 0.15 * prueba : 1); o.color.copy(c).lerp(fria, prueba * 0.8); if (sol && o.isDirectionalLight) o.color.lerp(new THREE.Color(sol), 0.55); }); r.cielo.material.color.set(sol || '#ffffff'); ropa.forEach(([m, c]) => m.color.copy(c)); K.apoyados.length = 0; ponerPlano(null); escena.environmentIntensity = 0.55; rotulo(null); vigilancia(false); subtitulo(null);
  };
  /** Qué plano es de verdad: { tipo, nombre }. Después de `limpio`. */
  K.plano = ponerPlano;
  /** Lo que se apoya en algo en este fotograma. `C.apoyados.push([id, objeto, [superficies]])` añade piezas propias del beat. */
  K.apoyados = []; const seApoyan = () => { const l = [...K.apoyados]; const ve = (o) => o && o.visible; if (ve(g.tabla)) l.push(['tabla', g.tabla, [g.cocina]]); if (ve(g.ensalada.grupo)) l.push(['ensalada', g.ensalada.grupo.children[0], [g.tabla]]); if (ve(K.extras.muslos?.grupo)) l.push(['muslos', K.extras.muslos.grupo, [g.cocina]]); if (r.dentro.visible && r.piso.visible && !fondo[0]?.visible) for (const [n, p] of K.personas) if (p.grupo.visible) p.piernas.forEach((m, i) => l.push([`zapato_${n}_${i}`, m.pie, [r.piso]])); return l; };
  K.vestir = (delantal, tono) => { if (mandil && delantal) mandil.color.set(delantal); if (tono) for (const m of blusa) m.color.set(tono); };
  /** Encuadre: posición, punto que mira, lente y foco (por defecto, el punto que mira). */
  K.cam = (p, m, fov = 36, foco = null, { nitida = 0.9, rango = 2.6, radio = 5, camara = base.camara, dentroDe = null } = {}) => { camara.fov = fov; camara.position.set(...p); camara.up.set(0, 1, 0); camara.lookAt(V(...m)); camara.updateProjectionMatrix(); camara.updateMatrixWorld(true); if (camara === base.camara) { marcarCaras(K.personas, camara, dentroDe); marcarApoyos(seApoyan(), camara); } if (camara === base.camara) base.configurarDesenfoqueOptico({ activo: true, autoFoco: false, distanciaFoco: foco ?? V(...p).distanceTo(V(...m)), zonaNitida: nitida, rangoDesenfoque: rango, radioMaxPx: radio, bloomIntensidad: 0.10, vinetaIntensidad: 0.18, granoIntensidad: 0 }); };
  K.ojos = () => { g.suegra.brilloOjos(OJOS); g.nuera.brilloOjos(OJOS); };
  return K;
}
export function casa(ctx) {
  if (!K) construir(ctx.escena);
  base.configurarEntorno({ fondoHex: 0xf0d2a4, luzSolIntensidad: 0, luzHemiIntensidad: 0, mostrarCesped: false, niebla: null, sinContornos: true }); ctx.escena.environment = K.reflejos; ctx.escena.environmentIntensity = 0.55; base.renderizador.toneMapping = THREE.NeutralToneMapping; base.renderizador.toneMappingExposure = 1.0; return K;
}
export const alturaDe = (p, extra = 0) => p.alto * p.grupo.scale.y + extra;
/** Punto local de la mano (pulgar +X, palma −Y, dedos +Z) ya puesto en el mundo. */
export const puntoMano = (p, s, { en, dedos, palma }, q) => { const Z = V(...dedos).normalize(); const Y = V(...palma).negate(); Y.addScaledVector(Z, -Y.dot(Z)).normalize(); return V(q[0] * (s < 0 ? 1 : -1), q[1], q[2]).multiplyScalar(escalaDe(p)).applyMatrix4(new THREE.Matrix4().makeBasis(Y.clone().cross(Z), Y, Z)).add(V(...en)); };

/* marco de vigilancia (los rótulos viven en marcas.js) */
let elVig = null;
export function vigilancia(si, t = 0) {
  if (!elVig) { elVig = document.createElement('div'); elVig.style.cssText = 'position:absolute;inset:0;z-index:5;pointer-events:none'; elVig.innerHTML = `<svg width="720" height="1280" viewBox="0 0 720 1280" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"><path d="M44 134V54H124M596 54H676V134M676 1146V1226H596M124 1226H44V1146"/><circle cx="98" cy="110" r="22" fill="#ff2a1f" stroke="none"/></svg>`; capa.appendChild(elVig); }
  elVig.style.display = si ? 'block' : 'none'; if (si) elVig.querySelector('circle').setAttribute('opacity', t % 1 < 0.6 ? 1 : 0.25);
}
