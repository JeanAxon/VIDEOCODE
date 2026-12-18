import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import manifiesto from './proyecto.json';
import { beat01 } from './beats/beat_01.js';
import { beat02 } from './beats/beat_02.js';
import { beat03 } from './beats/beat_03.js';
import { beat04 } from './beats/beat_04.js';
import { beat05 } from './beats/beat_05.js';
import { beat06 } from './beats/beat_06.js';
import { beat07 } from './beats/beat_07.js';
import { beat08 } from './beats/beat_08.js';
import { beat09 } from './beats/beat_09.js';
import { beat10 } from './beats/beat_10.js';
import { beat11 } from './beats/beat_11.js';
import { beat12 } from './beats/beat_12.js';
import { beat13 } from './beats/beat_13.js';
import { beat14 } from './beats/beat_14.js';
import { beat15 } from './beats/beat_15.js';
import { beat16 } from './beats/beat_16.js';
import { beat17 } from './beats/beat_17.js';
import { beat18 } from './beats/beat_18.js';
import { beat19 } from './beats/beat_19.js';
import { beat20 } from './beats/beat_20.js';

const contenedor = document.getElementById('app');

// 1. Escena base cel-shaded 720x1280 (fábrica industrial, sin césped por defecto en beats)
const base = crearEscenaBase({
  contenedor,
  frustumAltura: 10.5,
  grosorContorno: 1.45,
});

// 2. HUD superior + etiquetas 3D
const hud = crearHUD({ contenedor });

// 3. Hook de visibilidad por beat. Se invoca al inicio de cada actualización
//    (también desde window.irAFrame en los workers de render) y de nuevo al
//    final en los beats 01–14, de modo que es matemáticamente imposible que la
//    chica aparezca antes del beat 15, que es el bug principal.
//    En beats 15–20 solo fija el estado base: cada beat aplica después su
//    animación (p. ej. el swap invisible del beat 18 en tLocal = 3.0 s).
function aplicarVisibilidadPorBeat(ctx, idBeat) {
  const chica = ctx.objetos.chica;
  const personaje = ctx.objetos.personaje;
  const bola = ctx.objetos.bola;

  const numero = Number.parseInt(String(idBeat).replace(/^\D+/, ''), 10);
  if (!Number.isFinite(numero)) return;

  if (numero >= 1 && numero <= 14) {
    if (chica) chica.grupo.visible = false;
    if (personaje) personaje.grupo.visible = false;
    if (bola) bola.grupo.visible = false;
  } else if (numero >= 15 && numero <= 18) {
    if (personaje) personaje.grupo.visible = false;
  } else if (numero === 19 || numero === 20) {
    if (chica) chica.grupo.visible = false;
    if (personaje) personaje.grupo.visible = true;
  }
}

// 4. Envoltorio que inyecta el hook al inicio de TODOS los actualizar.
//    Cubre el bucle normal y los workers porque window.irAFrame llama a este
//    mismo callback antes de renderizar cada frame.
const beats = [
  beat01, beat02, beat03, beat04, beat05,
  beat06, beat07, beat08, beat09, beat10,
  beat11, beat12, beat13, beat14, beat15,
  beat16, beat17, beat18, beat19, beat20,
];

const beatsConHook = beats.map((beat) => ({
  ...beat,
  actualizar(ctx, tLocal, progreso) {
    aplicarVisibilidadPorBeat(ctx, beat.id);
    const resultado = beat.actualizar(ctx, tLocal, progreso);
    // Doble barrera en 01–14: aunque un beat intente mostrarla, se oculta.
    const numero = Number.parseInt(String(beat.id).replace(/^\D+/, ''), 10);
    if (numero >= 1 && numero <= 14) aplicarVisibilidadPorBeat(ctx, beat.id);
    return resultado;
  },
}));

const beatsSincronizados = sincronizarBeatsConProyecto(beatsConHook, manifiesto);

const lineaTiempo = crearTimeline(base, hud, beatsSincronizados, {
  fpsPorDefecto: manifiesto.fps || 30,
});

// Exposición de sólo lectura para QA automatizado (no altera el render).
window.__VIDEOCODE_CTX__ = lineaTiempo.ctx;
