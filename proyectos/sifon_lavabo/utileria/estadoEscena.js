import * as THREE from 'three';
import { crearFlecha3D, crearFlujoCurva } from '@libreria/diagramas.js';
import { crearPolvoImpacto } from '@libreria/fx.js';
import {
  PALETA_SIFON,
  X_DESAGUE,
  X_BAJANTE,
  Y_FONDO_LAVABO,
  Y_SALIDA_SIFON,
  crearEntornoBano,
  crearLavabo,
  crearTuboRecto,
  crearSifonU,
  crearTuboVentilacion,
  crearAnilloOro,
  crearSistemaGas,
  crearVaporEvaporacion,
} from './sistemaPlomeria.js';
import {
  crearBosqueFondo,
  crearAntilope,
  crearSiluetaLeon,
} from '@libreria/bosqueFauna.js';

const ANCHO = 720;
const ALTO = 1280;
const Y_MIN_SEGURA = 350; // ~27.3% (debajo del 24% superior del HUD)
const Y_MAX_SEGURA = 905; // ~70.7% (encima de la zona UI inferior)
const X_MIN_SEGURA = 125;
const X_MAX_SEGURA = 550;

/**
 * Inicializa todos los props 3D deterministas de sifon_lavabo una única vez.
 */
function inicializarEscenaSifon(ctx) {
  if (ctx.objetos.inicializado) return ctx.objetos;

  const entorno = crearEntornoBano({ semilla: 401 });
  ctx.escena.add(entorno.grupo);

  const bosque = crearBosqueFondo({ semilla: 2026 });
  ctx.escena.add(bosque.grupo);

  const antilope = crearAntilope({ escala: 0.88 });
  ctx.escena.add(antilope.grupo);

  const siluetaLeon = crearSiluetaLeon({ escala: 1.0 });
  siluetaLeon.grupo.visible = false;
  ctx.escena.add(siluetaLeon.grupo);

  const lavabo = crearLavabo();
  ctx.escena.add(lavabo.grupo);

  const tuboRecto = crearTuboRecto();
  tuboRecto.grupo.visible = false;
  ctx.escena.add(tuboRecto.grupo);

  const sifonU = crearSifonU();
  sifonU.grupo.visible = false;
  ctx.escena.add(sifonU.grupo);

  const ventilacion = crearTuboVentilacion();
  ventilacion.grupo.visible = false;
  ctx.escena.add(ventilacion.grupo);

  const anillo = crearAnilloOro();
  anillo.grupo.visible = false;
  ctx.escena.add(anillo.grupo);

  const gas = crearSistemaGas({ cantidad: 16, semilla: 777 });
  gas.grupo.visible = false;
  ctx.escena.add(gas.grupo);

  const vapor = crearVaporEvaporacion({ cantidad: 9, semilla: 909 });
  vapor.grupo.visible = false;
  ctx.escena.add(vapor.grupo);

  // Flujo de agua por la curva del sifón (usado cuando el agua circula en beat 4, 8 y 9)
  const puntosFlujoAgua = sifonU.curvaCompleta.getPoints(20);
  const flujoAgua = crearFlujoCurva(puntosFlujoAgua, {
    colorHex: PALETA_SIFON.agua,
    cantidad: 20,
    radio: 0.055,
    velocidad: 0.42,
    forma: 'esfera',
    nombre: 'flujo_agua_sifon',
  });
  flujoAgua.malla.visible = false;
  ctx.escena.add(flujoAgua.malla);
  ctx.registrarFX(flujoAgua);

  // Flujo de aire bajando por el tubo de ventilación (beat 7)
  const flujoAire = crearFlujoCurva(
    [
      new THREE.Vector3(X_BAJANTE, Y_SALIDA_SIFON + 1.48, 0.04),
      new THREE.Vector3(X_BAJANTE, Y_SALIDA_SIFON + 0.78, 0.04),
      new THREE.Vector3(X_BAJANTE, Y_SALIDA_SIFON + 0.06, 0.04),
    ],
    {
      colorHex: PALETA_SIFON.acentoAzulClaro,
      cantidad: 10,
      radio: 0.045,
      velocidad: 0.55,
      forma: 'capsula',
      nombre: 'flujo_aire_ventilacion',
    }
  );
  flujoAire.malla.visible = false;
  ctx.escena.add(flujoAire.malla);
  ctx.registrarFX(flujoAire);

  // Flechas 3D esbeltas de alerta (#E5392E) y técnicas (#1E73BE) — siempre en espacio libre sin cruzar geometría
  const flechaAlerta = crearFlecha3D({
    colorHex: PALETA_SIFON.alertaRojo,
    grosor: 0.045,
    longitudPunta: 0.19,
    nombre: 'flecha_alerta',
  });
  const flechaTecnica = crearFlecha3D({
    colorHex: PALETA_SIFON.acentoAzul,
    grosor: 0.045,
    longitudPunta: 0.19,
    nombre: 'flecha_tecnica',
  });
  for (const f of [flechaAlerta, flechaTecnica]) {
    f.grupo.visible = false;
    ctx.escena.add(f.grupo);
  }

  // Polvo de impacto determinista al encajar tuberías
  const polvoImpacto = crearPolvoImpacto(new THREE.Vector3(X_DESAGUE, 0.18, 0), 0, {
    cantidad: 8,
    duracion: 0.65,
    radioDispersion: 0.78,
    alturaMaxima: 0.32,
    radioEsfera: 0.13,
    color: PALETA_SIFON.fondoCremaMate,
    semilla: 303,
  });
  polvoImpacto.grupo.visible = false;
  ctx.escena.add(polvoImpacto.grupo);

  Object.assign(ctx.objetos, {
    inicializado: true,
    entorno,
    bosque,
    antilope,
    siluetaLeon,
    lavabo,
    tuboRecto,
    sifonU,
    ventilacion,
    anillo,
    gas,
    vapor,
    flujoAgua,
    flujoAire,
    flechaAlerta,
    flechaTecnica,
    polvoImpacto,
  });

  return ctx.objetos;
}

/**
 * Reinicia todos los objetos, cortes y guías al inicio de cada frame (determinismo puro).
 */
export function reiniciarEstadoFrame(ctx) {
  const o = inicializarEscenaSifon(ctx);

  o.entorno.grupo.visible = true;
  o.entorno.bocaRecta.visible = false;
  o.entorno.bocaBajante.visible = false;

  // Bosque siempre presente y antílope pastando y alzando la cabeza cíclicamente en todo el video
  o.bosque.grupo.visible = true;
  o.antilope.grupo.visible = true;
  o.antilope.actualizar(ctx.tGlobal, { modo: 'pastando' });
  o.siluetaLeon.grupo.visible = false;

  o.lavabo.grupo.visible = true;
  o.lavabo.grupo.position.set(0, 0, 0);
  o.lavabo.fijarTiempo(ctx.tGlobal);
  o.lavabo.fijarChorro(0);

  o.tuboRecto.grupo.visible = false;
  o.tuboRecto.grupo.position.set(0, 0, 0);
  o.tuboRecto.pivote.rotation.set(0, 0, 0);
  o.tuboRecto.pivote.scale.setScalar(1);
  o.tuboRecto.aguaInterna.visible = false;
  o.tuboRecto.aplicarCorteFrontal(false);

  o.sifonU.grupo.visible = false;
  o.sifonU.grupo.position.set(0, 0, 0);
  o.sifonU.aplicarCorteFrontal(false);
  o.sifonU.fijarNivelAgua(0);

  o.ventilacion.grupo.visible = false;
  o.ventilacion.grupo.position.set(0, 0, 0);
  o.ventilacion.tuboAire.visible = true;
  o.ventilacion.tuboAire.position.set(0, 0, 0);
  o.ventilacion.aplicarCorteFrontal(false);

  o.anillo.grupo.visible = false;
  o.anillo.grupo.position.set(0, 0, 0);
  o.anillo.grupo.rotation.set(0, 0, 0);
  o.anillo.grupo.scale.setScalar(1);

  o.gas.grupo.visible = false;
  o.vapor.grupo.visible = false;
  o.flujoAgua.malla.visible = false;
  o.flujoAire.malla.visible = false;
  o.polvoImpacto.grupo.visible = false;

  for (const f of [o.flechaAlerta, o.flechaTecnica]) {
    f.grupo.visible = false;
    f.actualizar({ x: 0, y: 0, z: 0 }, { x: 0, y: 0.001, z: 0 }, 0);
  }

  return o;
}

/**
 * Configura fondo claro mate (Modo A pastel brillante: brillo > 0.55, contraste <= 0.25).
 * @param {object} ctx
 * @param {'verde'|'crema'|'arena'} [tono='verde']
 */
export function configurarFondoClaro(ctx, tono = 'verde') {
  const mapaFondo = {
    verde: PALETA_SIFON.fondoVerdeMate,
    crema: PALETA_SIFON.fondoCremaMate,
    arena: PALETA_SIFON.fondoArenaMate,
  };
  const hex = mapaFondo[tono] ?? PALETA_SIFON.fondoVerdeMate;
  ctx.configurarEntorno({
    preset: 'estudio_claro',
    fondoHex: hex,
    luzSolIntensidad: 1.45,
    luzSolColor: 0xfffdf5,
    luzHemiIntensidad: 1.12,
    mostrarCesped: false,
  });
  const o = ctx.objetos;
  if (o.entorno?.suelo) {
    o.entorno.suelo.material.color.setHex(hex);
  }
}

/**
 * Proyecta una etiqueta 3D en la zona segura de YouTube Shorts (sin invadir HUD ni botones).
 */
export function etiquetaZonaSegura(ctx, posicion3D, texto, opacidad, desfaseX = -75, desfaseY = 105) {
  if (opacidad <= 0.01) return;
  ctx.camara.updateMatrixWorld();
  const proy = posicion3D.clone().project(ctx.camara);
  const xAnclaje = (proy.x * 0.5 + 0.5) * ANCHO;
  const yAnclaje = (-proy.y * 0.5 + 0.5) * ALTO;

  const xObj = Math.max(X_MIN_SEGURA, Math.min(X_MAX_SEGURA, xAnclaje + desfaseX));
  const yObj = Math.max(Y_MIN_SEGURA, Math.min(Y_MAX_SEGURA, yAnclaje + desfaseY));

  ctx.hud.etiqueta3D(posicion3D, texto, ctx.camara, {
    desfaseX: xObj - xAnclaje,
    desfaseY: yObj - yAnclaje,
    opacidad,
  });
}

/**
 * Aplica cámara determinista con micro-deriva sutil (cero planos estáticos > 2.0 s).
 */
export function fijarCamara(ctx, pos, obj, zoom, intensidadDeriva = 0.6) {
  ctx.camaraRig.posicion.set(pos[0], pos[1], pos[2]);
  ctx.camaraRig.objetivo.set(obj[0], obj[1], obj[2]);
  ctx.camaraRig.zoom = zoom;
  ctx.camaraRig.derivaSutil(ctx.tGlobal, intensidadDeriva);
}

/**
 * Ventana normalizada de opacidad [ini, fin] dentro del beat.
 */
export function ventanaOpacidad(progreso, ini = 0.14, fin = 0.88, rampa = 0.08) {
  if (progreso < ini || progreso > fin) return 0;
  if (progreso < ini + rampa) return (progreso - ini) / rampa;
  if (progreso > fin - rampa) return (fin - progreso) / rampa;
  return 1;
}
