// Banco de la casa habitable: cada vista dura un segundo. npm run fotos -- --proyecto=_pruebas/casa_3d --pagina=banco --fotos="v:sala"
import * as THREE from 'three';
import { crearAmbienteCiudad } from '@libreria/ciudad3d/index.js';
import { crearCasa } from '@libreria/casa3d/index.js';
import { crearActuacion } from '@libreria/actuacion3d/index.js';
import { crearAcabado } from '../../../../.agents/skills/vc-directo/base/web/luz.js';

const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }), k = window.devicePixelRatio; R.setSize(720, 1280); R.setPixelRatio(k); R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; document.getElementById('app').appendChild(R.domElement);
const cam = new THREE.PerspectiveCamera(45, 720 / 1280, 0.05, 6000), mundos = {}; let acabado = null;
/** Una escena por tema: { e, a, casa, A } y las personas que se pidan. */
const mundo = (tema = 'calida', o = {}) => (mundos[`${tema}${JSON.stringify(o)}`] ??= (() => {
  const e = new THREE.Scene(), a = crearAmbienteCiudad(e, R, { acabado: true }), casa = crearCasa({ tema, ...o }); e.add(casa.grupo);
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2).translate(0, -0.14, 0), new THREE.MeshStandardMaterial({ color: '#a9a498', roughness: 0.95 })); suelo.receiveShadow = true; e.add(suelo);
  const A = crearActuacion({ escena: e, camara: cam, renderizador: R }), gente = {}; return { e, a, casa, A, gente, tema };
})());
const quien = (w, n, ficha) => (w.gente[n] ??= w.A.persona(ficha || n));
/** fondo: true si se ve la calle. hacer(w, u): coloca personas y devuelve el estado de la casa. */
const vista = ({ p, m, fov = 50, hora = 'dia', estado = {}, tema, casa: o, maqueta, alcance = 13, elenco = [], hacer = null, u = 0.8, sinVer = false }) => async (s = 0) => {
  const w = mundo(tema, o); for (const [n, f] of elenco) quien(w, n, f); for (const n in w.gente) w.gente[n].marco.visible = false;
  const t = u + s, poner = () => {
    w.a.hora(hora); w.casa.poner({ hora, t, ...estado }); for (const [n] of elenco) { const g = w.gente[n].marco; g.visible = true; g.position.set(0, 0, 0); g.quaternion.identity(); } const cams = hacer ? hacer(w, t, w.gente) || {} : {};
    const P = cams.p || p, Q = cams.m || m; cam.position.set(...P); cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(...Q); if (!sinVer) w.casa.ver([P], Q, { maqueta }); w.a.seguir(cam, { alcance, t });
  };
  if (elenco.length) { w.A.plano(1, 0, poner, t); } else poner();
  acabado ??= crearAcabado(R, 720 * k, 1280 * k); await acabado.dibujar(w.e, cam, { sol: w.a.sol, hemi: w.a.hemi, lugar: { clave: `${w.tema}${hora}${sinVer || alcance > 14 ? 'fuera' : 'dentro'}`, centro: sinVer || alcance > 14 ? [0, 2, 12] : [-2, 1.3, 2.5], soloLugar: () => { const l = Object.values(w.gente).map((q) => [q.marco, q.marco.visible]); l.forEach(([g]) => { g.visible = false; }); return () => l.forEach(([g, v]) => { g.visible = v; }); } }, radio: 0.35, contactoK: 0.9, separa: alcance > 14 ? 0.4 : 0.12, rebote: 0.55, desde: 1e6 });
  return w;
};
const V = {
  fachada: vista({ p: [-5.5, 1.7, 17.5], m: [0, 1.9, 5], fov: 48, alcance: 24, sinVer: true }), fachada_tejas: vista({ p: [6, 2.2, 17.5], m: [0, 2.1, 5], fov: 50, alcance: 24, tema: 'barrio', casa: { techo: 'tejas' }, sinVer: true }), fachada_noche: vista({ p: [-4, 1.6, 15], m: [-0.5, 1.7, 5], fov: 50, alcance: 24, hora: 'noche', sinVer: true, estado: { lamparas: 1, cortinas: 0.6 } }),
  maqueta: vista({ p: [6, 17.5, 15], m: [0, 0, 0.2], fov: 46, alcance: 24, maqueta: true }), planta: vista({ p: [0, 24, 0.6], m: [0, 0, 0], fov: 44, alcance: 24, maqueta: true }), patio: vista({ p: [5.6, 1.9, -11.3], m: [-0.6, 1.1, -6], fov: 58, alcance: 20, sinVer: true, estado: { puerta_patio: 0.8 } }),
  sala: vista({ p: [-0.35, 1.55, 0.35], m: [-3.6, 0.85, 4], fov: 62 }), sala_tv: vista({ p: [-1.2, 1.5, 5.6], m: [-3.6, 0.8, 0.8], fov: 58, estado: { tv: 1 } }), comedor: vista({ p: [-0.4, 1.6, -0.35], m: [-3, 0.8, -3.2], fov: 62, estado: { silla2: 1 } }), cocina: vista({ p: [-1, 1.6, -2.2], m: [-4, 0.95, -5.1], fov: 62, estado: { hornilla: 1, llaveCocina: 1 } }), cocina_abierta: vista({ p: [-1.1, 1.6, -1.6], m: [-3.7, 0.95, -5.1], fov: 66, estado: { refri: 1, congelador: 0.8, alacena: 1, horno: 1, cajon: 1 } }),
  bano: vista({ p: [1.7, 1.55, -0.3], m: [4, 0.95, -1.3], fov: 66, estado: { llaveDucha: 1, mampara: 0.5 } }), espejo: vista({ p: [2.2, 1.5, -1.7], m: [3, 1.15, -0.1], fov: 62, estado: { llaveLavabo: 1 } }), dormitorio: vista({ p: [0.9, 1.6, 5.7], m: [3.6, 0.7, 3.6], fov: 64, estado: { closet: 1 } }), dormitorio_noche: vista({ p: [1, 1.6, 3.1], m: [4, 0.75, 4.8], fov: 62, hora: 'noche', estado: { cortinas: 0, cobija: 1 } }), hijos: vista({ p: [0.7, 1.6, -5.6], m: [3.7, 0.8, -3.6], fov: 66, estado: { laptop: 1 } }), hijos2: vista({ p: [2.4, 1.6, -2.7], m: [2.6, 0.6, -5.5], fov: 74 }), lavadero: vista({ p: [1.75, 1.6, 2.1], m: [3.4, 0.85, 0.7], fov: 66, estado: { lavadora: 1, girando: 1.2, llavePileta: 1 } }), pasillo: vista({ p: [-1.6, 1.55, 1.1], m: [1.5, 1.2, 0.7], fov: 66, estado: { puerta_bano: 0.8, puerta_lavadero: 0.8 } }),
};
/* ---------- personas usando la casa */
const F = (n) => [n, n], mano = (w, p, n, lado = 'D', o = {}) => w.A.asir(p, lado, w.casa.punto(n), o);
/** De pie ante algo, con la mano en su asa. */
const usa = (w, p, t, n, { lado = w.casa.sitio(n).mano, cara = 'calma', cabeza = [0.25, 0, 0], ...o } = {}) => { const s = w.casa.sitio(n); w.A.gente(p, t, [{ en: s.en, giro: s.giro, inclina: s.inclina, baja: s.baja, cabeza, cara: w.A.cara(cara), [`mano${lado}`]: mano(w, p, s.agarra, lado, { giro: s.giro }), ...o }]); return s; };
/** Las dos manos bajo el agua. */
const lava = (w, p, t, n, o = {}) => { const s = w.casa.sitio(n), q = w.casa.punto(s.agarra), c = Math.cos(s.giro) * 0.035, d = -Math.sin(s.giro) * 0.035, m = (l, k) => w.A.asir(p, l, [q[0] + c * k, q[1], q[2] + d * k], { giro: s.giro }); w.A.gente(p, t, [{ en: s.en, giro: s.giro, inclina: s.inclina, baja: s.baja, cabeza: [0.3, 0, 0], manoD: m('D', -1), manoI: m('I', 1), ...o }]); };
Object.assign(V, {
  p_sofa: vista({ p: [-1.5, 1.35, 1.2], m: [-3.6, 0.8, 3.5], fov: 50, elenco: [F('papa'), F('madre')], estado: { tv: 1 }, u: 3, hacer(w, t, g) { w.A.sienta(g.papa, t, { ...w.casa.sitio('sofa_derecha'), cara: w.A.cara('feliz') }); w.A.sienta(g.madre, t, { ...w.casa.sitio('sofa_izquierda'), cara: w.A.cara('risa') }); } }),
  p_mesa: vista({ p: [-0.35, 1.5, -0.6], m: [-2.4, 0.85, -2.1], fov: 56, elenco: [F('papa'), F('nina'), F('madre')], estado: { silla2: 0.35, silla4: 0.35, silla3: 0.35, hornilla: 1 }, u: 3, hacer(w, t, g) { for (const [n, s] of [['papa', 'silla2'], ['nina', 'silla4'], ['madre', 'silla3']]) w.A.sienta(g[n], t, { ...w.casa.sitio(s), cara: w.A.cara(n === 'nina' ? 'risa' : 'feliz') }); } }),
  p_estufa: vista({ p: [-2.3, 1.55, -2.6], m: [-4.2, 1.05, -4.4], fov: 54, elenco: [F('madre')], estado: { hornilla: 1 }, hacer(w, t, g) { usa(w, g.madre, t, 'estufa', { cara: 'feliz' }); } }),
  p_refri: vista({ p: [-3.4, 1.5, -3], m: [-1.7, 1, -4.9], fov: 54, elenco: [F('papa')], estado: { refri: 0.6 }, hacer(w, t, g) { usa(w, g.papa, t, 'refri', { cara: 'duda', cabeza: [0.2, 0.3, 0] }); } }),
  p_fregadero: vista({ p: [-1.4, 1.5, -3.7], m: [-3.2, 1.05, -5.1], fov: 52, elenco: [F('madre')], estado: { llaveCocina: 0.8 }, hacer(w, t, g) { lava(w, g.madre, t, 'fregadero'); } }),
  p_lavabo: vista({ p: [1.75, 1.6, -1.6], m: [3, 1.2, -0.1], fov: 56, elenco: [F('hija')], estado: { llaveLavabo: 1 }, hacer(w, t, g) { lava(w, g.hija, t, 'lavabo', { cabeza: [0.05, 0, 0], cara: w.A.cara('feliz') }); } }),
  p_cama: vista({ p: [1.7, 1.75, 5.6], m: [4, 0.65, 4.1], fov: 54, hora: 'noche', elenco: [F('papa'), F('madre')], estado: { cobija: [1, 1], cortinas: 0, lamparas: 0.6 }, hacer(w, t, g) { w.A.acostado(g.papa, t, { ...w.casa.sitio('cama_acostado'), postura: 'arriba' }, [{ cara: w.A.cara('dormido') }]); w.A.acostado(g.madre, t, { ...w.casa.sitio('cama_acostado2'), postura: 'arriba' }, [{ cara: w.A.cara('dormido') }]); } }),
  p_tarea: vista({ p: [1.6, 1.4, -4.6], m: [3.1, 0.85, -2.9], fov: 52, elenco: [F('hijo')], estado: { sillaEstudio: 0.35, laptop: 1 }, u: 3, hacer(w, t, g) { w.A.sienta(g.hijo, t, { ...w.casa.sitio('escritorio'), cara: w.A.cara('calma') }); } }),
  p_lavadora: vista({ p: [4.5, 1.5, 2.1], m: [2.7, 0.8, 1], fov: 60, elenco: [F('hija')], estado: { lavadora: 0.5 }, hacer(w, t, g) { usa(w, g.hija, t, 'lavadora'); } }),
  p_closet: vista({ p: [3.6, 1.55, 5.3], m: [1.9, 1.1, 3], fov: 54, elenco: [F('hija')], estado: { closet: 0.45 }, hacer(w, t, g) { usa(w, g.hija, t, 'closet', { cara: 'duda' }); } }),
  p_entra: vista({ p: [-2.6, 1.5, 2.2], m: [-1.1, 1.05, 5.2], fov: 52, elenco: [F('papa')], estado: { puerta_entrada: 1 }, u: 1.9, hacer(w, t, g) { w.A.camina(g.papa, t, { ...w.casa.ruta('porche', 'sala_fondo'), ritmo: 'normal' }, w.A.cara('feliz')); } }),
  p_arriba: vista({ p: [-9, 11.5, 14.5], m: [-0.9, 0.2, 1.4], fov: 40, alcance: 24, maqueta: true, elenco: [F('papa'), F('madre'), F('nina')], u: 3, estado: { silla3: 0.35 }, hacer(w, t, g) { w.A.sienta(g.papa, t, { ...w.casa.sitio('sofa') }); usa(w, g.madre, t, 'estufa'); w.A.sienta(g.nina, t, { ...w.casa.sitio('silla3') }); } }),
});
/* ---------- con las luces de Flash 3D, como en `mundo({ luz })` */
let F3 = null;
const flash = (luz, cuarto, tam, o, estado = {}, hacer) => async (s = 0) => {
  F3 ??= (() => { const e = new THREE.Scene(), c = new THREE.PerspectiveCamera(30, 720 / 1280, 0.03, 80), A = crearActuacion({ escena: e, camara: c, renderizador: R, luces: true }); e.environment = mundo('calida').e.environment; const casa = A.pieza(crearCasa({ estudio: true })); return { e, c, A, casa, ana: A.persona('madre') }; })();
  const { e, c, A, casa, ana } = F3; A.plano(1, 0, (t, u) => { A.mundo({ luz, fondo: '#bcd3e0', ver: [ana, casa] }); casa.centrar(cuarto).poner({ hora: luz === 'noche' ? 'noche' : 'dia', t: u, ...estado }); hacer({ A, casa, gente: { madre: ana } }, ana, u); A.toma(u, A.enc(ana, tam, o)); casa.ver(c, ana); }, 1 + s);
  acabado ??= crearAcabado(R, 720 * k, 1280 * k); const sol = e.children.find((q) => q.isDirectionalLight && q.castShadow), hemi = e.children.find((q) => q.isHemisphereLight); await acabado.dibujar(e, c, { sol, hemi, lugar: { clave: `flash${luz}`, centro: [0, 1.1, 0.5], soloLugar: () => { ana.marco.visible = false; return () => { ana.marco.visible = true; }; } }, desde: 6, tramo: 5 });
};
Object.assign(V, { f_estufa: flash('manana', 'cocina', 'amplio', { az: 125, el: 8, fov: 50 }, { hornilla: 1 }, (w, p, u) => usa(w, p, u, 'estufa')), f_sofa: flash('manana', 'sala', 'amplio', { az: 150, el: 8, fov: 45 }, { tv: 1 }, (w, p) => w.A.sienta(p, 3, { ...w.casa.sitio('sofa'), cara: w.A.cara('feliz') })), f_noche: flash('noche', 'sala', 'amplio', { az: 150, el: 8, fov: 45 }, { tv: 1 }, (w, p) => w.A.sienta(p, 3, { ...w.casa.sitio('sofa'), cara: w.A.cara('calma') })) });
const nombres = Object.keys(V); window.__VISTAS__ = Object.fromEntries(nombres.map((n, i) => [n, { seg: i }])); window.__CASA__ = { mundo, V, THREE, cam, R };
window.irAFrame = async (f, fps) => { const s = f / fps + 1e-6, i = Math.min(nombres.length - 1, Math.floor(s)); await V[nombres[i]](s - i); };
await window.irAFrame(0, 30);
window.__VIDEOCODE_LISTO__ = true;
