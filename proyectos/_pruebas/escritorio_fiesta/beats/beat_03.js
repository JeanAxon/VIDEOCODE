import * as THREE from 'three';
import { easing, progresoTramo } from '@motor/escenaBase.js';
import { crearRodilloPintura } from '../utileria/rodillo.js';
import { restaurarEscritorioReposo } from './beat_01.js';
import { colocarTornillosFinales } from './beat_02.js';

export const CAM_BEAT03_INICIO = {
  posicion: new THREE.Vector3(7.2, 8.0, 7.8),
  objetivo: new THREE.Vector3(-0.2, 1.55, 0),
  zoom: 1.2,
};

export const CAM_BEAT03_FIN = {
  posicion: new THREE.Vector3(8.0, 7.6, 7.6),
  objetivo: new THREE.Vector3(0.25, 1.55, 0),
  zoom: 1.18,
};

export const beat03 = {
  id: 'beat_03',
  duracion: 4.0,

  preparar(ctx) {
    const rodillo = crearRodilloPintura({ colorPintura: 0x1e4d5c });
    rodillo.grupo.visible = false;
    ctx.escena.add(rodillo.grupo);
    ctx.objetos.rodillo = rodillo;

    // Calcular bounds del tablero para sincronizar rodillo y pintado
    const { escritorio } = ctx.objetos;
    const caja = new THREE.Box3().setFromObject(escritorio.partes.tablero);
    ctx.objetos.tableroBounds = {
      minX: caja.min.x,
      maxX: caja.max.x,
      minZ: caja.min.z,
      maxZ: caja.max.z,
      y: escritorio.alturaSuperficie,
      alturaSuperficie: escritorio.alturaSuperficie,
      largo: caja.max.x - caja.min.x,
      ancho: caja.max.z - caja.min.z,
    };
  },

  actualizar(ctx, tLocal) {
    ctx.configurarEntorno({ preset: 'estudio_claro', mostrarCesped: false });
    const { oficina, escritorio, rodillo, tableroBounds, bolaDisco, personaje } = ctx.objetos;

    oficina.cambiarModoFiesta(false);
    restaurarEscritorioReposo(ctx);
    colocarTornillosFinales(ctx);

    if (bolaDisco) bolaDisco.grupo.visible = false;
    if (personaje) personaje.grupo.visible = false;

    // 1. Cámara 3/4 superior limpia siguiendo el recorrido del rodillo
    const fCam = progresoTramo(tLocal, 0.0, 4.0, easing.easeInOutCubic);
    ctx.camaraRig.interpolar(CAM_BEAT03_INICIO, CAM_BEAT03_FIN, fCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.45);
    ctx.camaraRig.aplicar();

    // 2. Progreso sincronizado de pintado y barrido del rodillo (0.40 s -> 3.35 s)
    const progresoPintado = progresoTramo(tLocal, 0.4, 3.35, easing.easeInOutCubic);
    escritorio.actualizarPintado(progresoPintado);

    // 3. Aparición, barrido y salida del rodillo
    const fEntrada = progresoTramo(tLocal, 0.1, 0.4, easing.easeOutBack);
    const fSalida = progresoTramo(tLocal, 3.45, 3.85, easing.easeOutCubic);
    const escalaRodillo = Math.max(0.001, fEntrada * (1 - fSalida));

    rodillo.grupo.visible = tLocal >= 0.08 && fSalida < 0.99;
    rodillo.actualizarBarrido(progresoPintado, tableroBounds);
    rodillo.grupo.scale.set(escalaRodillo, escalaRodillo, escalaRodillo);

    // 4. Titular negro superior
    ctx.hud.mostrarTitularPop('UNA CAPA DE PINTURA', 'negro', tLocal, 0.14);
  },
};
