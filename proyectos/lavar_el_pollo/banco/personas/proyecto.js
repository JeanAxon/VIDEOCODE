// Banco de piezas «Personas y pollo»: cada vista ocupa un segundo. Se mira con `npm run fotos -- --pagina=banco/personas --fotos="v:<vista>"`.
import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { crearAdulta } from '../../utileria/persona.js';
import { crearCocina, crearLuces, crearReflejos, MESON } from '../../utileria/cocina_casa.js';
import { CARAS, cara, cabezaDe, caeSonrisa } from '../../utileria/caras.js';
import { crearMuslos } from '../../utileria/muslos.js';
import { crearPolloPorDentro } from '../../utileria/pollo_por_dentro.js';

import { crearRetratoMama } from '../../utileria/retrato_mama.js';
import { crearEnsalada, crearHoja } from '../../utileria/ensalada.js';
import { palmasEnAlto, mirarPalmas, trozar, frenar, frotar, crearEspuma } from '../../utileria/manos.js';
import manifiesto from './proyecto.json';

const contenedor = document.getElementById('app'); const base = crearEscenaBase({ contenedor, colorFondo: 0xf0d2a4, tipoCamara: 'perspectiva', fov: 37, grosorContorno: 0 }); const V = (x, y, z) => new THREE.Vector3(x, y, z);
let K = null; const tener = (n, fn) => { K.g[n] ??= (() => { const q = fn(); K.raiz.add(q.grupo || q); return q; })(); const q = K.g[n]; (q.grupo || q).visible = true; return q; }; const gente = (q) => tener(q, () => crearAdulta(q));
const cam = (p, m, fov = 30, foco = null) => { const c = base.camara; c.fov = fov; c.position.set(...p); c.up.set(0, 1, 0); c.lookAt(V(...m)); c.updateProjectionMatrix(); return foco ?? V(...p).distanceTo(V(...m)); };
const pie = (p) => p.alto * p.grupo.scale.y;
const deCara = (q, c, cab = [0, 0, 0], d = 2.0, extra = {}) => { const p = gente(q); p.posar({ pos: [0, pie(p), 0], cabeza: cab, cara: c, ...extra }); p.brilloOjos({ luz: 1, ventana: [-0.5, 0.9, 0.9], reflejo: 0.9 }); const o = p.cabeza.getWorldPosition(V(0, 0, 0)); return cam([0.10, o.y + 0.02, d + 0.1], [0, o.y - 0.01, 0], 30, d - 0.25); };
const mostrador = () => tener('mostrador', () => { const m = new THREE.Mesh(new THREE.BoxGeometry(3, 0.06, 1.5), new THREE.MeshPhysicalMaterial({ color: '#dcbf92', roughness: 0.4 })); m.position.set(0, MESON - 0.03, 0.9); m.receiveShadow = true; return m; });
const VISTAS = {};
for (const q of ['suegra', 'nuera']) for (const n of Object.keys(CARAS)) VISTAS[`${q}_${n}`] = () => deCara(q, cara(n), cabezaDe(n));
// parte 09: solo ojos y boca de la nuera, con la luz violeta que le sube por la cara
[0, 0.34, 0.66, 1].forEach((k, i) => { VISTAS[`cara09_${i}`] = () => { const e = caeSonrisa(k); const p = gente('nuera'); K.violeta.intensity = 1.0 + 3.2 * k; p.posar({ pos: [0, pie(p), 0], cabeza: e.cabeza, cara: e.cara }); p.brilloOjos({ luz: 1, ventana: [-0.5, 0.9, 0.9], reflejo: 0.9 }); const o = p.cabeza.getWorldPosition(V(0, 0, 0)); K.violeta.position.set(0.05, o.y - 0.65, 0.75); return cam([0, o.y - 0.02, 1.62], [0, o.y - 0.035, 0], 25, 1.35); }; });
const sobreMesa = (n, fn, y = 0) => { mostrador(); const o = tener(n, fn); o.grupo.position.set(0, MESON + y, 0.95); return o; };
VISTAS.muslos = () => { sobreMesa('muslos', () => crearMuslos()); return cam([0.10, MESON + 0.85, 2.25], [0, MESON + 0.03, 0.95], 34); };
VISTAS.muslos_cerca = () => { sobreMesa('muslos', () => crearMuslos()); return cam([0.22, MESON + 0.34, 1.60], [0.05, MESON + 0.07, 0.98], 34); };
[0, 0.5, 1].forEach((k, i) => { VISTAS[`dentro_${i}`] = () => { const o = sobreMesa('dentro', () => crearPolloPorDentro({ escala: 0.52 }), 0.17); o.grupo.rotation.set(0.10, 0.12, 0); o.calor(k); return cam([0, MESON + 0.55, 2.95], [0.02, MESON + 0.20, 0.95], 34); }; });
VISTAS.cientifica = () => deCara('cientifica', cara('neutra', { mira: [0.3, 0] }), [0, 0.12, 0]);
VISTAS.cientifica_medio = () => { const p = gente('cientifica'); p.posar({ pos: [0, pie(p), 0], cabeza: [0, 0.10, 0], cara: cara('burla'), manoI: { loc: true, en: [0.30, 0.46, 0.30], dedos: [-0.1, 0.9, 0.3], palma: [-0.4, 0, 1], pose: 'uno', codo: [0.7, -0.8, -0.1] } }); p.brilloOjos({ luz: 1 }); return cam([0.35, 2.05, 3.6], [0, 1.72, 0], 34); };
VISTAS.cientifica_espalda = () => { const p = gente('cientifica'); p.posar({ pos: [0, pie(p), 0], giro: Math.PI - 0.3 }); return cam([0, 1.9, 4.2], [0, 1.45, 0], 34); };
[['', {}], ['_asiente', { asiente: 1, cierra: 1 }], ['_ceno', { ceño: 1, mira: [-0.1, -0.35] }]].forEach(([s, a]) => { VISTAS[`retrato${s}`] = () => { const r = tener('retrato', () => crearRetratoMama({ renderizador: base.renderizador, reflejos: K.reflejos })); r.grupo.position.set(0, 2.55, 0.2); r.poner(a); return cam([0.12, 2.52, 1.75], [0, 2.55, 0.2], 28); }; });
const dos = (a, b, x = 0.36) => { const s = gente('suegra'); const n = gente('nuera'); s.posar({ pos: [-x, pie(s), 0], giro: 0.10, ...a }); n.posar({ pos: [x, pie(n), 0], giro: -0.10, ...b }); s.brilloOjos({ luz: 1 }); n.brilloOjos({ luz: 1 }); };
VISTAS.manos_alto = () => { dos({ ...palmasEnAlto(gente('suegra')), cara: cara('duda', { mira: [0.6, -0.1] }), cabeza: [0, 0.18, 0] }, { ...palmasEnAlto(gente('nuera')), cara: cara('duda', { mira: [-0.6, -0.1] }), cabeza: [0, -0.18, 0] }, 0.52); return cam([0, 2.05, 4.1], [0, 1.9, 0], 40); };
VISTAS.manos_mirar = () => { dos({ ...mirarPalmas(gente('suegra')), cara: cara('susto', { mira: [0, -0.5] }), cabeza: [0.32, 0, 0] }, { ...mirarPalmas(gente('nuera')), cara: cara('susto', { mira: [0, -0.5] }), cabeza: [0.32, 0, 0] }, 0.44); return cam([0, 2.35, 3.5], [0, 1.85, 0.15], 40); };
VISTAS.manos_esconder = () => { dos({ ...mirarPalmas(gente('suegra'), 1), cara: cara('risa_nerviosa'), cabeza: cabezaDe('risa_nerviosa') }, { ...mirarPalmas(gente('nuera'), 1), cara: cara('risa_nerviosa', { mira: [-0.42, 0.05] }), cabeza: cabezaDe('risa_nerviosa') }); return cam([0, 2.35, 3.4], [0, 1.95, 0], 38); };
VISTAS.manos_trozar = () => { mostrador(); const e = tener('ensalada', () => crearEnsalada({ R: 0.21 })); e.grupo.position.set(0, MESON, 0.72); const h = tener('hoja', () => { const g = new THREE.Group(); const a = crearHoja(1.2, 0.26, 0.10); a.rotation.set(-0.5, 0, Math.PI / 2, 'YXZ'); g.add(a); return g; }); h.position.set(0.13, 1.83, 0.60); const p = gente('nuera'); p.posar({ pos: [0, pie(p), 0], inclina: 0.18, cabeza: [0.32, 0, 0], cara: cara('neutra', { mira: [0, -0.4] }), ...trozar(p, [-0.095, 1.86, 0.63], [0.095, 1.86, 0.63]) }); p.brilloOjos({ luz: 1 }); return cam([0, 3.10, 1.55], [0, 1.75, 0.55], 32); };
VISTAS.manos_frenar = () => { mostrador(); const s = gente('suegra'); const n = gente('nuera'); const en = [0.02, 1.78, 0.62]; s.posar({ pos: [-0.42, pie(s), 0], giro: 0.35, cabeza: [0.1, 0.2, 0], cara: cara('susto', { mira: [0.3, -0.3] }), manoI: { en, dedos: [0.75, -0.1, 0.55], palma: [0, -1, 0], pose: 'abierta', codo: [0.3, -1, -0.2] } }); s.grupo.updateMatrixWorld(true); const W = s.brazos[1].mano.getWorldPosition(V(0, 0, 0)); const H = V(s.ficha.hombro[0], s.ficha.hombro[1], 0).applyMatrix4(s.torso.matrixWorld); const D = H.clone().sub(W).normalize(); D.y -= 0.25; D.normalize(); const r = s.ficha.rBrazo[3] * s.grupo.scale.y * 1.0; const a = W.clone().addScaledVector(D, 0.03); const b = W.clone().addScaledVector(D, 0.10); n.posar({ pos: [0.42, pie(n), 0], giro: -0.35, cabeza: [0.1, -0.2, 0], cara: cara('orgullo'), manoD: frenar(n, -1, a, b, r, { palma: [0, -1, 0], codo: [-0.3, -0.9, -0.3] }) }); s.brilloOjos({ luz: 1 }); n.brilloOjos({ luz: 1 }); return cam([0.05, 2.35, 2.35], [0, 1.85, 0.45], 34); };
[0, 1].forEach((k) => { VISTAS[`manos_lavar_${k}`] = () => { mostrador(); const s = gente('suegra'); const n = gente('nuera'); const A = [-0.14, 1.72, 0.62]; const B = [0.14, 1.72, 0.62]; s.posar({ pos: [-0.36, pie(s), 0], inclina: 0.10, giro: 0.15, ...frotar(s, A, 0.2, { frente: [0.15, -0.30, 1] }) }); n.posar({ pos: [0.36, pie(n), 0], inclina: 0.10, giro: -0.15, ...frotar(n, B, 0.5, { frente: [-0.15, -0.30, 1] }) }); const e1 = tener('esp1', () => crearEspuma({ sem: 1 })); const e2 = tener('esp2', () => crearEspuma({ sem: 2 })); e1.position.set(A[0] + 0.01, A[1] - 0.01, A[2] + 0.085); e2.position.set(B[0] - 0.01, B[1] - 0.01, B[2] + 0.085); e1.poner(k * 0.8); e2.poner(k * 0.8); return cam([0, 2.35, 1.75], [0, 1.72, 0.62], 34); }; });
const nombres = Object.keys(VISTAS); window.__VISTAS__ = Object.fromEntries(nombres.map((n, i) => [n, { seg: i + 0.5 }]));

const banco = { id: 'banco', duracion: 80,
  preparar(ctx) {
    if (!K) { const raiz = new THREE.Group(); K = { g: {}, raiz, reflejos: crearReflejos(base.renderizador), violeta: new THREE.PointLight('#8a35ff', 0, 4, 1.6) }; raiz.add(K.violeta); const f = new THREE.Group(); f.add(crearCocina(), crearLuces()); ctx.escena.add(f, raiz); }
    base.configurarEntorno({ fondoHex: 0xf0d2a4, luzSolIntensidad: 0, luzHemiIntensidad: 0, mostrarCesped: false, niebla: null, sinContornos: true }); ctx.escena.environment = K.reflejos; ctx.escena.environmentIntensity = 0.55; base.renderizador.toneMapping = THREE.NeutralToneMapping; base.renderizador.toneMappingExposure = 1.0;
  },
  actualizar(ctx, t) { if (!K) banco.preparar(ctx); for (const q of Object.values(K.g)) (q.grupo || q).visible = false; K.violeta.intensity = 0; const foco = VISTAS[nombres[Math.min(nombres.length - 1, Math.floor(t + 1e-4))]](); base.configurarDesenfoqueOptico({ activo: true, autoFoco: false, distanciaFoco: foco, zonaNitida: 0.9, rangoDesenfoque: 2.6, radioMaxPx: 5, bloomIntensidad: 0.10, vinetaIntensidad: 0.15, granoIntensidad: 0 }); },
};
crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([banco], manifiesto), { fpsPorDefecto: 30 });
