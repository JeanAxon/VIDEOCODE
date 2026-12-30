// Boca muy abierta: dientes de arriba, sin ojo ni muelas oscuras dentro de la boca, en la niña y en los adultos.
//   npm run fotos -- --proyecto=_pruebas/cuerpos_3d --pagina=dientes --fotos="v:nina,v:nina_baja,v:adultos"
import * as THREE from 'three';
import { crearActuacion } from '@libreria/actuacion3d/index.js';

const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(720, 1280); R.setPixelRatio(window.devicePixelRatio); R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = true; document.getElementById('app').appendChild(R.domElement);
const NINA = { base: 'nina', piel: '#c98d68', pelo: '#6a3a22', peinado: 'trenzas' }; const MUJER = { ...NINA, base: 'mujer', peinado: 'melena' }; const HOMBRE = { ...NINA, base: 'hombre', peinado: 'lado' };
const SUSTO = { ceja: 1.25, pena: 0.6, abre: 1.34, boca: -0.15, ancho: 0.066, abreBoca: 0.095, dientes: 0.4 }; const SORPRESA = { ceja: 1.25, abre: 1.3, boca: 0.1, ancho: 0.07, abreBoca: 0.07, dientes: 0.4 }; const RISA = { ceja: 0.75, boca: 1, ancho: 0.122, abreBoca: 0.07, dientes: 1, abre: 0.62, abajo: 0.6 }; const FELIZ = { ceja: 0.6, boca: 1, ancho: 0.12, abre: 1.04, abajo: 0.25, abreBoca: 0.02, dientes: 1 };
/** Dibuja el globo entero, como antes del 2026-12-30. */
const entero = (p) => { for (const o of p.cine.ojos) o.globo.malla.material.uniforms.uCorte.value.set(0, 0, 0, -1); };
/** Cuatro caras en rejilla: [ficha, expresión, giro, altura de la cámara, distancia, ojo sin recortar]. */
const vista = (lista) => { let w; return () => {
  if (!w) { const e = new THREE.Scene(); e.background = new THREE.Color('#bfd3df'); const c = new THREE.PerspectiveCamera(20, 720 / 1280, 0.03, 80); const A = crearActuacion({ escena: e, camara: c, renderizador: R, luces: true }); w = { e, c, A, p: lista.map(([q]) => A.persona(q, {})) }; }
  R.setScissorTest(true); lista.forEach(([, cara, giro, el = 0, d = 1.55, antes = false], i) => { const { A, p } = w; const X = (i % 2) * 360; const Y = i < 2 ? 640 : 0;
    A.plano(1, 0, (t, u) => { A.mundo({ luz: 'manana', fondo: '#bfd3df', ver: [p[i]] }); A.gente(p[i], u, typeof cara === 'string' ? [{ en: [0, 0], giro, cara: A.cara('calma') }, { t: 0.05, gesto: cara, pausa: 3 }] : [{ en: [0, 0], giro, cara }]); const b = p[i].punto('boca'); A.toma(u, { mira: d > 1 ? [0, b.y + 0.05, 0] : [b.x, b.y, b.z], d, az: 0, el, rollo: 0, fov: 20 }); }, 1.3); if (typeof antes === 'function') antes(p[i], w.c); else if (antes) entero(p[i]); R.setViewport(X, Y, 360, 640); R.setScissor(X, Y, 360, 640); R.render(w.e, w.c); }); }; };
/** Los párpados de una persona: su malla es la única de 73 x 17 puntos. */
const parpados = (p, fn) => p.grupo.traverse((m) => { if (m.isMesh && m.geometry.attributes.position?.count === 73 * 17) fn(m); }); const JA = { ...RISA, abre: 0.85, abajo: 0.45, rubor: 0.4 };
const V = {
  linea: vista([['t', 0], ['s', 0], ['p', 1], ['c', 1]].map(([modo]) => [NINA, JA, 0.4, 0, 0.62, (p, c) => { c.position.x -= 0.05; c.position.y += 0.085; c.zoom = 2; c.updateProjectionMatrix(); const cara = p.cine.g.children.find((m) => m.isMesh && m.geometry.attributes.position.count === 34001);
    if (modo === 's') parpados(p, (m) => { m.material.sheen = 0; m.material.specularIntensity = 0; cara.material.sheen = 0; cara.material.specularIntensity = 0; }); if (modo === 'p') parpados(p, (m) => { m.material = new THREE.MeshBasicMaterial({ color: '#00ff40', side: 2 }); }); if (modo === 'c') { cara.visible = false; } }])),
  nina: vista([[NINA, SUSTO, 0.3], [NINA, SUSTO, -0.6], [NINA, SORPRESA, 0.6], [NINA, RISA, 0.4]]),
  nina_baja: vista([[NINA, SUSTO, 0.3, -0.35], [NINA, SUSTO, 0, -0.35], [NINA, { ...SUSTO, mira: [0.5, -0.4] }, 0.9, 0.35], [NINA, FELIZ, 0.4]]),
  comparar_boca: vista([[NINA, SUSTO, 0.3, 0, 0.62, true], [NINA, SUSTO, 0.3, 0, 0.62], [NINA, SORPRESA, 0.5, -0.2, 0.62, true], [NINA, SORPRESA, 0.5, -0.2, 0.62]]),
  pose: vista([[NINA, 'manos a la cabeza', 0.3, 0, 0.62, true], [NINA, 'manos a la cabeza', 0.3, 0, 0.62], [NINA, 'manos a la cabeza', 0.3], [MUJER, 'manos a la cabeza', 0.3, 0, 0.62]]),
  comparar_ojos: vista([[NINA, SUSTO, -0.6, 0, 1.3, true], [NINA, SUSTO, -0.6, 0, 1.3], [MUJER, { ...SUSTO, mira: [0.4, 0.3] }, 0.7, 0.3, 1.3, true], [MUJER, { ...SUSTO, mira: [0.4, 0.3] }, 0.7, 0.3, 1.3]]),
  adultos_boca: vista([[MUJER, SUSTO, 0.5, 0, 0.62], [MUJER, RISA, 0.5, 0, 0.62], [HOMBRE, SUSTO, 0.5, 0, 0.62], [NINA, RISA, 0.5, 0, 0.62]]),
  risa: vista([[NINA, RISA, 0.65, 0, 1.3], [NINA, RISA, 0, 0, 1.3], [NINA, { ...RISA, abre: 0.85, abajo: 0.45 }, 0.65, 0, 1.3], [NINA, { ...RISA, abre: 0.85, abajo: 0.45 }, 0, 0, 1.3]]),
  risa_ojos: vista([[NINA, { ...RISA, abre: 0.12, abajo: 1 }, 0.65, 0, 1.3], [NINA, { ...RISA, abre: 1.0, abajo: 0.7 }, 0.65, 0, 1.3], [NINA, { ...RISA, abre: 0.85, abajo: 0.45, abreBoca: 0.05 }, 0.65, 0, 1.3], [NINA, FELIZ, 0.65, 0, 1.3]]),
  risa_adultos: vista([[MUJER, RISA, 0.65, 0, 1.3], [MUJER, RISA, 0, 0, 1.3], [HOMBRE, RISA, 0.65, 0, 1.3], [MUJER, FELIZ, 0.5, 0, 1.3]]),
  adultos: vista([[MUJER, SUSTO, 0.4], [MUJER, RISA, 0.4], [HOMBRE, SUSTO, 0.4], [HOMBRE, RISA, -0.4]]),
};
const nombres = Object.keys(V); window.__VISTAS__ = Object.fromEntries(nombres.map((n, i) => [n, { seg: i }]));
window.irAFrame = async (f, fps) => { V[nombres[Math.min(nombres.length - 1, Math.floor(f / fps + 1e-6))]](); };
await window.irAFrame(0, 30);
window.__VIDEOCODE_LISTO__ = true;
