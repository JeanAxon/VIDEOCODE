import * as THREE from 'three';
import { crearFlecha3D, crearFlujoCurva } from '@libreria/diagramas.js';
import { crearPolvoImpacto } from '@libreria/fx.js';
import { crearPersonajeBailando } from '@libreria/personajeBailando.js';
import { crearMaterialToon } from '@motor/materiales.js';
import {
  PALETA_TREN,
  ALTURA_TOPE_RIEL,
  crearViaRecta,
  crearViaCurva,
  crearMesaAnalogia,
} from './entornoFerroviario.js';
import {
  crearParMontado,
  crearVasosCarton,
  crearPlataformaVagon,
} from './conjuntoRuedas.js';

const ANCHO = 720;
const ALTO = 1280;
const Y_MIN_SEGURA = 350; // ~27.3% (debajo del 24% superior del titular HUD)
const Y_MAX_SEGURA = 905; // ~70.7% (encima del 76% inferior de Shorts)
const X_MIN_SEGURA = 125;
const X_MAX_SEGURA = 550; // ~76.4% (lejos del borde derecho >84% de botones Shorts)

/**
 * Inicializa todos los props 3D deterministas de ruedas_tren_v2 una única vez.
 */
function inicializarEscenaTren(ctx) {
  if (ctx.objetos.inicializado) return ctx.objetos;

  const viaRecta = crearViaRecta({ longitud: 28, semilla: 401 });
  ctx.escena.add(viaRecta.grupo);

  const viaCurva = crearViaCurva({ radioCurva: 7.5, anguloTotal: 1.25, semilla: 505 });
  viaCurva.grupo.visible = false;
  ctx.escena.add(viaCurva.grupo);

  const mesaAnalogia = crearMesaAnalogia();
  mesaAnalogia.grupo.visible = false;
  ctx.escena.add(mesaAnalogia.grupo);

  const parConico = crearParMontado({ tipo: 'conica' });
  ctx.escena.add(parConico.grupo);

  const parCilindrico = crearParMontado({ tipo: 'cilindrica' });
  parCilindrico.grupo.visible = false;
  ctx.escena.add(parCilindrico.grupo);

  const parBala = crearParMontado({ tipo: 'bala' });
  parBala.grupo.visible = false;
  ctx.escena.add(parBala.grupo);

  const vasos = crearVasosCarton();
  vasos.grupo.visible = false;
  ctx.escena.add(vasos.grupo);

  const vagon = crearPlataformaVagon();
  vagon.grupo.visible = false;
  ctx.escena.add(vagon.grupo);

  const personaje = crearPersonajeBailando({ escala: 0.92 });
  personaje.grupo.visible = false;
  ctx.escena.add(personaje.grupo);

  // Flechas 3D técnicas (#1E73BE) y de alerta (#E5392E) — nacen y mueren en cada beat
  const flechaAlerta1 = crearFlecha3D({
    colorHex: PALETA_TREN.alertaRojo,
    grosor: 0.06,
    longitudPunta: 0.26,
    nombre: 'flecha_alerta_1',
  });
  const flechaAlerta2 = crearFlecha3D({
    colorHex: PALETA_TREN.alertaRojo,
    grosor: 0.055,
    longitudPunta: 0.24,
    nombre: 'flecha_alerta_2',
  });
  const flechaTecnica1 = crearFlecha3D({
    colorHex: PALETA_TREN.acentoAzul,
    grosor: 0.06,
    longitudPunta: 0.26,
    nombre: 'flecha_tecnica_1',
  });
  const flechaTecnica2 = crearFlecha3D({
    colorHex: PALETA_TREN.acentoAzulClaro,
    grosor: 0.055,
    longitudPunta: 0.24,
    nombre: 'flecha_tecnica_2',
  });
  for (const f of [flechaAlerta1, flechaAlerta2, flechaTecnica1, flechaTecnica2]) {
    f.grupo.visible = false;
    ctx.escena.add(f.grupo);
  }

  // Flujos sobre la curva para comparar longitud de riel exterior vs interior (beat 05)
  const puntosExt = viaCurva.rielExterior.puntos.map((p) => new THREE.Vector3(p.x, p.y + 0.16, p.z));
  const puntosInt = viaCurva.rielInterior.puntos.map((p) => new THREE.Vector3(p.x, p.y + 0.16, p.z));
  const flujoExterior = crearFlujoCurva(puntosExt, {
    colorHex: PALETA_TREN.alertaRojo,
    cantidad: 22,
    radio: 0.075,
    velocidad: 0.28,
    forma: 'capsula',
    nombre: 'flujo_riel_exterior',
  });
  const flujoInterior = crearFlujoCurva(puntosInt, {
    colorHex: PALETA_TREN.acentoAzul,
    cantidad: 16,
    radio: 0.07,
    velocidad: 0.28,
    forma: 'capsula',
    nombre: 'flujo_riel_interior',
  });
  flujoExterior.malla.visible = false;
  flujoInterior.malla.visible = false;
  ctx.escena.add(flujoExterior.malla, flujoInterior.malla);
  ctx.registrarFX(flujoExterior);
  ctx.registrarFX(flujoInterior);

  // Estela sinusoidal determinista para la oscilación de caza (beat 16)
  const puntosCaza = [];
  for (let i = 0; i <= 48; i++) {
    const z = -5.5 + (i / 48) * 11.0;
    const x = Math.sin(z * 1.35) * 0.28;
    puntosCaza.push(new THREE.Vector3(x, ALTURA_TOPE_RIEL + 0.08, z));
  }
  const geoEstela = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntosCaza), 64, 0.045, 8, false);
  const matEstela = crearMaterialToon(PALETA_TREN.acentoAzul);
  const estelaCaza = new THREE.Mesh(geoEstela, matEstela);
  estelaCaza.name = 'estela_oscilacion_caza';
  estelaCaza.visible = false;
  ctx.escena.add(estelaCaza);

  // Líneas de viento aerodinámico para tren bala (beat 17) y viento lateral (beat 20)
  const grupoViento = new THREE.Group();
  grupoViento.name = 'lineas_viento';
  const matViento = crearMaterialToon(PALETA_TREN.acentoAzulClaro);
  const geoTrazo = new THREE.CapsuleGeometry(0.028, 0.72, 4, 8);
  geoTrazo.rotateX(Math.PI / 2);
  const trazosViento = [];
  for (let i = 0; i < 12; i++) {
    const trazo = new THREE.Mesh(geoTrazo, matViento);
    trazo.userData.sinContorno = true;
    grupoViento.add(trazo);
    trazosViento.push(trazo);
  }
  grupoViento.visible = false;
  ctx.escena.add(grupoViento);

  // Ondas de vibración / chillido en el contacto pestaña-riel (beat 21)
  const grupoOndas = new THREE.Group();
  grupoOndas.name = 'ondas_chillido';
  const matOnda = crearMaterialToon(PALETA_TREN.alertaRojo);
  const arosOnda = [];
  for (let i = 0; i < 3; i++) {
    const geoAro = new THREE.TorusGeometry(0.18 + i * 0.14, 0.022, 8, 28);
    const aro = new THREE.Mesh(geoAro, matOnda);
    aro.userData.sinContorno = true;
    grupoOndas.add(aro);
    arosOnda.push(aro);
  }
  grupoOndas.visible = false;
  ctx.escena.add(grupoOndas);

  // Polvo de impacto determinista para ensamblaje (beat 03) y falla (beat 06)
  const polvoImpacto = crearPolvoImpacto(new THREE.Vector3(0, ALTURA_TOPE_RIEL, 0), 0, {
    cantidad: 8,
    duracion: 0.7,
    radioDispersion: 0.85,
    alturaMaxima: 0.35,
    radioEsfera: 0.14,
    color: PALETA_TREN.fondoCremaMate,
    semilla: 303,
  });
  polvoImpacto.grupo.visible = false;
  ctx.escena.add(polvoImpacto.grupo);

  Object.assign(ctx.objetos, {
    inicializado: true,
    viaRecta,
    viaCurva,
    mesaAnalogia,
    parConico,
    parCilindrico,
    parBala,
    vasos,
    vagon,
    personaje,
    flechaAlerta1,
    flechaAlerta2,
    flechaTecnica1,
    flechaTecnica2,
    flujoExterior,
    flujoInterior,
    estelaCaza,
    grupoViento,
    trazosViento,
    grupoOndas,
    arosOnda,
    polvoImpacto,
  });

  return ctx.objetos;
}

/**
 * Reinicia todos los objetos, planos de corte y guías al comienzo de cada frame
 * para garantizar determinismo total y cero herencia entre beats.
 */
export function reiniciarEstadoFrame(ctx) {
  const o = inicializarEscenaTren(ctx);

  // Ocultar entornos y props
  o.viaRecta.grupo.visible = false;
  o.viaCurva.grupo.visible = false;
  o.mesaAnalogia.grupo.visible = false;
  o.parConico.grupo.visible = false;
  o.parCilindrico.grupo.visible = false;
  o.parBala.grupo.visible = false;
  o.vasos.grupo.visible = false;
  o.vagon.grupo.visible = false;
  o.personaje.grupo.visible = false;
  o.flujoExterior.malla.visible = false;
  o.flujoInterior.malla.visible = false;
  o.estelaCaza.visible = false;
  o.grupoViento.visible = false;
  o.grupoOndas.visible = false;
  o.polvoImpacto.grupo.visible = false;

  // Limpiar planos de corte en todos los objetos
  o.viaRecta.aplicarPlanoCorteRieles(null);
  o.parConico.aplicarPlanoCorte(null);
  o.parCilindrico.aplicarPlanoCorte(null);
  o.parBala.aplicarPlanoCorte(null);
  o.vasos.aplicarPlanoCorte(null);

  // Restaurar colores, posiciones y separaciones base
  for (const par of [o.parConico, o.parCilindrico, o.parBala]) {
    par.grupo.position.set(0, par.alturaCentroY, 0);
    par.grupo.rotation.set(0, 0, 0);
    par.fijarSeparacionAxial(0);
    par.girar(0);
    par.resaltarPestanas(false);
    par.fijarColorRuedas(PALETA_TREN.acero);
  }
  o.vasos.grupo.position.set(0, o.vasos.rCentro, 0);
  o.vasos.grupo.rotation.set(0, 0, 0);
  o.vasos.pivote.rotation.set(0, 0, 0);
  o.vasos.fijarSeparacion(0);

  o.vagon.grupo.position.set(0, 0, 0);
  o.vagon.grupo.rotation.set(0, 0, 0);
  o.vagon.girarRuedas(0);

  // Apagar todas las flechas
  for (const f of [o.flechaAlerta1, o.flechaAlerta2, o.flechaTecnica1, o.flechaTecnica2]) {
    f.grupo.visible = false;
    f.actualizar({ x: 0, y: 0, z: 0 }, { x: 0, y: 0.001, z: 0 }, 0);
  }

  return o;
}

/**
 * Configura fondo claro mate según la paleta de FORMULA_STUPY_DOO.md (brillo > 0.55, contraste <= 0.24).
 * @param {object} ctx
 * @param {'verde'|'crema'|'arena'} [tono='verde']
 */
export function configurarFondoClaro(ctx, tono = 'verde') {
  const mapaFondo = {
    verde: PALETA_TREN.fondoVerdeMate,
    crema: PALETA_TREN.fondoCremaMate,
    arena: PALETA_TREN.fondoArenaMate,
  };
  const hex = mapaFondo[tono] ?? PALETA_TREN.fondoVerdeMate;
  ctx.configurarEntorno({
    preset: 'estudio_claro',
    fondoHex: hex,
    luzSolIntensidad: 1.48,
    luzSolColor: 0xfffdf5,
    luzHemiIntensidad: 1.08,
    mostrarCesped: false,
  });
  const o = ctx.objetos;
  if (o.viaRecta?.suelo) {
    o.viaRecta.suelo.material.color.setHex(hex);
  }
  if (o.viaCurva?.suelo) {
    o.viaCurva.suelo.material.color.setHex(hex);
  }
}

/**
 * Proyecta una etiqueta 3D respetando estrictamente la zona segura de YouTube Shorts:
 * - Y entre 27% y 71% (lejos del titular HUD superior y del pie de Shorts)
 * - X entre 17% y 76% (lejos del borde derecho de botones de Shorts)
 */
export function etiquetaZonaSegura(ctx, posicion3D, texto, opacidad, desfaseX = -70, desfaseY = 110) {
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
 * Helper para aplicar cámara determinista + micro-deriva sutil (sin órbitas pasivas).
 */
export function fijarCamara(ctx, pos, obj, zoom, intensidadDeriva = 0.65) {
  ctx.camaraRig.posicion.set(pos[0], pos[1], pos[2]);
  ctx.camaraRig.objetivo.set(obj[0], obj[1], obj[2]);
  ctx.camaraRig.zoom = zoom;
  ctx.camaraRig.derivaSutil(ctx.tGlobal, intensidadDeriva);
}

/**
 * Calcula opacidad con entrada/salida limpia dentro de una ventana normalizada [ini, fin] del beat.
 */
export function ventanaOpacidad(progreso, ini = 0.14, fin = 0.88, rampa = 0.08) {
  if (progreso < ini || progreso > fin) return 0;
  if (progreso < ini + rampa) return (progreso - ini) / rampa;
  if (progreso > fin - rampa) return (fin - progreso) / rampa;
  return 1;
}
