// Muestra: un solo ejercicio en silla, con el músculo iluminado y el contador. Sin voz ni música.
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { crearManiqui } from './cuerpo.js';
import { SEGUNDOS, esfuerzo, extension } from './movimiento.js';
import manifiesto from './proyecto.json';

const contenedor = document.getElementById('app');
await Promise.all([700, 800].map((g) => document.fonts.load(`${g} 40px 'Bricolage Grotesque'`)));
const base = crearEscenaBase({ contenedor, colorFondo: 0x0b2027 });
const maniqui = crearManiqui(contenedor);
const VUELTA = 2 * Math.PI * 88;
contenedor.insertAdjacentHTML('beforeend', `<div id="rotulos">
  <div id="nombre">Extiende la pierna</div><div id="musculo">Muslo</div>
  <div id="contador"><svg viewBox="0 0 196 196"><circle cx="98" cy="98" r="88" fill="#0b2027" fill-opacity=".72" stroke="#2b525b" stroke-width="12"/>
  <circle id="aro" cx="98" cy="98" r="88" fill="none" stroke="#ff5a36" stroke-width="12" stroke-linecap="round" stroke-dasharray="${VUELTA}" transform="rotate(-90 98 98)"/></svg>
  <div id="segundos"></div><div id="unidad">SEG</div></div></div>`);
const aro = document.getElementById('aro');
const segundos = document.getElementById('segundos');

const ejercicio = {
  id: 'beat_01',
  duracion: 8,
  actualizar(_ctx, t) {
    maniqui.dibujar({ extension: extension(t), esfuerzo: esfuerzo(t), t });
    segundos.textContent = String(Math.ceil(SEGUNDOS - t - 1e-6));
    aro.setAttribute('stroke-dashoffset', String(VUELTA * (t / SEGUNDOS)));
  },
};
crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([ejercicio], manifiesto), { idProyecto: manifiesto.id, fpsPorDefecto: 30 });
