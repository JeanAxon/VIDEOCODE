import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { crearTornillo, ALTO_TORNILLO_BASE } from '@libreria/tornillo.js';
import { ALTO_VIGA, X_ORIFICIO } from './beat_01.js';

const puntoEtiquetaTornillo = new THREE.Vector3();

export const beat02 = {
  id: 'beat_02',
  duracion: 3.0,

  preparar(ctx) {
    const tornilloHeroe = crearTornillo({
      escala: 1.05,
      color: 0x949ea8,
      nombre: 'tornillo_heroe',
    });
    tornilloHeroe.visible = false;
    ctx.escena.add(tornilloHeroe);
    ctx.objetos.tornilloHeroe = tornilloHeroe;
  },

  actualizar(ctx, tLocal) {
    const { viga, tornilloHeroe } = ctx.objetos;

    // Asegurar estado determinista de la viga en reposo
    viga.visible = true;
    viga.position.set(0, ALTO_VIGA / 2, 0);
    viga.rotation.set(0, 0, 0);

    // Zoom suave de cámara acercándose al orificio CSG
    const pZoom = progresoTramo(tLocal, 0.0, 1.1, easing.easeInOutCubic);
    const pGiro = progresoTramo(tLocal, 0.0, 3.0, easing.easeInOutCubic);
    const angulo = mezclar(THREE.MathUtils.degToRad(36), THREE.MathUtils.degToRad(52), pGiro);
    const radio = 11.2;

    const objX = mezclar(0, X_ORIFICIO - 0.15, pZoom);
    const objY = mezclar(1.45, ALTO_VIGA + 0.35, pZoom);
    const objZ = mezclar(0, 0.0, pZoom);

    ctx.camaraRig.posicion.set(
      objX + Math.sin(angulo) * radio,
      mezclar(9.2, 7.6, pZoom),
      objZ + Math.cos(angulo) * radio
    );
    ctx.camaraRig.objetivo.set(objX, objY, objZ);
    ctx.camaraRig.zoom = mezclar(1.08, 2.25, pZoom);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.55);

    // Entrada y atornillado girando dentro del orificio CSG
    // Posición final: cabeza apoyada al ras sobre la cara superior de la viga (y = ALTO_VIGA)
    const yEncajado = ALTO_VIGA - ALTO_TORNILLO_BASE * 1.05 * 0.34;
    const ySobreAgujero = ALTO_VIGA + 0.72;
    const yInicioEntrada = ALTO_VIGA + 1.85;

    tornilloHeroe.visible = true;
    let yTornillo = yInicioEntrada;
    let giroY = 0;

    if (tLocal < 0.75) {
      // Baja rápido hasta alinearse sobre el orificio
      const pBajada = progresoTramo(tLocal, 0.12, 0.75, easing.easeOutCubic);
      yTornillo = mezclar(yInicioEntrada, ySobreAgujero, pBajada);
      giroY = pBajada * Math.PI * 1.5;
    } else {
      // Se atornilla girando varias vueltas completas dentro de la madera
      const pRosca = progresoTramo(tLocal, 0.75, 2.45, easing.easeInOutCubic);
      yTornillo = mezclar(ySobreAgujero, yEncajado, pRosca);
      giroY = Math.PI * 1.5 + pRosca * Math.PI * 10;
    }

    tornilloHeroe.position.set(X_ORIFICIO, yTornillo, 0);
    tornilloHeroe.rotation.set(0, giroY, 0);

    // Corte limpio del titular para dejar protagonismo al primer plano + callout 3D
    ctx.hud.fijarTitular('', 'negro', 0, 0, 1);

    // Etiqueta 3D blanca señalando el tornillo
    const opEtiq = progresoTramo(tLocal, 0.55, 0.85, easing.easeOutCubic) *
      (1 - progresoTramo(tLocal, 2.7, 2.98, easing.easeOutCubic));

    puntoEtiquetaTornillo.set(X_ORIFICIO, yTornillo + 0.32, 0);
    ctx.hud.etiqueta3D(puntoEtiquetaTornillo, 'TORNILLO', ctx.camara, {
      desfaseX: -140,
      desfaseY: -155,
      opacidad: opEtiq,
    });
  },
};
