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

export const beat12 = {
  id: 'beat_12',
  duracion: 4.2,

  preparar() {
    // Sin guías: piezas reales por desplazamiento y caída.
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
    fabrica.actualizar(ctx.tGlobal, 0.9);

    const xAuto = mezclar(2.8, 3.2, progresoTramo(tLocal, 0, 4.2, easing.easeInOutCubic));
    ford.grupo.visible = true;
    ford.grupo.position.set(xAuto, fabrica.alturaBanda, 0);
    ford.grupo.rotation.set(0, 0, 0);
    asegurarRuedas(ford);
    ford.girarRuedas(-(xAuto - 2.8) / 0.4);
    ocultarGuias(ctx);
    ocultarFantasmas(ford);
    ocultarPropsFiesta(ctx);

    // --- Cámara: detalle con paneo vertical de estribo a capota ---
    const pCam = progresoTramo(tLocal, 0, 4.2, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(
      mezclar(6.0, 5.4, pCam),
      mezclar(3.6, 3.8, pCam),
      mezclar(5.8, 6.4, pCam)
    );
    ctx.camaraRig.objetivo.set(
      mezclar(2.8, 3.0, pCam),
      mezclar(1.02, 1.18, pCam),
      mezclar(0.2, 0.1, pCam)
    );
    ctx.camaraRig.zoom = mezclar(1.72, 1.58, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 1.0);

    // --- Guardafangos/estribos: encajan en t=0.12–0.52 ---
    const guardafangos = ford.partes.guardafangos;
    const posG = ford.posicionesFinales.guardafangos;
    const pEntrada = progresoTramo(tLocal, 0.504, 2.184, easing.easeOutBack);
    guardafangos.visible = true;
    guardafangos.position.set(
      mezclar(posG.x + 0.85, posG.x, pEntrada),
      mezclar(posG.y + 0.7, posG.y, pEntrada),
      mezclar(posG.z + 1.45, posG.z, pEntrada)
    );
    guardafangos.rotation.set(0, 0, 0);
    guardafangos.scale.set(1, 1, 1);

    // --- Capota: baja en t=0.48–0.81, sin invadir la zona segura superior ---
    const capota = ford.partes.capota;
    const posC = ford.posicionesFinales.capota;
    const pCapota = progresoTramo(tLocal, 2.016, 3.402, easing.easeOutBack);
    capota.visible = true;
    capota.position.set(
      posC.x,
      mezclar(posC.y + 1.15, posC.y, pCapota),
      posC.z
    );
    capota.rotation.set(0, 0, 0);
    capota.scale.set(1, 1, 1);

    // --- HUD titular ---
    ctx.hud.mostrarTitularPop('GUARDAFANGOS Y CAPOTA', 'negro', tLocal - 0.08, 0.12);

    // --- Etiqueta 3D: ESTRIBO LATERAL (t=0.53–0.86) ---
    if (tLocal >= 2.226 && tLocal <= 3.612) {
      const pEnt = progresoTramo(tLocal, 2.226, 2.48, easing.easeOutCubic);
      const pSal = progresoTramo(tLocal, 3.36, 3.612, easing.easeOutCubic);
      const op = mezclar(0, 1, pEnt) * mezclar(1, 0, pSal);
      ctx.hud.etiqueta3D(
        new THREE.Vector3(3.0, 0.62, 0.86),
        'ESTRIBO LATERAL',
        ctx.camara,
        { opacidad: op, desfaseX: -82, desfaseY: 122 }
      );
    }
  },
};
