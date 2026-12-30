// Une los 14 beats. Cada uno se fabrica solo al entrar por primera vez; un archivo roto no tumba a los demás, pero se avisa en la consola.
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { crearBase } from './utileria/cocina.js';
import { iniciar, relleno } from './utileria/escena.js';
import manifiesto from './proyecto.json';

const contenedor = document.getElementById('app'), base = crearBase(contenedor); iniciar(base, contenedor);
await document.fonts.load('900 52px Montserrat').catch(() => {});
const cargas = [
  import('./beats/beat_01.js'), import('./beats/beat_02.js'), import('./beats/beat_03.js'), import('./beats/beat_04.js'), import('./beats/beat_05.js'), import('./beats/beat_06.js'), import('./beats/beat_07.js'),
  import('./beats/beat_08.js'), import('./beats/beat_09.js'), import('./beats/beat_10.js'), import('./beats/beat_11.js'), import('./beats/beat_12.js'), import('./beats/beat_13.js'), import('./beats/beat_14.js'),
];
const beats = (await Promise.allSettled(cargas)).map((r, i) => { const id = `beat_${String(i + 1).padStart(2, '0')}`; if (r.status === 'fulfilled') return r.value.default; console.error(`[${id}] no cargó: ${r.reason?.message || r.reason}`); return relleno(id); });
crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto(beats, manifiesto), { fpsPorDefecto: 30, manifiesto, idProyecto: manifiesto.id });
