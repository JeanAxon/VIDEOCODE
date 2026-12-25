// Muestra «La puerta en 3D»: cerca, la llamada; al fondo, la puerta. Las piezas están en utileria/.
import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { prepararBase, armarBeat } from './utileria/montaje.js';
import { cargarLetra } from './utileria/rotulos.js';
import { crearPersona, alturaNatural } from './utileria/persona.js';
import { actuar, palabras, sube, viaje, onda, caminar } from './utileria/animar.js';
import { entrada, luces, crearCelular, PUERTA } from './utileria/entrada.js';
import { sostener, MOSTRAR, retratar, pantallaLlamada } from './utileria/telefono.js';
import { bolsaPan } from './utileria/bolsa_pan.js';
import { V3, aV3, mez } from './utileria/malla.js';
import manifiesto from './proyecto.json';

await cargarLetra();
const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0xb9d3dc, tipoCamara: 'perspectiva', fov: 34, grosorContorno: 0 });
prepararBase(base);

const U = 0.01688; const CM = { madre: 160, hijo: 174 };
const crear = (q, ropa) => { const p = crearPersona(q, { ropa }); p.grupo.scale.setScalar((CM[q] * U) / alturaNatural(q)); return p; };
const mundo = (() => {
  const grupo = new THREE.Group(); const e = { grupo, casa: entrada(), madre: crear('madre', 'camisa'), hijo: crear('hijo', 'sueter'), bolsa: bolsaPan() };
  e.hijo.posar({ cara: { boca: 0.8, ancho: 0.085, abre: 0.85, abajo: 0.3, ceja: 0.2 } }).brilloOjos({ luz: 1, reflejo: 0.9 });
  e.foto = retratar(base.renderizador, e.hijo, { ambiente: base.escena.environment }); e.pantalla = pantallaLlamada(e.foto); e.celular = crearCelular(e.pantalla);
  grupo.add(e.casa, e.madre.grupo, e.hijo.grupo, e.bolsa, e.celular); e.luces = luces(grupo); e.marcas = { rostros: [e.madre, e.hijo] }; return e;
})();
window.__E__ = mundo;

/** Celular pegado a la oreja derecha de la madre: sigue a la cabeza que ya se posó. */
const enLaOreja = (e, sep = 0.0) => { const { madre: p } = e; const n = p.direccion([1, -0.10, -0.12]); return sostener(p, -1, e.celular, { centro: p.punto([-0.475 - sep, -0.115, 0.055]), mira: n.toArray(), arriba: p.direccion([0.06, 0.93, -0.36]).toArray(), angulo: 0.62, codo: aV3([-0.55, -1, 0.35]).applyAxisAngle(V3(0, 1, 0), p.grupo.rotation.y).toArray() }); };
/** Posa a la madre; si `oreja`, la mano se calcula con la cabeza ya en su sitio. */
function madre(e, t, pose, { oreja = true, parpadea = [], sep = 0 } = {}) {
  const p = e.madre; const base0 = { pos: [0, p.alto * p.grupo.scale.y, 0], ...pose };
  actuar(p, t, [base0], { parpadea, fase: 0.3, luego: oreja ? (r) => { p.posar(r); const m = enLaOreja(e, sep); const esc = p.grupo.scale.y; const g = -(r.giro || 0); const rot = (v) => aV3(v).applyAxisAngle(V3(0, 1, 0), g).toArray(); return { ...r, manoD: { ...m, loc: true, en: rot(aV3(m.en).sub(aV3(r.pos)).multiplyScalar(1 / esc)), dedos: rot(m.dedos), palma: rot(m.palma), codo: rot(m.codo) } }; } : null });
  p.brilloOjos({ luz: 1, ventana: [-0.5, 0.9, 0.9], reflejo: 1.1 });
}
/** El hijo con la bolsa abrazada en el brazo izquierdo; la derecha queda libre. */
function hijo(e, t, pose, { saluda = 0, paso = null } = {}) {
  const p = e.hijo; const k = p.grupo.scale.y; const alto = p.alto * k; const pos = paso ? paso.pos : [pose.pos[0], alto, pose.pos[1]]; const giro = pose.giro || 0; const F = p.ficha;
  const local = (v) => aV3(v).multiplyScalar(k).applyAxisAngle(V3(0, 1, 0), giro).add(aV3(pos)); const b = [0.10, 0.17, 0.345]; e.bolsa.visible = true; e.bolsa.position.copy(local(b)); e.bolsa.rotation.set(0, giro + 0.10, 0); e.bolsa.scale.setScalar(1.0);
  const manoI = { loc: true, en: [0.16, 0.215, 0.545], dedos: [-1, 0.10, 0.05], palma: [0, 0.10, -1], pose: 'copa', codo: [0.7, -0.8, -0.1] };
  const abajo = { loc: true, en: [-F.hombro[0] - 0.10, F.hombro[1] - 0.74, 0.06], dedos: [0, -1, 0.15], palma: [1, 0, 0.1], pose: 'relajada', codo: [-0.4, -0.3, -1] };
  const arriba = { loc: true, en: [-0.50, 0.86 + 0.02 * onda(t, 0.5), 0.26], dedos: [-0.12 + 0.16 * onda(t, 0.5), 1, 0.05], palma: [0.1, 0, 1], pose: 'abierta', codo: [-0.5, -1, -0.1] };
  const manoD = saluda > 0.5 ? arriba : abajo; const { pos: _p, ...r } = pose;
  actuar(p, t, [{ ...r, pos, giro, manoI, manoD, ...(paso ? { pies: paso.pies } : {}) }], { parpadea: [1.1, 3.4, 6.2], fase: 0.7 }); p.brilloOjos({ luz: 1, ventana: [-0.5, 0.9, 0.9], reflejo: 1.0 });
}
const PECHO = { loc: true, en: [0.10, 0.50, 0.275], dedos: [-0.85, 0.42, 0.10], palma: [0.05, 0.05, -1], pose: 'apoyada', codo: [0.8, -0.8, 0] };
const SUSTO = { ceja: 0.75, pena: 0.95, boca: -0.55, ancho: 0.052, abre: 1.08, abreBoca: 0.045, arriba: 0.45, dientes: 0.6, mira: [0.10, 0.02], luz: 0.35 };
const DUDA = { ceja: 0.45, cejaI: 0.45, cejaD: -0.25, pena: 0.55, boca: -0.35, ladeo: -0.4, ancho: 0.050, abre: 1.02, abreBoca: 0.022, dientes: 0, mira: [0.55, 0.03], luz: 0.3 };

/** Cuelga el único mundo del beat que se dibuja y deja la puerta y el sol en su sitio. */
const plano = (tipo, en, montar, extra = {}) => ({ tipo, en, ...extra, montar(e, camara, t) {
  e.suelto.add(mundo.grupo); mundo.bolsa.visible = mundo.hijo.grupo.visible = false; mundo.madre.grupo.visible = mundo.celular.visible = true;
  const puerta = (k) => { mundo.casa.abrir(k); mundo.luces.contra.intensity = 3.4 * k; }; puerta(0); montar(mundo, camara, t, puerta);
} });
const construir = (ctx, { grupo }) => { const suelto = new THREE.Group(); grupo.add(suelto); return { suelto, marcas: mundo.marcas }; };

const w = palabras('beat_01'); const v = palabras('beat_02'); const PERO = w('Pero'); const X = PUERTA.x; const Z = PUERTA.z;
const beat01 = armarBeat({
  id: 'beat_01', construir, ambiente: 0.34,
  rotulos: [{ texto: 'TU HIJO LLORA|AL TELÉFONO', de: 0, a: PERO - 0.05, y: 128, px: 62, color: '#ffffff', fondo: '#1f3f73' }, { texto: '¿Y ESTE QUIÉN ES?', de: w('entrar'), y: 118, px: 58, color: '#23180a', fondo: '#ffc83d' }],
  planos: [
    plano('PM', 'Tu', (e, camara, t) => {
      e.pantalla.reloj(7 + t); const k = sube(t, 0.45, 0.5);
      madre(e, t, { giro: 0.12, cabeza: [0.03 + 0.05 * k, 0.05, 0.10 * k], cara: { ...SUSTO, abreBoca: mez(0.012, 0.05, k), abre: mez(0.9, 1.1, k) }, manoI: { ...PECHO } }, { parpadea: [0.35] });
      camara(...viaje(t, [[0, [0.35, 2.36, 4.3], [0.08, 2.05, 0], 34], [1.63, [0.28, 2.34, 3.7], [0.05, 2.08, 0], 34]]));
    }),
    plano('PP', 'porque', (e, camara, t) => {
      e.pantalla.reloj(7 + t); const k = sube(t, w('dinero') - 0.1, 0.4);
      madre(e, t, { giro: 0.34, inclina: 0.03, cabeza: [0.08, -0.10 + 0.05 * k, 0.12], cara: { ...SUSTO, pena: 1.1, mira: [-0.15 + 0.25 * k, -0.12], abreBoca: 0.03 + 0.03 * k }, manoI: { ...PECHO } }, { parpadea: [2.2, 3.7] });
      camara(...viaje(t, [[1.63, [-1.25, 2.30, 2.7], [-0.02, 2.13, 0.05], 34], [PERO, [-1.0, 2.28, 2.35], [-0.02, 2.15, 0.05], 34]]));
    }),
    plano('PG', 'Pero', (e, camara, t, puerta) => {
      e.pantalla.reloj(7 + t); puerta(sube(t, PERO + 0.10, 0.75)); const k = sube(t, PERO + 0.35, 0.45); const F = e.hijo.ficha; const esc = e.hijo.grupo.scale.y;
      const paso = caminar(t, { de: [X + 0.05, Z - 1.0], a: [X + 0.02, Z + 1.55], t0: PERO + 0.25, t1: 7.6, alto: e.hijo.alto * esc, giro: -0.05, F });
      e.hijo.grupo.visible = true; hijo(e, t, { giro: -0.05, cabeza: [0.02, -0.22, 0.03], cara: { boca: 0.85, ancho: 0.085, abre: 0.9, ceja: 0.35, abajo: 0.3, mira: [-0.15, 0], abreBoca: 0.03, dientes: 1, arriba: 0.3 } }, { paso });
      madre(e, t, { pos: [-0.34, e.madre.alto * e.madre.grupo.scale.y, 0.2], giro: mez(0.15, 0.50, k), cabeza: [0.02, mez(0.0, 0.62, k), 0.04], cara: { ...SUSTO, abre: 1.12, abreBoca: 0.06 * k + 0.02, mira: [0.26 * k, 0.02] }, manoI: { ...PECHO } }, { parpadea: [4.5] });
      camara(...viaje(t, [[PERO, [0.02, 2.40, 5.4], [0.10, 1.86, -0.6], 34], [8.05, [0.06, 2.36, 4.9], [0.14, 1.88, -0.6], 34]]));
    }),
  ],
});
const beat02 = armarBeat({
  id: 'beat_02', construir, ambiente: 0.34,
  rotulos: [{ texto: 'MISMA CARA|MISMA VOZ', de: v('voz'), a: v('pero') - 0.05, y: 128, px: 62, color: '#23180a', fondo: '#ffc83d' }, { texto: '«NO LE DIGAS|A NADIE»', de: v('ruega'), y: 128, px: 62, color: '#ffffff', fondo: '#b3261e' }],
  planos: [
    plano('OTS', 'Miras', (e, camara, t, puerta) => {
      e.pantalla.reloj(15 + t); puerta(1); e.hijo.grupo.visible = true;
      hijo(e, t, { pos: [X - 0.08, Z + 1.75], giro: -0.12, cabeza: [0.02, -0.05, 0.06], cara: { boca: 0.6, ancho: 0.075, abre: 0.95, ceja: 0.45, mira: [0, 0] } }, { saluda: 1 });
      const p = e.madre; const k = sube(t, 0, 0.45); const c = [0.455, mez(2.12, 2.32, k), 0]; const m = sostener(p, -1, e.celular, { centro: c, mira: [0.09, 0.08, 1], arriba: [0.06, 1, -0.08], angulo: 1.15, baja: 0.075, q: [0.010, -0.052, 0.098], pose: MOSTRAR, codo: [-0.5, -1, 0.2] });
      actuar(p, t, [{ pos: [-0.045, p.alto * p.grupo.scale.y, 0.42], giro: Math.PI - 0.10, cabeza: [0.05, 0, 0], manoD: m, cara: DUDA }], { fase: 0.3 });
      camara(...viaje(t, [[0, [0.56, 2.45, 1.62], [0.58, 2.03, -2.85], 34], [v('pero'), [0.56, 2.44, 1.44], [0.58, 2.03, -2.85], 34]]));
    }),
    plano('PP', 'pero', (e, camara, t, puerta) => {
      e.pantalla.reloj(15 + t); puerta(1); e.hijo.grupo.visible = true; const k = sube(t, v('cuentes') - 0.1, 0.4);
      hijo(e, t, { pos: [0.74, -2.0], giro: -0.30, cabeza: [0.04, -0.12, 0.14], cara: { boca: -0.1, ancho: 0.05, linea: 1, abre: 1, ceja: 0.35, cejaI: 0.35, pena: 0.35, mira: [-0.25, 0.02] } });
      madre(e, t, { pos: [-0.30, e.madre.alto * e.madre.grupo.scale.y, 0], giro: 0.10, cabeza: [0.04, 0.10 + 0.08 * k, 0.08], cara: { ...DUDA, mira: [mez(0.2, 0.52, k), 0.03] }, manoI: { ...PECHO } }, { parpadea: [5.3] });
      camara(...viaje(t, [[v('pero'), [-0.04, 2.36, 4.95], [-0.02, 1.98, 0], 34], [7.7, [-0.04, 2.34, 4.62], [-0.02, 2.00, 0], 34]]));
    }),
  ],
});
crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([beat01, beat02], manifiesto), { fpsPorDefecto: 30 });
