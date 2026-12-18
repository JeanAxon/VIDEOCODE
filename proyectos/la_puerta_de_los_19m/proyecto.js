// Orquestador del short "La puerta de los 19,000 millones" (Jan Koum y WhatsApp).
// Estilo Collage Editorial + Papel 2D Cinético con precarga completa de activos gráficos.
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import manifiesto from './proyecto.json';
import guion from './guion.json';

import { hexNum, C, RUTA_REC } from './utileria/puerta.js';
import { precargarFuentesProyecto } from './utileria/fuentes.js';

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

const RECURSOS_PRECARGA = [
  'jan_koum_joven.jpg',
  'puerta_servicios_sociales.jpg',
  'plato_vacio.jpg',
  'libros_codigo.jpg',
  'jan_koum_ceo.svg',
  'brian_acton.svg',
  'mark_zuckerberg.svg',
  'iphone_2009.svg',
  'logo_whatsapp.svg',
  'logo_facebook.svg',
  'logo_twitter.svg',
  'logo_yahoo.svg',
  'logo_appstore.svg',
];

async function precargarRecursosProyecto() {
  const mapa = {};
  await Promise.all(
    RECURSOS_PRECARGA.map(
      (archivo) =>
        new Promise((res) => {
          const img = new Image();
          img.decoding = 'sync';
          img.onload = async () => {
            try { if (img.decode) await img.decode(); } catch (_) {}
            mapa[archivo] = img;
            res();
          };
          img.onerror = () => res();
          img.src = `${RUTA_REC}/${archivo}`;
        })
    )
  );
  window.__VIDEOCODE_IMAGENES_PRECARGADAS__ = mapa;
}

async function iniciarProyecto() {
  if (!contenedor) throw new Error('Falta el contenedor #app.');

  await Promise.all([precargarFuentesProyecto(), precargarRecursosProyecto()]);

  const base = crearEscenaBase({
    contenedor,
    colorFondo: hexNum(C.grisPizarra),
    frustumAltura: 8.4,
    grosorContorno: 1.3,
  });

  const hud = crearHUD({ contenedor });
  base.configurarEntorno({ mostrarCesped: false, fondoHex: hexNum(C.grisPizarra) });

  const beats = [
    beat01, beat02, beat03, beat04, beat05,
    beat06, beat07, beat08, beat09, beat10,
    beat11, beat12, beat13, beat14, beat15,
    beat16, beat17, beat18, beat19, beat20,
  ];

  const titulares = (guion.beats || []).map((b) => b.titularSugerido || '');
  const beatsConTitulares = beats.map((beat) => ({
    ...beat,
    preparar(ctx) {
      ctx.objetos.titulares = titulares;
      if (beat.preparar) beat.preparar.call(this, ctx);
    },
  }));

  const beatsSincronizados = sincronizarBeatsConProyecto(beatsConTitulares, manifiesto);

  const lineaTiempo = crearTimeline(base, hud, beatsSincronizados, {
    idProyecto: manifiesto.id,
    fpsPorDefecto: manifiesto.fps || 30,
  });

  lineaTiempo.ctx.objetos.titulares = titulares;
  window.__VIDEOCODE_CTX__ = lineaTiempo.ctx;
}

iniciarProyecto().catch((err) => {
  console.error('[la_puerta_de_los_19m] error de inicio', err);
  window.__VIDEOCODE_ERROR_INICIO__ = String(err && err.message ? err.message : err);
});
