// Hombre y mujer, uno junto al otro: cuerpos, caras, peinados cruzados y trajes de baño.
//   npm run fotos -- --proyecto=_pruebas/cuerpos_3d --pagina=banco --fotos="v:pareja,v:cruzados,v:caras_cruzadas"
import * as THREE from 'three';
import { crearActuacion } from '@libreria/actuacion3d/index.js';

const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(720, 1280); R.setPixelRatio(window.devicePixelRatio); R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = true; document.getElementById('app').appendChild(R.domElement);
const nueva = () => { const e = new THREE.Scene(); e.background = new THREE.Color('#bfd3df'); const c = new THREE.PerspectiveCamera(30, 720 / 1280, 0.03, 80); const A = crearActuacion({ escena: e, camara: c, renderizador: R, luces: true }); const piso = A.pieza(new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#b9b2a6', roughness: 0.9 }))); piso.receiveShadow = true; return { e, c, A, piso }; };
const quieto = (giro) => (A, p, u, x, i) => A.gente(p, u, [{ en: [x, 0], giro: Array.isArray(giro) ? giro[i] : giro, cara: A.cara('calma') }]);
/** Varias fichas en fila. d: distancia; y: altura a la que mira; sep: separación. */
const fila = (lista, { pose = quieto(0), d = 6, y = 0.86, sep = 0.72 } = {}) => { let w; return (t) => { if (!w) { w = nueva(); w.p = lista.map((q) => (typeof q === 'string' ? w.A.persona(q) : w.A.persona(q, {}))); } w.A.plano(1, 0, (s, u) => { w.A.mundo({ luz: 'manana', fondo: '#bfd3df', ver: [...w.p, w.piso] }); w.p.forEach((p, i) => pose(w.A, p, u, (i - (lista.length - 1) / 2) * sep, i)); w.A.toma(u, { mira: [0, y, 0], d, az: 0, el: 4, rollo: 0, fov: 30 }); }, t); R.render(w.e, w.c); }; };
const M = { base: 'mujer', piel: '#c98d68', pelo: '#3a2016', peinado: 'melena' }, H = { base: 'hombre', piel: '#c08a60', pelo: '#2a1a12', peinado: 'corto' };
const cara = { d: 2.5, y: 1.45, sep: 0.36 };
const V = {
  pareja: fila([H, M]), pareja_espalda: fila([H, M], { pose: quieto(2.7) }), pareja_lado: fila([H, M], { pose: quieto(1.2) }),
  cruzados: fila([{ ...H, peinado: 'melena' }, { ...M, peinado: 'corto' }]), sin_base: fila([{ peinado: 'melena', pelo: '#3a2016' }, 'otra']),
  caras: fila([H, M], cara), caras_cruzadas: fila([{ ...H, peinado: 'melena' }, { ...M, peinado: 'corto' }], cara),
  formas_mujer: fila(['cuadrada', 'larga', 'redonda'].map((forma) => ({ ...M, forma })), { ...cara, d: 3.4 }), formas_hombre: fila(['corazon', 'larga', 'redonda'].map((forma) => ({ ...H, forma, peinado: 'media' })), { ...cara, d: 3.4 }),
  bano: fila([{ ...H, ropa: 'bano' }, { ...M, ropa: 'bano' }]), bano_espalda: fila([{ ...H, ropa: 'bano' }, { ...M, ropa: 'bano' }], { pose: quieto(2.8) }), bano_lado: fila([{ ...H, ropa: 'bano' }, { ...M, ropa: 'bano' }], { pose: quieto(1.1) }),
  bano_dos: fila([{ ...M, peinado: 'cola', ropa: 'bano_dos_piezas' }, { ...M, peinado: 'cola', ropa: 'bano_dos_piezas' }], { pose: quieto([0, 2.8]) }),
  cuerpos: fila([{ ...H, ropa: 'bano', complexion: 0.88, musculo: 0 }, { ...H, ropa: 'bano', musculo: 1, espalda: 1.2 }, { ...H, ropa: 'bano', complexion: 1.2, barriga: 0.6 }], { d: 7.4 }),
  cuerpos_mujer: fila([{ ...M, ropa: 'bano', complexion: 0.88, peinado: 'mono' }, { ...M, ropa: 'bano', musculo: 0.6, peinado: 'cola' }, { ...M, ropa: 'bano', complexion: 1.2, cadera: 1.2, peinado: 'media' }], { d: 7.4 }),
  bano_ninos: fila([{ base: 'nino', pelo: '#3a2016', ropa: 'bano' }, { base: 'nina', pelo: '#3a2016', ropa: 'bano' }], { d: 4.4, y: 0.62 }), bano_mayores: fila([{ base: 'abuelo', pelo: '#8a8480', ropa: 'bano' }, { base: 'mayor', pelo: '#8a8480', peinado: 'media', ropa: 'bano' }]),
  bano_anda: fila([{ ...H, ropa: 'bano' }, { ...M, ropa: 'bano' }], { pose: (A, p, u, x) => A.camina(p, u, { de: [x, -4], a: [x, 1.2], ritmo: 'normal' }, A.CARA.feliz) }),
  bano_sienta: fila([{ ...H, ropa: 'bano' }, { ...M, ropa: 'bano' }], { pose: (A, p, u, x) => A.sienta(p, 5, { en: [x, 0], giro: 0.7, alto: 0.45, t: 0 }) }),
  gala: fila(['valeria']), gala_giros: fila(['valeria', 'valeria', 'valeria'], { pose: quieto([0.7, 1.57, 3.14]), d: 9.5, sep: 0.98 }), gala_cara: fila(['valeria'], cara), gala_cara_lado: fila(['valeria'], { ...cara, pose: quieto(0.9) }),
  gala_anda: fila(['valeria'], { pose: (A, p, u, x) => A.camina(p, u, { de: [x, -4], a: [x, 1.2], ritmo: 'normal' }, A.CARA.feliz) }), gala_sienta: fila(['valeria'], { pose: (A, p, u, x) => A.sienta(p, 5, { en: [x, 0], giro: 0.7, alto: 0.45, t: 0 }) }),
  ninos: fila([{ base: 'nino', pelo: '#3a2016' }, { base: 'nina', pelo: '#3a2016' }], { d: 4.4, y: 0.62 }),
};
const nombres = Object.keys(V); window.__VISTAS__ = Object.fromEntries(nombres.map((n, i) => [n, { seg: i }]));
window.irAFrame = async (f, fps) => { const s = f / fps + 1e-6, i = Math.min(nombres.length - 1, Math.floor(s)); V[nombres[i]](s - i + 0.9); };
await window.irAFrame(0, 30);
window.__VIDEOCODE_LISTO__ = true;
