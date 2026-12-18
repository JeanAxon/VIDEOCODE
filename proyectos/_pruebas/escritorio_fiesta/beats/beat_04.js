import * as THREE from 'three';
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { crearBolaDisco } from '@libreria/bolaDisco.js';
import { restaurarEscritorioReposo } from './beat_01.js';
import { colocarTornillosFinales } from './beat_02.js';
import { CAM_BEAT03_FIN } from './beat_03.js';

export const BOLA_DISCO_Y_FINAL = 3.95;

export const CAM_BEAT04_FIN = {
  posicion: new THREE.Vector3(9.0, 6.2, 9.4),
  objetivo: new THREE.Vector3(0, 1.85, 0),
  zoom: 1.04,
};

export const beat04 = {
  id: 'beat_04',
  duracion: 4.0,

  preparar(ctx) {
    const bolaDisco = crearBolaDisco({
      radio: 0.42,
      cantidadReflejos: 65,
      semilla: 808,
    });
    bolaDisco.grupo.visible = false;
    bolaDisco.grupo.position.set(0, BOLA_DISCO_Y_FINAL, 0);
    ctx.escena.add(bolaDisco.grupo);
    ctx.objetos.bolaDisco = bolaDisco;
  },

  actualizar(ctx, tLocal) {
    ctx.configurarEntorno({ preset: 'estudio_claro', mostrarCesped: false });
    const { oficina, escritorio, rodillo, bolaDisco, personaje } = ctx.objetos;

    oficina.cambiarModoFiesta(false);
    restaurarEscritorioReposo(ctx);
    colocarTornillosFinales(ctx);
    escritorio.actualizarPintado(1);

    if (rodillo) rodillo.grupo.visible = false;
    if (personaje) personaje.grupo.visible = false;

    // 1. La cámara se abre ligeramente y sube el encuadre
    const fCam = progresoTramo(tLocal, 0.0, 1.6, easing.easeInOutCubic);
    ctx.camaraRig.interpolar(CAM_BEAT03_FIN, CAM_BEAT04_FIN, fCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.55);
    ctx.camaraRig.aplicar();

    // 2. Baja la bola disco desde arriba con rebote elástico
    const fBajada = progresoTramo(tLocal, 0.35, 1.75, easing.easeOutBack);
    const reboteSutil =
      tLocal > 1.75
        ? Math.sin((tLocal - 1.75) * 7.5) * Math.exp(-(tLocal - 1.75) * 2.8) * 0.08
        : 0;
    const yActual = mezclar(7.6, BOLA_DISCO_Y_FINAL, fBajada) + reboteSutil;

    bolaDisco.grupo.visible = tLocal >= 0.25;
    bolaDisco.grupo.position.set(0, yActual, 0);
    bolaDisco.actualizar(ctx.tGlobal, 0);

    // 3. Etiqueta 3D blanca "BOLA DISCO"
    const opEtiqueta = progresoTramo(tLocal, 1.85, 2.2, easing.easeOutCubic);
    if (opEtiqueta > 0.01) {
      const anclajeBola = new THREE.Vector3(0.38, yActual, 0);
      ctx.hud.etiqueta3D(anclajeBola, 'BOLA DISCO', ctx.camara, {
        desfaseX: 115,
        desfaseY: -45,
        opacidad: opEtiqueta,
      });
    }

    // 4. Titular negro superior
    ctx.hud.mostrarTitularPop('FALTA UN DETALLE', 'negro', tLocal, 0.14);
  },
};
