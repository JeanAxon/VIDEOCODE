// Demo de gráficos 2D: recorre venn, embudo, cascada, pendiente y línea de tiempo (@libreria/papel2d/graficos2d.js).
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { precargarFuentes } from '@libreria/papel2d/index.js';
import manifiesto from './proyecto.json';
import { beat01 } from './beats/beat_01.js';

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

  const beats = [beat01];
  const beatsSincronizados = sincronizarBeatsConProyecto(beats, manifiesto);
  const lineaTiempo = crearTimeline(base, hud, beatsSincronizados, {
    idProyecto: manifiesto.id,
    fpsPorDefecto: manifiesto.fps || 30,
  });
  window.__VIDEOCODE_CTX__ = lineaTiempo.ctx;
}

iniciarProyecto().catch((err) => {
  console.error('[demo_graficos2d] Error al iniciar:', err);
  window.__VIDEOCODE_ERROR_INICIO__ = String(err && err.message ? err.message : err);
});
