import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';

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

function asegurarParte(ford, clave) {
  const parte = ford.partes[clave];
  const posFinal = ford.posicionesFinales[clave];
  if (!parte || !posFinal) return;
  parte.visible = true;
  parte.position.set(posFinal.x, posFinal.y, posFinal.z);
  parte.rotation.set(0, 0, 0);
  parte.scale.set(1, 1, 1);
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

export const beat13 = {
  id: 'beat_13',
  duracion: 4.2,

  preparar() {
    // Plano heroico: sin piezas nuevas, sin fantasmas ni flechas.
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
    fabrica.actualizar(ctx.tGlobal, 2.0);

    const xAuto = mezclar(3.2, 4.4, progresoTramo(tLocal, 0, 4.2, easing.easeInOutCubic));
    ford.grupo.visible = true;
    ford.grupo.position.set(xAuto, fabrica.alturaBanda, 0);
    ford.grupo.rotation.set(0, 0, 0);
    asegurarRuedas(ford);
    asegurarParte(ford, 'faros');
    asegurarParte(ford, 'capota');
    ford.girarRuedas(-(xAuto - 3.2) / 0.4);
    ocultarGuias(ctx);
    ocultarFantasmas(ford);
    ocultarPropsFiesta(ctx);

    // --- Cámara: tracking lateral paralelo a la pared trasera, cartel despejado ---
    const pCam = progresoTramo(tLocal, 0, 4.2, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(
      mezclar(8.6, 10.2, pCam),
      mezclar(4.8, 4.6, pCam),
      mezclar(7.2, 7.6, pCam)
    );
    ctx.camaraRig.objetivo.set(
      mezclar(3.2, 4.2, pCam),
      mezclar(1.25, 1.3, pCam),
      -0.5
    );
    ctx.camaraRig.zoom = mezclar(1.36, 1.28, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 1.0);

    // --- Pase limpio: balanceo leve de suspensión sobre la banda ---
    const balanceo = Math.sin(tLocal * Math.PI * 3.2) * 0.006 * (1 - pCam * 0.35);
    ford.grupo.rotation.z = balanceo;

    // --- HUD titular ---
    ctx.hud.mostrarTitularPop('HIGHLAND PARK · 1913', 'negro', tLocal - 0.08, 0.12);

    // --- Etiqueta 3D: FAROS DE CARBURO (t=0.20–0.83) ---
    if (tLocal >= 0.84 && tLocal <= 3.486) {
      const pEnt = progresoTramo(tLocal, 0.84, 1.1, easing.easeOutCubic);
      const pSal = progresoTramo(tLocal, 3.2, 3.486, easing.easeOutCubic);
      const op = mezclar(0, 1, pEnt) * mezclar(1, 0, pSal);
      ctx.hud.etiqueta3D(
        new THREE.Vector3(4.0, 1.18, 0.48),
        'FAROS DE CARBURO',
        ctx.camara,
        { opacidad: op, desfaseX: -86, desfaseY: 118 }
      );
    }
  },
};
