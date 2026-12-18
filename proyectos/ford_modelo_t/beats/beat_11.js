import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { crearFlecha3D } from '@libreria/diagramas.js';
import { crearPolvoImpacto } from '@libreria/fx.js';

const PARTES_ARMADAS = ['chasis', 'ejeDelantero', 'ejeTrasero', 'motor', 'radiador', 'volante', 'ruedas'];
const X_CARROCERIA = 2.4;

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

export const beat11 = {
  id: 'beat_11',
  duracion: 4.8,

  preparar(ctx) {
    const flechaCarroceria = crearFlecha3D({
      colorHex: 0xe5392e,
      grosor: 0.06,
      longitudPunta: 0.24,
      nombre: 'flecha_carroceria_drop',
    });
    ctx.escena.add(flechaCarroceria.grupo);
    ctx.objetos.flechaCarroceria = flechaCarroceria;

    // Polvo al asentar la carrocería en E4 (tGlobal = 44.5 + 2.784)
    const polvoBodyDrop = crearPolvoImpacto(
      { x: X_CARROCERIA, y: 0.04, z: 0 },
      47.28,
      {
        cantidad: 10,
        duracion: 0.6,
        radioDispersion: 1.05,
        alturaMaxima: 0.16,
        radioEsfera: 0.15,
        perimetro: { ancho: 1.6, profundidad: 1.2 },
        semilla: 1917,
      }
    );
    ctx.escena.add(polvoBodyDrop.grupo);
    ctx.objetos.polvoBodyDrop = polvoBodyDrop;
    ctx.registrarFX(polvoBodyDrop);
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
    fabrica.actualizar(ctx.tGlobal, 1.4);

    const xAuto = mezclar(
      mezclar(1.8, 2.4, progresoTramo(tLocal, 0, 0.96, easing.easeInOutCubic)),
      2.8,
      progresoTramo(tLocal, 4.32, 4.8, easing.easeInOutCubic)
    );
    ford.grupo.visible = true;
    ford.grupo.position.set(xAuto, fabrica.alturaBanda, 0);
    ford.grupo.rotation.set(0, 0, 0);
    asegurarRuedas(ford);
    ford.girarRuedas(-(xAuto - 1.8) / 0.4);
    ocultarGuias(ctx);
    ocultarFantasmas(ford);
    ocultarPropsFiesta(ctx);

    // --- Cámara: contrapicado general mirando hacia arriba, cartel limpio al fondo ---
    const pCam = progresoTramo(tLocal, 0, 4.8, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(
      mezclar(8.8, 7.2, pCam),
      mezclar(2.6, 3.2, pCam),
      mezclar(9.8, 8.6, pCam)
    );
    ctx.camaraRig.objetivo.set(
      mezclar(2.0, 2.4, pCam),
      mezclar(1.55, 1.45, pCam),
      0
    );
    ctx.camaraRig.zoom = mezclar(1.08, 1.22, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 1.0);

    // --- Body drop: t=0.08–0.58 con micro-rebote de suspensión ---
    const carroceria = ford.partes.carroceria;
    const posFinal = ford.posicionesFinales.carroceria;
    const yInicio = posFinal.y + 3.4;
    const pBajada = progresoTramo(tLocal, 0.384, 2.784, easing.easeOutCubic);
    const yBajada = tLocal < 0.384 ? yInicio : mezclar(yInicio, posFinal.y, pBajada);
    let rebote = 0;
    if (tLocal > 2.784) {
      const dt = tLocal - 2.784;
      rebote = Math.sin(dt * Math.PI * 7) * 0.055 * Math.exp(-dt * 3.5);
    }

    carroceria.visible = true;
    carroceria.position.set(posFinal.x, yBajada + rebote, posFinal.z);
    carroceria.rotation.set(0, 0, 0);
    carroceria.scale.set(1, 1, 1);

    // Gancho: acompaña la bajada, suelta y sube vacío (t=0.60–0.90)
    const yGanchoSuelto = fabrica.alturaBanda + posFinal.y + 0.55;
    if (tLocal < 2.784) {
      fabrica.fijarAlturaGancho(fabrica.alturaBanda + yBajada + 0.55, X_CARROCERIA);
    } else {
      const pSubida = progresoTramo(tLocal, 2.88, 4.32, easing.easeInOutCubic);
      fabrica.fijarAlturaGancho(mezclar(yGanchoSuelto, 4.3, pSubida), X_CARROCERIA);
    }

    // --- Guía: flecha roja breve vertical; muere en t=0.58 (2.784 s). Sin silueta fantasma. ---
    const guiaVisible = tLocal < 2.784;
    const pFlechaIn = progresoTramo(tLocal, 0.384, 0.72, easing.easeOutCubic);
    const escalaFlecha = guiaVisible ? pFlechaIn : 0;
    const flecha = ctx.objetos.flechaCarroceria;
    if (flecha) {
      flecha.grupo.visible = escalaFlecha > 0.001;
      flecha.actualizar(
        { x: X_CARROCERIA, y: yGanchoSuelto + 1.35, z: 0 },
        { x: X_CARROCERIA, y: yGanchoSuelto + 0.5, z: 0 },
        escalaFlecha
      );
    }

    // --- HUD titular ---
    ctx.hud.mostrarTitularPop('EL FAMOSO "BODY DROP"', 'rojo', tLocal - 0.08, 0.12);

    // --- Etiqueta 3D: CARROCERÍA TOURING (t=0.63–0.94) ---
    if (tLocal >= 3.02 && tLocal <= 4.51) {
      const pEnt = progresoTramo(tLocal, 3.02, 3.25, easing.easeOutCubic);
      const pSal = progresoTramo(tLocal, 4.25, 4.51, easing.easeOutCubic);
      const op = mezclar(0, 1, pEnt) * mezclar(1, 0, pSal);
      ctx.hud.etiqueta3D(
        new THREE.Vector3(2.2, 1.48, 0.55),
        'CARROCERÍA TOURING',
        ctx.camara,
        { opacidad: op, desfaseX: -108, desfaseY: 116 }
      );
    }
  },
};
