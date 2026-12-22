import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { precargarFuentes } from '@libreria/papel2d/index.js';
import manifiesto from './proyecto.json';

import { beat01 } from './beats/beat_01.js';
import { beat02 } from './beats/beat_02.js';
import { beat03 } from './beats/beat_03.js';
import { beat04 } from './beats/beat_04.js';
import { beat05 } from './beats/beat_05.js';
import { beat06 } from './beats/beat_06.js';

const contenedor = document.getElementById('app');

async function iniciarDemo() {
  if (!contenedor) throw new Error('Falta el contenedor #app.');

  try {
    await precargarFuentes('/libreria/fuentes');
  } catch {
    // Respaldo silencioso si alguna fuente opcional no está presente.
  }

  const base = crearEscenaBase({
    contenedor,
    colorFondo: 0xfbf6ee,
    frustumAltura: 9.2,
    grosorContorno: 1.4,
  });

  const hud = crearHUD({ contenedor });
  base.configurarEntorno({ preset: 'maqueta_diorama', mostrarCesped: false });

  const beats = [beat01, beat02, beat03, beat04, beat05, beat06];
  const beatsSincronizados = sincronizarBeatsConProyecto(beats, manifiesto);

  const lineaTiempo = crearTimeline(base, hud, beatsSincronizados, {
    idProyecto: manifiesto.id,
    fpsPorDefecto: manifiesto.fps || 30,
    manifiesto,
    cargarTiemposAudio: false,
  });

  window.__VIDEOCODE_BASE__ = base;
  window.__VIDEOCODE_CTX__ = lineaTiempo.ctx;
}

iniciarDemo();
