// Demo v4: Skill video-3d-procedural-remotion (Modelado Fino + Texturas PBR + IBL + IK de 2 Huesos + Física Acoplada)
// 14 segundos · 420 frames @ 30 fps · Vertical 9:16 · Sin audio
import * as THREE from 'three';
import { crearEscenaBase, easing, progresoTramo } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { crearEntornoCieloIBL } from './utileria/texturasPBR.js';
import { curvaBombeoHidraulico } from './utileria/fisicaIK.js';
import { crearPersonajeProcedural } from './utileria/personajeProcedural.js';
import {
  crearCalleProcedural,
  crearCasaProcedural,
  crearArbolProcedural,
  crearAutoProcedural,
  crearGatoHidraulico,
  crearLlaveCruz,
  crearPerroProcedural,
} from './utileria/entornoYObjetos.js';
import manifiesto from './proyecto.json';

const FPS = manifiesto.fps || 30;
const contenedor = document.getElementById('app');

// =========================================================================
// 1. ESCENA 3D CON IBL PROCEDURAL Y TRÍO DE LUCES DE ESTUDIO
// =========================================================================
const base = crearEscenaBase({
  contenedor,
  colorFondo: 0xcbe3fc,
  tipoCamara: 'perspectiva',
  fov: 48,
  grosorContorno: 0,
});

base.renderizador.toneMapping = THREE.ACESFilmicToneMapping;
base.renderizador.toneMappingExposure = 1.05;
base.renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
base.escena.environment = crearEntornoCieloIBL(base.renderizador);
base.escena.fog = new THREE.Fog(0xcbe3fc, 28, 72);

// Iluminación de 3 puntos: hemisférica + sol suave + rim light trasero
base.escena.add(new THREE.HemisphereLight(0xdff0ff, 0x8b8378, 0.82));

const luzSol = new THREE.DirectionalLight(0xfff5e4, 1.48);
luzSol.position.set(11, 18, 11);
luzSol.castShadow = true;
luzSol.shadow.mapSize.set(2048, 2048);
luzSol.shadow.camera.near = 2;
luzSol.shadow.camera.far = 55;
const dSom = 16;
luzSol.shadow.camera.left = -dSom;
luzSol.shadow.camera.right = dSom;
luzSol.shadow.camera.top = dSom;
luzSol.shadow.camera.bottom = -dSom;
luzSol.shadow.bias = -0.0003;
luzSol.shadow.normalBias = 0.02;
base.escena.add(luzSol);

const luzContorno = new THREE.DirectionalLight(0xcfe6ff, 0.42);
luzContorno.position.set(-10, 8, -12);
base.escena.add(luzContorno);

const hud = crearHUD({ contenedor });

const capaUI = document.createElement('div');
capaUI.className = 'capa-ui-vertical';
capaUI.innerHTML = `
  <div class="encabezado-acto">
    <div class="etiqueta-acto" id="ui-etiqueta">ACTO 1 · EL PROBLEMA</div>
    <div class="titulo-acto" id="ui-titulo">Llanta pinchada junto a la acera</div>
  </div>
  <div class="pie-estado" id="ui-pie">Skill v4 · Texturas PBR + IK + Física acoplada</div>
`;
contenedor.appendChild(capaUI);

const elEtiqueta = capaUI.querySelector('#ui-etiqueta');
const elTitulo = capaUI.querySelector('#ui-titulo');
const elPie = capaUI.querySelector('#ui-pie');
function actualizarUI(etiqueta, titulo, pie) {
  elEtiqueta.textContent = etiqueta;
  elTitulo.textContent = titulo;
  elPie.textContent = pie;
}

// =========================================================================
// 2. MUNDO PROCEDURAL FINO (1u = 1m)
// =========================================================================
const mundo = new THREE.Group();
mundo.add(crearCalleProcedural({ largo: 44 }));

const casa1 = crearCasaProcedural({ ancho: 6.4, fondo: 5.0, colorMuro: '#ebe2d3', colorTecho: '#7d4a3a', pisos: 2 });
casa1.position.set(-4.4, 0.14, -9.8);
const casa2 = crearCasaProcedural({ ancho: 5.8, fondo: 4.8, colorMuro: '#dce5df', colorTecho: '#4a5d6e', pisos: 1 });
casa2.position.set(3.2, 0.14, -9.6);
mundo.add(casa1, casa2);

[
  { altura: 4.8, semilla: 'ar-1', pos: [-8.8, 0.14, -7.2] },
  { altura: 4.5, semilla: 'ar-2', pos: [-0.7, 0.14, -7.4] },
  { altura: 4.9, semilla: 'ar-3', pos: [7.0, 0.14, -7.0] },
].forEach((a) => {
  const mesh = crearArbolProcedural(a);
  mesh.position.set(...a.pos);
  mundo.add(mesh);
});

const auto = crearAutoProcedural({ color: '#b84a39' });
auto.grupo.position.set(-0.4, 0, -1.6);
mundo.add(auto.grupo);

const ruedaRepuesto = auto.crearRuedaRepuesto();
ruedaRepuesto.grupo.position.set(2.25, 0.34, -0.55);
mundo.add(ruedaRepuesto.grupo);

const gato = crearGatoHidraulico();
gato.grupo.position.set(0.45, 0, -0.78);
mundo.add(gato.grupo);

const llaveCruz = crearLlaveCruz();
mundo.add(llaveCruz.grupo);

const perro = crearPerroProcedural({ color: '#c48a4f', escala: 0.94 });
perro.grupo.position.set(2.15, 0.15, -3.55);
perro.grupo.rotation.y = -Math.PI * 0.62;
mundo.add(perro.grupo);

const persona = crearPersonajeProcedural({
  height: 1.76,
  build: 'average',
  skinTone: '#dfa884',
  hairColor: '#2c2019',
  topStyle: 'jacket',
  topColor: '#275473',
  bottomColor: '#34475c',
  shoeColor: '#2a3038',
  glasses: true,
});
mundo.add(persona.grupo);
base.escena.add(mundo);

const RUEDA_PINCHADA = auto.ruedas[1];

function colocarCamara(camara, pos, objetivo, fov = 48) {
  camara.fov = fov;
  camara.updateProjectionMatrix();
  camara.position.set(pos[0], pos[1], pos[2]);
  camara.lookAt(objetivo[0], objetivo[1], objetivo[2]);
  camara.updateMatrixWorld(true);
}

// =========================================================================
// 3. GUION FÍSICO EN 4 ACTOS (CÁMARA 3/4 LIMPIA + IK REAL + CONTACTO < 1 cm)
// =========================================================================

// ACTO 1 (0.0 - 3.5 s): Diagnóstico preocupado mirando la llanta pinchada (vista 3/4 frontal)
const beat1 = {
  id: 'beat_01_problema',
  duracion: 3.5,
  actualizar(ctx, t, p) {
    const frame = Math.round(t * FPS);
    actualizarUI('ACTO 1 · EL PROBLEMA', 'Llanta pinchada junto a la acera', 'Evaluando el daño antes de actuar');

    auto.actualizarEstado({ alturaGato: 0, llantaPinchada: true, farosEncendidos: false });
    const anclasAuto = auto.obtenerAnclasMundo();

    RUEDA_PINCHADA.grupo.visible = true;
    RUEDA_PINCHADA.grupo.position.set(1.28, 0.28, 0.86);
    RUEDA_PINCHADA.grupo.rotation.set(0, 0, 0);

    ruedaRepuesto.grupo.visible = true;
    ruedaRepuesto.grupo.position.set(2.35, 0.34, -0.58);
    ruedaRepuesto.grupo.rotation.set(0, 0.35, 0);

    gato.grupo.visible = true;
    gato.grupo.position.set(0.32, 0, -0.78);
    gato.actualizar({ progresoElevacion: 0, anguloPalanca: 0.45 });
    llaveCruz.grupo.visible = false;

    const fThink = progresoTramo(t, 0.4, 1.15, easing.easeInOutCubic);
    persona.aplicarPoseCompleta({
      posicion: [1.95, 0, 0.25],
      rotacionY: -Math.PI * 0.42,
      sueloY: 0,
      bajadaPelvis: 0.01,
      torsoPitch: 0.08 * fThink,
      expresion: 'worried',
      frame,
      lookAtMundo: anclasAuto.centroEjeDelDer,
      brazosLibres: {
        izqHombro: [THREE.MathUtils.lerp(0.06, -0.35, fThink), 0, 0.12],
        izqCodo: [THREE.MathUtils.lerp(-0.18, -0.95, fThink), 0, 0],
        derHombro: [THREE.MathUtils.lerp(0.06, -1.18, fThink), 0, -0.22],
        derCodo: [THREE.MathUtils.lerp(-0.18, -1.52, fThink), 0, 0],
      },
    });

    perro.animar(frame, 0.24);

    const fCam = easing.easeInOutCubic(p);
    colocarCamara(
      ctx.camara,
      [
        THREE.MathUtils.lerp(3.85, 3.25, fCam),
        THREE.MathUtils.lerp(1.92, 1.66, fCam),
        THREE.MathUtils.lerp(3.15, 2.55, fCam),
      ],
      [1.05, 0.85, -0.62],
      48,
    );
  },
};

// ACTO 2 (3.5 - 7.0 s): Bombeo real del gato hidráulico (Mano derecha clavada por IK a puntaPalanca, pies en y = 0)
const beat2 = {
  id: 'beat_02_gato_hidraulico',
  duracion: 3.5,
  actualizar(ctx, t, p) {
    const tGlobal = 3.5 + t;
    const frame = Math.round(tGlobal * FPS);
    actualizarUI('ACTO 2 · ELEVACIÓN', 'Bombear el gato hidráulico paso a paso', 'Elevación escalonada sincronizada al brazo');

    // Curva física acoplada: 4 bombeos -> el auto solo sube cuando la palanca baja
    const { progresoElevacion, anguloPalanca } = curvaBombeoHidraulico(t, 0.45, 3.25, 4);
    const alturaGato = progresoElevacion * 0.21;

    auto.actualizarEstado({ alturaGato, llantaPinchada: true, farosEncendidos: false });
    const anclasAuto = auto.obtenerAnclasMundo();

    RUEDA_PINCHADA.grupo.visible = true;
    RUEDA_PINCHADA.grupo.position.set(1.28, 0.28 + alturaGato * 0.62, 0.86);
    RUEDA_PINCHADA.grupo.rotation.set(0, 0, 0);

    ruedaRepuesto.grupo.visible = true;
    ruedaRepuesto.grupo.position.set(2.35, 0.34, -0.58);

    gato.grupo.visible = true;
    gato.grupo.position.set(0.32, 0, -0.78);
    gato.actualizar({ progresoElevacion, anguloPalanca });
    const anclasGato = gato.obtenerAnclasMundo();

    llaveCruz.grupo.visible = false;

    // Personaje agachado junto a la empuñadura negra del gato (alcance exacto para IK < 1 cm)
    const posPersona = [0.14, 0, 0.24];
    const manoIzqApoyo = new THREE.Vector3(0.32, 0.40, 0.04);
    persona.aplicarPoseCompleta({
      posicion: posPersona,
      rotacionY: Math.PI,
      sueloY: 0,
      bajadaPelvis: 0.40,
      desplazamientoPelvisZ: -0.08,
      torsoPitch: 0.40 + (0.58 - anguloPalanca) * 0.22,
      expresion: 'focused',
      frame,
      pieIzqMundo: new THREE.Vector3(-0.04, persona.footHeight, 0.28),
      pieDerMundo: new THREE.Vector3(0.32, persona.footHeight, 0.20),
      manoIzqMundo: manoIzqApoyo,
      manoDerMundo: anclasGato.puntaPalanca,
      lookAtMundo: anclasAuto.puntoApoyoGato,
    });

    perro.animar(frame, 0.28);

    // Cámara 3/4 lateral-frontal con margen izquierdo para ver al personaje completo + palanca + rueda
    const fCam = easing.easeInOutCubic(p);
    colocarCamara(
      ctx.camara,
      [
        THREE.MathUtils.lerp(2.75, 2.55, fCam),
        THREE.MathUtils.lerp(1.32, 1.26, fCam),
        THREE.MathUtils.lerp(1.55, 1.38, fCam),
      ],
      [0.35, 0.56, -0.15],
      50,
    );
  },
};

// ACTO 3 (7.0 - 10.5 s): 3 fases físicas reales con ambas manos por IK:
//   0.0-1.35s: girar llave cruz sobre la tuerca (ambas manos pegadas a agarreIzq / agarreDer)
//   1.35-2.35s: retirar llanta pinchada con ambas manos y apoyarla en el suelo
//   2.35-3.50s: tomar repuesto con ambas manos, encajar en el eje y bajar el auto
const beat3 = {
  id: 'beat_03_cambio_llanta',
  duracion: 3.5,
  actualizar(ctx, t, p) {
    const tGlobal = 7.0 + t;
    const frame = Math.round(tGlobal * FPS);

    const fBajada = progresoTramo(t, 2.95, 3.45, easing.easeInOutCubic);
    const alturaGato = (1 - fBajada) * 0.21;
    const montajeCompleto = t >= 2.85;

    auto.actualizarEstado({
      alturaGato,
      llantaPinchada: !montajeCompleto,
      farosEncendidos: false,
    });
    const anclasAuto = auto.obtenerAnclasMundo();

    gato.grupo.visible = true;
    gato.grupo.position.set(0.32, 0, -0.78);
    gato.actualizar({ progresoElevacion: 1 - fBajada, anguloPalanca: 0.52 });

    let manoIzqObj;
    let manoDerObj;
    let lookObj = anclasAuto.centroEjeDelDer;
    let torsoYaw = 0;

    if (t < 1.35) {
      // FASE 3A: Aflojar tuercas con llave cruz (ambas manos pegadas por IK a los extremos de la llave)
      actualizarUI('ACTO 3 · AFLOJAR TUERCAS', 'Girar la llave cruz con ambas manos', 'Manos sincronizadas a los agarres');
      RUEDA_PINCHADA.grupo.visible = true;
      RUEDA_PINCHADA.grupo.position.set(1.28, 0.28 + alturaGato * 0.62, 0.86);
      RUEDA_PINCHADA.grupo.rotation.set(0, 0, 0);

      ruedaRepuesto.grupo.visible = true;
      ruedaRepuesto.grupo.position.set(2.35, 0.34, -0.58);

      const anclasRueda = RUEDA_PINCHADA.obtenerAnclasMundo();
      llaveCruz.grupo.visible = true;
      llaveCruz.grupo.position.copy(anclasRueda.tuercaFrontal);
      // 2 impulsos de giro con pausa de esfuerzo
      const fGiro = progresoTramo(t, 0.1, 1.25, easing.easeInOutCubic);
      llaveCruz.grupo.rotation.set(0, 0, fGiro * Math.PI * 1.35);

      const anclasLlave = llaveCruz.obtenerAnclasMundo();
      // Asignar mano más a la izquierda/derecha según orientación actual
      manoIzqObj = anclasLlave.agarreDer;
      manoDerObj = anclasLlave.agarreIzq;
      torsoYaw = Math.sin(fGiro * Math.PI * 2) * 0.1;
    } else if (t < 2.35) {
      // FASE 3B: Agarrar la llanta pinchada por sus bordes opuestos y retirarla hacia un costado
      actualizarUI('ACTO 3 · RETIRAR LLANTA', 'Sacar la llanta dañada con ambas manos', 'Sin objetos flotando: agarre bimanual');
      llaveCruz.grupo.visible = false;

      const fRet = progresoTramo(t, 1.35, 2.30, easing.easeInOutCubic);
      // Coordenadas en espacio local del auto (el auto está en [-0.4, 0, -1.6])
      const lx = THREE.MathUtils.lerp(1.28, 0.25, fRet);
      const ly = THREE.MathUtils.lerp(0.28 + alturaGato * 0.62, 0.34, fRet) + Math.sin(fRet * Math.PI) * 0.14;
      const lz = THREE.MathUtils.lerp(0.86, 1.55, fRet);
      RUEDA_PINCHADA.grupo.visible = true;
      RUEDA_PINCHADA.grupo.position.set(lx, ly, lz);
      RUEDA_PINCHADA.grupo.rotation.set(0, fRet * 0.45, 0);

      ruedaRepuesto.grupo.visible = true;
      ruedaRepuesto.grupo.position.set(2.35, 0.34, -0.58);

      const anclasPinchada = RUEDA_PINCHADA.obtenerAnclasMundo();
      manoIzqObj = anclasPinchada.bordeDer;
      manoDerObj = anclasPinchada.bordeIzq;
      lookObj = anclasPinchada.centro;
      torsoYaw = fRet * 0.28;
    } else {
      // FASE 3C: Cargar la rueda de repuesto con ambas manos y encajarla en el eje
      actualizarUI('ACTO 3 · MONTAR REPUESTO', 'Colocar la llanta nueva en el eje', 'Alineando y bajando el gato');
      llaveCruz.grupo.visible = false;

      // La dañada queda apoyada en el asfalto (y = 0.34)
      RUEDA_PINCHADA.grupo.visible = true;
      RUEDA_PINCHADA.grupo.position.set(0.25, 0.34, 1.55);
      RUEDA_PINCHADA.grupo.rotation.set(0, 0.45, 0);

      const fMon = progresoTramo(t, 2.35, 2.95, easing.easeInOutCubic);
      const ejeMundo = anclasAuto.centroEjeDelDer;
      ruedaRepuesto.grupo.visible = true;
      ruedaRepuesto.grupo.position.set(
        THREE.MathUtils.lerp(1.65, ejeMundo.x, fMon),
        THREE.MathUtils.lerp(0.42, ejeMundo.y, fMon) + Math.sin(fMon * Math.PI) * 0.1,
        THREE.MathUtils.lerp(-0.18, ejeMundo.z, fMon),
      );
      ruedaRepuesto.grupo.rotation.set(0, THREE.MathUtils.lerp(0.35, 0, fMon), 0);

      const anclasRep = ruedaRepuesto.obtenerAnclasMundo();
      manoIzqObj = anclasRep.bordeDer;
      manoDerObj = anclasRep.bordeIzq;
      lookObj = anclasRep.centro;
      torsoYaw = THREE.MathUtils.lerp(-0.22, 0, fMon);
    }

    // Personaje agachado mirando hacia la rueda (-Z) con cámara lateral 3/4 (+X)
    // Así se ven al mismo tiempo rostro, ambos brazos IK, llave cruz y llanta sin espalda bloqueando
    persona.aplicarPoseCompleta({
      posicion: [0.92, 0, 0.24],
      rotacionY: Math.PI,
      sueloY: 0,
      bajadaPelvis: 0.38,
      desplazamientoPelvisZ: -0.09,
      torsoPitch: 0.34,
      torsoYaw,
      expresion: 'focused',
      frame,
      pieIzqMundo: new THREE.Vector3(0.74, persona.footHeight, 0.30),
      pieDerMundo: new THREE.Vector3(1.10, persona.footHeight, 0.18),
      manoIzqMundo: manoIzqObj,
      manoDerMundo: manoDerObj,
      lookAtMundo: lookObj,
    });

    perro.animar(frame, 0.35);

    const fCam = easing.easeInOutCubic(p);
    colocarCamara(
      ctx.camara,
      [
        THREE.MathUtils.lerp(3.15, 2.95, fCam),
        THREE.MathUtils.lerp(1.36, 1.32, fCam),
        THREE.MathUtils.lerp(1.48, 1.55, fCam),
      ],
      [0.85, 0.54, -0.25],
      50,
    );
  },
};

// ACTO 4 (10.5 - 14.0 s): Resultado exitoso (auto nivelado, personaje de pie celebrando, perro feliz)
const beat4 = {
  id: 'beat_04_solucion',
  duracion: 3.5,
  actualizar(ctx, t, p) {
    const tGlobal = 10.5 + t;
    const frame = Math.round(tGlobal * FPS);
    actualizarUI('ACTO 4 · RESULTADO', '¡Llanta cambiada y lista para rodar!', 'Skill v4 · 3D Procedural + VIDEOCODE');

    const parpadeoFaros = (t > 0.5 && t < 0.9) || (t > 1.25 && t < 1.65);
    auto.actualizarEstado({ alturaGato: 0, llantaPinchada: false, farosEncendidos: parpadeoFaros });
    const anclasAuto = auto.obtenerAnclasMundo();

    RUEDA_PINCHADA.grupo.visible = false;
    ruedaRepuesto.grupo.visible = true;
    ruedaRepuesto.grupo.position.copy(anclasAuto.centroEjeDelDer);
    ruedaRepuesto.grupo.rotation.set(0, 0, 0);

    gato.grupo.visible = false;
    llaveCruz.grupo.visible = false;

    const fCel = progresoTramo(t, 0.0, 0.65, easing.easeOutCubic);
    const rebote = Math.sin(t * Math.PI * 3.5) * 0.14;
    persona.aplicarPoseCompleta({
      posicion: [1.72, 0, 0.32],
      rotacionY: Math.PI * 0.14,
      sueloY: 0,
      bajadaPelvis: (1 - fCel) * 0.25,
      torsoPitch: -0.05 * fCel,
      expresion: 'happy',
      frame,
      headYaw: 0.08,
      headPitch: -0.05,
      brazosLibres: {
        izqHombro: [THREE.MathUtils.lerp(-0.4, -2.55 + rebote, fCel), 0, 0.36],
        izqCodo: [-0.45, 0, 0],
        derHombro: [THREE.MathUtils.lerp(-0.4, -2.55 - rebote, fCel), 0, -0.36],
        derCodo: [-0.45, 0, 0],
      },
    });

    perro.animar(frame, 0.65);

    const fCam = easing.easeInOutCubic(p);
    colocarCamara(
      ctx.camara,
      [
        THREE.MathUtils.lerp(2.75, 4.25, fCam),
        THREE.MathUtils.lerp(1.58, 2.22, fCam),
        THREE.MathUtils.lerp(3.25, 4.95, fCam),
      ],
      [0.85, 0.92, -0.75],
      50,
    );
  },
};

const lineaTiempo = crearTimeline(
  base,
  hud,
  sincronizarBeatsConProyecto([beat1, beat2, beat3, beat4], manifiesto),
  { fpsPorDefecto: FPS },
);
window.__VIDEOCODE_CTX__ = lineaTiempo.ctx;
