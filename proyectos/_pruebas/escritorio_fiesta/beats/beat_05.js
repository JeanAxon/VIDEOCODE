import * as THREE from 'three';
import { easing, progresoTramo } from '@motor/escenaBase.js';
import { restaurarEscritorioReposo } from './beat_01.js';
import { colocarTornillosFinales } from './beat_02.js';
import { BOLA_DISCO_Y_FINAL, CAM_BEAT04_FIN } from './beat_04.js';

export const CAM_BEAT05_FIN = {
  posicion: new THREE.Vector3(7.8, 5.8, 9.8),
  objetivo: new THREE.Vector3(0, 1.8, 0),
  zoom: 1.08,
};

export const beat05 = {
  id: 'beat_05',
  duracion: 4.0,

  actualizar(ctx, tLocal) {
    const { oficina, escritorio, rodillo, bolaDisco, personaje } = ctx.objetos;

    restaurarEscritorioReposo(ctx);
    colocarTornillosFinales(ctx);
    escritorio.actualizarPintado(1);

    if (rodillo) rodillo.grupo.visible = false;
    if (personaje) personaje.grupo.visible = false;

    bolaDisco.grupo.visible = true;
    bolaDisco.grupo.position.set(0, BOLA_DISCO_Y_FINAL, 0);

    // Apagón súbito en tLocal = 0.4 s
    const modoFiesta = tLocal >= 0.4;
    if (!modoFiesta) {
      ctx.configurarEntorno({ preset: 'estudio_claro', mostrarCesped: false });
      oficina.cambiarModoFiesta(false);
      bolaDisco.actualizar(ctx.tGlobal, 0);
      ctx.hud.fijarTitular('FALTA UN DETALLE', 'negro', 1, 0, 1);
    } else {
      ctx.configurarEntorno({ preset: 'estudio_oscuro', mostrarCesped: false });
      oficina.cambiarModoFiesta(true);

      const intensidad = progresoTramo(tLocal, 0.4, 0.95, easing.easeOutCubic);
      bolaDisco.actualizar(ctx.tGlobal, intensidad);

      ctx.hud.mostrarTitularPop('MODO FIESTA', 'rojo', tLocal - 0.4, 0.14);
    }

    // Cámara girando suavemente para lucir los haces y reflejos en toda la oficina
    const fCam = progresoTramo(tLocal, 0.4, 4.0, easing.easeInOutCubic);
    ctx.camaraRig.interpolar(CAM_BEAT04_FIN, CAM_BEAT05_FIN, fCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.6);
    ctx.camaraRig.aplicar();
  },
};
