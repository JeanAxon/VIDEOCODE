// Orquestador del short "Minutos regalados: trabajas 8 horas y te pagan 6".
// Motor Papel 2D Cinético (@libreria/papel2d/index.js). Todo determinista.
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { precargarFuentes } from '@libreria/papel2d/index.js';
import manifiesto from './proyecto.json';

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

  const beatsBrutos = [];
  for (let i = 1; i <= manifiesto.beats.length; i++) {
    const id = `beat_${String(i).padStart(2, '0')}`;
    try {
      const mod = await import(`./beats/${id}.js`);
      beatsBrutos.push(mod[`beat${String(i).padStart(2, '0')}`]);
    } catch (e) {
      console.error(`[minutos_regalados] no se pudo cargar ${id}`, e);
    }
  }

  const beatsSincronizados = sincronizarBeatsConProyecto(beatsBrutos, manifiesto);
  const lineaTiempo = crearTimeline(base, hud, beatsSincronizados, {
    idProyecto: manifiesto.id,
    fpsPorDefecto: manifiesto.fps || 30,
  });
  window.__VIDEOCODE_CTX__ = lineaTiempo.ctx;
}

iniciarProyecto().catch((err) => {
  console.error('[minutos_regalados] error de inicio', err);
  window.__VIDEOCODE_ERROR_INICIO__ = String(err && err.message ? err.message : err);
});
