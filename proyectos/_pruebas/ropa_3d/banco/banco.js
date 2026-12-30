// Toda la ropa 3D: a la izquierda lisa, a la derecha con pliegues; y en movimiento.
//   npm run fotos -- --proyecto=_pruebas/ropa_3d --pagina=banco --fotos="v:camisa,v:vestido,v:gente"
import * as THREE from 'three';
import { crearActuacion } from '@libreria/actuacion3d/index.js';
import { crearRomano, crearCampesino, crearConMandil } from '../../../piezas_directo/utileria/ropa_epoca.js';
import { crearConAbrigo } from '../../../piezas_directo/utileria/abrigo.js';
import { crearTunica, crearCalzones, crearBulto } from '../../../piezas_directo/utileria/telas.js';

const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(720, 1280); R.setPixelRatio(window.devicePixelRatio); R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = true; document.getElementById('app').appendChild(R.domElement);
const nueva = () => { const e = new THREE.Scene(); e.background = new THREE.Color('#bfd3df'); const c = new THREE.PerspectiveCamera(30, 720 / 1280, 0.03, 80); const A = crearActuacion({ escena: e, camara: c, renderizador: R, luces: true }); const piso = A.pieza(new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#b9b2a6', roughness: 0.9 }))); piso.receiveShadow = true; return { e, c, A, piso }; };
const mira = (x, y, z, d, az = 0, el = 4) => ({ mira: [x, y, z], d, az, el, rollo: 0, fov: 30 });
const ver = (w, lista, t, fn) => { w.A.plano(1, 0, (s, u) => { w.A.mundo({ luz: 'manana', fondo: '#bfd3df', ver: [...lista, w.piso] }); fn(u); }, t); R.render(w.e, w.c); };
/** Par de la misma persona, lisa y plegada. giro: hacia dónde miran; d: distancia. */
const par = (quien, o, { giro = 0, d = 5.4, y = 0.86, sep = 0.38 } = {}) => { let w; return (t) => { if (!w) { w = nueva(); w.p = [w.A.persona(quien, { ...o, pliegues: 0 }), w.A.persona(quien, o)]; } ver(w, w.p, t, (u) => { w.p.forEach((p, i) => w.A.gente(p, u, [{ en: [(i ? 1 : -1) * sep, 0], giro, cara: w.A.cara('calma') }])); w.A.toma(u, mira(0, y, 0, d)); }); }; };
/** Varias personas en fila, en pose. */
const fila = (lista, pose, { d = 6.4, y = 0.86, sep = 0.72 } = {}) => { let w; return (t) => { if (!w) { w = nueva(); w.p = lista.map(([q, o]) => w.A.persona(q, o)); } ver(w, w.p, t, (u) => { w.p.forEach((p, i) => pose(w.A, p, u, (i - (lista.length - 1) / 2) * sep, i)); w.A.toma(u, mira(0, y, 0, d)); }); }; };
const quieto = (giro) => (A, p, u, x, i) => A.gente(p, u, [{ en: [x, 0], giro: Array.isArray(giro) ? giro[i] : giro, cara: A.cara('calma') }]);
const anda = (A, p, u, x) => A.camina(p, u, { de: [x, -4], a: [x, 1.2], ritmo: 'normal' }, A.CARA.feliz);
const MUJER = { base: 'mujer', piel: '#c98d68', pelo: '#3a2016', peinado: 'media' }, HOMBRE = { base: 'hombre', piel: '#c08a60', pelo: '#2a1a12', peinado: 'corto' }, NINA = { base: 'nina', piel: '#d8a27c', pelo: '#4a2a18' };
const V = {
  camisa: par('el', { ropa: 'camisa' }), camisa_espalda: par('el', { ropa: 'camisa' }, { giro: 2.5 }), sueter: par('madre', { ropa: 'sueter' }), sudadera: par('hijo', { ropa: 'sudadera' }), sudadera_espalda: par('hijo', { ropa: 'sudadera' }, { giro: 2.7 }),
  vestido: par({ ...MUJER, ropa: 'vestido' }, {}), flores: par({ ...MUJER, ropa: 'vestido', flores: true, mandil: '#b5554a' }, {}), casa: par('madre', { ropa: 'casa' }), bata: par('madre', { ropa: 'bata' }),
  medico: par('medico', {}), laboratorio: par('cientifica', { ropa: 'laboratorio' }), laboratorio_espalda: par('cientifica', { ropa: 'laboratorio' }, { giro: 2.6 }), traje: par({ ...HOMBRE, ropa: 'traje' }, {}), overol: par({ ...HOMBRE, ropa: 'overol' }, {}),
  overol_cerca: (() => { let w; return (t) => { if (!w) { w = nueva(); w.p = [w.A.persona({ ...HOMBRE, ropa: 'overol' }, { pliegues: 0 }), w.A.persona({ ...HOMBRE, ropa: 'overol' }, {})]; } ver(w, w.p, t, (u) => { w.p.forEach((p, i) => w.A.gente(p, u, [{ en: [(i ? -1 : 1) * 0.38, 0], giro: 0, cara: w.A.cara('calma') }])); w.A.toma(u, mira(0, 1.0, 0, 3.4)); }); }; })(),
  vestido_espalda: par({ ...MUJER, ropa: 'vestido' }, {}, { giro: 2.6, d: 4 }), nina: par({ ...NINA, ropa: 'vestido' }, {}, { d: 4.2, y: 0.62, sep: 0.3 }), oscura: par({ ...HOMBRE, ropa: 'camisa', colores: { ropa: '#1d1f26', pantalon: '#15161a' } }, {}), blanca: par({ ...MUJER, ropa: 'camisa', colores: { ropa: '#ffffff', pantalon: '#e8e4da' } }, {}),
  romano: par('novio', { crear: crearRomano }), campesino: par('hijo', { crear: crearCampesino }), mandil: par('madre', { crear: crearConMandil }), abrigo: par('hermano', { crear: crearConAbrigo }, { giro: 0.6 }),
  anda: fila([[{ ...MUJER, ropa: 'vestido' }], ['cientifica', { ropa: 'laboratorio' }], ['novio', { crear: crearRomano }]], anda), anda2: fila([[{ ...HOMBRE, ropa: 'traje' }], ['hijo', { ropa: 'sudadera' }], [{ ...HOMBRE, ropa: 'overol' }]], anda),
  espaldas: fila([[{ ...MUJER, ropa: 'vestido' }], [{ ...HOMBRE, ropa: 'traje' }], ['madre', { ropa: 'casa' }]], quieto([2.6, 3.1, -2.6])),
  codos: fila([['el', { ropa: 'camisa' }], ['madre', { ropa: 'sueter' }]], (A, p, u, x) => A.gente(p, u, [{ en: [x, 0], giro: 0.3, manoI: { loc: true, en: [0.16, 0.42, 0.34], dedos: [-0.5, 0.6, 0.4], palma: [0, 0.2, -1] }, manoD: { loc: true, en: [-0.18, 0.30, 0.36], dedos: [0.5, 0.4, 0.5], palma: [0, 1, 0] }, cara: A.cara('feliz') }]), { d: 4 }),
};
{ let w; V.sueltas = (t) => { if (!w) { w = nueva(); w.l = [crearTunica(), crearCalzones(), crearBulto(), crearBulto({ semilla: 2, color: '#5f7fa8', franja: '#e8dcc0', tela: 'algodon' })]; w.g = w.l.map((q, i) => { const o = q.grupo || q; const m = new THREE.Group(); m.add(o); m.position.set([-0.35, 0.42, -0.25, 0.3][i], [0.55, 0.95, 0.12, 0.12][i], [0, 0, 0.5, 0.5][i]); w.A.pieza(m, m.position.toArray()); return m; }); } ver(w, w.g, t, (u) => w.A.toma(u, mira(0, 0.8, 0.2, 4))); }; }
const nombres = Object.keys(V); window.__VISTAS__ = Object.fromEntries(nombres.map((n, i) => [n, { seg: i }]));
window.irAFrame = async (f, fps) => { const s = f / fps + 1e-6, i = Math.min(nombres.length - 1, Math.floor(s)); V[nombres[i]](s - i + 0.9); };
await window.irAFrame(0, 30);
window.__VIDEOCODE_LISTO__ = true;
