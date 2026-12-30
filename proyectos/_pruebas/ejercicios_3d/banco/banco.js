// Espalda flexible y rutinas de ejercicio, cada una en su momento más difícil.
//   npm run fotos -- --proyecto=_pruebas/ejercicios_3d --pagina=banco --fotos="v:sentadilla,v:gato,v:espalda_flexion"
import * as THREE from 'three';
import { crearActuacion } from '@libreria/actuacion3d/index.js';
import * as pz from '@libreria/piezas3d/index.js';

const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(720, 1280); R.setPixelRatio(window.devicePixelRatio); R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = true; document.getElementById('app').appendChild(R.domElement);
const nueva = () => { const e = new THREE.Scene(); e.background = new THREE.Color('#bfd3df'); const c = new THREE.PerspectiveCamera(30, 720 / 1280, 0.03, 80); const A = crearActuacion({ escena: e, camara: c, renderizador: R, luces: true }); const piso = A.pieza(new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#b9b2a6', roughness: 0.9 }))); piso.receiveShadow = true; return { e, c, A, piso }; };
const M = { base: 'mujer', piel: '#c98d68', pelo: '#3a2016', peinado: 'cola', ropa: 'camisa' }, H = { base: 'hombre', piel: '#c08a60', pelo: '#2a1a12', peinado: 'corto', ropa: 'sueter' }, N = { base: 'nina', pelo: '#3a2016' };
const MB = { ...M, ropa: 'bano_dos_piezas', musculo: 0.4 }, HB = { ...H, ropa: 'bano', musculo: 0.7 };
const mide = { d: 4.6, y: 0.85, giro: 0.95 }; const suelo = { d: 5.4, y: 0.4, giro: 1.45, el: 9, corre: -0.75 }; const boca = { ...suelo, corre: 0.1 };
/** Una persona en el segundo t de un ejercicio, o con la espalda en `curva`. */
const una = (ficha, que, t, { d, y, giro, el = 5, corre = 0 } = mide) => { let w; return () => {
  if (!w) { w = nueva(); w.p = w.A.persona(ficha); const c = w.c1 = {}; if (que === 'peso_muerto') c.barra = pz.crearBarra(); if (que === 'dominada') c.dominadas = pz.crearBarraDominadas({ alto: pz.altoDeDominada(w.p) }); if (/^(curl|press|zancada)$/.test(que)) c.mancuernas = [pz.crearMancuerna(), pz.crearMancuerna()]; w.estera = /abdom|puente|plancha|gato|lagart/.test(que) ? pz.crearColchoneta() : null; w.cosas = [c.barra, c.dominadas, ...(c.mancuernas || []), w.estera].filter(Boolean); for (const o of w.cosas) w.A.pieza(o); }
  w.A.plano(1, 0, (s, u) => { w.A.mundo({ luz: 'manana', fondo: '#bfd3df', ver: [w.p, w.piso, ...w.cosas] });
    if (que === 'curva') w.p.posar({ pos: [0, w.p.alto * w.p.grupo.scale.y, 0], giro, curva: t, cara: w.A.cara('calma') }); else { const en = [Math.sin(giro) * corre, Math.cos(giro) * corre]; if (w.estera) w.estera.grupo.rotation.y = giro; pz.ejercicio(w.p, t, que, { en, giro, cansa: 0, ...(w.estera && { piso: w.estera.alto }), ...w.c1 }); }
    w.A.toma(u, { mira: [0, y, 0], d, az: 0, el, rollo: 0, fov: 30 }); }, 0.9); R.render(w.e, w.c); }; };
const alto = { d: 6.4, y: 1.25, giro: 0.7 }; const lado = { ...mide, giro: 1.35 };
const V = {
  espalda_flexion: una(M, 'curva', [1.0, 0, 0], lado), espalda_arco: una(H, 'curva', [-0.6, 0, 0], lado), espalda_lado: una(H, 'curva', [0, 0.6, 0], { ...mide, giro: 0 }), espalda_giro: una(M, 'curva', [0, 0, 0.8], { ...mide, giro: 0.2 }), espalda_traje: una({ ...H, ropa: 'traje' }, 'curva', [0.8, 0.2, 0.2], mide), espalda_bano: una(MB, 'curva', [0.9, 0, 0], lado), espalda_bano_h: una(HB, 'curva', [-0.5, 0.3, 0], mide), overol_recta: una({ ...M, ropa: 'overol' }, 'curva', [0, 0, 0], lado), espalda_overol: una({ ...M, ropa: 'overol' }, 'curva', [0.9, 0, 0], lado),
  sentadilla: una(M, 'sentadilla', 1.3), zancada: una(H, 'zancada', 1.2, { ...lado, corre: -0.35 }), tijera: una(M, 'tijera', 0.55, { ...mide, d: 5.4, y: 0.95, giro: 0 }), curl: una(H, 'curl', 1.2), press: una(M, 'press', 1.3, { ...mide, d: 5.2, y: 1 }), peso_muerto: una(H, 'peso_muerto', 1.6, { d: 5.6, y: 0.7, giro: 0.9 }), peso_arriba: una(H, 'peso_muerto', 0, { d: 5.6, y: 0.8, giro: 0.4 }),
  plancha: una(H, 'plancha', 1, suelo), lagartija: una(M, 'lagartija', 1.1, suelo), abdominal: una(H, 'abdominal', 1.4, boca), corto: una(M, 'abdominal_corto', 0.95, boca), puente: una(M, 'puente', 1.2, { ...suelo, corre: 0.2 }), tumbada: una(M, 'puente', 0, { ...suelo, corre: 0.2 }), gato: una(H, 'gato_vaca', 2.2, suelo), vaca: una(H, 'gato_vaca', 0, suelo),
  dominada: una(H, 'dominada', 1.5, alto), cuelga: una(M, 'dominada', 0, alto), burpee_baja: una(M, 'burpee', 0.79, { ...suelo, y: 0.5 }), burpee_salta: una(M, 'burpee', 2.88, { d: 6, y: 1.1, giro: 0.6 }),
  nina_gato: una(N, 'gato_vaca', 2.2, { ...suelo, d: 4, y: 0.3 }), burpee_tabla: una(M, 'burpee', 1.5, { ...suelo, corre: 0.2 }), nina_sentadilla: una(N, 'sentadilla', 1.3, { d: 3.4, y: 0.55, giro: 0.9 }), nina_press: una(N, 'press', 1.3, { d: 4, y: 0.7, giro: 0.3 }),
};
// a ras de suelo y de cerca: aquí se ve si algo flota
const ras = { d: 4.3, y: 0.32, giro: 1.45, el: 3, corre: 0.12 }; const rasT = { ...ras, corre: -0.7 }; const VE = { base: 'mujer', pelo: '#3a2016', ropa: 'vestido' };
Object.assign(V, { a_tumbada: una(M, 'abdominal', 0, ras), a_medio: una(M, 'abdominal', 0.7, ras), a_sentada: una(M, 'abdominal', 1.4, ras), a_hombre: una(H, 'abdominal', 0, ras), a_hombre2: una(H, 'abdominal', 1.4, ras), a_corto: una({ base: 'suegra' }, 'abdominal_corto', 0.95, ras), a_nina: una(N, 'abdominal', 0, { ...ras, d: 3.4 }), a_nina2: una(N, 'abdominal', 1.4, { ...ras, d: 3.4 }), a_bano: una(MB, 'abdominal', 0, ras), a_bano2: una(MB, 'abdominal', 1.4, ras), a_vestido: una(VE, 'abdominal', 0, ras), a_vestido2: una(VE, 'abdominal', 1.4, ras),
  p_abajo: una(M, 'puente', 0, ras), p_arriba: una(H, 'puente', 1.2, ras), g_gato: una(H, 'gato_vaca', 2.2, rasT), g_vaca: una(M, 'gato_vaca', 0, rasT), l_arriba: una(H, 'lagartija', 0, rasT), l_abajo: una(H, 'lagartija', 1.1, rasT), pl_ras: una(M, 'plancha', 1, rasT), b_baja: una(H, 'burpee', 0.79, { ...ras, d: 4.8, y: 0.45 }), b_tabla: una(H, 'burpee', 1.5, ras) });
const nombres = Object.keys(V); window.__VISTAS__ = Object.fromEntries(nombres.map((n, i) => [n, { seg: i }]));
window.irAFrame = async (f, fps) => { const s = f / fps + 1e-6, i = Math.min(nombres.length - 1, Math.floor(s)); V[nombres[i]](s - i + 0.9); };
await window.irAFrame(0, 30);
window.__VIDEOCODE_LISTO__ = true;
