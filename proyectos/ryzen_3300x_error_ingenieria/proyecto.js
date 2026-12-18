// Orquestador del short Papel 2D Cinético "El procesador que AMD casi no debió fabricar" (v3, 24 beats).
// Motor: @libreria/papel2d/index.js + Timeline determinista VIDEOCODE (sin Date.now / performance.now / Math.random).
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { precargarFuentes, obtenerPapel, PALETAS_ESTUDIO } from '@libreria/papel2d/index.js';
import manifiesto from './proyecto.json';
import { crearEstadoEscena } from './utileria/estadoEscena.js';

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
import { beat21 } from './beats/beat_21.js';
import { beat22 } from './beats/beat_22.js';
import { beat23 } from './beats/beat_23.js';
import { beat24 } from './beats/beat_24.js';

const contenedor = document.getElementById('app');

async function iniciarProyecto() {
  if (!contenedor) throw new Error('Falta el contenedor #app.');
  await precargarFuentes('/libreria/fuentes');

  const base = crearEscenaBase({
    contenedor,
    colorFondo: 0xcdbeff,
    frustumAltura: 8.4,
    grosorContorno: 1.3,
  });

  const hud = crearHUD({ contenedor });
  base.configurarEntorno({ mostrarCesped: false, fondoHex: 0xcdbeff });

  const estado = crearEstadoEscena();

  const beatsBrutos = [
    beat01, beat02, beat03, beat04, beat05, beat06,
    beat07, beat08, beat09, beat10, beat11, beat12,
    beat13, beat14, beat15, beat16, beat17, beat18,
    beat19, beat20, beat21, beat22, beat23, beat24,
  ];

  const beats = beatsBrutos.map((b, idx) =>
    idx === 0
      ? {
          ...b,
          preparar(ctx) {
            ctx.objetos.estado = estado;
            obtenerPapel(ctx, { paleta: PALETAS_ESTUDIO.pastel_turno });
            if (b.preparar) b.preparar(ctx);
          },
        }
      : b
  );

  const beatsSincronizados = sincronizarBeatsConProyecto(beats, manifiesto);

  const lineaTiempo = crearTimeline(base, hud, beatsSincronizados, {
    idProyecto: manifiesto.id,
    fpsPorDefecto: manifiesto.fps || 30,
  });

  lineaTiempo.ctx.objetos.estado = estado;
  obtenerPapel(lineaTiempo.ctx, { paleta: PALETAS_ESTUDIO.pastel_turno });

  window.__VIDEOCODE_CTX__ = lineaTiempo.ctx;
  window.__VIDEOCODE_TIMELINE__ = lineaTiempo;
  window.__VIDEOCODE_LISTO__ = true;
}

iniciarProyecto().catch((err) => {
  console.error('[ryzen_3300x] Error al iniciar proyecto:', err);
});
