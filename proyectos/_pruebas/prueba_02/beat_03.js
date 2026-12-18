import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import {
  crearGeometriaTornillo,
  crearMaterialTornillo,
  ALTO_TORNILLO_BASE,
} from '@libreria/tornillo.js';
import { crearLluviaObjetos } from '@libreria/fx.js';
import { ALTO_VIGA, X_ORIFICIO } from './beat_01.js';

export const beat03 = {
  id: 'beat_03',
  duracion: 3.0,

  preparar(ctx) {
    const geoTornilloLluvia = crearGeometriaTornillo({ escala: 0.72, segmentos: 10 });
    const matTornilloLluvia = crearMaterialTornillo(0x7c8691);

    // Lluvia determinista de 60 tornillos acostándose en el césped y respetando el obstáculo de la viga
    const lluvia = crearLluviaObjetos(geoTornilloLluvia, matTornilloLluvia, {
      cantidad: 60,
      tInicio: 6.05,
      ventanaAparicion: 1.45,
      alturaMin: 1.85,
      alturaMax: 2.65,
      radioX: 2.9,
      radioZ: 2.9,
      obstaculos: [
        {
          minX: -2.22,
          maxX: 2.22,
          minZ: -0.31,
          maxZ: 0.31,
          altura: ALTO_VIGA,
        },
      ],
      gravedad: 18.5,
      restitucion: 0.36,
      alturaSuelo: 0.11,
      escalaBase: 0.95,
      semilla: 909,
    });

    ctx.escena.add(lluvia.malla);
    ctx.objetos.lluviaTornillos = lluvia.malla;
    ctx.registrarFX(lluvia);
  },

  actualizar(ctx, tLocal) {
    const { viga, tornilloHeroe } = ctx.objetos;

    // Viga y tornillo héroe ya instalados en reposo
    viga.visible = true;
    viga.position.set(0, ALTO_VIGA / 2, 0);
    viga.rotation.set(0, 0, 0);

    if (tornilloHeroe) {
      const yEncajado = ALTO_VIGA - ALTO_TORNILLO_BASE * 1.05 * 0.34;
      tornilloHeroe.visible = true;
      tornilloHeroe.position.set(X_ORIFICIO, yEncajado, 0);
      tornilloHeroe.rotation.set(0, Math.PI * 11.5, 0);
    }

    // Regreso suave al plano general centro-bajo para ver los 60 tornillos caer y rebotar
    const pAlejar = progresoTramo(tLocal, 0.0, 0.95, easing.easeInOutCubic);
    const pGiro = progresoTramo(tLocal, 0.0, 3.0, easing.easeOutCubic);
    const angulo = mezclar(THREE.MathUtils.degToRad(52), THREE.MathUtils.degToRad(34), pGiro);
    const radio = 11.5;

    const objX = mezclar(X_ORIFICIO - 0.15, 0, pAlejar);
    const objY = mezclar(ALTO_VIGA + 0.35, 1.55, pAlejar);

    ctx.camaraRig.posicion.set(
      objX + Math.sin(angulo) * radio,
      mezclar(7.6, 9.5, pAlejar),
      Math.cos(angulo) * radio
    );
    ctx.camaraRig.objetivo.set(objX, objY, 0);
    ctx.camaraRig.zoom = mezclar(2.25, 0.96, pAlejar);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.9);

    // Titular rojo golpe seco ("pop")
    ctx.hud.mostrarTitularPop('LISTO PARA PRODUCIR', 'rojo', tLocal - 0.12, 0.12);
  },
};
