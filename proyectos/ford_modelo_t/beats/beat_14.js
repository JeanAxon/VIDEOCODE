import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { crearPolvoImpacto } from '@libreria/fx.js';

const PARTES_ARMADAS = [
  'chasis',
  'ejeDelantero',
  'ejeTrasero',
  'motor',
  'radiador',
  'volante',
  'ruedas',
  'carroceria',
  'guardafangos',
  'faros',
  'capota',
];

function ocultarFlecha(flecha) {
  if (!flecha) return;
  flecha.actualizar({ x: 0, y: 0, z: 0 }, { x: 0, y: 0.01, z: 0 }, 0);
  if (flecha.grupo) flecha.grupo.visible = false;
}

function ocultarGuias(ctx) {
  const o = ctx.objetos;
  for (const flecha of [
    o.flechaBanda,
    o.flechaChasis,
    o.flechaEjeDel,
    o.flechaEjeTras,
    o.flechaMotor,
    o.flechaRadiador,
    o.flechaVolante,
    o.flechaCarroceria,
    o.flechaGuardafangos,
    o.flechaCapota,
    o.flechaChica,
  ]) {
    ocultarFlecha(flecha);
  }
  if (o.flujoCarril) {
    o.flujoCarril.malla.visible = false;
    o.flujoCarril.malla.material.opacity = 0;
    o.flujoCarril.malla.material.transparent = true;
  }
  if (o.tornillosEjeTrasero) {
    for (const tornillo of o.tornillosEjeTrasero) tornillo.malla.visible = false;
  }
  if (o.tornillosMotor) {
    for (const tornillo of o.tornillosMotor) {
      tornillo.malla.visible = false;
      ocultarFlecha(tornillo.flecha);
    }
  }
}

function asegurarRuedas(ford) {
  const ruedas = ford.partes.ruedas;
  if (!ruedas) return;
  const posiciones = ford.posicionesFinales.ruedas;
  for (let i = 0; i < ruedas.length; i++) {
    const rueda = ruedas[i];
    const posFinal = posiciones && posiciones[i];
    rueda.visible = true;
    if (posFinal) rueda.position.set(posFinal.x, posFinal.y, posFinal.z);
    rueda.rotation.set(0, 0, 0);
    rueda.scale.set(1, 1, 1);
  }
}

function ocultarFantasmas(ford) {
  for (const fantasma of Object.values(ford.fantasmas)) {
    const lista = Array.isArray(fantasma) ? fantasma : [fantasma];
    for (const malla of lista) malla.visible = false;
  }
}

function ocultarPropsFiesta(ctx) {
  const o = ctx.objetos;
  for (const clave of ['chicaDespiezada', 'chica', 'personajeBailando', 'bolaDisco']) {
    const prop = o[clave];
    if (!prop) continue;
    if (prop.grupo) prop.grupo.visible = false;
    if (prop.fantasmas) {
      for (const fantasma of Object.values(prop.fantasmas)) {
        const lista = Array.isArray(fantasma) ? fantasma : [fantasma];
        for (const malla of lista) malla.visible = false;
      }
    }
  }
}

export const beat14 = {
  id: 'beat_14',
  duracion: 5.0,

  preparar(ctx) {
    // Puff en ruedas traseras al arrancar desde x = 4.4 (tGlobal = 57.7 + 1.0)
    const polvoArranque = crearPolvoImpacto(
      { x: 3.35, y: 0.04, z: 0 },
      58.7,
      {
        cantidad: 12,
        duracion: 0.7,
        radioDispersion: 0.95,
        alturaMaxima: 0.18,
        radioEsfera: 0.16,
        perimetro: { ancho: 0.5, profundidad: 1.7 },
        semilla: 1918,
      }
    );
    ctx.escena.add(polvoArranque.grupo);
    ctx.objetos.polvoArranque = polvoArranque;
    ctx.registrarFX(polvoArranque);
  },

  actualizar(ctx, tLocal) {
    const { fabrica, ford } = ctx.objetos;

    // --- Estado determinista al inicio (frame aislado = render completo) ---
    ford.configurarEstadoArmado(PARTES_ARMADAS);
    ctx.configurarEntorno({
      preset: 'estudio_claro',
      fondoHex: 0xd8dfe6,
      mostrarCesped: false,
    });
    fabrica.cambiarModoFiesta(false);
    fabrica.fijarAlturaGancho(4.3, 0);
    fabrica.actualizar(ctx.tGlobal, 2.4);

    // --- Arranque con vibración (t=0–0.20) y salida rodando (t=0.20–0.92) ---
    const pArranque = progresoTramo(tLocal, 0, 1.0, easing.easeOutCubic);
    const pAvance = progresoTramo(tLocal, 1.0, 4.6, easing.easeInOutCubic);
    const xAuto = 4.4 + 1.8 * pAvance;
    const vibra = tLocal < 1.0 ? Math.sin(tLocal * 42) * 0.018 * (1 - pArranque) : 0;

    ford.grupo.visible = true;
    ford.grupo.position.set(xAuto + vibra, fabrica.alturaBanda, 0);
    ford.grupo.rotation.set(
      0,
      0,
      tLocal < 1.0 ? Math.sin(tLocal * 36) * 0.007 * (1 - pArranque) : 0
    );
    asegurarRuedas(ford);
    ford.girarRuedas(-(xAuto - 4.4) / 0.4);
    ocultarGuias(ctx);
    ocultarFantasmas(ford);
    ocultarPropsFiesta(ctx);

    // --- Cámara: 3/4 derecho-frontal desde el lado abierto (+Z), siguiendo la salida ---
    // pos (11.4,5.2,7.4)->(13.0,5.6,6.2); fábrica al fondo, nunca entre cámara y auto.
    const pCam = progresoTramo(tLocal, 0, 5.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(
      mezclar(11.4, 13.0, pCam),
      mezclar(5.2, 5.6, pCam),
      mezclar(7.4, 6.2, pCam)
    );
    ctx.camaraRig.objetivo.set(
      mezclar(4.6, 6.0, pCam),
      mezclar(1.15, 1.1, pCam),
      0
    );
    ctx.camaraRig.zoom = mezclar(1.22, 1.08, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 1.0);

    // --- HUD titular ---
    ctx.hud.mostrarTitularPop('¡LISTO EN SOLO 93 MINUTOS!', 'negro', tLocal - 0.08, 0.12);

    // --- Etiqueta 3D: FORD MODELO T · 1913 (t=0.28–0.88) ---
    if (tLocal >= 1.4 && tLocal <= 4.4) {
      const pEnt = progresoTramo(tLocal, 1.4, 1.7, easing.easeOutCubic);
      const pSal = progresoTramo(tLocal, 4.1, 4.4, easing.easeOutCubic);
      const op = mezclar(0, 1, pEnt) * mezclar(1, 0, pSal);
      ctx.hud.etiqueta3D(
        new THREE.Vector3(5.8, 2.05, 0.0),
        'FORD MODELO T · 1913',
        ctx.camara,
        { opacidad: op, desfaseX: -112, desfaseY: 120 }
      );
    }
  },
};
