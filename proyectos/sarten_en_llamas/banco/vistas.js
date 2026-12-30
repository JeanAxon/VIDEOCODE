// Banco de piezas de sarten_en_llamas: cada vista dura 2 s. npm run fotos -- --proyecto=sarten_en_llamas --pagina=banco --fotos="v:fuego,v:tapa"
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { crearBase, crearCocina } from '../utileria/cocina.js';
import { crearCasaTuya } from '../utileria/casa_tuya.js';
import { manoPerilla, manoTapa, manoVertical, manosJarra, manoPan, medirContacto } from '../utileria/agarres.js';
import manifiesto from './proyecto.json';

const contenedor = document.getElementById('app'), T0 = performance.now(), base = crearBase(contenedor), C = crearCocina(base, { extras: [(A) => { window.__TARDA__ = [performance.now() - T0]; return crearCasaTuya(A); }] }), { A, carmen, nieto, P, W } = C, T = C.extras[0], O = Math.PI / 2;
const F1 = { intensidad: 1, humo: 0.55 }, QUEMA = { quema: 0.85, hervor: 0.9 }, cara = (n) => A.cara(n);
const sentado = (p, s, c, giroExtra = 0, mas = []) => { const q = C.casa.sitio(s); A.sienta(p, 9, { ...q, giro: q.giro + giroExtra, cara: cara(c), luego: mas }); };
/** Jarra delante de Carmen, frente al sartén. */
const conJarra = (u, { d = 0.42, y = 1.10, inclina = 0, en = [-4.04, -4.33], giro = -O, cae = null, c = 'preocupado', ola = 0, f = F1, ...mas }) => {
  C.situar(); const q = C.piso(en), pone = [q[0] + Math.sin(giro) * d, y, q[1] + Math.cos(giro) * d]; C.preparar({ t: u, fuego: f, sarten: QUEMA, estufa: 1, jarra: { en: pone, giro, inclina, cae, ola }, personas: ['carmen'], ...mas });
  A.gente(carmen, u + 2, [{ en: q, giro, cara: cara(c), ve: C.aceite(), inclina: 0.05, ...manosJarra(carmen, C.jarra, giro) }]); };
const tapando = (u, k, rendija, f, de, a, fov) => { C.preparar({ t: u, fuego: f, sarten: { quema: 1, hervor: 0 }, tapa: { desliza: k, rendija, puesta: true }, personas: ['carmen'] }); const l = C.lugar('carmenTapa'); A.gente(carmen, u + 2, [{ ...l }]); A.gente(carmen, u + 2, [{ ...l, cara: cara('determinado'), ve: C.aceite(), manoD: manoTapa(carmen, C.tapa) }]); C.enguantar(); C.camaraEn(de, a, fov); };
const S = P.sarten, cerca = (dx, dy, dz) => [S[0] + dx, S[1] + dy, S[2] + dz];

const VISTAS = {
  fuego: (u) => { C.preparar({ t: u, fuego: F1, sarten: QUEMA, estufa: 1, personas: [] }); C.camaraEn(cerca(0.62, 0.34, 0.40), cerca(0, 0.16, 0), 42); },
  fuego_nace: (u) => { C.preparar({ t: u, fuego: { intensidad: 0.28, humo: 0.5 }, sarten: { quema: 0.55 }, estufa: 1, personas: [] }); C.camaraEn(cerca(0.62, 0.34, 0.40), cerca(0, 0.14, 0), 42); },
  fuego_salto: (u) => { C.preparar({ t: u, fuego: { intensidad: 1, salto: 1 }, sarten: QUEMA, estufa: 1, personas: [] }); C.camaraEn(cerca(0.95, 0.40, 0.62), cerca(0, 0.26, 0), 46); },
  fuego_bajo: (u) => { C.preparar({ t: u, fuego: F1, sarten: QUEMA, estufa: 1, personas: [] }); C.camaraEn(cerca(0.50, 0.075, 0.30), cerca(0, 0.10, 0), 38); },
  humo_hilo: (u) => { C.preparar({ t: u, fuego: { intensidad: 0, humo: { cantidad: 0.5, ancho: 0.012, tono: 0.75 } }, sarten: { quema: 0.4 }, estufa: 1, personas: [] }); C.camaraEn(cerca(0.62, 0.34, 0.40), cerca(0, 0.18, 0), 42); },
  humo_gris: (u) => { C.preparar({ t: u, fuego: { intensidad: 0, humo: { cantidad: 0.9, ancho: 0.055, tono: 0.5 } }, sarten: { quema: 0.65 }, estufa: 1, personas: [] }); C.camaraEn(cerca(0.62, 0.34, 0.40), cerca(0, 0.18, 0), 42); },
  papas: (u) => { C.preparar({ t: u, sarten: { hervor: 1, quema: 0 }, estufa: 0.6, personas: [] }); C.camaraEn(cerca(0.26, 0.34, 0.20), cerca(0, 0.02, 0), 40); },
  tapa_media: (u) => { C.preparar({ t: u, fuego: F1, sarten: QUEMA, tapa: { desliza: 0.55, puesta: false }, personas: [] }); C.camaraEn(cerca(0.62, 0.30, 0.34), cerca(0, 0.12, 0.05), 44); },
  tapa_rendija: (u) => { C.preparar({ t: u, fuego: { intensidad: 0.8, humo: 0.5 }, sarten: QUEMA, tapa: { desliza: 1, rendija: 1 }, personas: [] }); C.camaraEn(cerca(0.50, 0.13, -0.16), cerca(0, 0.05, 0), 38); },
  tapa_azul: (u) => { C.preparar({ t: u, fuego: { intensidad: 0.22, azul: 0.85, humo: { cantidad: 0.55, ancho: 0.02, desde: 0.05, tono: 0.8, en: [0.12, -0.05] } }, sarten: QUEMA, tapa: { desliza: 1, rendija: 1 }, personas: [] }); C.camaraEn(cerca(0.50, 0.13, -0.16), cerca(0, 0.05, 0), 38); },
  tapa: (u) => { C.preparar({ t: u, personas: [] }); C.camaraEn([-4.2, 1.28, -3.02], [-4.70, 0.92, -3.42], 34); },
  manopla: (u) => { C.preparar({ t: u, personas: [] }); C.camaraEn([-3.85, 0.92, -2.86], [-4.45, 0.70, -3.08], 34); },
  perilla: (u) => { C.preparar({ t: u, estufa: 1, personas: [] }); C.camaraEn([-4.05, 0.92, -3.80], [-4.52, 0.82, -4.05], 34); },
  mano_perilla: (u) => { const k = 1; C.preparar({ t: u, estufa: k, personas: ['carmen'] }); const l = C.lugar('carmenPerilla'); A.gente(carmen, u + 2, [{ ...l, cara: cara('calma'), ve: W(P.perilla), manoD: manoPerilla(carmen, C.perilla, k) }]); C.camaraEn([-4.02, 1.02, -4.34], [-4.49, 0.79, -3.97], 38); return [carmen, 'D', [C.perilla.barra]]; },
  mano_perilla_off: (u) => { C.preparar({ t: u, estufa: 0, fuego: F1, sarten: QUEMA, personas: ['carmen'] }); const l = C.lugar('carmenPerilla'); A.gente(carmen, u + 2, [{ ...l, cara: cara('calma'), ve: W(P.perilla), manoD: manoPerilla(carmen, C.perilla, 0) }]); C.camaraEn([-3.35, 1.30, -4.95], [-4.40, 1.02, -3.92], 50); return [carmen, 'D', [C.perilla.barra]]; },
  mano_jarra: (u) => { conJarra(u, {}); C.camaraEn([-4.05, 1.28, -3.52], [-4.36, 1.18, -4.33], 40); return [carmen, 'D', C.jarra.grupo.children.slice(1, 2)]; },
  mano_jarra_base: (u) => { conJarra(u, { y: 1.16, inclina: 0.55, cae: -0.2 }); C.camaraEn([-4.95, 1.22, -3.45], [-4.36, 1.20, -4.33], 42); return [carmen, 'I', C.jarra.grupo.children.slice(0, 1)]; },
  mano_tapa: (u) => tapando(u, 0.45, 0, F1, [-3.95, 1.42, -4.75], [-4.52, 1.05, -4.10], 42),
  mano_tapa_sur: (u) => { tapando(u, 0.6, 0, F1, [-4.90, 1.24, -3.35], [-4.55, 1.03, -4.12], 40); window.__CARMEN__ = C; },
  mano_tapa_frente: (u) => tapando(u, 0.6, 0, F1, [-4.10, 1.30, -3.10], [-4.60, 1.03, -4.12], 40),
  rendija_1: (u) => { C.preparar({ t: u, fuego: { intensidad: 0.8, humo: 0.3 }, sarten: QUEMA, tapa: { desliza: 1, rendija: 1 }, personas: [] }); C.camaraEn(cerca(0.16, 0.20, 0.66), cerca(0, 0.07, 0), 38); },
  rendija_2: (u) => { C.preparar({ t: u, fuego: { intensidad: 0.5, humo: 0.3, asoman: 0.45 }, sarten: QUEMA, tapa: { desliza: 1, rendija: 0.8 }, personas: [] }); C.camaraEn(cerca(0.16, 0.20, 0.66), cerca(0, 0.07, 0), 38); },
  rendija_3: (u) => { C.preparar({ t: u, fuego: { intensidad: 0.2, azul: 0.5, humo: 0.3, asoman: 0.15 }, sarten: QUEMA, tapa: { desliza: 1, rendija: 0.5 }, personas: [] }); C.camaraEn(cerca(0.16, 0.20, 0.66), cerca(0, 0.07, 0), 38); },
  carmen_fuego: (u) => { conJarra(u, { y: 1.12, inclina: 0.3 }); C.camaraEn([-4.75, 1.45, -3.25], [-4.22, 1.28, -4.33], 50); },
  carmen_susto: (u) => { conJarra(u, { d: 0.27, y: 1.10, en: [-3.80, -4.25], c: 'susto', f: { intensidad: 1, salto: 0.7 } }); C.camaraEn([-4.65, 1.42, -3.62], [-3.85, 1.38, -4.26], 40); },
  carmen_tapa: (u) => tapando(u, 0.15, 0, F1, [-3.35, 1.45, -4.95], [-4.32, 1.18, -4.0], 50),
  carmen_sal: (u) => { C.situar('mesa'); const l = C.lugar('carmenMesa'), en = W(-3.02, 1.02, -2.22); C.preparar({ t: u, centro: 'mesa', fuego: { intensidad: 0.5 }, sarten: QUEMA, salero: { en } }); sentado(nieto, 'silla2', 'feliz'); A.gente(carmen, u + 2, [{ ...l, cara: cara('tierno'), ve: C.camara.position.toArray(), manoD: manoVertical(carmen, 'D', en, l.giro) }]); C.camaraEn([-2.05, 1.38, -1.75], [-3.45, 1.25, -2.6], 48); return [carmen, 'D', [C.salero.grupo]]; },
  nieto: (u) => { C.preparar({ t: u, centro: 'mesa', personas: ['nieto'], mochila: true, sillas: { silla2: 0.35 } }); sentado(nieto, 'silla2', 'esperanza'); C.cargarMochila(); C.camaraEn([-3.05, 1.18, -2.75], [-1.95, 0.92, -1.30], 40); },
  mochila: (u) => { C.preparar({ t: u, centro: 'mesa', personas: ['nieto'], mochila: true }); A.gente(nieto, u + 2, [{ en: C.piso([-1.2, -3.0]), giro: 0.9, cara: cara('feliz') }]); C.cargarMochila(); C.camaraEn([-2.35, 1.12, -3.55], [-1.2, 0.72, -3.0], 44); },
  pared: (u) => { C.preparar({ t: u, centro: 'mesa', personas: ['nieto'] }); A.gente(nieto, u + 2, [{ en: C.piso([0.55, -1.0]), giro: -O, cara: cara('calma') }]); C.camaraEn([-4.1, 1.5, -3.9], [-0.4, 1.12, -2.35], 58); },
  cocina: (u) => { C.preparar({ t: u, centro: 'mesa', fuego: F1, sarten: QUEMA }); sentado(nieto, 'silla2', 'susto'); const l = C.lugar('carmenPerilla'); A.gente(carmen, u + 2, [{ ...l, cara: cara('preocupado') }]); C.camaraEn([-2.3, 1.9, 0.9], [-3.1, 0.95, -3.6], 58, [-3.1, 1.0, -3.4]); },
  cocina_noche: (u) => { C.preparar({ t: u, hora: 'noche', centro: 'mesa', tapa: { desliza: 1 }, sarten: { quema: 1, hervor: 0 }, jarra: 'mesa', pan: true, vasos: { agua: [0.8, 0.4] }, salero: true, sillas: { silla2: 0.2, silla4: 0.2 } }); sentado(nieto, 'silla2', 'risa'); sentado(carmen, 'silla4', 'alivio'); C.camaraEn([-0.6, 1.5, -1.5], [-3.2, 0.92, -2.9], 52, [-2.4, 0.9, -2.4]); },
  mesa: (u) => { C.preparar({ t: u, hora: 'noche', centro: 'mesa', jarra: 'mesa', pan: { parte: 0.7 }, vasos: { agua: [0.85, 0.3] }, personas: [] }); C.camaraEn([-2.30, 1.18, -2.98], [-2.42, 0.77, -2.26], 44); },
  pan_queso: (u) => { C.preparar({ t: u, hora: 'noche', centro: 'mesa', jarra: 'mesa', pan: { parte: 0.55, giro: 0 }, personas: [] }); C.camaraEn([-2.30, 0.98, -2.74], [-2.36, 0.775, -2.40], 32); },
  salero: (u) => { C.preparar({ t: u, centro: 'mesa', personas: [] }); C.camaraEn([-3.20, 0.90, -2.22], [-2.96, 0.785, -1.96], 32); },
  fregadero: (u) => { C.situar('fregadero'); C.preparar({ t: u, centro: 'fregadero', fuego: F1, sarten: QUEMA, llave: 1, jarra: { en: W(P.jarraLlave), giro: 0.9, nivel: 0.7 }, personas: [] }); C.camaraEn([-2.75, 1.35, -4.75], [-3.2, 1.02, -5.6], 46); },
  casa_tuya: (u) => { T.preparar({ t: u }); const g = T.gente, en = (x, z) => { const q = T.W(x, 0, z); return [q[0], q[2]]; }; A.gente(g.madre, u + 2, [{ en: en(-3.4, -3.6), giro: -O, cara: cara('susto') }]); A.gente(g.abuelo, u + 2, [{ en: en(-1.6, 1.6), giro: 0, cara: cara('preocupado') }]); A.gente(g.hija, u + 2, [{ en: en(-1.2, 2.6), giro: 0, cara: cara('susto') }]); const q = T.W(-3.75, 1.0, -3.55); T.tapa.poner({ en: q, ladea: [0, 1.2] }); base.camara.position.set(...T.W(-0.2, 7.6, 3.6)); base.camara.fov = 52; base.camara.up.set(0, 1, 0); base.camara.lookAt(...T.W(-2.6, 0.4, -0.9)); base.camara.updateProjectionMatrix(); base.camara.updateMatrixWorld(true); T.casa.ver(base.camara, T.W(-2.6, 0.8, -0.9), { maqueta: true }); },
  puerta_tuya: (u) => { T.preparar({ t: u, centro: 'sala', puerta: 0, raya: 1, maqueta: false }); const g = T.gente, en = (x, z) => { const q = T.W(x, 0, z); return [q[0], q[2]]; }; [['madre', 0.15, 7.6], ['hija', 0.62, 7.75], ['abuelo', 1.1, 7.5]].forEach(([n, x, z]) => A.gente(g[n], u + 2, [{ en: en(x, z), giro: 0.2, cara: cara('preocupado') }])); base.camara.position.set(...T.W(-0.5, 1.45, 9.35)); base.camara.fov = 60; base.camara.up.set(0, 1, 0); base.camara.lookAt(...T.W(-0.15, 0.95, 6)); base.camara.updateProjectionMatrix(); base.camara.updateMatrixWorld(true); },
};
window.__TARDA__.push(performance.now() - T0); const N = Object.keys(VISTAS); window.__VISTAS__ = Object.fromEntries(N.map((k, i) => [k, { beat: 'banco', seg: i * 2 + 1 }]));
const beat = { id: 'banco', duracion: 80, actualizar(ctx, t) { const i = Math.min(N.length - 1, Math.floor(t / 2)); A.plano(i + 1, i * 2, (s, u) => { const r = VISTAS[N[i]](u); window.__VISTA__ = N[i]; window.__MEDIR__ = Array.isArray(r) ? () => medirContacto(...r) : null; }, t); } };
void manoPan; crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([beat], manifiesto), { fpsPorDefecto: 30 });
