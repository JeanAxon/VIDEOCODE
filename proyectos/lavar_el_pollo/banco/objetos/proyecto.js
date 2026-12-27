// Banco de objetos: cada segundo enseña una vista (s:0.5 la primera, s:1.5 la segunda…). Solo se construye la que se mira.
import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { MESON, crearCocina, crearLuces, crearReflejos } from '../../utileria/cocina_casa.js';
import { crearMuroPantallas, MURO } from '../../utileria/muro_pantallas.js';
import { crearRefri } from '../../utileria/refri.js';
import { crearApagon, crearPlatoEnsalada } from '../../utileria/platos.js';
import { crearDiamantina, crearLluviaDiamantina } from '../../utileria/diamantina.js';
import { crearTrapo } from '../../utileria/trapo.js';
import { crearCelular } from '../../utileria/celular.js';
import { crearMedioLimon, crearRodajaLimon } from '../../utileria/limon.js';
import { crearChorroVinagre, crearVinagre } from '../../utileria/vinagre.js';
import { crearEspuma, crearJabon } from '../../utileria/jabon.js';
import { crearFibra } from '../../utileria/fibra.js';
import { crearTenedor } from '../../utileria/tenedor.js';
import { crearNubeIdea } from '../../utileria/nube_idea.js';
import { crearParedSospechosas } from '../../utileria/pared_sospechosas.js';
import { M, caja, poner } from '../../utileria/base_objetos.js';
import manifiesto from './proyecto.json';

const base = crearEscenaBase({ contenedor: document.getElementById('app'), colorFondo: 0xf0d2a4, tipoCamara: 'perspectiva', fov: 34, grosorContorno: 0 });
const rd = base.renderizador; let refl = null; let muro = null; let cocina = null; const X = 0.95; const Z = 0.95; const Y = MESON;
const elMuro = () => muro || (muro = crearMuroPantallas({ renderizador: rd, reflejos: refl })); const laCocina = () => cocina || (cocina = crearCocina());
const ojo = (p, m, fov = 34, noche = 0) => ({ p, m, fov, noche });
const mesa = (g) => g.add(laCocina()); // la cocina se comparte entre vistas
const cuarto = (g) => { g.add(poner(new THREE.Mesh(new THREE.PlaneGeometry(14, 10), M('#f4d3a2', 0.95)), 0, 4, -0.62)); const p = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), M('#b9783c', 0.7)); p.rotation.x = -Math.PI / 2; p.position.z = 3; p.receiveShadow = true; g.add(p); g.children.at(-2).receiveShadow = true; };
const en = (g, o, x, y, z, ry = 0, rx = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o; };
const mantel = (g, w = 2.6, d = 2.2) => g.add(caja(w, 0.08, d, M('#c98b4f', 0.55), 0, Y - 0.04, 0.4, 0.03));
const fila = (g, n, q, f) => Array.from({ length: n }, (_, i) => { const s = crearPlatoEnsalada({ duena: q, semilla: i }); const [x, z] = f(i); en(g, s.grupo, x, Y, z); return s; });
const VISTAS = [
  (g) => { const m = elMuro(); g.add(m.grupo); m.poner({ t: 0.2 }); return ojo([0, 0, 26], [0, 0, 0], 34); },
  (g) => { const m = elMuro(); g.add(m.grupo); m.poner({ t: 0.2, mano: m.ola(0.16) }); const c = m.lugar(MURO.centro); return ojo([c.x, c.y, 5.2], [c.x, c.y, 0], 34); },
  (g) => { const m = elMuro(); g.add(m.grupo); m.poner({ t: 0.2, encendida: (i) => (m.mitad(i) ? 0 : 1) }); return ojo([-1.5, -7.6, 6.5], [0.3, 0.2, 0], 48); },
  (g) => { const m = elMuro(); g.add(m.grupo); m.poner({ t: 0.2, llave: 1, gris: (i) => (i % 13 === 4 ? 1 : 0), encendida: (i, c) => 6.6 - c * 0.5 }); return ojo([-5.6, -1, 5.0], [-1.6, -0.6, 0], 40); },
  (g) => { cuarto(g); g.add(crearRefri().grupo); return ojo([2.3, 2.5, 7.2], [0, 1.6, 0], 34); },
  (g) => { cuarto(g); g.add(crearRefri().abrir(0.85).grupo); return ojo([1.5, 2.5, 7.4], [-0.25, 1.6, 0.2], 34); },
  (g) => { mesa(g); en(g, crearRefri().grupo, 1.35, 0, -1.08); return ojo([0.5, 2.75, 4.2], [0.6, 1.95, -0.4], 42); },
  (g) => { mantel(g); [['suegra', -0.32, 0.75], ['nuera', 0.32, 0.75], ['mitad', 0, 0.12]].forEach(([q, x, z], i) => en(g, crearPlatoEnsalada({ duena: q, semilla: i }).grupo, x, Y, z)); return ojo([0, 3.6, 3.4], [0, Y, 0.42], 34); },
  (g) => { mantel(g); fila(g, 4, 'suegra', (i) => [(i % 2 - 0.5) * 0.62, 0.4 + (i < 2 ? -0.31 : 0.31)])[3].brillar(1); return ojo([0, 5.0, 1.0], [0, Y, 0.4], 32, 1); },
  (g) => { mantel(g); const p = fila(g, 3, 'nuera', (i) => [(i - 1) * 0.12, 1.05 - i * 0.62]); p[2].brillar(1, { casi: true }); return ojo([0.75, 2.35, 2.9], [0.1, Y, 0.35], 36, 1); },
  (g) => { mantel(g); const p = fila(g, 7, 'mitad', (i) => [(i < 2 ? i - 0.5 : i < 5 ? i - 3 : i - 5.5) * 0.60, 0.4 + (i < 2 ? -0.54 : i < 5 ? 0 : 0.54)]); p[6].brillar(0.55); return ojo([0, 6.6, 1.4], [0, Y, 0.4], 30, 0.45); },
  (g) => { mesa(g); en(g, crearDiamantina().grupo, X, Y, Z, 0.15); return ojo([X, Y + 0.42, Z + 1.35], [X, Y + 0.14, Z], 26); },
  (g) => { mesa(g); const d = crearDiamantina(); en(g, d.grupo, X + 0.17, Y + 0.50, Z, 0, 0, 2.2); d.grupo.updateMatrixWorld(true); const b = d.boca.clone().applyMatrix4(d.grupo.matrixWorld); en(g, crearLluviaDiamantina({ alto: b.y - Y, radio: 0.03 }).poner(1.3, 1).grupo, b.x, b.y, b.z); return ojo([X, Y + 0.62, Z + 1.75], [X, Y + 0.28, Z], 28); },
  (g) => { mantel(g); const c = [-0.58, 0, 0.58].map((x) => ({ x, z: 0, r: 0.27, h: 0.24 })); c.forEach((q, i) => en(g, crearPlatoEnsalada({ duena: 'nuera', semilla: i }).grupo, q.x, Y, 0.4)); en(g, crearTrapo({ largo: 1.95, ancho: 0.85, cuadros: 14 }).tapar(c).grupo, 0, Y, 0.4); return ojo([0.6, 3.2, 4.6], [0, Y + 0.05, 0.4], 34); },
  (g) => { mantel(g); const c = [-0.58, 0, 0.58].map((x) => ({ x, z: 0, r: 0.27, h: 0.24 })); c.forEach((q, i) => en(g, crearPlatoEnsalada({ duena: 'nuera', semilla: i }).grupo, q.x, Y, 0.4)); en(g, crearTrapo({ largo: 1.95, ancho: 0.85, cuadros: 14 }).tapar(c, { jalar: 0.52, hacia: [0.9, 0.85, 0.2] }).grupo, 0, Y, 0.4); return ojo([0.3, 2.9, 5.0], [0.1, Y + 0.25, 0.4], 36); },
  (g) => { mesa(g); g.add(crearTrapo({ largo: 1.2, ancho: 0.8, cuadros: 9 }).tensar([-0.75, 2.2, 0.5], [0.75, 2.2, 0.5], { tiembla: 1, t: 0.3 }).grupo); return ojo([0, 2.3, 3.9], [0, 2.02, 0.5], 32); },
  (g) => { mesa(g); en(g, crearCelular().grupo, X - 0.20, Y + 0.17, Z, 0.25, -0.12); en(g, crearCelular({ pantalla: 'mensaje' }).grupo, X, Y + 0.17, Z - 0.02, 0, -0.12); en(g, crearCelular().grupo, X + 0.20, Y + 0.17, Z, Math.PI - 0.3, 0.12); return ojo([X, Y + 0.36, Z + 2.1], [X, Y + 0.16, Z], 30); },
  (g) => { mesa(g); en(g, crearMedioLimon().grupo, X - 0.11, Y + 0.085, Z + 0.02, 0, 1.05, 0.25); const a = crearMedioLimon().exprimir(1).gotear(1.2, 1, 0.3); en(g, a.grupo, X + 0.12, Y + 0.32, Z, 0, Math.PI - 0.55, 0); en(g, a.lluvia, X + 0.12, Y + 0.30, Z + 0.02); en(g, crearRodajaLimon(), X + 0.13, Y + 0.012, Z + 0.10); return ojo([X, Y + 0.55, Z + 1.7], [X, Y + 0.17, Z], 26); },
  (g) => { mesa(g); en(g, crearVinagre().grupo, X - 0.16, Y, Z); const v = crearVinagre({ H: 0.5, tapa: false }); en(g, v.grupo, X + 0.40, Y + 0.46, Z, 0, 0, 2.05); v.grupo.updateMatrixWorld(true); const b = v.boca.clone().applyMatrix4(v.grupo.matrixWorld); g.add(crearChorroVinagre().entre(b.toArray(), [b.x - 0.05, Y, b.z]).grupo); return ojo([X, Y + 0.65, Z + 2.0], [X + 0.02, Y + 0.32, Z], 28); },
  (g) => { mesa(g); en(g, crearJabon().grupo, X - 0.10, Y + 0.04, Z + 0.08, 0.25); en(g, crearJabon().grupo, X + 0.12, Y + 0.04, Z - 0.14, -0.3); en(g, crearEspuma().grupo, X + 0.13, Y + 0.065, Z - 0.13); en(g, crearEspuma({ rx: 0.17, rz: 0.13, alto: 0.03, semilla: 2 }).grupo, X + 0.13, Y, Z - 0.10); return ojo([X, Y + 0.85, Z + 1.35], [X, Y + 0.03, Z - 0.02], 26); },
  (g) => { mesa(g); en(g, crearFibra().grupo, X - 0.12, Y, Z + 0.05, 0.4); en(g, crearFibra().grupo, X + 0.15, Y + 0.085, Z - 0.1, -0.5, 1.15, 0); return ojo([X, Y + 0.55, Z + 1.15], [X, Y + 0.05, Z], 26); },
  (g) => { mesa(g); en(g, crearTenedor().grupo, X, Y + 0.015, Z, Math.PI + 0.35); en(g, crearTenedor().grupo, X + 0.18, Y + 0.32, Z - 0.05, 0.15, Math.PI / 2 + 0.25); return ojo([X, Y + 0.8, Z + 1.3], [X, Y + 0.14, Z], 28); },
  (g) => { mesa(g); en(g, crearNubeIdea().poner({ t: 1 }).grupo, 0.05, 2.65, 0.2); return ojo([0, 2.4, 4.1], [0, 2.35, 0], 34); },
  (g) => { mesa(g); en(g, crearNubeIdea().poner({ t: 1, revienta: 0.42 }).grupo, 0.05, 2.65, 0.2); return ojo([0, 2.4, 4.1], [0, 2.35, 0], 34); },
  (g) => { mesa(g); en(g, crearNubeIdea({ modo: 'marco', ancho: 1.35, alto: 2.3, cola: [-0.9, -1.75, 0] }).grupo, 0, 2.3, 0.4); return ojo([0, 2.2, 5.2], [0, 2.15, 0.4], 34); },
  (g) => { g.add(crearParedSospechosas().grupo); return ojo([0, 2.1, 7.6], [0, 1.95, 0], 34); },
];
const luces = crearLuces(); let apagon = null; const hechas = new Map();
const banco = { id: 'beat_01', duracion: 30,
  preparar(ctx) { if (!refl) { refl = crearReflejos(rd); ctx.escena.add(luces); } base.configurarEntorno({ fondoHex: 0xf0d2a4, luzSolIntensidad: 0, luzHemiIntensidad: 0, mostrarCesped: false, niebla: null, sinContornos: true }); ctx.escena.environment = refl; ctx.escena.environmentIntensity = 0.55; rd.toneMapping = THREE.NeutralToneMapping; rd.toneMappingExposure = 1.0; if (!apagon) apagon = crearApagon({ luces, escena: ctx.escena }); },
  actualizar(ctx, t) {
    if (!apagon) banco.preparar(ctx); const n = Math.min(VISTAS.length - 1, Math.floor(t)); if (hechas.has(n)) { hechas.get(n).g.clear(); ctx.escena.remove(hechas.get(n).g); } const g = new THREE.Group(); const v = VISTAS[n](g); hechas.forEach((h) => { h.g.visible = false; }); hechas.set(n, { g }); ctx.escena.add(g); apagon.poner(v.noche);
    const c = base.camara; c.fov = v.fov; c.near = 0.05; c.far = 80; c.position.set(...v.p); c.up.set(0, 1, 0); c.lookAt(...v.m); c.updateProjectionMatrix(); base.configurarDesenfoqueOptico({ activo: true, autoFoco: false, distanciaFoco: c.position.distanceTo(new THREE.Vector3(...v.m)), zonaNitida: 30, rangoDesenfoque: 60, radioMaxPx: 1, bloomIntensidad: 0.10, vinetaIntensidad: 0.15, granoIntensidad: 0 });
  } };
crearTimeline(base, crearHUD({ contenedor: document.getElementById('app') }), sincronizarBeatsConProyecto([banco], manifiesto), { fpsPorDefecto: 30 });
