import * as THREE from 'three';
import { crearGestorEscena } from '@libreria/estadoEscena.js';
import { aplicarAtmosfera } from '@libreria/camara3d.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { crearFlujoCurva } from '@libreria/diagramas.js';
import {
  crearPolvoImpacto,
  crearLineasVelocidad3D,
  crearOndasAlerta3D,
  crearEstallido3D,
  crearAnilloPulso3D,
} from '@libreria/fx.js';
import { crearPersonajeBailando } from '@libreria/personajeBailando.js';
import { proyectarEtiquetaSegura } from '@libreria/zonaSegura.js';
import { ventanaOpacidad as ventanaOpacidadBase } from '@libreria/ritmo.js';
import { crearMaterialToon } from '@motor/materiales.js';
import { ANCLAS } from './anclasPalabras.js';
import { PALETA_V3, ALTURA_TOPE_RIEL, HOLGURA_MAX } from './paletaTren.js';
import { EST } from './rutaCamara.js';
import { crearFlechaPrecision, crearCotaCAD } from './flechasPrecision.js';
import {
  crearPaisajeFerroviario,
  crearViaRecta,
  crearViaCurva,
  crearCarreteraAuto,
  crearViaductoBala,
  crearMesaLaboratorio,
} from './entornoFerroviario.js';
import {
  crearParMontado,
  crearLocomotora3D,
  crearAutoDiferencial3D,
  crearTrenBala3D,
  crearVasosPrueba,
} from './vehiculosYMecanismos.js';
import { crearCapasHibridas2D } from './capasHibridas2D.js';

/**
 * Construye UN SOLO MUNDO CONTINUO DE 5 ESTACIONES PERMANENTES usando @libreria/estadoEscena.js.
 * REGLA DE PERMANENCIA: las 5 estaciones, sus vías y sus vehículos principales NUNCA se ocultan ni se borran
 * entre beats; la cámara vuela entre ellas en plano secuencia sin cortes.
 */
export function obtenerGestorTrenV3(ctx) {
  return crearGestorEscena(ctx, {
    clave: 'gestorTrenV3Continuo',
    construir(c, gs) {
      // 1) Mundo continuo (pradera única, colinas, árboles, nubes y andén estación)
      const paisaje = gs.registrar('paisaje', crearPaisajeFerroviario({ semilla: 901 }), { agregarAEscena: true, visibleBase: true });

      // 2) Las 5 estaciones permanentes colocadas a lo largo del eje X
      const mesa = gs.registrar('mesa', crearMesaLaboratorio({ offsetX: EST.MESA_X }), { agregarAEscena: true, visibleBase: true });
      const carretera = gs.registrar('carretera', crearCarreteraAuto({ offsetX: EST.AUTO_X }), { agregarAEscena: true, visibleBase: true });
      const viaRecta = gs.registrar('viaRecta', crearViaRecta({ longitud: 28, semilla: 401 }), { agregarAEscena: true, visibleBase: true });
      const viaCurva = gs.registrar('viaCurva', crearViaCurva({ radioCurva: 8.5, anguloTotal: 1.45, semilla: 505, offsetX: EST.CURVA_X }), { agregarAEscena: true, visibleBase: true });
      const viaducto = gs.registrar('viaducto', crearViaductoBala({ offsetX: EST.BALA_X }), { agregarAEscena: true, visibleBase: true });

      // 3) Vehículos y mecanismos permanentes en sus respectivas estaciones
      const locomotora = gs.registrar('locomotora', crearLocomotora3D(), { agregarAEscena: true, visibleBase: true });
      const locomotoraRecta = gs.registrar('locomotoraRecta', crearLocomotora3D(), { agregarAEscena: true, visibleBase: false });

      const autoDif = gs.registrar('autoDif', crearAutoDiferencial3D(), { agregarAEscena: true, visibleBase: true });
      // Rotado PI para que su diferencial trasero mire hacia +Z (cuarta pared abierta!)
      autoDif.grupo.rotation.y = Math.PI;
      autoDif.grupo.position.set(EST.AUTO_X, 0.06, 0);

      const trenBala = gs.registrar('trenBala', crearTrenBala3D(), { agregarAEscena: true, visibleBase: true });
      trenBala.grupo.position.set(EST.BALA_X, viaducto.yBaseRiel, 0);

      const parConico = gs.registrar('parConico', crearParMontado({ tipo: 'conica' }), { agregarAEscena: true, visibleBase: true });
      const parCilindrico = gs.registrar('parCilindrico', crearParMontado({ tipo: 'cilindrica' }), { agregarAEscena: true, visibleBase: false });

      const vasosBoca = gs.registrar('vasosBoca', crearVasosPrueba({ modo: 'boca' }), { agregarAEscena: true, visibleBase: true });
      const vasosFondo = gs.registrar('vasosFondo', crearVasosPrueba({ modo: 'fondo' }), { agregarAEscena: true, visibleBase: true });

      const personaje = gs.registrar('personaje', crearPersonajeBailando({ escala: 0.96 }), { agregarAEscena: true, visibleBase: false });

      // 4) Flechas de precisión CAD (finas y exactas, calibre macro y escena) + Cotas dobles CAD (<--->)
      const flechaMacroRoja = gs.registrar('flechaMacroRoja', crearFlechaPrecision({ colorHex: PALETA_V3.alertaRojo, calibre: 'macro', nombre: 'fm_roja' }), { agregarAEscena: true });
      const flechaMacroAzul = gs.registrar('flechaMacroAzul', crearFlechaPrecision({ colorHex: PALETA_V3.acentoAzul, calibre: 'macro', nombre: 'fm_azul' }), { agregarAEscena: true });
      const flechaEscenaRoja = gs.registrar('flechaEscenaRoja', crearFlechaPrecision({ colorHex: PALETA_V3.alertaRojo, calibre: 'escena', nombre: 'fe_roja' }), { agregarAEscena: true });
      const flechaEscenaAzul1 = gs.registrar('flechaEscenaAzul1', crearFlechaPrecision({ colorHex: PALETA_V3.acentoAzul, calibre: 'escena', nombre: 'fe_azul1' }), { agregarAEscena: true });
      const flechaEscenaAzul2 = gs.registrar('flechaEscenaAzul2', crearFlechaPrecision({ colorHex: PALETA_V3.acentoAzulClaro, calibre: 'escena', nombre: 'fe_azul2' }), { agregarAEscena: true });

      const cotaAzul = gs.registrar('cotaAzul', crearCotaCAD({ colorHex: PALETA_V3.acentoAzul, calibre: 'macro', nombre: 'cota_azul' }), { agregarAEscena: true });
      const cotaRoja = gs.registrar('cotaRoja', crearCotaCAD({ colorHex: PALETA_V3.alertaRojo, calibre: 'macro', nombre: 'cota_roja' }), { agregarAEscena: true });

      // 5) Flujos sobre la curva (en coordenadas mundiales de viaCurva!)
      const ptsExt = viaCurva.rielExterior.puntos.map((p) => new THREE.Vector3(p.x, p.y + 0.14, p.z));
      const ptsInt = viaCurva.rielInterior.puntos.map((p) => new THREE.Vector3(p.x, p.y + 0.14, p.z));
      const flujoExterior = crearFlujoCurva(ptsExt, {
        colorHex: PALETA_V3.alertaRojo, cantidad: 24, radio: 0.068, velocidad: 0.30, forma: 'capsula',
      });
      const flujoInterior = crearFlujoCurva(ptsInt, {
        colorHex: PALETA_V3.acentoAzul, cantidad: 17, radio: 0.064, velocidad: 0.30, forma: 'capsula',
      });
      c.escena.add(flujoExterior.malla, flujoInterior.malla);
      c.registrarFX(flujoExterior);
      c.registrarFX(flujoInterior);

      // Estela sinusoidal acotada a ±HOLGURA_MAX real sobre viaRecta (X=0)
      const ptsCaza = [];
      for (let i = 0; i <= 64; i++) {
        const z = -6.5 + (i / 64) * 13.0;
        const x = Math.sin(z * 1.25) * (HOLGURA_MAX * 0.88);
        ptsCaza.push(new THREE.Vector3(x, ALTURA_TOPE_RIEL + 0.10, z));
      }
      const estelaCaza = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsCaza), 72, 0.036, 8, false),
        crearMaterialToon(PALETA_V3.acentoAzul)
      );
      c.escena.add(estelaCaza);

      // 6) FX 3D deterministas
      const polvoImpacto = gs.registrar('polvoImpacto', crearPolvoImpacto(new THREE.Vector3(0, ALTURA_TOPE_RIEL, 0), 0, {
        cantidad: 7, duracion: 0.68, radioDispersion: 0.72, alturaMaxima: 0.28, radioEsfera: 0.085,
        color: PALETA_V3.cieloEstudio, semilla: 303,
      }), { agregarAEscena: true });
      const lineasVel = gs.registrar('lineasVel', crearLineasVelocidad3D({
        cantidad: 14, colorHex: PALETA_V3.acentoAzulClaro, longitud: 0.95, grosor: 0.022, radio: 1.45, recorrido: 5.5, semilla: 411,
      }), { agregarAEscena: true });
      const ondasAlerta = gs.registrar('ondasAlerta', crearOndasAlerta3D({
        aros: 3, colorHex: PALETA_V3.alertaRojo, radioBase: 0.14, pasoRadio: 0.12, grosor: 0.018,
      }), { agregarAEscena: true });
      const estallido = gs.registrar('estallido', crearEstallido3D({
        cantidad: 10, colorHex: PALETA_V3.amarilloVivo, radioMax: 0.65, tamParticula: 0.052, semilla: 519,
      }), { agregarAEscena: true });
      const anilloPulso = gs.registrar('anilloPulso', crearAnilloPulso3D({
        colorHex: PALETA_V3.acentoAzul, radio: 0.22, grosor: 0.022,
      }), { agregarAEscena: true });

      // 7) Overlays híbridos 2D
      const contenedor = c.renderer?.domElement?.parentElement || document.getElementById('app');
      const fxPantalla = gs.registrarOverlay('fxPantalla', crearFXPantalla(contenedor, { ctx: c }));
      const capas2D = gs.registrarOverlay('capas2D', crearCapasHibridas2D(contenedor));

      // Iluminación y cielo constantes del mundo único (cero saltos de color/luz entre beats!)
      aplicarAtmosfera(c, 'estudio_claro', {
        fondoHex: PALETA_V3.cieloDia,
        intensidadSol: 1.32,
        intensidadHemi: 1.32,
        suelos: [paisaje.suelo],
      });
      paisaje.suelo.material.color.setHex(PALETA_V3.pradera);

      return {
        paisaje, mesa, carretera, viaRecta, viaCurva, viaducto,
        locomotora, locomotoraRecta, autoDif, trenBala,
        parConico, parCilindrico, vasosBoca, vasosFondo, personaje,
        flechaMacroRoja, flechaMacroAzul, flechaEscenaRoja, flechaEscenaAzul1, flechaEscenaAzul2,
        cotaAzul, cotaRoja,
        flujoExterior, flujoInterior, estelaCaza,
        polvoImpacto, lineasVel, ondasAlerta, estallido, anilloPulso,
        fxPantalla, capas2D,
      };
    },
    alReiniciar(reg, c) {
      // PERMANENCIA: mantener SIEMPRE visibles las 5 estaciones y sus vehículos principales
      reg.paisaje.grupo.visible = true;
      reg.mesa.grupo.visible = true;
      reg.carretera.grupo.visible = true;
      reg.viaRecta.grupo.visible = true;
      reg.viaCurva.grupo.visible = true;
      reg.viaducto.grupo.visible = true;
      reg.locomotora.grupo.visible = true;
      reg.autoDif.grupo.visible = true;
      reg.trenBala.grupo.visible = true;
      reg.parConico.grupo.visible = true;
      reg.vasosBoca.grupo.visible = true;
      reg.vasosFondo.grupo.visible = true;

      // Temporales que solo se muestran cuando el beat lo pide
      reg.locomotoraRecta.grupo.visible = false;
      reg.parCilindrico.grupo.visible = false;
      reg.personaje.grupo.visible = false;
      reg.flujoExterior.malla.visible = false;
      reg.flujoInterior.malla.visible = false;
      reg.estelaCaza.visible = false;
      reg.polvoImpacto.grupo.visible = false;
      reg.lineasVel.grupo.visible = false;
      reg.ondasAlerta.grupo.visible = false;
      reg.estallido.grupo.visible = false;
      reg.anilloPulso.grupo.visible = false;

      // Limpiar cortes CAD y estilos base
      reg.viaRecta.aplicarPlanoCorteRieles(null);
      reg.parConico.aplicarPlanoCorte(null);
      reg.parConico.fijarSeparacionAxial(0);
      reg.parConico.resaltarPestanas(false);
      reg.parConico.fijarColorRuedas(PALETA_V3.acero);
      reg.parCilindrico.aplicarPlanoCorte(null);
      reg.parCilindrico.resaltarPestanas(false);
      reg.parCilindrico.fijarColorRuedas(PALETA_V3.acero);

      reg.vasosBoca.aplicarPlanoCorte(null);
      reg.vasosBoca.fijarSeparacion(0);
      reg.vasosFondo.aplicarPlanoCorte(null);
      reg.vasosFondo.fijarSeparacion(0);

      reg.locomotora.fijarOpacidad(1);
      reg.locomotora.parDel.resaltarPestanas(false);
      reg.locomotora.parTras.resaltarPestanas(false);
      reg.locomotoraRecta.fijarOpacidad(1);
      reg.locomotoraRecta.parDel.resaltarPestanas(false);
      reg.locomotoraRecta.parTras.resaltarPestanas(false);

      // Estado vivo por defecto de todas las estaciones (continuo con tGlobal) para que
      // ningún objeto del fondo aparezca muerto ni teletransportado durante los travellings!
      const tG = c?.tGlobal || 0;
      reg.paisaje.actualizar(tG);

      // Auto en EST.AUTO_X rodando continuamente con diferencial activo
      reg.autoDif.grupo.position.set(EST.AUTO_X, 0.06, Math.sin(tG * 0.45) * 0.6);
      reg.autoDif.grupo.rotation.set(0, Math.PI, 0);
      reg.autoDif.actualizarGiro(tG * 1.4, tG * 2.3);

      // Par montado en EST.RECTA_X rodando suave centrado
      reg.parConico.posicionarSobreRieles(0, 0);
      reg.parConico.grupo.rotation.y = 0;
      reg.parConico.girar(tG * 1.1);

      // Locomotora en EST.CURVA_X recorriendo suavemente la curva
      const uLocoIdle = 0.30 + ((Math.sin(tG * 0.25) * 0.5 + 0.5) * 0.42);
      reg.locomotora.fijarEnViaCurva(reg.viaCurva, uLocoIdle, { desfaseRadial: 0.04, giroRad: tG * 2.2 });

      const yBaseBala = reg.viaducto.yBaseRiel;
      reg.trenBala.grupo.position.set(EST.BALA_X, yBaseBala, 0);
      reg.trenBala.girarRuedas(tG * 8.0);
      reg.viaducto.desplazarPostes(tG * 14.0);

      // Dos pares de vasos sobre las dos pistas permanentes de la mesa en EST.MESA_X
      const yA = reg.mesa.alturaTopeRielMesa + reg.vasosBoca.radioEnRiel;
      const yB = reg.mesa.alturaTopeRielMesa + reg.vasosFondo.radioEnRiel;
      reg.vasosBoca.grupo.position.set(EST.MESA_X + reg.mesa.xPistaA, yA, 0);
      reg.vasosBoca.grupo.rotation.set(0, 0, 0);
      reg.vasosBoca.pivote.rotation.x = tG * 0.4;
      reg.vasosFondo.grupo.position.set(EST.MESA_X + reg.mesa.xPistaB, yB, 0);
      reg.vasosFondo.grupo.rotation.set(0, 0, 0);
      reg.vasosFondo.pivote.rotation.x = tG * 0.4;

      // Apagar todas las flechas y cotas temporales
      for (const f of [
        reg.flechaMacroRoja, reg.flechaMacroAzul,
        reg.flechaEscenaRoja, reg.flechaEscenaAzul1, reg.flechaEscenaAzul2,
        reg.cotaAzul, reg.cotaRoja,
      ]) {
        f.ocultar();
      }
      reg.fxPantalla.ocultarTodo();
      reg.capas2D.ocultarTodo();
    },
  });
}

export function duracionRealBeat(idBeat, respaldo = 6.5) {
  const d = Number(ANCLAS[idBeat]?.duracion);
  return Number.isFinite(d) && d > 0 ? d : respaldo;
}

/**
 * Prepara el frame del beat en el mundo continuo (cero apagados de estaciones, cero saltos de cielo/luz).
 */
export function prepararFrameV3(ctx, idBeat, tLocal, progreso, { mostrarVelo = 0.80 } = {}) {
  const gestor = obtenerGestorTrenV3(ctx);
  const o = gestor.reiniciar(ctx, { ocultarTodo: false });

  if (mostrarVelo > 0) o.capas2D.mostrarVeloSuperior(mostrarVelo);
  const durReal = duracionRealBeat(idBeat);
  const tReal = typeof progreso === 'number' ? progreso * durReal : Math.min(durReal, Math.max(0, Number(tLocal) || 0));
  o.durReal = durReal;
  o.tReal = tReal;
  o.capas2D.actualizarKaraoke(idBeat, tReal);
  return o;
}

export function etiquetaSeguraV3(ctx, vec3, texto, opacidad, { desfaseX = -65, desfaseY = -95 } = {}) {
  if (opacidad <= 0.02) return;
  proyectarEtiquetaSegura(ctx, vec3, texto, opacidad, {
    desfaseX,
    desfaseY,
    banda: {
      nombre: 'etiquetas3D_v3',
      xMin: 82,
      xMax: 618,
      yMin: 235,
      yMax: 810,
    },
    evitarColision: true,
    margenColision: 14,
  });
}

export function ventanaOp(progreso, inicio = 0.16, fin = 0.88) {
  return ventanaOpacidadBase(progreso, { inicio, fin, rampaIn: 0.08, rampaOut: 0.08 });
}

export function anclaBeat(idBeat) {
  return ANCLAS[idBeat] || null;
}

export function instantePalabra(idBeat, subcadena, progresoRespaldo = 0.5, durOpcional = null) {
  const dur = Number.isFinite(durOpcional) && durOpcional > 0 ? durOpcional : duracionRealBeat(idBeat);
  const a = ANCLAS[idBeat];
  const clave = String(subcadena || '').toUpperCase();
  if (a?.palabras) {
    const hallada = a.palabras.find((w) => String(w.txt || w.palabra || '').toUpperCase().includes(clave));
    if (hallada && Number.isFinite(hallada.t0)) return hallada.t0;
  }
  return progresoRespaldo * dur;
}
