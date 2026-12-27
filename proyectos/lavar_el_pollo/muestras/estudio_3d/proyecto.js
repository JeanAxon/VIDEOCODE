// Muestra en Estudio 3D: el gancho en una toma. La escena vive en utileria/gancho.js para reutilizarla en el video.
import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { crearGancho } from '../../utileria/gancho.js';
import manifiesto from './proyecto.json';

const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0xf0d2a4, tipoCamara: 'perspectiva', fov: 37, grosorContorno: 0 });
const { id, duracion } = manifiesto.beats[0];
let escena = null;
const gancho = {
  id, duracion,
  preparar(ctx) {
    if (!escena) { escena = crearGancho({ renderizador: base.renderizador }); ctx.escena.add(escena.grupo); }
    base.configurarEntorno({ fondoHex: 0xf0d2a4, luzSolIntensidad: 0, luzHemiIntensidad: 0, mostrarCesped: false, niebla: null, sinContornos: true });
    ctx.escena.environment = escena.reflejos; ctx.escena.environmentIntensity = 0.55;
    base.renderizador.toneMapping = THREE.NeutralToneMapping; base.renderizador.toneMappingExposure = 1.0;
  },
  actualizar(ctx, t) {
    if (!escena) gancho.preparar(ctx);
    escena.poner(t); const foco = escena.camara(t, base.camara);
    base.configurarDesenfoqueOptico({ activo: true, autoFoco: false, distanciaFoco: foco, zonaNitida: 0.95, rangoDesenfoque: 2.6, radioMaxPx: 5, bloomIntensidad: 0.10, vinetaIntensidad: 0.22, granoIntensidad: 0 });
  },
};
crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([gancho], manifiesto), { fpsPorDefecto: 30 });
