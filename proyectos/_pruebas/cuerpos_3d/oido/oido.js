// Manos, teléfono y pelo: el teléfono en la oreja y los gestos que llevan la mano a la cabeza, con todos los peinados.
//   npm run fotos -- --proyecto=_pruebas/cuerpos_3d --pagina=oido --fotos="v:melena,v:melena_lado,v:otros,v:gestos"
import * as THREE from 'three';
import { crearActuacion } from '@libreria/actuacion3d/index.js';
import { crearObjeto } from '@libreria/objetos3d/index.js';

const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(720, 1280); R.setPixelRatio(window.devicePixelRatio); R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = true; document.getElementById('app').appendChild(R.domElement);
const M = { base: 'mujer', piel: '#c98d68', pelo: '#6a3a22', peinado: 'melena' }, con = (peinado, o = {}) => ({ ...M, peinado, ...o });
const nueva = () => { const e = new THREE.Scene(); e.background = new THREE.Color('#bfd3df'); const c = new THREE.PerspectiveCamera(30, 720 / 1280, 0.03, 80); return { e, c, A: crearActuacion({ escena: e, camara: c, renderizador: R, luces: true }) }; };
const antes = (A, p, u, claves, cel, l, giro) => { // cómo se hacía hasta el 2026-12-30
  const s = l === 'I' ? 1 : -1, e = p.grupo.scale.y, r = p.ficha.R * (p.ficha.esc || 1) * e, g = ([x, y, z]) => [x * Math.cos(giro) + z * Math.sin(giro), y, z * Math.cos(giro) - x * Math.sin(giro)]; A.gente(p, u, claves); const c = p.cabeza.getWorldPosition(new THREE.Vector3()), d = g([s * (r * 1.08 + .015), -r * .36, r * .12]);
  const m = A.asir(p, l, [c.x + d[0], c.y + d[1], c.z + d[2]], { giro, dedos: [-s * .25, .75, .35], palma: [-s, .1, -.1] }); A.gente(p, u, claves.map((x) => ({ ...x, [`mano${l}`]: m }))); A.empuña(p, l, cel, { en: [0, .071, 0], rueda: giro + s * Math.PI / 2 + Math.PI });
};
/** Una rejilla de personas, dos por fila, cada una con su giro. */
const rejilla = (lista, hace, { d = 3.6, sep = .74, y = 1.32 } = {}) => { let w; return (t) => {
  if (!w) { w = nueva(); w.p = lista.map(([q]) => w.A.persona(q, {})); w.c1 = lista.map(() => w.A.pieza(crearObjeto('celular', {}))); }
  w.A.plano(1, 0, (s, u) => { w.A.mundo({ luz: 'manana', fondo: '#bfd3df', ver: [...w.p, ...(hace === null ? w.c1 : [])] });
    lista.forEach(([, giro, x = {}], i) => { const en = [sep ? ((i % 2) - .5) * sep : 0, 0]; const p = w.p[i]; p.marco.position.y = -Math.floor(i / 2) * 1.02; const k = [{ en, giro, cara: w.A.cara('calma'), ...x.pose }, ...(x.luego || [])];
      if (hace === null) { if (window.ANTES || !w.A.alOido) antes(w.A, p, u, k, w.c1[i], x.lado || 'D', giro); else w.A.alOido(p, u, w.c1[i], k, { lado: x.lado || 'D' }); } else w.A.gente(p, u, k); });
    w.A.toma(u, { mira: [0, y - .51 * (Math.ceil(lista.length / 2) - 1), 0], d: d * (lista.length > 2 ? 1.25 : 1), az: 0, el: 0, rollo: 0, fov: 30 }); }, t); R.render(w.e, w.c); }; };
const g = (gesto, o = {}) => ({ luego: [{ t: .05, gesto, pausa: 3, ...o }] });
const cerca = { d: 1.9, y: 1.36, sep: 0 }, uno = (q, giro, x, o = {}) => rejilla([[q, giro, x]], null, { ...cerca, ...o }), gesto = (q, giro, n, o = {}) => rejilla([[q, giro, g(n)]], 1, { ...cerca, d: 2.4, ...o });
const NINA = con('trenzas', { base: 'nina' }), H = { base: 'hombre', peinado: 'lado' };
const V = {
  melena: uno(M, .75), melena_frente: uno(M, 0), melena_atras: uno(M, 2.4), melena_cara: uno(M, -.5), larga: uno(con('larga'), .9), media: uno(con('media'), .8), cola: uno(con('cola'), .7), mono: uno(con('mono'), .6), trenzas: uno(NINA, .7, {}, { y: .98 }), hombre: uno(H, .7, {}, { y: 1.5 }), izquierda: uno(M, -.6, { lado: 'I', pose: { ve: [2, 1.4, 2] } }),
  cabeza: gesto(M, 0, 'manos a la cabeza'), cabeza_lado: gesto(con('media'), .9, 'manos a la cabeza'), pensar: gesto(M, .5, 'pensar'), frente: gesto(M, -.4, 'limpiarse la frente'), celebrar: gesto(con('larga'), .3, 'celebrar'), saludar: gesto(con('larga'), 0, 'saludar'), trenzas_cabeza: gesto(NINA, .3, 'manos a la cabeza', { y: .95 }),
};
const nombres = Object.keys(V); window.__VISTAS__ = Object.fromEntries(nombres.map((n, i) => [n, { seg: i }]));
window.irAFrame = async (f, fps) => { const s = f / fps + 1e-6, i = Math.min(nombres.length - 1, Math.floor(s)); V[nombres[i]](s - i + 1.3); };
await window.irAFrame(0, 30);
window.__VIDEOCODE_LISTO__ = true;
