// BANCO COMPLETO DE PIEZAS: expone todas las vistas de `utileria/banco.js` vía `window.__VISTAS__`.
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { prepararBase } from '../utileria/montaje.js';
import { VISTAS } from '../utileria/banco.js';
import { beatBanco } from '../utileria/banco_beats.js';
import manifiesto from '../proyecto.json';

const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0x0c121b, tipoCamara: 'perspectiva', fov: 34, grosorContorno: 0 });
prepararBase(base);

const ids = Object.keys(ANCLAS);
const reparto = Object.fromEntries(ids.map((id) => [id, []]));
window.__VISTAS__ = {};
Object.keys(VISTAS).forEach((n, i) => {
  const id = ids[Math.floor(i / 5)];
  reparto[id].push(n);
  window.__VISTAS__[n] = { beat: id, seg: 0.5 + (i % 5) };
});

crearTimeline(
  base,
  crearHUD({ contenedor }),
  sincronizarBeatsConProyecto(ids.map((id) => beatBanco(id, reparto[id])), manifiesto),
  { fpsPorDefecto: 30 }
);
