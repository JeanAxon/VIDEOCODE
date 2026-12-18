import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { crearFlecha3D } from '@libreria/diagramas.js';
import { crearPolvoImpacto } from '@libreria/fx.js';
import { crearPersonajeBailando } from '@libreria/personajeBailando.js';
import { crearMaterialToon, agregarAristasNegras } from '@motor/materiales.js';
import { PALETA_CINTURON } from './paletaCinturon.js';
import { obtenerTexturasCinturon } from './texturasCinturon.js';
import { crearMundoVivo } from './mundoVivo.js';
import { crearSubtitulosDinamicos } from './subtitulosDinamicos.js';
import { crearRetractor3D } from './retractor3D.js';
import {
  crearEscenaAuto,
  crearMitoElectrico,
  crearPrimosMecanicos,
} from './entornoAuto.js';

const ANCHO = 720;
const ALTO = 1280;
const Y_MIN_SEGURA = 350;
const Y_MAX_SEGURA = 905;
const X_MIN_SEGURA = 125;
const X_MAX_SEGURA = 550;

// Coordenadas fijas de las 4 estaciones dentro de UN SOLO MUNDO CONTINUO
export const ESTACIONES = {
  MITOS_X: -9.5,
  RETRACTOR_X: 0.0,
  AUTO_X: 10.5,
  PRIMOS_X: 19.5,
};

function inicializarEscenaCinturon(ctx) {
  if (ctx.objetos.inicializado) return ctx.objetos;

  // 1. Mundo vivo continuo (pradera, briznas mecidas, colinas, árboles, nubes 3D, flores y hormiguita)
  const mundo = crearMundoVivo({ semilla: 2026 });
  ctx.escena.add(mundo.grupo);

  // 2. Estación Central (x = 0): Retractor 3D
  const retractor = crearRetractor3D();
  retractor.grupo.position.set(ESTACIONES.RETRACTOR_X, 0, 0);
  ctx.escena.add(retractor.grupo);

  // 3. Estación Derecha (x = +10.5): Carretera real + Auto 3D
  const auto = crearEscenaAuto();
  auto.grupo.position.set(ESTACIONES.AUTO_X, 0, 0);
  ctx.escena.add(auto.grupo);

  // 4. Estación Izquierda (x = -9.5): Mesa de madera con vetas sobre la pradera con chip y batería
  const texMadera = obtenerTexturasCinturon().madera;
  const mesaMitos = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.24, 2.8),
    crearMaterialToon(0xffffff, texMadera)
  );
  mesaMitos.position.set(ESTACIONES.MITOS_X, 0.12, 0);
  mesaMitos.castShadow = true;
  mesaMitos.receiveShadow = true;
  agregarAristasNegras(mesaMitos);
  ctx.escena.add(mesaMitos);

  const mito = crearMitoElectrico();
  mito.grupo.position.set(ESTACIONES.MITOS_X, 0.24, 0);
  mito.grupoChip.position.set(-1.35, 0, 0);
  mito.grupoBateria.position.set(1.35, 0, 0);
  ctx.escena.add(mito.grupo);

  // 5. Estación Lejana Derecha (x = +19.5): Primos mecánicos
  const primos = crearPrimosMecanicos();
  primos.grupo.position.set(ESTACIONES.PRIMOS_X, 0, 0);
  ctx.escena.add(primos.grupo);

  // 6. Personaje final junto al retractor (solo entra en beat 24)
  const personaje = crearPersonajeBailando({ escala: 0.90 });
  personaje.grupo.visible = false;
  ctx.escena.add(personaje.grupo);

  // Flechas 3D deterministas (nacen y mueren dentro de cada beat)
  const flechaRoja = crearFlecha3D({
    colorHex: PALETA_CINTURON.unaRoja,
    grosor: 0.06,
    longitudPunta: 0.25,
    nombre: 'flecha_roja',
  });
  const flechaAzul = crearFlecha3D({
    colorHex: PALETA_CINTURON.resorteAzul,
    grosor: 0.06,
    longitudPunta: 0.25,
    nombre: 'flecha_azul',
  });
  const flechaVerde = crearFlecha3D({
    colorHex: PALETA_CINTURON.centrifugoVerde,
    grosor: 0.06,
    longitudPunta: 0.25,
    nombre: 'flecha_verde',
  });
  for (const f of [flechaRoja, flechaAzul, flechaVerde]) {
    f.grupo.visible = false;
    ctx.escena.add(f.grupo);
  }

  // Polvo de impacto determinista para los clics de bloqueo
  const polvoClic = crearPolvoImpacto(new THREE.Vector3(0.84, 1.35, 0.3), 0, {
    cantidad: 8,
    duracion: 0.65,
    radioDispersion: 0.72,
    alturaMaxima: 0.35,
    radioEsfera: 0.12,
    color: PALETA_CINTURON.bolitaLaton,
    semilla: 707,
  });
  polvoClic.grupo.visible = false;
  ctx.escena.add(polvoClic.grupo);

  // Capa de subtítulos karaoke dinámicos de estudio
  const contenedor = document.getElementById('app') || document.body;
  const subtitulos = crearSubtitulosDinamicos(contenedor);

  Object.assign(ctx.objetos, {
    inicializado: true,
    mundo,
    retractor,
    auto,
    mesaMitos,
    mito,
    primos,
    personaje,
    flechaRoja,
    flechaAzul,
    flechaVerde,
    polvoClic,
    subtitulos,
  });

  return ctx.objetos;
}

/**
 * Actualiza el mundo vivo continuo (nubes, briznas, árboles, hormiguita) y reinicia
 * únicamente las guías temporales sin borrar jamás las estaciones del mundo.
 */
export function prepararFrameVivo(ctx) {
  const o = inicializarEscenaCinturon(ctx);

  // Entorno exterior soleado con separación atmosférica (niebla pastel suave) y desenfoque óptico DoF
  ctx.configurarEntorno({
    preset: 'estudio_claro',
    fondoHex: PALETA_CINTURON.cieloPastel,
    luzSolIntensidad: 1.48,
    luzSolColor: 0xfffdf5,
    luzHemiIntensidad: 1.08,
    mostrarCesped: false,
    niebla: { colorHex: PALETA_CINTURON.cieloPastel, cerca: 18, lejos: 56 },
    desenfoqueOptico: {
      activo: true,
      autoFoco: true,
      zonaNitida: 2.3,
      rangoDesenfoque: 9.5,
      radioMaxPx: 5.5,
    },
  });

  // Vida continua del entorno en cada frame
  o.mundo.actualizar(ctx.tGlobal);

  // Actualizar subtítulos dinámicos palabra por palabra sincronizados al beat actual (ctx.beatActual es string id)
  if (o.subtitulos && ctx.beatActual) {
    const idBeat = typeof ctx.beatActual === 'string' ? ctx.beatActual : ctx.beatActual.id;
    o.subtitulos.actualizarPorTiempoGlobal(idBeat, ctx.tGlobal);
  }

  // Todas las estaciones existen siempre en el mundo continuo
  o.retractor.grupo.visible = true;
  o.retractor.reiniciar();
  o.retractor.grupo.position.set(ESTACIONES.RETRACTOR_X, 0, 0);

  o.auto.grupo.visible = true;
  o.auto.grupo.position.set(ESTACIONES.AUTO_X, 0, 0);
  o.auto.fijarEstado({ xAuto: 0, mostrarIndicador: true });

  o.mesaMitos.visible = true;
  o.mito.grupo.visible = true;
  o.mito.grupoChip.visible = true;
  o.mito.grupoBateria.visible = true;
  o.mito.grupoChip.position.set(-1.35, 0, 0);
  o.mito.grupoChip.rotation.set(0, 0, 0);
  o.mito.grupoBateria.position.set(1.35, 0, 0);
  o.mito.cruzRoja.visible = false;
  o.mito.cruzRoja.rotation.set(0, 0, 0);
  o.mito.cruzRoja.scale.set(1, 1, 1);

  o.primos.grupo.visible = true;
  o.primos.grupo.position.set(ESTACIONES.PRIMOS_X, 0, 0);
  for (const it of o.primos.items) {
    it.item.scale.setScalar(1);
    it.engrane.fijarAngulo(ctx.tGlobal * 0.6);
  }

  o.personaje.grupo.visible = false;
  o.polvoClic.grupo.visible = false;

  // Guías temporales apagadas por defecto (ciclo de vida estricto por beat)
  for (const f of [o.flechaRoja, o.flechaAzul, o.flechaVerde]) {
    f.grupo.visible = false;
    f.actualizar({ x: 0, y: 0, z: 0 }, { x: 0, y: 0.001, z: 0 }, 0);
  }

  return o;
}

/**
 * Física cinemática acoplada: vincula exactamente el ángulo del carrete con la longitud
 * de cinta desplegada (ΔL = r · Δθ) para que nunca "patine" la cinta.
 */
export function acoplarCintaYCarrete(retractor, anguloRad, { base = 0.68, factor = 0.24, max = 1.42 } = {}) {
  retractor.fijarAnguloCarrete(anguloRad);
  const ext = Math.max(0.45, Math.min(max, base + Math.max(0, anguloRad) * factor));
  retractor.fijarExtensionCinta(ext);
}

/**
 * Rebote elástico físico amortiguado (resorte-amortiguador real, cero temblor artificial).
 */
export function reboteAmortiguado(tDesdeImpacto, frecuencia = 34, amortiguacion = 9) {
  if (tDesdeImpacto <= 0) return 0;
  return Math.exp(-amortiguacion * tDesdeImpacto) * Math.sin(frecuencia * tDesdeImpacto);
}

/**
 * Cámara continua cinematográfica (sin deriva temblorosa artificial):
 * interpola suavemente de `inicio` a `fin` garantizando continuidad espacial exacta entre beats.
 */
export function camaraContinua(ctx, inicio, fin, progreso, curva = easing.easeInOutCubic) {
  const f = progresoTramo(progreso, 0, 1, curva);
  ctx.camaraRig.posicion.set(
    mezclar(inicio.pos[0], fin.pos[0], f),
    mezclar(inicio.pos[1], fin.pos[1], f),
    mezclar(inicio.pos[2], fin.pos[2], f)
  );
  ctx.camaraRig.objetivo.set(
    mezclar(inicio.obj[0], fin.obj[0], f),
    mezclar(inicio.obj[1], fin.obj[1], f),
    mezclar(inicio.obj[2], fin.obj[2], f)
  );
  ctx.camaraRig.zoom = mezclar(inicio.zoom, fin.zoom, f);
  if (typeof ctx.camaraRig.aplicar === 'function') {
    ctx.camaraRig.aplicar();
  } else {
    ctx.camara.position.copy(ctx.camaraRig.posicion);
    ctx.camara.lookAt(ctx.camaraRig.objetivo);
    ctx.camara.zoom = ctx.camaraRig.zoom;
    ctx.camara.updateProjectionMatrix();
  }
}

export function etiquetaZonaSegura(ctx, posicion3D, texto, opacidad, desfaseX = -65, desfaseY = 95) {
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

export function ventanaOpacidad(progreso, ini = 0.14, fin = 0.88, rampa = 0.08) {
  if (progreso < ini || progreso > fin) return 0;
  if (progreso < ini + rampa) return (progreso - ini) / rampa;
  if (progreso > fin - rampa) return (fin - progreso) / rampa;
  return 1;
}
