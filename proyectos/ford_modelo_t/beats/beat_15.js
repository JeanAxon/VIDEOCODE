import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { crearChicaDespiezada } from '../utileria/ensamblajeChica.js';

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

export const beat15 = {
  id: 'beat_15',
  duracion: 4.0,

  preparar(ctx) {
    // La chica se crea oculta para beats posteriores; en este beat no se muestra.
    if (!ctx.objetos.chica) {
      const alturaBanda = ctx.objetos.fabrica ? ctx.objetos.fabrica.alturaBanda : 0.22;
      const chica = crearChicaDespiezada({ escala: 1.18 });
      chica.grupo.visible = false;
      chica.grupo.position.set(0, alturaBanda, 0);
      ctx.escena.add(chica.grupo);
      ctx.objetos.chica = chica;
    }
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
    fabrica.actualizar(ctx.tGlobal, 2.2);

    // El Modelo T queda estacionado a la derecha, fuera de la acción.
    ford.grupo.visible = true;
    ford.grupo.position.set(6.2, fabrica.alturaBanda, 0);
    ford.grupo.rotation.set(0, 0, 0);
    asegurarRuedas(ford);
    ford.girarRuedas(0);
    ocultarGuias(ctx);
    ocultarFantasmas(ford);
    ocultarPropsFiesta(ctx);

    // --- Cámara: corte seco desde beat_14, tracking rápido al centro ---
    const pCam = progresoTramo(tLocal, 0, 4.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(
      mezclar(10.8, 7.8, pCam),
      mezclar(6.6, 5.4, pCam),
      mezclar(10.2, 8.8, pCam)
    );
    ctx.camaraRig.objetivo.set(
      mezclar(3.0, 0.0, pCam),
      mezclar(1.2, 1.15, pCam),
      0
    );
    ctx.camaraRig.zoom = mezclar(1.08, 1.38, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 1.0);

    // --- Estación vacía: gancho desciende sobre el punto vacío (t=0.20–0.78) ---
    const yBajo = fabrica.alturaBanda + 1.0;
    const yAlto = 4.3;
    const pBajada = progresoTramo(tLocal, 0.8, 2.0, easing.easeInOutCubic);
    const pSubida = progresoTramo(tLocal, 2.0, 3.12, easing.easeInOutCubic);
    let yGancho = yAlto;
    if (tLocal < 2.0) {
      yGancho = mezclar(yAlto, yBajo, pBajada);
    } else if (tLocal < 3.12) {
      yGancho = mezclar(yBajo, yAlto, pSubida);
    }
    fabrica.fijarAlturaGancho(yGancho, 0.0);

    // --- HUD titular ---
    ctx.hud.mostrarTitularPop('PERO LA LÍNEA NO PARA...', 'rojo', tLocal - 0.08, 0.12);

    // --- Etiqueta 3D: ¿NUEVO MODELO? centrada y con ángulo limpio (t=0.35–0.90) ---
    if (tLocal >= 1.4 && tLocal <= 3.6) {
      const pEnt = progresoTramo(tLocal, 1.4, 1.65, easing.easeOutCubic);
      const pSal = progresoTramo(tLocal, 3.35, 3.6, easing.easeOutCubic);
      const op = mezclar(0, 1, pEnt) * mezclar(1, 0, pSal);
      ctx.hud.etiqueta3D(
        new THREE.Vector3(0.0, 1.25, 0.3),
        '¿NUEVO MODELO?',
        ctx.camara,
        { opacidad: op, desfaseX: 0, desfaseY: -128 }
      );
    }
  },
};
