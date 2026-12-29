// @libreria/puente_cartoon_3d_2d.js
// Puente del estilo "2D en mundo 3D" (herramientas_externas/claude-animated-shorts)
// hacia el motor determinista de VIDEOCODE (@motor/timeline + @libreria/*).
// Modo HIBRIDO: escena y personajes 3D (Three.js) + caras/expresiones 2D y
// titulares/subtitulos en capa 2D (capas2d) encima del canvas WebGL.
// Todo en espanol. 720x1280, 30 fps. Determinista: sin Math.random / Date.now /
// performance.now. Fuente de limites duros: reglas/limites_duros.json.

import * as THREE from 'three';
import {
  crearSincronizadorAnclas,
  ventanaOpacidad,
  pulso,
  escalonar,
  oscilacion,
  aplicarEntrada2D,
} from '@libreria/ritmo.js';
import { aplicarAtmosfera, coreografiaCamara3D, ATMOSFERAS_3D } from '@libreria/camara3d.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { crearCapa2D } from '@libreria/capas2d.js';
import { crearActor } from '@libreria/personajes3d/actor.js';

const COLORES_PIEL = { claro: '#ffe2c2' };
const COLORES_ROPA = { chaqueta: '#357650' };
const color = (c) => (c === undefined ? undefined : `#${new THREE.Color(c).getHexString()}`);
const CARAS = { shock: 'panico', grin: 'risa', smile: 'feliz' };
const POSES = { neutral: 'respirar', caminar: 'caminar', hablar: 'hablar', sorpresa: 'asustarse', sentarse: 'sentado' };
/** Persona de la base única con las órdenes de este puente: posar(nombre) y cambiarExpresion(nombre). */
function crearPersonajePuente({ nombre, escala = 1, altura, colorPiel, colorRopa, base = /^(ana|maria|mama|hija)/i.test(nombre) ? 'mujer' : 'hombre' }) {
  const a = crearActor({ base, piel: color(colorPiel), colores: { ropa: color(colorRopa) } }, { altura }); a.grupo.scale.setScalar(escala); let t = 0; const cambiar = a.cambiarExpresion;
  return Object.assign(a, { reloj(x) { t = x; }, posar: (n) => a.actualizar({ animacion: POSES[n] || n, t }), cambiarExpresion: (n) => cambiar(CARAS[n] || n), actualizarRostro() {} });
}
import { camaraPorPlanos } from '@motor/camaraPlanos.js';
import { PLANOS_3D, MOVIMIENTOS_3D, construirPlanosCamara } from '@libreria/presets_camara_3d.js';

// ---------------------------------------------------------------------------
// 1. Preset de look medido del estilo "2D en mundo 3D" (720x1280)
// Adaptado de herramientas_externas/claude-animated-shorts/templates/bridge/
// y references/STYLE_BIBLE.md
// ---------------------------------------------------------------------------

export const ESTILO_CARTOON_3D_2D = {
  // Colores (paleta del estilo cartoon 3D)
  cieloDia: '#5e93d9',
  horizonteDia: '#b8d0ec',
  tintaPlum: '#201628',      // contorno de personajes (plum)
  tintaMundo: '#0b0a0c',     // contorno del mundo 3D (casi negro)
  piel: COLORES_PIEL.claro,
  ropaBase: COLORES_ROPA.chaqueta,

  // Valores de camara y DOF
  inkPx: 1.5,                // grosor de tinta en pantalla (px)
  dofCInf: 10,               // cInf px de desenfoque (CU / MS)
  camaraGlideMin: 18,        // frames de glide suave (minimo)
  camaraGlideMax: 40,        // frames de glide suave (maximo)
  holdCreepMin: 0.0015,      // push-in durante holds (%/frame)
  holdCreepMax: 0.0035,
  rollGrados: 4.5,           // rolls de camara (grados)

  // Formula de guion del skill externo (orden de actos)
  formulaGuion: [
    'hook', 'setting', 'escalacion', 'misterio', 'pivote', 'explicacion', 'consecuencia', 'callback',
  ],
};

// Colores de acto (fondo pastel por acto, estilo del skill externo)
export const COLORES_ACTO = {
  durazno: '#f4c2a3',
  menta: '#a8e6cf',
  lavanda: '#d8b4fe',
  azul: '#91aac0',
  verde: '#97bc67',
  naranja: '#f4a261',
};

// ---------------------------------------------------------------------------
// 2. Mapeo de la formula de guion del skill externo a estructura de beats
// ---------------------------------------------------------------------------

/**
 * Convierte una lista de hechos (con fuente) en la estructura de actos del
 * skill "2D en mundo 3D", asignando `tipo` y `titularSugerido` a cada beat.
 *
 * @param {Array<{texto: string, fuente?: string}>} hechos - hechos verificados
 * @returns {Array<{tipo: string, titularSugerido: string, texto: string, fuente?: string}>}
 */
export function mapearFormulaAGuion(hechos) {
  const tipos = ESTILO_CARTOON_3D_2D.formulaGuion;
  const beats = [];
  const n = hechos.length;

  for (let i = 0; i < tipos.length; i++) {
    const tipo = tipos[i];
    const hecho = hechos[i % n] || { texto: '', fuente: '' };
    let titularSugerido = '';

    switch (tipo) {
      case 'hook': titularSugerido = 'EL HECHO IMPOSIBLE'; break;
      case 'setting': titularSugerido = 'CONTEXTO Y LUGAR'; break;
      case 'escalacion': titularSugerido = 'LAS APUESTAS SUBEN'; break;
      case 'misterio': titularSugerido = 'PERO ESPERA'; break;
      case 'pivote': titularSugerido = 'VERAS, ES ASI'; break;
      case 'explicacion': titularSugerido = 'LA ANALOGIA COTIDIANA'; break;
      case 'consecuencia': titularSugerido = 'LA REGLA QUE CREE'; break;
      case 'callback': titularSugerido = 'CIERRE CON GIRO'; break;
      default: titularSugerido = `BEAT ${i + 1}`;
    }

    beats.push({ tipo, titularSugerido, texto: hecho.texto, fuente: hecho.fuente });
  }

  return beats;
}

/**
 * Crea un esqueleto de guion estilo "2D en mundo 3D" a partir de hechos.
 * Devuelve un array de descripciones de beat listas para rellenar en guion.json.
 *
 * @param {Array<{texto: string, fuente?: string}>} hechos
 * @returns {Array<Object>}
 */
export function crearEsqueletoGuion(hechos) {
  return mapearFormulaAGuion(hechos).map((b, i) => ({
    id: `beat_${String(i + 1).padStart(2, '0')}`,
    tipo: b.tipo,
    titularSugerido: b.titularSugerido,
    texto: b.texto,
    fuente: b.fuente,
    pausaPreSeg: 0.08,
    pausaPostSeg: 0.32,
    duracionMinSeg: 3,
    sfx: [
      { nombre: 'pop_titulo', enSeg: 0.04, volumenDb: -6, clase: 'titulo' },
      { nombre: 'whoosh_entrada', enProgreso: 0.3, volumenDb: -8, clase: 'movimiento' },
      { nombre: 'impacto_suave', enProgreso: 0.72, volumenDb: -6, clase: 'impacto' },
    ],
  }));
}

// ---------------------------------------------------------------------------
// 3. Fábrica de beats estilo "2D en mundo 3D" (modo hibrido 3D + 2D)
// ---------------------------------------------------------------------------

/**
 * Crea un beat compatible con @motor/timeline ({ id, duracion, preparar(ctx),
 * actualizar(ctx, tLocal, progreso), destruir(ctx) }) usando el estilo
 * "2D en mundo 3D" en modo hibrido:
 *   - Escena 3D activa (atmosfera, sol congelado por shot, niebla = color horizonte)
 *   - Personajes 3D con contorno negro + rostro 2D (libreria/personajes3d)
 *   - Camara 3D por planos (camaraPorPlanos de motor/camaraPlanos.js)
 *   - Capa 2D encima (capas2d): titulares HUD y subtitulos
 *
 * @param {Object} opciones
 * @param {string} opciones.id - id del beat (ej. 'beat_01')
 * @param {number} opciones.numero - numero secuencial del beat
 * @param {Object} opciones.anclas - objeto ANCLAS de utileria/anclasPalabras.js
 * @param {number} opciones.duracion - duracion del beat en segundos
 * @param {string} [opciones.tipo='hook'] - tipo de acto del guion
 * @param {string} [opciones.titular] - texto del titular superior
 * @param {string} [opciones.palabraAcento] - palabra con color de acento
 * @param {string} [opciones.colorAcento='naranja'] - clave de COLORES_ACTO
 * @param {string} [opciones.fondo] - color hex del fondo del acto
 * @param {boolean} [opciones.mundo3D=true] - activa atmosfera 3D toon
 * @param {Object[]} [opciones.personajes] - [{ nombre, semilla, escala, colorPiel, colorRopa }]
 * @param {Object[]} [opciones.cortesCamara] - secuencia de cortes para camaraPorPlanos
 * @param {string[]} [opciones.sfx] - nombres de SFX de la biblioteca
 * @param {Function} [opciones.construir3D] - (ctx, personajes) => piezas 3D propias del beat
 * @param {Function} [opciones.render3D] - (personajes, tLocal, { tBomba }) => animacion 3D
 * @param {Function} [opciones.render2D] - (capa2d, progreso) => animacion 2D sobre la capa
 * @returns {Object} objeto beat para @motor/timeline
 */
export function crearBeatCartoon3D2D(opciones) {
  const {
    id, numero, anclas, duracion, tipo = 'hook', titular, palabraAcento,
    colorAcento = 'naranja', fondo = COLORES_ACTO.durazno, mundo3D = true,
    personajes = [], cortesCamara = [], sfx = [], construir3D, render3D, render2D,
  } = opciones;

  const A = anclas[id] || { duracion };
  const S = crearSincronizadorAnclas(anclas, id);
  const tBomba = Math.max(0.35, (S.A && S.A[0] ? S.A[0] : 1.41) - 0.04);
  const colorAcentoHex = COLORES_ACTO[colorAcento] || COLORES_ACTO.naranja;

  const fx = crearFXPantalla(null, { id: `fx-${id}`, zIndex: 5600 });
  const transicion = null; // los cortes de camara 3D sustituyen a las transiciones 2D

  // Estado compartido entre preparar y actualizar (modo hibrido)
  let capa2d = null;
  const personajesInst = {};
  const sujetos = new Map(); // para camaraPorPlanos
  let planosCamara = [];

  return {
    id,
    duracion: A.duracion || duracion,
    tipo,
    sfx,
    __meta: {
      estilo: 'cartoon_3d_2d_hibrido',
      fuente: 'herramientas_externas/claude-animated-shorts',
      tipo,
      colores: { fondo, acento: colorAcentoHex },
      tinta: ESTILO_CARTOON_3D_2D.tintaPlum,
      dofCInf: ESTILO_CARTOON_3D_2D.dofCInf,
      modo: 'hibrido', // escena 3D + capa 2D
    },
    preparar(ctx) {
      // ---- Atmosfera 3D (sol congelado por shot, niebla = color horizonte) ----
      if (mundo3D) {
        aplicarAtmosfera(ctx, 'exterior_sol', {
          suelos: ctx.objetos?.suelos || [],
          intensidadSol: 1.35,
          intensidadHemi: 0.72,
          fondoHex: 0x5e93d9,
          niebla: 0xb8d0ec,
        });

        // Suelo amplio (radio >= 40) que se funde con scene.background y Fog:
        // nunca se ven bordes ni vacío blanco al girar la camara.
        const sueloRadio = 40;
        const sueloGeo = new THREE.PlaneGeometry(sueloRadio * 2, sueloRadio * 2);
        const sueloMat = new THREE.MeshToonMaterial({ color: 0xb8d0ec }); // mismo color que horizonte/niebla
        const sueloMesh = new THREE.Mesh(sueloGeo, sueloMat);
        sueloMesh.rotation.x = -Math.PI / 2;
        sueloMesh.position.y = 0;
        sueloMesh.receiveShadow = true;
        sueloMesh.name = `suelo_amplio_${id}`;
        ctx.escena.add(sueloMesh);
      }

      // ---- Personajes 3D (contorno negro + rostro 2D) ----
      for (const p of personajes) {
        const inst = crearPersonajePuente({
          nombre: p.nombre || `personaje_${numero}`,
          escala: p.escala ?? 1,
          colorPiel: p.colorPiel ?? COLORES_PIEL.claro,
          colorRopa: p.colorRopa ?? COLORES_ROPA.chaqueta,
          altura: p.altura ?? 1.75,
        });
        // Posicionar en el mundo antes de registrar el sujeto de camara
        inst.grupo.position.set(p.x ?? 0, 0, p.z ?? 0);
        personajesInst[p.nombre || `p${numero}`] = inst;
        ctx.escena.add(inst.grupo);
        // sujeto para la camara 3D (posicion + mira en la cabeza, en coordenadas mundo)
        const mira = inst.grupo.position.clone().add(inst.cabeza.position);
        sujetos.set(p.nombre || `p${numero}`, {
          p: inst.grupo.position.clone(),
          mira,
          tam: 1.75,
        });
      }

      // ---- Capa 2D encima del WebGL (titulares + subtitulos) ----
      capa2d = crearCapa2D({ id: `capa2d-${id}`, zIndex: 5000 });

      // Ficha editorial para el titular (zona segura titular)
      if (titular) {
        const ficha = capa2d.crearFichaEditorial({
          titulo: titular,
          subtitulo: palabraAcento ? palabraAcento : '',
          colorAcento: colorAcentoHex,
          colorFondo: 'rgba(255, 255, 255, 0.96)',
          colorTexto: '#141414',
          x: 360, y: 150, ancho: 624, banda: 'titular', validarZona: true,
        });
        personajesInst.__titularFicha = ficha;
      }

      // Construccion 3D propia del beat (props, escenario, etc.)
      if (typeof construir3D === 'function') {
        construir3D(ctx, personajesInst);
      }

      // Planos de camara 3D para este beat
      if (cortesCamara.length > 0) {
        planosCamara = construirPlanosCamara(cortesCamara, duracion);
      }
    },
    actualizar(ctx, tLocal, progreso) {
      const p = progreso; // 0..1 del beat

      // ---- Camara 3D por planos (si hay cortes definidos) ----
      if (planosCamara.length > 0) {
        const estado = camaraPorPlanos(planosCamara, tLocal, sujetos);
        const rig = ctx.camaraRig || ctx.rigCamara;
        if (rig && rig.posicion && rig.objetivo) {
          rig.posicion.copy(estado.posicion);
          rig.objetivo.copy(estado.objetivo);
          rig.zoom = estado.zoom;
          if (typeof rig.aplicar === 'function') rig.aplicar();
        } else if (ctx.camara) {
          ctx.camara.position.copy(estado.posicion);
          ctx.camara.lookAt(estado.objetivo);
          ctx.camara.zoom = estado.zoom;
          ctx.camara.updateProjectionMatrix();
        }
        // micro-movimiento determinista para evitar holds estaticos
        const rigFinal = ctx.camaraRig || ctx.rigCamara;
        if (rigFinal && typeof rigFinal.derivaSutil === 'function') {
          rigFinal.derivaSutil(tLocal, 0.15);
        }
      } else if (mundo3D) {
        // Coreografia de camara 3D por defecto (orbita suave)
        coreografiaCamara3D(ctx, {
          tipo: 'orbita', progreso: p, pos: [4, 4, 8], objetivo: [0, 1, 0],
          zoom: 1.0 + 0.05 * p, intensidad: 1, tImpacto: 0.4, semilla: numero,
        });
      }

      // ---- Personajes 3D: poses y rostro ----
      for (const nombre of Object.keys(personajesInst)) {
        if (nombre.startsWith('__')) continue;
        const inst = personajesInst[nombre];
        // Pose por defecto: neutral (el beat puede sobrescribir via render3D)
        inst.reloj(tLocal); inst.posar('neutral');
        inst.actualizarRostro();
      }

      // Render 3D propio del beat (props, animaciones, impacto)
      if (typeof render3D === 'function') {
        render3D(personajesInst, tLocal, { tBomba });
      }

      // ---- Titular 2D (pop seco) ----
      if (titular && personajesInst.__titularFicha) {
        const ficha = personajesInst.__titularFicha;
        const qPop = ventanaOpacidad(tLocal, { inicio: 0, fin: 0.12, rampaIn: 0.02, rampaOut: 0.02 });
        ficha.actualizar(Math.min(1, tLocal / 0.12));
      }

      // ---- Render 2D propio del beat (capa 2D: subtitulos, insignias, flechas) ----
      if (typeof render2D === 'function') {
        render2D(capa2d, p);
      }

      // ---- Efecto de pantalla (flash en el golpe de bomba) ----
      if (p >= tBomba / duracion && p <= (tBomba + 0.15) / duracion) {
        const q = ventanaOpacidad((p * duracion - tBomba) / 0.15, {
          inicio: 0, fin: 1, rampaIn: 0.02, rampaOut: 0.08,
        });
        fx.flash(q, { inicio: 0, duracion: 0.15 });
      }
    },
    destruir(ctx) {
      fx.ocultarTodo();
      if (capa2d && typeof capa2d.destruir === 'function') capa2d.destruir();
      for (const nombre of Object.keys(personajesInst)) {
        const inst = personajesInst[nombre];
        if (inst.grupo && inst.grupo.parent) inst.grupo.parent.remove(inst.grupo);
      }
    },
  };
}
