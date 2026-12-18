import * as THREE from 'three';
import {
  easing,
  progresoTramo,
  mezclar,
  aplicarMicroMovimientoCamara,
} from '@motor/escenaBase.js';
import { crearMaterialFantasma, agregarAristasNegras } from '@motor/materiales.js';
import { crearEntornoLocal, PALETA_LOCAL } from './entornoLocal.js';
import { crearCamaraSeguridad, crearCorteOpticoCamara } from './sistemaCamaras.js';
import { crearRackControl } from './rackControl.js';
import {
  crearIntruso,
  crearSensorMagneticoMacro,
  crearSensorPIR,
} from './sensoresYIntruso.js';

const COLOR_DIA = new THREE.Color(0xd2e4f4);
const COLOR_TORMENTA = new THREE.Color(0x95a8bc);
const COLOR_NOCHE = new THREE.Color(0x637a96);
const COLOR_ESTUDIO = new THREE.Color(0xf6f0e6);

/**
 * Construye o devuelve el escenario único persistente del proyecto.
 * Cada beat configura visibilidad y poses de forma 100% determinista.
 */
export function obtenerEscenario(ctx) {
  if (ctx.objetos.escenarioListo) return ctx.objetos;

  const escena = ctx.escena;

  // 1. Diorama principal del local comercial (origen 0,0,0)
  const entorno = crearEntornoLocal();
  escena.add(entorno.grupo);

  // 2. Cuatro cámaras montadas en las esquinas del local
  const camFrente = crearCamaraSeguridad({ conCono: true, colorCono: 0x38bdf8, longitudCono: 4.8 });
  camFrente.grupo.position.set(1.15, 2.72, 2.52);
  camFrente.grupo.rotation.set(0.28, -0.32, 0);
  escena.add(camFrente.grupo);

  const camAtras = crearCamaraSeguridad({ conCono: true, colorCono: 0x22c55e, longitudCono: 4.8 });
  camAtras.grupo.position.set(-1.8, 2.72, -3.12);
  camAtras.grupo.rotation.set(0.28, Math.PI + 0.35, 0);
  escena.add(camAtras.grupo);

  const camIzq = crearCamaraSeguridad({ conCono: true, colorCono: 0xf59e0b, longitudCono: 4.6 });
  camIzq.grupo.position.set(-3.62, 2.72, 0.8);
  camIzq.grupo.rotation.set(0.28, -Math.PI / 2 - 0.35, 0);
  escena.add(camIzq.grupo);

  const camDer = crearCamaraSeguridad({ conCono: true, colorCono: 0xa855f7, longitudCono: 4.6 });
  camDer.grupo.position.set(3.62, 2.72, -1.2);
  camDer.grupo.rotation.set(0.28, Math.PI / 2 - 0.35, 0);
  escena.add(camDer.grupo);

  // 3. Sensor PIR dentro de la esquina superior trasera del local
  const pir = crearSensorPIR();
  pir.grupo.position.set(-2.95, 2.55, -2.55);
  pir.grupo.rotation.set(0.18, 0.65, 0);
  escena.add(pir.grupo);

  // 4. Intruso estilizado
  const intruso = crearIntruso();
  escena.add(intruso.grupo);

  // 5. Estación de monitoreo / Rack (en un set dedicado en X = 30 para planos limpios sin recortes)
  const rack = crearRackControl();
  rack.grupo.position.set(30, 0, 0);
  escena.add(rack.grupo);

  // 6. Maqueta macro del sensor magnético (en X = 60)
  const sensorMag = crearSensorMagneticoMacro();
  sensorMag.grupo.position.set(60, 0, 0);
  escena.add(sensorMag.grupo);

  // 7. Corte transversal óptico de cámara con filtro IR-Cut (en X = 90)
  const corteOptico = crearCorteOpticoCamara();
  corteOptico.grupo.position.set(90, 0, 0);
  escena.add(corteOptico.grupo);

  // 8. Escena de demostración de reflejo IR en vidrio (en X = 120)
  const demoVidrio = new THREE.Group();
  demoVidrio.position.set(120, 0, 0);
  escena.add(demoVidrio);

  const camVidrio = crearCamaraSeguridad({ conCono: false });
  camVidrio.grupo.position.set(-1.35, 0.1, 0);
  camVidrio.grupo.rotation.set(0, Math.PI / 2, 0);
  demoVidrio.add(camVidrio.grupo);

  const panelVidrio = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 2.8, 3.2),
    crearMaterialFantasma(PALETA_LOCAL.vidrio, 0.42)
  );
  agregarAristasNegras(panelVidrio, { umbralGrados: 25 });
  panelVidrio.position.set(0.35, 0.1, 0);
  demoVidrio.add(panelVidrio);

  // Destello blanco en el vidrio cuando la cámara está detrás
  const manchaGlare = new THREE.Mesh(
    new THREE.SphereGeometry(0.65, 18, 18),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 })
  );
  manchaGlare.scale.set(0.22, 1, 1);
  manchaGlare.position.set(0.28, 0.1, 0);
  manchaGlare.userData.excluirContorno = true;
  demoVidrio.add(manchaGlare);

  // Rayos IR que rebotan en el vidrio
  const rayoIda = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 1.1, 10),
    new THREE.MeshBasicMaterial({ color: 0xff3b5c })
  );
  rayoIda.rotation.z = Math.PI / 2;
  rayoIda.position.set(-0.22, 0.22, 0);
  rayoIda.userData.excluirContorno = true;
  demoVidrio.add(rayoIda);

  const rayoRebote = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 1.1, 10),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  rayoRebote.rotation.z = Math.PI / 2;
  rayoRebote.position.set(-0.22, -0.05, 0);
  rayoRebote.userData.excluirContorno = true;
  demoVidrio.add(rayoRebote);

  ctx.objetos.escenarioListo = true;
  ctx.objetos.entorno = entorno;
  ctx.objetos.camFrente = camFrente;
  ctx.objetos.camAtras = camAtras;
  ctx.objetos.camIzq = camIzq;
  ctx.objetos.camDer = camDer;
  ctx.objetos.pir = pir;
  ctx.objetos.intruso = intruso;
  ctx.objetos.rack = rack;
  ctx.objetos.sensorMag = sensorMag;
  ctx.objetos.corteOptico = corteOptico;
  ctx.objetos.demoVidrio = {
    grupo: demoVidrio,
    camVidrio,
    panelVidrio,
    manchaGlare,
    rayoIda,
    rayoRebote,
  };

  return ctx.objetos;
}

/**
 * Restablece un estado limpio antes de cada beat para garantizar 0 fugas entre beats.
 */
export function prepararEstadoBase(ctx, modoAtmosfera = 'dia') {
  const o = obtenerEscenario(ctx);

  // Atmósfera (fondo + intensidad de luz)
  const dir = ctx.luces?.sol || ctx.luces?.direccional;
  const hemi = ctx.luces?.ambiente || ctx.luces?.hemisferica;

  if (modoAtmosfera === 'noche') {
    ctx.escena.background = COLOR_NOCHE.clone();
    if (dir) dir.intensity = 0.62;
    if (hemi) hemi.intensity = 0.85;
  } else if (modoAtmosfera === 'tormenta') {
    ctx.escena.background = COLOR_TORMENTA.clone();
    if (dir) dir.intensity = 0.85;
    if (hemi) hemi.intensity = 0.85;
  } else if (modoAtmosfera === 'estudio') {
    ctx.escena.background = COLOR_ESTUDIO.clone();
    if (dir) dir.intensity = 1.15;
    if (hemi) hemi.intensity = 1.05;
  } else {
    ctx.escena.background = COLOR_DIA.clone();
    if (dir) dir.intensity = 1.2;
    if (hemi) hemi.intensity = 1.0;
  }

  // Visibilidad por defecto
  o.entorno.grupo.visible = true;
  o.entorno.fijarAperturaPuerta(0);
  o.entorno.fijarRoturaVentana(0);
  o.entorno.fijarLluvia(false, 0);

  o.camFrente.grupo.visible = true;
  o.camFrente.fijarLedsIR(false, 0);
  o.camFrente.fijarCono(false);

  o.camAtras.grupo.visible = false;
  o.camAtras.fijarLedsIR(false, 0);
  o.camAtras.fijarCono(false);

  o.camIzq.grupo.visible = false;
  o.camIzq.fijarLedsIR(false, 0);
  o.camIzq.fijarCono(false);

  o.camDer.grupo.visible = false;
  o.camDer.fijarLedsIR(false, 0);
  o.camDer.fijarCono(false);

  o.pir.grupo.visible = false;
  o.pir.fijarFranjas(false);

  o.intruso.grupo.visible = false;
  o.rack.grupo.visible = false;
  o.sensorMag.grupo.visible = false;
  o.corteOptico.grupo.visible = false;
  o.demoVidrio.grupo.visible = false;

  ctx.hud.limpiarEtiquetas3D();
  return o;
}

/**
 * Interpolación de cámara determinista + micro-vida sutil.
 */
export function moverCamara(ctx, posIni, posFin, objIni, objFin, progreso, { amplitud = 0.04 } = {}) {
  const f = easing.easeInOutCubic(Math.max(0, Math.min(1, progreso)));
  const derivaX = Math.sin(progreso * Math.PI * 2) * amplitud;
  const derivaY = Math.cos(progreso * Math.PI * 2) * amplitud * 0.5;
  ctx.camaraRig.posicion.set(
    mezclar(posIni[0], posFin[0], f) + derivaX,
    mezclar(posIni[1], posFin[1], f) + derivaY,
    mezclar(posIni[2], posFin[2], f)
  );
  ctx.camaraRig.objetivo.set(
    mezclar(objIni[0], objFin[0], f),
    mezclar(objIni[1], objFin[1], f),
    mezclar(objIni[2], objFin[2], f)
  );
  if (typeof ctx.camaraRig.aplicar === 'function') {
    ctx.camaraRig.aplicar();
  } else {
    ctx.camara.position.copy(ctx.camaraRig.posicion);
    ctx.camara.lookAt(ctx.camaraRig.objetivo);
    ctx.camara.updateProjectionMatrix();
  }
}

export function ventanaOpacidad(progreso, ini = 0.2, fin = 0.88) {
  const entra = progresoTramo(progreso, ini, ini + 0.1, easing.easeOutCubic);
  const sale = 1 - progresoTramo(progreso, fin - 0.08, fin, easing.easeInCubic);
  return Math.max(0, Math.min(1, entra * sale));
}

export function etiquetaSegura(ctx, vec3, texto, opacidad, dx = 70, dy = -48) {
  if (opacidad <= 0.02) return;
  ctx.camara.updateMatrixWorld();
  const proy = vec3.clone().project(ctx.camara);
  const xAnclaje = (proy.x * 0.5 + 0.5) * 720;
  const yAnclaje = (-proy.y * 0.5 + 0.5) * 1280;
  const xObj = Math.max(130, Math.min(545, xAnclaje + dx));
  const yObj = Math.max(350, Math.min(900, yAnclaje + dy));
  ctx.hud.etiqueta3D(vec3, texto, ctx.camara, {
    opacidad,
    desfaseX: xObj - xAnclaje,
    desfaseY: yObj - yAnclaje,
  });
}
