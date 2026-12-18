import * as THREE from 'three';
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { agregarAristasNegras, crearMaterialFantasma } from '@motor/materiales.js';
import { crearVigaMadera } from '@libreria/madera.js';
import { crearFlecha3D } from '@libreria/diagramas.js';
import {
  CAM_GENERAL_FIN,
  MEDIDAS,
  Y_TRAVESAÑO,
  colocarPatasReposo,
} from './beat_01.js';

const X_PATA = (MEDIDAS.LARGO - MEDIDAS.GROSOR_PATA) / 2;
const Z_PATA = (MEDIDAS.ANCHO - MEDIDAS.GROSOR_PATA) / 2;

/* Cuatro travesaños superiores: dos largos (X) y dos cortos (Z). */
export const TRAVESAÑOS = Object.freeze([
  {
    eje: 'x',
    posicion: { x: 0, y: Y_TRAVESAÑO, z: Z_PATA },
    largo: MEDIDAS.LARGO,
    rotY: 0,
    lado: 1,
    nombre: 'travesano_delantero',
    flechaOrigen: { x: 1.55, y: Y_TRAVESAÑO + 0.30, z: Z_PATA },
    flechaDestino: { x: 0.60, y: Y_TRAVESAÑO + 0.30, z: Z_PATA },
  },
  {
    eje: 'x',
    posicion: { x: 0, y: Y_TRAVESAÑO, z: -Z_PATA },
    largo: MEDIDAS.LARGO,
    rotY: 0,
    lado: -1,
    nombre: 'travesano_trasero',
    flechaOrigen: { x: -1.55, y: Y_TRAVESAÑO + 0.30, z: -Z_PATA },
    flechaDestino: { x: -0.60, y: Y_TRAVESAÑO + 0.30, z: -Z_PATA },
  },
  {
    eje: 'z',
    posicion: { x: X_PATA, y: Y_TRAVESAÑO, z: 0 },
    largo: MEDIDAS.ANCHO - MEDIDAS.GROSOR_PATA,
    rotY: Math.PI / 2,
    lado: 1,
    nombre: 'travesano_derecho',
    flechaOrigen: { x: X_PATA, y: Y_TRAVESAÑO + 0.30, z: 1.15 },
    flechaDestino: { x: X_PATA, y: Y_TRAVESAÑO + 0.30, z: 0.25 },
  },
  {
    eje: 'z',
    posicion: { x: -X_PATA, y: Y_TRAVESAÑO, z: 0 },
    largo: MEDIDAS.ANCHO - MEDIDAS.GROSOR_PATA,
    rotY: Math.PI / 2,
    lado: -1,
    nombre: 'travesano_izquierdo',
    flechaOrigen: { x: -X_PATA, y: Y_TRAVESAÑO + 0.30, z: -1.15 },
    flechaDestino: { x: -X_PATA, y: Y_TRAVESAÑO + 0.30, z: -0.25 },
  },
]);

export const CAM_3_4_FIN = {
  posicion: new THREE.Vector3(8.75, 7.55, 6.5),
  objetivo: new THREE.Vector3(0, 1.42, 0),
  zoom: 1.08,
};

function origenDeslizamiento(datos) {
  const { posicion, eje, lado } = datos;
  if (eje === 'x') {
    return { x: lado * (MEDIDAS.LARGO / 2 + 1.55), y: posicion.y, z: posicion.z };
  }
  return { x: posicion.x, y: posicion.y, z: lado * (MEDIDAS.ANCHO / 2 + 1.45) };
}

/** Estado compartido: marco completo, guías y flechas ocultas. */
export function colocarTravesañosReposo(ctx) {
  const { travesaños = [], fantasmasTravesaños = [], flechasTravesaños = [] } = ctx.objetos;
  travesaños.forEach((malla, i) => {
    const datos = TRAVESAÑOS[i];
    malla.visible = true;
    malla.position.set(datos.posicion.x, datos.posicion.y, datos.posicion.z);
    malla.rotation.set(0, datos.rotY, 0);
    malla.scale.set(1, 1, 1);
  });
  fantasmasTravesaños.forEach((fantasma) => (fantasma.visible = false));
  flechasTravesaños.forEach((flecha) => (flecha.grupo.visible = false));
}

export const beat02 = {
  id: 'beat_02',
  duracion: 3.2,

  preparar(ctx) {
    const travesaños = [];
    const fantasmasTravesaños = [];
    const flechasTravesaños = [];

    TRAVESAÑOS.forEach((datos, i) => {
      const travesaño = crearVigaMadera({
        largo: datos.largo,
        alto: MEDIDAS.ALTO_TRAVESAÑO,
        profundidad: MEDIDAS.ALTO_TRAVESAÑO,
        semilla: 202 + i,
        nombre: datos.nombre,
      });
      travesaño.castShadow = true;
      travesaño.visible = false;
      ctx.escena.add(travesaño);
      travesaños.push(travesaño);

      const fantasma = new THREE.Mesh(
        travesaño.geometry,
        crearMaterialFantasma(0xb2bdc6, 0.26)
      );
      fantasma.position.set(datos.posicion.x, datos.posicion.y, datos.posicion.z);
      fantasma.rotation.set(0, datos.rotY, 0);
      agregarAristasNegras(fantasma, { anguloUmbral: 28, opacidad: 0.42 });
      ctx.escena.add(fantasma);
      fantasmasTravesaños.push(fantasma);

      const flecha = crearFlecha3D({
        colorHex: 0xe5392e,
        grosor: 0.058,
        longitudPunta: 0.22,
        nombre: `flecha_${datos.nombre}`,
      });
      flecha.grupo.visible = false;
      ctx.escena.add(flecha.grupo);
      flechasTravesaños.push(flecha);
    });

    ctx.objetos.travesaños = travesaños;
    ctx.objetos.fantasmasTravesaños = fantasmasTravesaños;
    ctx.objetos.flechasTravesaños = flechasTravesaños;
  },

  actualizar(ctx, tLocal) {
    ctx.configurarEntorno({ preset: 'estudio_claro', mostrarCesped: false });
    ctx.hud.limpiarEtiquetas3D();
    colocarPatasReposo(ctx);

    (ctx.objetos.tornillos || []).forEach((t) => (t.visible = false));
    (ctx.objetos.flechasTornillos || []).forEach((f) => (f.grupo.visible = false));
    if (ctx.objetos.tablero) ctx.objetos.tablero.visible = false;

    // Giro suave 3/4 continuo a lo largo del beat.
    const fCam = progresoTramo(tLocal, 0, beat02.duracion, easing.easeInOutCubic);
    ctx.camaraRig.interpolar(CAM_GENERAL_FIN, CAM_3_4_FIN, fCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.5);
    ctx.camaraRig.aplicar();

    const { travesaños, fantasmasTravesaños, flechasTravesaños } = ctx.objetos;

    travesaños.forEach((malla, i) => {
      const datos = TRAVESAÑOS[i];
      const inicio = 0.22 + i * 0.58;
      const fin = inicio + 0.60;
      const fantasma = fantasmasTravesaños[i];
      const flecha = flechasTravesaños[i];
      const origen = origenDeslizamiento(datos);

      const f = progresoTramo(tLocal, inicio, fin, easing.easeOutCubic);

      // REGLA ESTRICTA: guía fantasma desaparece inmediatamente al encajar el travesaño.
      fantasma.visible = tLocal < fin;
      if (fantasma.visible) {
        fantasma.material.opacity = 0.26 * (1 - f * 0.85);
      }

      // REGLA ESTRICTA: flecha corta y limpia, desaparece inmediatamente al encajar.
      const inicioFlecha = Math.max(0, inicio - 0.10);
      if (tLocal >= inicioFlecha && tLocal < fin) {
        let escalaFlecha = 1.0;
        if (tLocal < inicio + 0.06) {
          escalaFlecha = progresoTramo(tLocal, inicioFlecha, inicio + 0.06, easing.easeOutBack);
        } else if (tLocal > fin - 0.12) {
          escalaFlecha = 1 - progresoTramo(tLocal, fin - 0.12, fin, easing.easeOutCubic);
        }

        if (escalaFlecha > 0.005) {
          flecha.grupo.visible = true;
          flecha.actualizar(datos.flechaOrigen, datos.flechaDestino, escalaFlecha);
        } else {
          flecha.grupo.visible = false;
        }
      } else {
        flecha.grupo.visible = false;
      }

      if (tLocal < inicio) {
        malla.visible = false;
        return;
      }

      const asentamiento =
        tLocal >= fin && tLocal < fin + 0.20
          ? Math.sin((tLocal - fin) * 20) * Math.exp(-(tLocal - fin) * 11) * 0.03
          : 0;

      malla.visible = true;
      if (datos.eje === 'x') {
        malla.position.set(
          mezclar(origen.x, datos.posicion.x, f),
          datos.posicion.y + asentamiento,
          datos.posicion.z
        );
      } else {
        malla.position.set(
          datos.posicion.x,
          datos.posicion.y + asentamiento,
          mezclar(origen.z, datos.posicion.z, f)
        );
      }
      malla.rotation.set(0, datos.rotY, 0);
    });

    // Etiqueta 3D blanca "TRAVESAÑO" después de que encajó el delantero (sin chocar con flechas).
    const opEtiqueta =
      progresoTramo(tLocal, 0.95, 1.25, easing.easeOutCubic) *
      (1 - progresoTramo(tLocal, 2.85, 3.10, easing.easeOutCubic));
    if (opEtiqueta > 0.01) {
      ctx.hud.etiqueta3D(
        new THREE.Vector3(-0.35, Y_TRAVESAÑO + 0.12, Z_PATA),
        'TRAVESAÑO',
        ctx.camara,
        { desfaseX: -115, desfaseY: 145, opacidad: opEtiqueta }
      );
    }

    ctx.hud.mostrarTitularPop('PASO 2: EL MARCO', 'negro', tLocal, 0.12);
  },
};
