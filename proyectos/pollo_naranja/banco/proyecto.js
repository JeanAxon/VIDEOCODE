// Banco: cada vista (window.__VISTAS__) enseña una pieza de cerca, sin letras.
import * as THREE from 'three';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline } from '@motor/timeline.js';
import { crearEstudio, crearEspacio, crearVapor, enfocar } from '../utileria/estudio.js';
import * as P from '../utileria/pollo.js';
import * as S from '../utileria/salsa.js';
import * as U from '../utileria/utensilios.js';
import * as K from '../utileria/cocina.js';
import * as D from '../utileria/descanso.js';
import * as N from '../utileria/naranja.js';
import * as Q from '../utileria/sarten.js';
import * as M from '../utileria/mesa.js';
import { matHumedad } from '../beats/beat_02.js';

const contenedor = document.getElementById('app'), est = await crearEstudio(contenedor), vistas = [];
const vista = (nombre, crear) => vistas.push({ nombre, crear });
const mesa = (g, a, b) => g.add(K.poner(K.crearMesa(a, b), 0, -0.29, 0), K.crearTabla());

const corte = (semilla) => (g) => { mesa(g); const c = P.crearCorte({ semilla, estado: 'dorado', salpica: 14 }); c.estado.glasear(1.5); c.g.position.y = 0.55; c.mitades[0].position.x = -0.62; c.mitades[0].rotation.y = -0.95; c.mitades[1].position.x = 0.75; c.mitades[1].rotation.y = 1.0; g.add(c.g); const v = crearVapor(7, 0.14); v.poner(1); g.add(v.g); return () => enfocar([0.4, 3.4, 11], [0, 0.55, 0]); };
[2, 3, 4, 6].forEach((s) => vista(`corte_${s}`, corte(s)));
vista('corte_blando', (g) => { g.add(K.crearMesa('#8b8176', '#4a4038'), K.crearPlato('#e9e6df', 2.9)); const c = P.crearCorte({ semilla: 9, blando: true, sy: 0.74, sx: 1.2, sz: 1 }); c.g.position.y = 0.52; c.g.scale.set(1.08, 0.82, 1.08); c.mitades[0].position.x = -0.5; c.mitades[0].rotation.y = -0.95; c.mitades[1].position.x = 0.7; c.mitades[1].rotation.y = 0.9; g.add(c.g, K.poner(S.crearCharco(1.8, S.matAguada, 5, 0.06), 0, 0.06, 0)); return () => enfocar([0.3, 4.2, 12.5], [0, 0.2, 0], { frio: 1 }); });
vista('estados', (g) => { mesa(g); [['crudo', -0.95, -1.05], ['harina', 0.95, -1.05], ['palido', -0.95, 1.05], ['dorado', 0.95, 1.05]].forEach(([e, x, z], i) => { const t = P.crearTrozo({ semilla: 2, estado: e }); t.g.position.set(x, 0.5, z); t.g.scale.setScalar(0.85); t.g.rotation.y = i * 0.15; g.add(t.g); }); return () => enfocar([0, 6.4, 7], [0, 0.3, 0.1], { nitida: 5 }); });
vista('dorado', (g) => { mesa(g); const t = P.crearTrozo({ semilla: 2, estado: 'dorado', NF: 260, NA: 320 }); t.g.position.y = 0.53; t.g.rotation.y = 0.5; g.add(t.g); return () => enfocar([0.3, 3, 8.4], [0, 0.4, 0]); });
vista('glaseado', (g) => { mesa(g); const t = P.crearTrozo({ semilla: 2, estado: 'dorado', salpica: 34, NF: 260, NA: 320 }); t.estado.glasear(1.5); t.g.position.y = 0.53; t.g.rotation.y = 0.5; g.add(t.g, S.crearCharco(1.25, S.matSalsa, 3, 0.07)); return () => enfocar([0.3, 3, 8.4], [0, 0.4, 0]); });
vista('salsa', (g) => { g.add(K.crearMesa('#4a2210', '#140602'), K.crearPlato('#20282c', 3.05), K.poner(S.crearCharco(2.1, S.matSalsa, 2, 0.1), 0, 0.06, 0)); const e = P.crearEstado('dorado').glasear(1.5);
  [[0, 0, 0.1, 1], [1.4, 0, 0.3, 2], [-1.35, 0, 0.35, 3], [0.7, 0, 1.3, 4], [-0.7, 0, 1.35, 2], [0.3, 0.85, 0.5, 3]].forEach(([x, y, z, s], i) => { const t = P.crearTrozo({ semilla: s, control: e, salpica: 20 }); t.g.position.set(x, 0.52 + y, z); t.g.rotation.y = i * 1.7; t.g.scale.setScalar(0.76); g.add(t.g); });
  const c = S.crearCinta(0.13); c.poner(0.4, 6, 1.9); c.m.position.set(0.25, 0, 0.5); g.add(c.m); return () => enfocar([0.3, 5.2, 12.6], [0, 0.7, 0.2]); });

vista('muslos', (g) => { mesa(g); [[0, 0, 1], [0.2, 1.75, 5]].forEach(([x, z, s]) => { const m = P.crearMuslo(s); m.g.position.set(x, 0, z - 0.9); m.g.rotation.y = s * 0.12; g.add(m.g); }); return () => enfocar([0, 12, 5], [0, 0, 0], { nitida: 5, fuerza: 0.6 }); });
vista('cocina', (g) => { mesa(g); const c = U.crearCuenco(), l = U.crearLiquido(1.85), cu = U.crearCuchara('#4a1c08'), te = U.crearTenedor(), ta = U.crearTacita(); l.poner(0.75); cu.g.position.set(0.3, 2.3, 0.2); te.position.set(-0.9, 1.0, -0.2); te.rotation.set(0.3, 0, 0.35); ta.g.position.set(2.0, 0, 1.6); ta.llenar(0.8); g.add(c, l.g, cu.g, te, ta.g); return (t) => { l.mover(t); enfocar([0.4, 6.4, 14.5], [0.2, 0.7, 0.3], { nitida: 4 }); }; });
vista('olla', (g) => { g.add(K.crearMesa()); const o = U.crearOlla(), t = P.crearTrozo({ semilla: 2, estado: 'palido' }), b = U.crearBurbujas(150), s = U.crearSalpicadura(60); t.g.position.set(0, 2.0, 0); b.poner(1, [[0, 0, 0.95]], 1); b.g.position.y = o.nivel; s.g.position.set(1.3, o.nivel, 1.3); s.poner(0.22); g.add(o.g, t.g, b.g, s.g); return (q) => { o.mover(q); enfocar([0.3, 7.5, 11.5], [0, 1.4, 0], { nitida: 4 }); }; });
vista('rejilla', (g) => { mesa(g); const d = D.crearDescanso(); d.poner(552); g.add(d.g); return () => enfocar([0.5, 6.6, 15.5], [0, 1.5, 0], { nitida: 5 }); });
vista('tapa', (g) => { mesa(g); const a = D.crearTapa(1.7), c = D.crearCucharon(); a.position.set(0, 0.1, 0.4); c.g.position.set(-0.4, 3.1, 0); c.g.rotation.z = 0.35; c.llenar(0.9); g.add(a, c.g); return () => enfocar([0.4, 5.6, 13.5], [0, 1.6, 0], { nitida: 5 }); });
vista('humedad', (g) => { mesa(g); const c = P.crearCorte({ semilla: 3, estado: 'palido', pan: P.PAN_PALIDO, rug: P.RUG_HEROE }), h = D.crearGotasHumedad(c.borde, matHumedad); c.g.position.y = 0.55; c.g.rotation.y = -1.4; c.mitades[1].visible = false; c.mitades[0].add(h.m); g.add(c.g); h.poner(1, { nace: 1, llega: 0.55 }); return () => enfocar([0.2, 2.4, 8], [0, 0.6, 0]); });
vista('naranja', (g) => { mesa(g); const a = N.crearNaranja(), b = N.crearMediaNaranja(); a.g.position.set(-0.55, 0.95, -0.7); a.g.rotation.set(0.5, 0, 0.25); b.position.set(0.6, 0.75, 1.0); b.rotation.set(-1.9, 0, -0.2); b.scale.setScalar(0.85); g.add(a.g, b); return () => enfocar([0.3, 4.2, 12], [0, 0.8, 0], { nitida: 4 }); });
vista('rallador', (g) => { mesa(g); const r = N.crearRallador(), a = N.crearNaranja(), z = N.crearRalladura(); r.g.position.set(-0.3, 0, -0.9); r.g.rotation.y = 0.5; a.g.scale.setScalar(0.75); a.g.position.set(1.15, 0.72, 0.5); a.raspar(0.9); a.g.rotation.y = 2.2; z.g.position.set(-0.6, 0, 1.3); g.add(r.g, a.g, z.g); return () => enfocar([0.3, 5.4, 14], [0.1, 1.5, 0], { nitida: 5 }); });
vista('jarra', (g) => { mesa(g); const j = N.crearJarra(1); j.helar(1); j.g.position.x = -0.2; g.add(j.g); return (t) => { j.mover(t); enfocar([0.2, 4.4, 10.5], [0, 1.1, 0], { nitida: 4 }); }; });
vista('grumoso', (g) => { mesa(g); const j = N.crearJarra(1), q = N.crearGrumosJugo(); j.g.add(q.g); q.poner(1, 1, N.NIVEL.una); j.g.position.x = -0.2; g.add(j.g); return (t) => { j.mover(t); enfocar([0.2, 6, 9.5], [0, 1.1, 0], { nitida: 4 }); }; });
vista('palillos', (g) => { mesa(g); const p = M.crearPalillos(), e = P.crearEstado('dorado').glasear(1.6), t = P.crearTrozo({ semilla: 3, control: e, salpica: 18 }); t.g.scale.setScalar(0.74); t.g.position.y = 1.6; p.g.position.y = 1.65; p.abrir(0.62); g.add(p.g, t.g); return () => enfocar([0.4, 4, 13], [0.6, 1.6, 0], { nitida: 5 }); });
vista('arroz', (g) => { g.add(K.crearMesa()); const a = M.crearOllaArroz(), v = crearVapor(9, 0.2, { ancho: 2.6, desde: 2.2 }); a.tapa.position.set(2.7, 0.55, 1.2); a.tapa.rotation.z = 0; v.poner(1); g.add(a.g, v.g); return () => enfocar([0.3, 6.4, 12.5], [0.3, 1.2, 0], { nitida: 5 }); });
vista('telefono', (g) => { mesa(g); const a = M.crearTelefono(); a.encender(1); a.g.position.z = -0.4; g.add(a.g); return (t) => { a.llamar(t); enfocar([0.3, 9.6, 9.6], [0, 0, -0.4], { nitida: 6 }); }; });
vista('aguada', (g) => { g.add(K.crearMesa(), K.crearPlato('#e9e6df', 3.1)); const a = M.crearAguada(), t = P.crearTrozo({ semilla: 3 }); t.estado.poner('dorado', 'blando', 0.9).glasear(1.6).escurrir(1.1); t.g.position.y = 0.48; t.g.scale.set(1.08, 0.8, 1.08); a.g.position.y = 0.06; a.poner(1, 1); g.add(a.g, t.g); return () => enfocar([0.4, 6.2, 9], [0, 0.4, 0], { frio: 1, nitida: 4 }); });
const sarten = (g, giro = -0.75) => { mesa(g); const s = Q.crearSarten(); s.rotation.y = giro; g.add(s); return s; };
vista('sarten', (g) => { sarten(g); const a = Q.crearPelicula(); a.poner(1); g.add(a.m); return () => enfocar([0.4, 7.4, 16.5], [0.3, 0.6, 0.3], { nitida: 6 }); });
vista('ajo', (g) => { sarten(g); const a = Q.crearPelicula(), x = Q.crearAjoJengibre(); a.poner(1); x.poner(1, { dora: 0.05 }); g.add(a.m, x.g); return () => enfocar([0.2, 5.2, 7.2], [0, 0.2, 0.1], { nitida: 4 }); });
vista('ajo_dorado', (g) => { sarten(g); const a = Q.crearPelicula(), x = Q.crearAjoJengibre(); a.poner(1); x.poner(1, { dora: 0.8 }); g.add(a.m, x.g); return () => enfocar([0.2, 5.2, 7.2], [0, 0.2, 0.1], { nitida: 4 }); });
vista('chile', (g) => { sarten(g); const a = Q.crearPelicula(), x = Q.crearAjoJengibre(), h = Q.crearChile(); a.poner(1); x.poner(1, { dora: 0.8 }); h.poner(9, {}); g.add(a.m, x.g, h.g); return () => enfocar([0.2, 6.6, 9.6], [0, 0.2, 0.1], { nitida: 4 }); });
vista('salsa_liquida', (g) => { sarten(g); const s = Q.crearSalsaSarten(), x = Q.crearAjoJengibre(), b = U.crearBurbujas(170); x.poner(1, { dora: 0.8 }); s.poner(1, { hervor: 1 }); b.g.position.y = 0.42; b.poner(1, [[0.3, 0.4, 0.5], [-0.7, -0.4, 0.6], [0.8, -0.7, 0.4], [-0.5, 1, 0.4]], 1); g.add(s.m, x.g, b.g); return () => enfocar([0.2, 6.4, 10.6], [0, 0.4, 0.1], { nitida: 4 }); });
vista('salsa_espesa', (g) => { sarten(g); const s = Q.crearSalsaSarten(), c = U.crearCuchara('#d9660c', { op: 0.95 }), h = S.crearCinta(0.12); s.poner(1, { espesa: 1, hervor: 0.12, giro: 5.4, surco: 1, monton: [0, 0.55, 1] }); c.g.position.set(0, 2.7, 0.1); c.g.rotation.x = 0.9; h.m.position.set(0, 0, 0.55); h.poner(1, 2.55, 0.58); g.add(s.m, c.g, h.m); return () => enfocar([0.2, 5.4, 10.6], [0, 1.0, 0.1], { nitida: 4 }); });
vista('estallido', (g) => { mesa(g); const c = P.crearCorte({ semilla: 3, estado: 'palido', pan: P.PAN_PALIDO, rug: P.RUG_HEROE }), h = D.crearGotasHumedad(c.borde, matHumedad, 46), e = D.crearEstallido(h); c.g.position.y = 0.85; c.g.rotation.y = -1.4; c.mitades[1].visible = false; c.mitades[0].add(h.m, e.g); g.add(c.g); h.poner(1, { llega: 1, sale: 0.5 }); e.poner(1, 0.5); return () => enfocar([0.2, 2.6, 8.6], [0, 0.95, 0]); });
vista('verter', (g) => { sarten(g); const j = N.crearJarra(1), a = 0.95; j.tenir(N.JUGOS.claro); j.g.rotation.z = a; j.g.position.set(2.2, 2.9, 0); j.verter(a, 0.7); g.add(j.g); return (t) => { j.mover(t); enfocar([0.3, 5.2, 15], [0.3, 1.8, 0], { nitida: 5 }); }; });
const espacio = vistas.map(() => null), DUR = 1;
window.__VISTAS__ = Object.fromEntries(vistas.map((v, i) => [v.nombre, { seg: i * DUR + 0.5 }]));
export { vista, THREE, est };
crearTimeline(est.base, crearHUD({ contenedor }), [{ id: 'banco', duracion: 40, actualizar(ctx, t) {
  const i = Math.min(vistas.length - 1, Math.floor(t / DUR)); if (!espacio[i]) { const e = crearEspacio(); espacio[i] = { e, fn: vistas[i].crear(e.g) }; } espacio[i].e.activar(); espacio[i].fn(t);
} }], { fpsPorDefecto: 30, postproceso: 'ninguno' });
