// Piloto de 10 s: Papel 2D Cinético de estudio con @libreria/papel2d.
// Objetivo: probar el contrato de riqueza (4 capas, Fase C viva, variedad entre beats).
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { precargarFuentes } from '@libreria/papel2d/index.js';
import manifiesto from './proyecto.json';
import { beat01 } from './beats/beat_01.js';
import { beat02 } from './beats/beat_02.js';
import { beat03 } from './beats/beat_03.js';

const contenedor = document.getElementById('app');

async function iniciarProyecto() {
  if (!contenedor) throw new Error('Falta el contenedor #app.');
  await precargarFuentes();

  const base = crearEscenaBase({
    contenedor,
    colorFondo: 0xfbf6ee,
    frustumAltura: 8.4,
    grosorContorno: 1.2,
  });
  const hud = crearHUD({ contenedor });
  base.configurarEntorno({ mostrarCesped: false, fondoHex: 0xfbf6ee });

  const beats = [beat01, beat02, beat03];
  const beatsSincronizados = sincronizarBeatsConProyecto(beats, manifiesto);
  const lineaTiempo = crearTimeline(base, hud, beatsSincronizados, {
    idProyecto: manifiesto.id,
    fpsPorDefecto: manifiesto.fps || 30,
  });
  window.__VIDEOCODE_CTX__ = lineaTiempo.ctx;
}

iniciarProyecto().catch((err) => {
  console.error('[piloto_10s] Error al iniciar:', err);
  window.__VIDEOCODE_ERROR_INICIO__ = String(err && err.message ? err.message : err);
});
