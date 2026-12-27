// Banco: cada archivo de banco/vistas/*.js exporta { vista: { crear(m) -> (t) => {}, pos, mira, fov, radio, desde, escenario } }.
// escenario: 'pared' (piso + pared, por defecto) | 'mesa' (tablero en y = 0) | 'casa' (la casa real) | 'nada'. Una vista rota no apaga las demás.
import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { precargarFuentes } from '@libreria/laboratorio2d/index.js';
import { preparar, pedirCasa, camaraEn } from '../utileria/montaje.js';
import { MAT, cajaR, pieza, grupo } from '../utileria/materiales.js';
import { SITIOS } from '../utileria/casa.js';
import manifiesto from '../proyecto.json';

const contenedor = document.getElementById('app'); await precargarFuentes();
const base = crearEscenaBase({ contenedor, colorFondo: 0x3a5688, tipoCamara: 'perspectiva', fov: 37, grosorContorno: 0 });
const m = preparar(base, contenedor); const vistas = [];
for (const [ruta, cargar] of Object.entries(import.meta.glob('./vistas/*.js')).sort(([a], [b]) => (a < b ? -1 : 1))) {
  try { for (const [nombre, x] of Object.entries((await cargar()).default)) vistas.push({ nombre, ...x }); } catch (e) { console.error(`[banco] ${ruta}: ${e.stack || e}`); }
}
const fondos = {
  pared: () => { const g = grupo(pieza(new THREE.BoxGeometry(8, 5, 0.1), MAT.pared, 0, 2.5, -0.05), cajaR(8, 0.09, 0.014, MAT.claro, 0, 0.045, 0.007, 0.004)); for (let i = 0; i < 24; i += 1) g.add(cajaR(8, 0.03, 0.137, i % 2 ? MAT.madera : MAT.maderaClara, 0, -0.015, 0.07 + i * 0.14, 0.003)); return g; },
  mesa: () => grupo(cajaR(1.6, 0.03, 1.0, MAT.maderaClara, 0, -0.015, 0, 0.008), pieza(new THREE.PlaneGeometry(8, 5), MAT.pared, 0, 1, -1.2)),
  nada: () => grupo(), casa: () => { pedirCasa(m); return grupo(); },
};
const hechosFondo = {}; const listo = new Map();
window.__VISTAS__ = Object.fromEntries(vistas.map((x, i) => [x.nombre, { beat: 'banco', seg: i + (x.en ?? 0.5) }]));
const banco = { id: 'banco', duracion: Math.max(1, vistas.length), actualizar(ctx, t) {
  const i = Math.min(vistas.length - 1, Math.floor(t + 1e-6)); const x = vistas[i]; if (!x) return; const e = x.escenario || 'pared';
  if (!hechosFondo[e]) { hechosFondo[e] = fondos[e](); m.escena.add(hechosFondo[e]); }
  if (!listo.has(i)) { const g = new THREE.Group(); m.escena.add(g); listo.set(i, { g, cada: null }); listo.get(i).cada = x.crear({ ...m, grupo: g, SITIOS }); }
  for (const [k, g] of Object.entries(hechosFondo)) g.visible = k === e; if (m.casa) { m.casa.visible = e === 'casa'; if (e === 'casa') { m.casa.lampara.encender(1); for (const q of Object.values(m.casa.cuartos)) q.luz(0.45); } } for (const [k, q] of listo) q.g.visible = k === i;
  camaraEn(ctx.camara, x.pos, x.mira, x.fov || 30); m.luz.enfocar(x.foco || x.mira, x.radio || 0.4, { desde: x.desde, noche: x.noche }); listo.get(i).cada?.(x.t ?? (t - i) * 2, ctx);
} };
const { beats, ...resto } = manifiesto;
crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([banco], { ...resto, beats: [{ id: 'banco', titulo: 'Banco', duracion: banco.duracion }] }), { fpsPorDefecto: 30 });
