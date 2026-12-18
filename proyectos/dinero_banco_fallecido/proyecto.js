// Orquestador del short "¿Qué pasa con tu dinero del banco cuando mueres?".
// Dirección de arte v2.1 — concepto TURNO (neo-brutalismo en papel recortado, paleta v2.1).
// SIN cambiar guion.json ni audio; todo determinista (sin Date.now / performance.now / Math.random).
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import manifiesto from './proyecto.json';
import guion from './guion.json';

import { precargarLogos, crearTarjetaCuenta } from './utileria/tarjetaCuenta.js';
import { hexNum, V2 } from './utileria/estudioV2.js';
import { crearEtiquetasGuion } from './utileria/etiquetasGuion.js';
import { precargarLogosDOM, ocultarPapel } from './utileria/papel2d.js';
import { precargarFuentes } from './utileria/texto2d.js';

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
import { beat25 } from './beats/beat_25.js';
import { beat26 } from './beats/beat_26.js';
import { beat27 } from './beats/beat_27.js';

const contenedor = document.getElementById('app');

async function iniciarProyecto() {
  if (!contenedor) throw new Error('Falta el contenedor #app.');

  const logos = await precargarLogos();
  await precargarLogosDOM();
  await precargarFuentes();

  const base = crearEscenaBase({
    contenedor,
    colorFondo: hexNum(V2.durazno),
    frustumAltura: 8.4,
    grosorContorno: 1.3,
  });

  const hud = crearHUD({ contenedor });
  base.configurarEntorno({ mostrarCesped: false, fondoHex: hexNum(V2.durazno) });

  // Tarjeta de cuenta (única pieza en colores de marca Pichincha); oculta por defecto.
  const tarjeta = crearTarjetaCuenta({ logos });
  tarjeta.grupo.visible = false;
  base.escena.add(tarjeta.grupo);

  const beatsBrutos = [
    beat01, beat02, beat03, beat04, beat05, beat06, beat07, beat08, beat09,
    beat10, beat11, beat12, beat13, beat14, beat15, beat16, beat17, beat18,
    beat19, beat20, beat21, beat22, beat23, beat24, beat25, beat26, beat27,
  ];

  // Etiquetas del guion (todas ocultas; `etiquetas.grupo` siempre existe).
  const etiquetas = crearEtiquetasGuion();
  base.escena.add(etiquetas.grupo);

  // Objetos compartidos + titulares de guion (titularSugerido, sin tocar `texto`).
  const beats = beatsBrutos.map((beat, indice) =>
    indice === 0
      ? {
          ...beat,
          preparar(ctx) {
            ctx.objetos.tarjeta = tarjeta;
            ctx.objetos.logos = logos;
            ctx.objetos.etiquetas = etiquetas;
            ctx.objetos.titulares = (guion.beats || []).map((b) => b.titularSugerido || '');
            if (beat.preparar) beat.preparar(ctx);
          },
        }
      : beat
  );

  // Los beats con capa 2D (papel2d: true) controlan la capa; el resto la oculta para mostrar el 3D.
  const beatsEnvueltos = beats.map((beat) =>
    beat.papel2d
      ? beat
      : {
          ...beat,
          actualizar(ctx, tLocal, progreso) {
            ocultarPapel(ctx);
            return beat.actualizar.call(this, ctx, tLocal, progreso);
          },
        }
  );

  const beatsSincronizados = sincronizarBeatsConProyecto(beatsEnvueltos, manifiesto);

  const lineaTiempo = crearTimeline(base, hud, beatsSincronizados, {
    idProyecto: manifiesto.id,
    fpsPorDefecto: manifiesto.fps || 30,
  });

  // Por si el primer beat no ha corrido aún.
  lineaTiempo.ctx.objetos.tarjeta = tarjeta;
  lineaTiempo.ctx.objetos.logos = logos;
  lineaTiempo.ctx.objetos.etiquetas = etiquetas;
  lineaTiempo.ctx.objetos.titulares = (guion.beats || []).map((b) => b.titularSugerido || '');

  window.__VIDEOCODE_CTX__ = lineaTiempo.ctx;
}

iniciarProyecto().catch((err) => {
  // No romper el render por un fallo de arranque; exponer el error.
  console.error('[dinero_banco_fallecido] error de inicio', err);
  window.__VIDEOCODE_ERROR_INICIO__ = String(err && err.message ? err.message : err);
});

