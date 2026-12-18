import * as THREE from 'three';
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { crearTornillo, ALTO_TORNILLO_BASE } from '@libreria/tornillo.js';
import { crearFlecha3D } from '@libreria/diagramas.js';
import {
  MEDIDAS,
  POSICIONES_PATAS,
  colocarPatasReposo,
} from './beat_01.js';
import { CAM_3_4_FIN, colocarTravesañosReposo } from './beat_02.js';

const ESCALA_TORNILLO = 0.38;
const ESQUINA = POSICIONES_PATAS[3];

// Cabeza exactamente al ras de la cara superior del travesaño (y = MEDIDAS.ALTO_PATA) sin z-fighting.
const Y_FINAL_TORNILLO = MEDIDAS.ALTO_PATA - ALTO_TORNILLO_BASE * ESCALA_TORNILLO * 0.435;
const Y_CONTACTO = MEDIDAS.ALTO_PATA + ALTO_TORNILLO_BASE * ESCALA_TORNILLO * 0.52;
const Y_ENTRADA = MEDIDAS.ALTO_PATA + 0.62;

// Dos tornillos centrados dentro de la madera (alejados de las aristas para que la rosca no asome).
export const PUNTOS_TORNILLO = Object.freeze([
  { x: ESQUINA.x - 0.055, y: Y_FINAL_TORNILLO, z: ESQUINA.z + 0.032 },
  { x: ESQUINA.x + 0.055, y: Y_FINAL_TORNILLO, z: ESQUINA.z - 0.032 },
]);

// Objetivo desplazado más arriba en Y para bajar la esquina en pantalla y dejar el 26% superior 100% despejado.
export const CAM_DETALLE = {
  posicion: new THREE.Vector3(4.35, 3.65, 4.55),
  objetivo: new THREE.Vector3(ESQUINA.x - 0.04, 1.92, ESQUINA.z - 0.04),
  zoom: 2.35,
};

export const CAM_DETALLE_FIN = {
  posicion: new THREE.Vector3(4.15, 3.55, 4.35),
  objetivo: new THREE.Vector3(ESQUINA.x - 0.04, 1.96, ESQUINA.z - 0.04),
  zoom: 2.52,
};

/** Estado compartido: los dos tornillos quedan al ras de la madera. */
export function colocarTornillosReposo(ctx, visibles = true) {
  const { tornillos = [], flechasTornillos = [] } = ctx.objetos;
  tornillos.forEach((tornillo, i) => {
    tornillo.visible = visibles;
    tornillo.position.set(
      PUNTOS_TORNILLO[i].x,
      PUNTOS_TORNILLO[i].y,
      PUNTOS_TORNILLO[i].z
    );
    tornillo.rotation.set(0, Math.PI * 12, 0);
    tornillo.scale.set(1, 1, 1);
  });
  flechasTornillos.forEach((flecha) => (flecha.grupo.visible = false));
}

export const beat03 = {
  id: 'beat_03',
  duracion: 3.0,

  preparar(ctx) {
    const tornillos = [];
    const flechasTornillos = [];

    PUNTOS_TORNILLO.forEach((punto, i) => {
      const tornillo = crearTornillo({
        escala: ESCALA_TORNILLO,
        color: 0x9aa3ac,
        nombre: `tornillo_fijacion_${i + 1}`,
        conAristas: true,
      });
      tornillo.visible = false;
      ctx.escena.add(tornillo);
      tornillos.push(tornillo);

      const flecha = crearFlecha3D({
        colorHex: 0xe5392e,
        grosor: 0.036,
        longitudPunta: 0.13,
        nombre: `flecha_tornillo_${i + 1}`,
      });
      flecha.grupo.visible = false;
      ctx.escena.add(flecha.grupo);
      flechasTornillos.push(flecha);
    });

    ctx.objetos.tornillos = tornillos;
    ctx.objetos.flechasTornillos = flechasTornillos;
  },

  actualizar(ctx, tLocal) {
    ctx.configurarEntorno({ preset: 'estudio_claro', mostrarCesped: false });
    ctx.hud.limpiarEtiquetas3D();
    colocarPatasReposo(ctx);
    colocarTravesañosReposo(ctx);
    if (ctx.objetos.tablero) ctx.objetos.tablero.visible = false;

    // Zoom cerrado rápido y limpio a la esquina, manteniendo despejado el 26% superior.
    if (tLocal < 0.85) {
      const fZoom = progresoTramo(tLocal, 0, 0.85, easing.easeInOutCubic);
      ctx.camaraRig.interpolar(CAM_3_4_FIN, CAM_DETALLE, fZoom);
    } else {
      const fEmpuje = progresoTramo(tLocal, 0.85, beat03.duracion, easing.easeInOutCubic);
      ctx.camaraRig.interpolar(CAM_DETALLE, CAM_DETALLE_FIN, fEmpuje);
    }
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.25);
    ctx.camaraRig.aplicar();

    const { tornillos, flechasTornillos } = ctx.objetos;

    tornillos.forEach((tornillo, i) => {
      const punto = PUNTOS_TORNILLO[i];
      const flecha = flechasTornillos[i];
      const inicio = 0.42 + i * 0.34;
      const finEntrada = inicio + 0.44;
      const finRosca = finEntrada + 1.12;
      const finFlecha = finRosca + 0.12;

      // Flecha roja corta sobre cada tornillo; desaparece apenas termina de atornillarse.
      const inicioFlecha = inicio - 0.08;
      if (tLocal >= inicioFlecha && tLocal < finFlecha) {
        let escalaFlecha = 1.0;
        if (tLocal < inicio + 0.08) {
          escalaFlecha = progresoTramo(tLocal, inicioFlecha, inicio + 0.08, easing.easeOutBack);
        } else if (tLocal >= finRosca) {
          escalaFlecha = 1 - progresoTramo(tLocal, finRosca, finFlecha, easing.easeOutCubic);
        }

        if (escalaFlecha > 0.005) {
          flecha.grupo.visible = true;
          flecha.actualizar(
            { x: punto.x, y: Y_ENTRADA + 0.24, z: punto.z },
            { x: punto.x, y: MEDIDAS.ALTO_PATA + 0.30, z: punto.z },
            escalaFlecha
          );
        } else {
          flecha.grupo.visible = false;
        }
      } else {
        flecha.grupo.visible = false;
      }

      if (tLocal < inicio) {
        tornillo.visible = false;
        return;
      }

      tornillo.visible = true;
      let yTornillo = Y_ENTRADA;
      let giro = 0;

      if (tLocal < finEntrada) {
        const fEntrada = progresoTramo(tLocal, inicio, finEntrada, easing.easeOutCubic);
        yTornillo = mezclar(Y_ENTRADA, Y_CONTACTO, fEntrada);
        giro = fEntrada * Math.PI * 2;
      } else {
        const fRosca = progresoTramo(tLocal, finEntrada, finRosca, easing.easeInOutCubic);
        yTornillo = mezclar(Y_CONTACTO, punto.y, fRosca);
        giro = Math.PI * 2 + fRosca * Math.PI * 10;
      }

      tornillo.position.set(punto.x, yTornillo, punto.z);
      tornillo.rotation.set(0, giro, 0);
    });

    const opEtiqueta =
      progresoTramo(tLocal, 0.95, 1.25, easing.easeOutCubic) *
      (1 - progresoTramo(tLocal, 2.65, 2.90, easing.easeOutCubic));
    if (opEtiqueta > 0.01) {
      ctx.hud.etiqueta3D(
        new THREE.Vector3(ESQUINA.x, MEDIDAS.ALTO_PATA + 0.04, ESQUINA.z),
        'FIJACIÓN',
        ctx.camara,
        { desfaseX: 120, desfaseY: 135, opacidad: opEtiqueta }
      );
    }

    ctx.hud.mostrarTitularPop('PASO 3: ATORNILLAR', 'negro', tLocal, 0.12);
  },
};
