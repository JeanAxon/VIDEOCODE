// Prueba en imágenes fijas (beats 03 y 14). Cada cuadro dura 1 s: foto_0 es el inicio, foto_1 a 3 son 03-A, B y C, y foto_4 a 6 son 14-A, B y C.
import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { prepararBase, armarBeat } from '../utileria/montaje.js';
import { cargarLetra } from '../utileria/rotulos.js';
import { crearMundo, planos } from '../utileria/mundo.js';
import manifiesto from './proyecto.json';

await cargarLetra();
const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0x15181e, tipoCamara: 'perspectiva', fov: 34, grosorContorno: 0 });
prepararBase(base);
const mundo = crearMundo(base); window.__E__ = mundo; const P = planos(mundo);
const AZUL = { color: '#ffffff', fondo: '#1f3f73' }; const ROJO = { color: '#ffffff', fondo: '#b3261e' }; const AMARILLO = { color: '#23180a', fondo: '#ffc83d' };
const foto = (n, montar, ambiente, rotulos = []) => armarBeat({ id: `foto_${n}`, foto: 1, ambiente, rotulos: rotulos.map((r) => ({ de: 0, y: 150, px: 62, ...r })), construir: (ctx, { grupo }) => { const suelto = new THREE.Group(); grupo.add(suelto); return { suelto, marcas: mundo.marcas }; }, planos: [{ tipo: 'PM', en: 0, montar: (e, camara, t) => { e.suelto.add(mundo.grupo); montar(camara, t); } }] });
crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([
  foto(0, P.inicio, 0.34, [{ texto: 'TU HIJO LLORA|AL TELÉFONO', y: 128, ...AZUL }]),
  foto(1, P.otroLado, 0.20),
  foto(2, P.seTeje, 0.20, [{ texto: 'SU VOZ', ...AMARILLO }]),
  foto(3, P.delVideo, 0.20),
  foto(4, P.nocheSola, 0.06, [{ texto: 'SI TE AMENAZAN', ...ROJO }]),
  foto(5, P.rendija, 0.05, [{ texto: 'SI TE AMENAZAN', ...ROJO }]),
  foto(6, P.dosTelefonos, 0.07, [{ texto: 'AVISA A|LA POLICÍA', y: 128, ...AZUL }]),
], manifiesto), { fpsPorDefecto: 30 });
