import * as THREE from 'three';
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { crearVigaMadera } from '@libreria/madera.js';
import { crearPolvoImpacto } from '@libreria/fx.js';
import {
  CAM_GENERAL,
  MEDIDAS,
  POSICIONES_PATAS,
  Y_TABLERO,
  beat01,
  colocarPatasReposo,
} from './beat_01.js';
import { beat02, colocarTravesañosReposo } from './beat_02.js';
import { beat03, CAM_DETALLE_FIN, colocarTornillosReposo } from './beat_03.js';

const Y_TABLERO_ENTRADA = 2.75;
const INICIO_BAJADA = 0.25;
const TIEMPO_CONTACTO = 0.95;
const T_GLOBAL_INICIO_BEAT04 = beat01.duracion + beat02.duracion + beat03.duracion;
const ANGULO_GIRO_RAD = (40 * Math.PI) / 180;

const RADIO_CAM = Math.hypot(CAM_GENERAL.posicion.x, CAM_GENERAL.posicion.z);
const ANGULO_BASE_CAM = Math.atan2(CAM_GENERAL.posicion.x, CAM_GENERAL.posicion.z);

export const beat04 = {
  id: 'beat_04',
  duracion: 3.2,

  preparar(ctx) {
    const tablero = crearVigaMadera({
      largo: MEDIDAS.LARGO_TABLERO,
      alto: MEDIDAS.GROSOR_TABLERO,
      profundidad: MEDIDAS.ANCHO_TABLERO,
      semilla: 405,
      nombre: 'tablero_superior',
    });
    tablero.castShadow = true;
    tablero.visible = false;
    ctx.escena.add(tablero);
    ctx.objetos.tablero = tablero;

    // Polvo en las cuatro esquinas al asentarse el tablero sobre los travesaños.
    POSICIONES_PATAS.forEach((esquina, i) => {
      const polvo = crearPolvoImpacto(
        { x: esquina.x, y: MEDIDAS.ALTO_PATA - 0.01, z: esquina.z },
        T_GLOBAL_INICIO_BEAT04 + TIEMPO_CONTACTO,
        {
          cantidad: 5,
          duracion: 0.48,
          radioDispersion: 0.36,
          alturaMaxima: 0.12,
          radioEsfera: 0.1,
          color: 0xf4f0e8,
          semilla: 714 + i,
        }
      );
      ctx.escena.add(polvo.grupo);
      ctx.registrarFX(polvo);
    });
  },

  actualizar(ctx, tLocal) {
    ctx.configurarEntorno({ preset: 'estudio_claro', mostrarCesped: false });
    ctx.hud.limpiarEtiquetas3D();
    colocarPatasReposo(ctx);
    colocarTravesañosReposo(ctx);

    // Transición al plano general isométrico seguida de giro continuo de 40°.
    if (tLocal < 0.85) {
      const fVuelta = progresoTramo(tLocal, 0, 0.85, easing.easeInOutCubic);
      ctx.camaraRig.interpolar(CAM_DETALLE_FIN, CAM_GENERAL, fVuelta);
    } else {
      const fGiro = progresoTramo(tLocal, 0.85, beat04.duracion, easing.easeInOutCubic);
      const angulo = ANGULO_BASE_CAM + fGiro * ANGULO_GIRO_RAD;
      ctx.camaraRig.posicion.set(
        RADIO_CAM * Math.sin(angulo),
        CAM_GENERAL.posicion.y,
        RADIO_CAM * Math.cos(angulo)
      );
      ctx.camaraRig.objetivo.set(
        0,
        mezclar(CAM_GENERAL.objetivo.y, 1.38, fGiro),
        0
      );
      ctx.camaraRig.zoom = mezclar(CAM_GENERAL.zoom, 1.03, fGiro);
    }
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.55);
    ctx.camaraRig.aplicar();

    const { tablero } = ctx.objetos;
    tablero.visible = tLocal >= INICIO_BAJADA;

    // Bajada limpia + rebote elástico estrictamente >= 0 para que el tablero nunca penetre los travesaños.
    const fBajada = progresoTramo(
      tLocal,
      INICIO_BAJADA,
      TIEMPO_CONTACTO,
      easing.easeOutCubic
    );
    const rebotePositivo =
      tLocal >= TIEMPO_CONTACTO && tLocal < TIEMPO_CONTACTO + 0.75
        ? Math.abs(Math.sin((tLocal - TIEMPO_CONTACTO) * 11)) *
          Math.exp(-(tLocal - TIEMPO_CONTACTO) * 5.2) *
          0.10
        : 0;

    const yActualTablero = mezclar(Y_TABLERO_ENTRADA, Y_TABLERO, fBajada) + rebotePositivo;
    tablero.position.set(0, yActualTablero, 0);
    tablero.rotation.set(0, 0, 0);

    // Oculta los tornillos en cuanto el tablero baja sobre ellos para evitar cualquier z-fighting o cruce.
    const tornillosVisibles = yActualTablero - MEDIDAS.GROSOR_TABLERO / 2 > MEDIDAS.ALTO_PATA + 0.12;
    colocarTornillosReposo(ctx, tornillosVisibles);

    ctx.hud.mostrarTitularPop('MESA TERMINADA', 'rojo', tLocal, 0.12);
  },
};
