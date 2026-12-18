import * as THREE from 'three';
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { agregarAristasNegras, crearMaterialFantasma } from '@motor/materiales.js';
import { crearVigaMadera } from '@libreria/madera.js';
import { crearFlecha3D } from '@libreria/diagramas.js';
import { crearPolvoImpacto } from '@libreria/fx.js';

/* Medidas compartidas por todo el armado (en unidades del motor). */
export const MEDIDAS = Object.freeze({
  LARGO: 3.6,
  ANCHO: 2.2,
  ALTO_PATA: 1.55,
  GROSOR_PATA: 0.26,
  ALTO_TRAVESAÑO: 0.22,
  GROSOR_TABLERO: 0.16,
  LARGO_TABLERO: 3.95,
  ANCHO_TABLERO: 2.55,
});

const X_PATA = (MEDIDAS.LARGO - MEDIDAS.GROSOR_PATA) / 2;
const Z_PATA = (MEDIDAS.ANCHO - MEDIDAS.GROSOR_PATA) / 2;

export const POSICIONES_PATAS = Object.freeze([
  { x: -X_PATA, z: -Z_PATA },
  { x: X_PATA, z: -Z_PATA },
  { x: -X_PATA, z: Z_PATA },
  { x: X_PATA, z: Z_PATA },
]);

export const Y_PATA = MEDIDAS.ALTO_PATA / 2;
export const Y_TRAVESAÑO = MEDIDAS.ALTO_PATA - MEDIDAS.ALTO_TRAVESAÑO / 2;
export const Y_TABLERO = MEDIDAS.ALTO_PATA + MEDIDAS.GROSOR_TABLERO / 2;

/* Encuadres deterministas: sujeto en el centro-bajo del lienzo 9:16. */
export const CAM_GENERAL = {
  posicion: new THREE.Vector3(6.9, 7.35, 8.7),
  objetivo: new THREE.Vector3(0, 1.32, 0),
  zoom: 1.0,
};

export const CAM_GENERAL_FIN = {
  posicion: new THREE.Vector3(7.45, 7.25, 8.2),
  objetivo: new THREE.Vector3(0, 1.34, 0),
  zoom: 1.04,
};

const INICIO_PRIMERA_PATA = 0.28;
const SEPARACION_PATAS = 0.56;
const DURACION_CAIDA = 0.48;
const DURACION_ENCOGIMIENTO_FLECHA = 0.15;

export function colocarPataReposo(malla, posicion) {
  malla.visible = true;
  malla.position.set(posicion.x, Y_PATA, posicion.z);
  malla.rotation.set(0, 0, Math.PI / 2);
  malla.scale.set(1, 1, 1);
}

/** Estado compartido: las 4 patas ya instaladas, guías y flechas ocultas. */
export function colocarPatasReposo(ctx) {
  const { patas = [], fantasmasPatas = [], flechasPatas = [] } = ctx.objetos;
  patas.forEach((pata, i) => colocarPataReposo(pata, POSICIONES_PATAS[i]));
  fantasmasPatas.forEach((fantasma) => (fantasma.visible = false));
  flechasPatas.forEach((flecha) => (flecha.grupo.visible = false));
}

export const beat01 = {
  id: 'beat_01',
  duracion: 3.0,

  preparar(ctx) {
    const patas = [];
    const fantasmasPatas = [];
    const flechasPatas = [];

    POSICIONES_PATAS.forEach((pos, i) => {
      const pata = crearVigaMadera({
        largo: MEDIDAS.ALTO_PATA,
        alto: MEDIDAS.GROSOR_PATA,
        profundidad: MEDIDAS.GROSOR_PATA,
        semilla: 101 + i,
        nombre: `pata_${i + 1}`,
      });
      pata.castShadow = true;
      colocarPataReposo(pata, pos);
      ctx.escena.add(pata);
      patas.push(pata);

      // Silueta fantasma guía: desaparece apenas su pata toca el suelo.
      const fantasma = new THREE.Mesh(
        pata.geometry,
        crearMaterialFantasma(0xaab6c0, 0.27)
      );
      fantasma.position.copy(pata.position);
      fantasma.rotation.copy(pata.rotation);
      agregarAristasNegras(fantasma, { anguloUmbral: 28, opacidad: 0.45 });
      ctx.escena.add(fantasma);
      fantasmasPatas.push(fantasma);

      const flecha = crearFlecha3D({
        colorHex: 0xe5392e,
        grosor: 0.07,
        longitudPunta: 0.26,
        nombre: `flecha_pata_${i + 1}`,
      });
      flecha.grupo.visible = false;
      ctx.escena.add(flecha.grupo);
      flechasPatas.push(flecha);

      // Polvo de impacto justo en el instante en que la pata toca el suelo.
      const aterrizaje = INICIO_PRIMERA_PATA + i * SEPARACION_PATAS + DURACION_CAIDA;
      const polvo = crearPolvoImpacto(
        { x: pos.x, y: 0.04, z: pos.z },
        aterrizaje,
        {
          cantidad: 6,
          duracion: 0.45,
          radioDispersion: 0.42,
          alturaMaxima: 0.13,
          radioEsfera: 0.11,
          color: 0xf4f0e8,
          semilla: 711 + i,
        }
      );
      ctx.escena.add(polvo.grupo);
      ctx.registrarFX(polvo);
    });

    ctx.objetos.patas = patas;
    ctx.objetos.fantasmasPatas = fantasmasPatas;
    ctx.objetos.flechasPatas = flechasPatas;
  },

  actualizar(ctx, tLocal) {
    ctx.configurarEntorno({ preset: 'estudio_claro', mostrarCesped: false });
    ctx.hud.limpiarEtiquetas3D();

    // Oculta piezas de beats posteriores.
    (ctx.objetos.fantasmasTravesaños || []).forEach((g) => (g.visible = false));
    (ctx.objetos.travesaños || []).forEach((g) => (g.visible = false));
    (ctx.objetos.flechasTravesaños || []).forEach((f) => (f.grupo.visible = false));
    (ctx.objetos.tornillos || []).forEach((t) => (t.visible = false));
    (ctx.objetos.flechasTornillos || []).forEach((f) => (f.grupo.visible = false));
    if (ctx.objetos.tablero) ctx.objetos.tablero.visible = false;

    const fCam = progresoTramo(tLocal, 0, beat01.duracion, easing.easeInOutCubic);
    ctx.camaraRig.interpolar(CAM_GENERAL, CAM_GENERAL_FIN, fCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.45);
    ctx.camaraRig.aplicar();

    const { patas, fantasmasPatas, flechasPatas } = ctx.objetos;

    patas.forEach((pata, i) => {
      const pos = POSICIONES_PATAS[i];
      const inicio = INICIO_PRIMERA_PATA + i * SEPARACION_PATAS;
      const fin = inicio + DURACION_CAIDA;
      const finFlecha = fin + DURACION_ENCOGIMIENTO_FLECHA;
      const fantasma = fantasmasPatas[i];
      const flecha = flechasPatas[i];

      // REGLA ESTRICTA: la silueta fantasma desaparece apenas la pata toca el suelo.
      fantasma.visible = tLocal < fin;

      // Flecha roja: aparece antes de la caída y se encoge a escala 0 en 0.15 s al tocar el suelo.
      const inicioFlecha = Math.max(0, inicio - 0.12);
      if (tLocal >= inicioFlecha && tLocal < finFlecha) {
        let escalaFlecha = 1.0;
        if (tLocal < inicio + 0.04) {
          escalaFlecha = progresoTramo(tLocal, inicioFlecha, inicio + 0.04, easing.easeOutBack);
        } else if (tLocal >= fin) {
          escalaFlecha = 1 - progresoTramo(tLocal, fin, finFlecha, easing.easeOutCubic);
        }

        if (escalaFlecha > 0.005) {
          flecha.grupo.visible = true;
          flecha.actualizar(
            { x: pos.x, y: 2.65, z: pos.z },
            { x: pos.x, y: 1.72, z: pos.z },
            escalaFlecha
          );
        } else {
          flecha.grupo.visible = false;
        }
      } else {
        flecha.grupo.visible = false;
      }

      if (tLocal < inicio) {
        pata.visible = false;
        return;
      }

      const caida = progresoTramo(tLocal, inicio, fin, easing.easeOutCubic);
      const rebote =
        tLocal >= fin && tLocal < fin + 0.24
          ? Math.abs(Math.sin((tLocal - fin) * 16)) * Math.exp(-(tLocal - fin) * 10) * 0.06
          : 0;

      pata.visible = true;
      pata.position.set(pos.x, mezclar(2.65, Y_PATA, caida) + rebote, pos.z);
      pata.rotation.set(0, 0, Math.PI / 2);
    });

    ctx.hud.mostrarTitularPop('PASO 1: LAS 4 PATAS', 'negro', tLocal, 0.12);
  },
};
