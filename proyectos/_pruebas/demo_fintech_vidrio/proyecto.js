import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { montarPanelOpticaEnVivo } from '@motor/revisor.js';
import { precargarFuentes } from '@libreria/papel2d/index.js';
import manifiesto from './proyecto.json';

import { beat01 } from './beats/beat_01.js';
import { beat02 } from './beats/beat_02.js';
import { beat03 } from './beats/beat_03.js';

const contenedor = document.getElementById('app');

async function iniciarDemo() {
  if (!contenedor) throw new Error('Falta el contenedor #app.');

  try {
    await precargarFuentes('/libreria/fuentes');
  } catch {
    // Respaldo silencioso si alguna fuente opcional no está disponible.
  }

  const base = crearEscenaBase({
    contenedor,
    colorFondo: 0x071022,
    tipoCamara: 'perspectiva',
    fov: 38,
    grosorContorno: 0,
  });

  const hud = crearHUD({ contenedor });
  base.configurarEntorno({ preset: 'estudio_fintech', mostrarCesped: false });

  // Panel de calibración óptica en vivo (solo activo con ?controles=1 en navegador)
  montarPanelOpticaEnVivo(base);

  const beats = [beat01, beat02, beat03];
  window.__DEMO_OCULTAR_TODOS__ = (idActivo) => {
    for (const b of beats) {
      if (b.id !== idActivo) b.salir?.();
    }
  };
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
