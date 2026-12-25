// Plano Secuencia 3D Continuo (Beats 01–13, 99.70 s) — `como_sacar_punto_sutura`
// Un solo consultorio 3D continuo con paciente anatómico v5 sentado en la camilla.
// CERO cortes secos de escena: toda la cámara (posición, target y fov) se interpola suavemente
// en el tiempo global `tGlobal`, abriendo el cutaway anatómico in situ sobre la rodilla derecha (0,0,0).
import * as THREE from 'three';
import { clamp01, smoothstep, lerp } from '../utileria/piezasAnatomicas.js';

// Inicios exactos de cada beat (sincronizados con audio_tiempos.json, total 99.70 s)
const INICIO_BEAT = {
  beat_01: 0.0,
  beat_02: 4.433333,
  beat_03: 11.0,
  beat_04: 18.666667,
  beat_05: 26.266667,
  beat_06: 33.566667,
  beat_07: 41.166667,
  beat_08: 49.933333,
  beat_09: 58.7,
  beat_10: 66.866667,
  beat_11: 75.433333,
  beat_12: 83.2,
  beat_13: 91.5,
};

// Escala del cutaway anatómico in situ acoplado sobre la rodilla derecha en (0, -0.02, 0.064)
const CUT_POS = new THREE.Vector3(0.0, -0.022, 0.066);
const CUT_ESC = 0.022;

// Helper para convertir coordenadas locales del cutaway a coordenadas mundiales del consultorio
const cutAMundo = (x, y, z) => [
  CUT_POS.x + x * CUT_ESC,
  CUT_POS.y + y * CUT_ESC,
  CUT_POS.z + z * CUT_ESC,
];

// ============================================================================
// KEYFRAMES GLOBALES DE CÁMARA CONTINUA (tGlobal, camPos, lookAt, fov)
// Garantizan continuidad C1 sin ningún salto entre beats (0.00 s -> 99.70 s)
// ============================================================================
const KEYFRAMES_CAM = [
  // BEAT 01 (0.00 -> 4.43 s): Plano general paciente sentado en consultorio -> dolly-in continuo al cutaway en la rodilla
  { t: 0.0, pos: [-0.28, 0.24, 0.92], look: [-0.06, 0.16, -0.15], fov: 40 },
  { t: 1.45, pos: [-0.08, 0.02, 0.32], look: [0.0, -0.02, 0.06], fov: 38 },
  { t: 2.35, pos: cutAMundo(-1.15, 2.15, 6.25), look: cutAMundo(0.0, 0.18, 0.72), fov: 38 },
  { t: 4.43, pos: cutAMundo(-0.45, 1.48, 5.75), look: cutAMundo(0.0, 0.12, 0.72), fov: 38 },

  // BEAT 02 (4.43 -> 11.00 s): Órbita 3D continua alrededor del lazo in situ (piel translúcida) -> macro rasante fila -> dermis limpia
  { t: 6.3, pos: cutAMundo(1.95, 1.35, 5.15), look: cutAMundo(0.0, 0.45, 1.15), fov: 36 },
  { t: 8.2, pos: cutAMundo(1.35, 2.35, 3.05), look: cutAMundo(-0.1, 0.82, -1.2), fov: 38 },
  { t: 11.0, pos: cutAMundo(-0.95, 1.65, 5.95), look: cutAMundo(0.0, 0.08, 0.75), fov: 38 },

  // BEAT 03 (11.00 -> 18.67 s): Macro diagonal sobre fila de puntos -> giro suave a corte 3/4 siguiendo el túnel
  { t: 13.8, pos: cutAMundo(2.1, 2.35, 3.85), look: cutAMundo(-0.15, 0.88, -0.35), fov: 38 },
  { t: 15.6, pos: cutAMundo(-1.35, 2.1, 6.25), look: cutAMundo(0.05, 0.18, 0.75), fov: 38 },
  { t: 18.67, pos: cutAMundo(-0.45, 1.55, 5.9), look: cutAMundo(0.05, 0.15, 0.75), fov: 38 },

  // BEAT 04 (18.67 -> 26.27 s): Sube suavemente a 3/4 alto para costras + suero -> macro rasante en el borde
  { t: 20.5, pos: cutAMundo(-2.35, 3.25, 5.65), look: cutAMundo(-0.28, 0.68, 0.2), fov: 38 },
  { t: 22.8, pos: cutAMundo(-1.85, 2.75, 5.05), look: cutAMundo(-0.3, 0.7, 0.25), fov: 38 },
  { t: 24.4, pos: cutAMundo(1.35, 1.95, 3.85), look: cutAMundo(-0.45, 0.82, 0.68), fov: 38 },
  { t: 26.27, pos: cutAMundo(0.95, 2.15, 4.35), look: cutAMundo(-0.45, 0.82, 0.68), fov: 38 },

  // BEAT 05 (26.27 -> 33.57 s): Macro ultra-cerrado 3/4 elevando nudo -> órbita continua al contraplano derecho de la tijera
  { t: 27.9, pos: cutAMundo(-2.05, 1.95, 3.95), look: cutAMundo(-0.72, 0.96, 0.75), fov: 36 },
  { t: 29.8, pos: cutAMundo(-1.65, 1.58, 3.35), look: cutAMundo(-0.72, 0.96, 0.85), fov: 36 },
  { t: 31.6, pos: cutAMundo(1.35, 1.65, 3.65), look: cutAMundo(-0.65, 0.92, 0.95), fov: 36 },
  { t: 33.57, pos: cutAMundo(0.95, 1.48, 3.35), look: cutAMundo(-0.65, 0.92, 0.95), fov: 36 },

  // BEAT 06 (33.57 -> 41.17 s): Plano 3/4 doble corte -> desciende suavemente al corte transversal con células inmunes
  { t: 35.6, pos: cutAMundo(1.75, 2.4, 4.4), look: cutAMundo(-0.15, 0.88, 0.3), fov: 38 },
  { t: 37.5, pos: cutAMundo(-1.4, 2.0, 6.6), look: cutAMundo(0.0, 0.1, 0.85), fov: 38 },
  { t: 41.17, pos: cutAMundo(-0.55, 1.38, 6.15), look: cutAMundo(0.0, -0.15, 0.85), fov: 38 },

  // BEAT 07 (41.17 -> 49.93 s): Sube a oblicuo-cenital (afuera vs hacia cicatriz) -> vuelve a corte 3/4 limpio
  { t: 43.2, pos: cutAMundo(-0.65, 4.35, 3.85), look: cutAMundo(-0.1, 0.72, 0.45), fov: 38 },
  { t: 45.8, pos: cutAMundo(0.55, 3.55, 4.05), look: cutAMundo(0.05, 0.75, 0.55), fov: 38 },
  { t: 47.6, pos: cutAMundo(-1.15, 2.05, 6.25), look: cutAMundo(0.05, 0.22, 0.78), fov: 38 },
  { t: 49.93, pos: cutAMundo(-0.45, 1.55, 5.85), look: cutAMundo(0.05, 0.2, 0.78), fov: 38 },

  // BEAT 08 (49.93 -> 58.70 s): Pull-back continuo a la rodilla del paciente flexionándose -> dolly-in a puntos internos en dermis
  { t: 51.6, pos: [-0.22, 0.04, 0.44], look: [0.0, -0.02, 0.02], fov: 38 },
  { t: 55.2, pos: [-0.28, 0.0, 0.36], look: [0.0, -0.02, 0.02], fov: 38 },
  { t: 56.5, pos: cutAMundo(-1.25, 1.95, 6.2), look: cutAMundo(0.0, 0.0, 0.85), fov: 38 },
  { t: 58.7, pos: cutAMundo(-0.5, 1.38, 5.75), look: cutAMundo(0.0, -0.04, 0.85), fov: 38 },

  // BEAT 09 (58.70 -> 66.87 s): Pull-back a la rodilla (barra 20% abajo despejada) -> acercamiento para retiro alternado
  { t: 60.1, pos: [-0.12, -0.01, 0.42], look: [0.0, -0.045, 0.05], fov: 38 },
  { t: 63.0, pos: [-0.08, -0.01, 0.36], look: [0.0, -0.045, 0.05], fov: 38 },
  { t: 64.4, pos: [0.08, -0.01, 0.29], look: [0.0, -0.02, 0.06], fov: 36 },
  { t: 66.87, pos: [0.1, -0.02, 0.27], look: [0.0, -0.02, 0.06], fov: 36 },

  // BEAT 10 (66.87 -> 75.43 s): Órbita expresiva probando bordes y retirando resto -> 3/4 limpio de 4 Steri-Strips
  { t: 69.1, pos: [-0.16, 0.02, 0.34], look: [0.0, -0.02, 0.06], fov: 37 },
  { t: 71.4, pos: [0.11, -0.01, 0.26], look: [0.0, -0.02, 0.06], fov: 35 },
  { t: 73.6, pos: [-0.07, 0.02, 0.3], look: [0.0, -0.02, 0.06], fov: 36 },
  { t: 75.43, pos: [0.09, 0.01, 0.33], look: [0.0, -0.02, 0.06], fov: 38 },

  // BEAT 11 (75.43 -> 83.20 s): TRAVELLING CONTINUO POR EL PACIENTE: rodilla -> rostro completo (5d) -> antebrazo (10d) -> rodilla (14d)
  { t: 75.95, pos: [0.16, 0.78, 0.14], look: [-0.08, 0.73, -0.38], fov: 38 }, // Rostro completo v5 + mejilla con 3 puntos
  { t: 77.6, pos: [0.12, 0.77, 0.06], look: [-0.08, 0.73, -0.38], fov: 36 },
  { t: 78.6, pos: [0.30, 0.30, 0.02], look: [0.06, 0.195, -0.24], fov: 34 }, // Antebrazo derecho centrado y despejado del badge
  { t: 79.8, pos: [0.26, 0.26, -0.01], look: [0.06, 0.19, -0.24], fov: 34 },
  { t: 81.1, pos: [-0.36, 0.0, 0.3], look: [0.0, -0.04, 0.0], fov: 38 }, // Perfil lateral de rodilla flexionándose
  { t: 83.2, pos: [0.18, 0.01, 0.3], look: [0.0, -0.02, 0.05], fov: 36 }, // Contraplano cercano

  // BEAT 12 (83.20 -> 91.50 s): Dehiscencia (ANTES) -> corte lateral bajo vías de tren (85.35 s) -> pull-back a rodilla (87.25 s)
  { t: 84.2, pos: cutAMundo(-0.95, 2.75, 4.55), look: cutAMundo(0.0, 0.45, 0.1), fov: 38 },
  { t: 85.45, pos: cutAMundo(2.45, 0.95, 5.55), look: cutAMundo(0.0, 0.12, -0.35), fov: 36 },
  { t: 87.25, pos: [-0.26, 0.06, 0.52], look: [0.0, -0.02, 0.04], fov: 38 },
  { t: 89.2, pos: [0.16, 0.01, 0.34], look: [0.0, -0.02, 0.05], fov: 36 },
  { t: 91.5, pos: [-0.14, 0.0, 0.34], look: [0.0, -0.02, 0.05], fov: 38 },

  // BEAT 13 (91.50 -> 99.70 s): Acercamiento a las 3 señales de alerta -> pull-back final elegante mostrando paciente cuidado en consultorio
  { t: 93.8, pos: [-0.06, 0.0, 0.28], look: [0.0, -0.02, 0.06], fov: 36 },
  { t: 95.8, pos: [0.08, -0.01, 0.26], look: [0.0, -0.02, 0.06], fov: 36 },
  { t: 97.6, pos: [0.04, 0.02, 0.36], look: [0.0, -0.02, 0.04], fov: 38 },
  { t: 99.7, pos: [-0.26, 0.22, 0.88], look: [-0.06, 0.14, -0.15], fov: 40 },
];

const _vPos = new THREE.Vector3();
const _vLook = new THREE.Vector3();

function evaluarCamaraContinua(camara, tGlobal) {
  const kfs = KEYFRAMES_CAM;
  let i = 0;
  while (i < kfs.length - 2 && tGlobal >= kfs[i + 1].t) i += 1;
  const a = kfs[i];
  const b = kfs[i + 1];
  const s = smoothstep(a.t, b.t, tGlobal);

  _vPos.set(lerp(a.pos[0], b.pos[0], s), lerp(a.pos[1], b.pos[1], s), lerp(a.pos[2], b.pos[2], s));
  _vLook.set(lerp(a.look[0], b.look[0], s), lerp(a.look[1], b.look[1], s), lerp(a.look[2], b.look[2], s));

  camara.position.copy(_vPos);
  camara.lookAt(_vLook);
  const fov = lerp(a.fov, b.fov, s);
  if (Math.abs(camara.fov - fov) > 0.02) {
    camara.fov = fov;
    camara.updateProjectionMatrix();
  }
}

export function crearPlanoSecuencia({
  consultorioPaciente,
  cutawayGrupo,
  piel,
  sutura,
  instrumental,
  biologia,
  flechaTraccion,
  puntosInternos,
  marcasTren,
  rotulos,
}) {
  // Colocar el cutaway anatómico in situ sobre la rodilla derecha del paciente
  cutawayGrupo.position.copy(CUT_POS);
  cutawayGrupo.scale.setScalar(CUT_ESC);
  cutawayGrupo.rotation.set(0.08, 0, 0);

  // Guardamos materiales de piel para modo translúcido en B02
  const matsPielCutaway = [];
  piel.grupo.traverse((obj) => {
    if (obj.isMesh && obj.material && !obj.material.transparent) {
      matsPielCutaway.push(obj.material);
    }
  });

  function fijarTranslucidezCutaway(translucidez = 0) {
    const op = 1 - translucidez * 0.72;
    for (const m of matsPielCutaway) {
      m.transparent = translucidez > 0.02;
      m.opacity = op;
      m.depthWrite = translucidez <= 0.02;
    }
  }

  function prepararFrame(ctx, beatId, t) {
    const tGlobal = (INICIO_BEAT[beatId] || 0) + t;
    evaluarCamaraContinua(ctx.camara, tGlobal);
    consultorioPaciente.actualizarParpadeo(tGlobal);
    consultorioPaciente.resetearEstadoHeroe();

    piel.resetear();
    sutura.resetear();
    instrumental.resetear();
    biologia.resetear();
    flechaTraccion.fijarEstado({ visible: false });
    puntosInternos.actualizar(false);
    marcasTren.fijarOpacidad(0);
    fijarTranslucidezCutaway(0);
    rotulos.ocultarInsignias();
    ctx.hud.limpiarEtiquetas3D();
    return tGlobal;
  }

  function activarCutaway(activo, escalaY = 1) {
    cutawayGrupo.visible = activo;
    cutawayGrupo.scale.set(CUT_ESC, CUT_ESC * Math.max(0.05, escalaY), CUT_ESC);
    consultorioPaciente.heridaHeroe.heridaGrupo.visible = !activo;
  }

  // =========================================================================
  // 13 BEATS EN UN SOLO PLANO SECUENCIA CONTINUO
  // =========================================================================
  return [
    // BEAT 01 — El corte que infecta (4.433 s)
    {
      id: 'beat_01',
      duracion: 4.433333,
      actualizar(ctx, t) {
        prepararFrame(ctx, 'beat_01', t);
        const pCut = smoothstep(1.35, 1.85, t);
        activarCutaway(pCut > 0.05, pCut);

        if (pCut > 0.05) {
          const pCorte = smoothstep(1.85, 2.15, t);
          const pRetira = smoothstep(2.3, 3.05, t);
          if (pRetira < 0.99) {
            instrumental.posicionarTijera(
              1.32 + pRetira * 1.65,
              1.22 + pRetira * 0.55,
              1.34,
              0.18,
              -0.28,
              0.22,
              0.26 * (1 - pCorte) + 0.03
            );
          }
          const pArrastre = smoothstep(2.3, 4.3, t);
          const yNudo = sutura.posNudoBase.y + pArrastre * 0.68;
          const xNudo = lerp(sutura.posNudoBase.x, -0.56, pArrastre);
          sutura.grupoNudo.position.set(xNudo, yNudo, sutura.posNudoBase.z);
          if (sutura.tramoConectado) sutura.tramoConectado.visible = pArrastre > 0.04;
          if (pArrastre > 0.02) {
            instrumental.posicionarPinza(xNudo, yNudo + 0.01, sutura.posNudoBase.z + 0.01, 0.08, 0.12, 0.12, 0.01);
          }
          sutura.matAlerta1.opacity = smoothstep(1.88, 2.15, t) * (1 - smoothstep(3.1, 3.7, t)) * 0.92;
          biologia.posicionarBacteriasEnCurva(sutura.curvaLazo, { desplazamiento: pArrastre * 0.46, escala: 1.05 + pArrastre * 0.25, t });
          piel.matInflamacion.opacity = smoothstep(2.75, 4.1, t) * 0.52;
        }

        ctx.hud.fijarTitular('EL CORTE QUE INFECTA', 'blanco', 1);
        if (t >= 1.85) rotulos.fijarInsigniaSuperior('✕ CORTE INCORRECTO', 'error', smoothstep(1.85, 2.2, t));
        if (t >= 2.75) rotulos.fijarInsigniaInferior('BACTERIAS BAJO LA PIEL', 'ambar', smoothstep(2.75, 3.1, t));
        rotulos.actualizarSubtitulo('beat_01', t);
      },
    },

    // BEAT 02 — Un solo lazo (6.567 s): Piel se vuelve translúcida in situ mientras la cámara orbita el lazo
    {
      id: 'beat_02',
      duracion: 6.566667,
      actualizar(ctx, t) {
        prepararFrame(ctx, 'beat_02', t);
        activarCutaway(true);

        // Translucidez suave de piel al inicio (0.0 -> 2.4 s) para ver el anillo completo del lazo in situ
        const pTrans = smoothstep(0.15, 0.85, t) * (1 - smoothstep(1.85, 2.55, t));
        fijarTranslucidezCutaway(pTrans);

        const pSup = smoothstep(1.9, 2.5, t) * (1 - smoothstep(3.7, 4.2, t));
        const pInf = smoothstep(3.9, 4.5, t);
        sutura.matHiloLimpio.emissiveIntensity = 0.52 + pInf * 0.8;

        if (t >= 1.75) {
          biologia.posicionarBacteriasEnCurva(sutura.curvaLazo, {
            desplazamiento: 0,
            escala: smoothstep(1.75, 2.35, t) * (1.08 - pInf * 0.22),
            t,
            uMin: 0.08,
            uMax: 0.48,
          });
        }

        ctx.hud.fijarTitular('UN SOLO LAZO', 'blanco', 1);
        if (pSup > 0.05) rotulos.fijarInsigniaSuperior('MITAD EXTERNA · SUCIA', 'ambar', pSup);
        if (pInf > 0.05) rotulos.fijarInsigniaInferior('MITAD INTERNA · LIMPIA', 'cian', pInf);
        rotulos.actualizarSubtitulo('beat_02', t);
      },
    },

    // BEAT 03 — El error común (7.667 s)
    {
      id: 'beat_03',
      duracion: 7.666667,
      actualizar(ctx, t) {
        prepararFrame(ctx, 'beat_03', t);
        activarCutaway(true);

        const pTij = smoothstep(0.4, 1.6, t);
        const pCorta = smoothstep(1.65, 2.0, t);
        const pSaleTij = smoothstep(2.2, 2.95, t);
        if (pSaleTij < 0.99) {
          instrumental.posicionarTijera(
            lerp(2.2, 1.15, pTij) + pSaleTij * 1.5,
            lerp(1.5, 1.2, pTij) + pSaleTij * 0.5,
            1.28,
            0.25,
            -0.4,
            0.22,
            0.25 * (1 - pCorta) + 0.03
          );
        }

        const pPinza = smoothstep(1.9, 2.75, t);
        const pJala = smoothstep(3.4, 6.8, t);
        if (pPinza > 0.01) {
          const yNudo = sutura.posNudoBase.y + pJala * 0.66;
          const xNudo = lerp(sutura.posNudoBase.x, -0.56, pJala);
          sutura.grupoNudo.position.set(xNudo, yNudo, sutura.posNudoBase.z);
          if (sutura.tramoConectado) sutura.tramoConectado.visible = pJala > 0.04;
          instrumental.posicionarPinza(xNudo, lerp(2.5, yNudo + 0.02, pPinza), sutura.posNudoBase.z + 0.01, 0.08, 0.12, 0.12, 0.01);
        }

        sutura.matAlerta1.opacity = smoothstep(1.65, 2.0, t) * (1 - smoothstep(3.3, 3.8, t)) * 0.92;
        if (pJala > 0.05) {
          sutura.matHiloSucio.color.setHex(0xd97706);
          sutura.matHiloSucio.emissive.setHex(0xf59e0b);
          sutura.matHiloSucio.emissiveIntensity = 0.42;
        }
        biologia.posicionarBacteriasEnCurva(sutura.curvaLazo, { desplazamiento: pJala * 0.56, escala: 1.08, t });
        piel.matInflamacion.opacity = smoothstep(4.2, 6.4, t) * 0.6;
        piel.fijarSeparacion(0, smoothstep(5.8, 6.9, t));

        ctx.hud.fijarTitular('EL ERROR COMÚN', 'blanco', 1);
        if (t >= 1.65 && t < 3.6) rotulos.fijarInsigniaSuperior('ERROR ✗ · CORTE ARRIBA', 'error', smoothstep(1.65, 2.0, t));
        else if (t >= 3.6) rotulos.fijarInsigniaSuperior('CONTAMINACIÓN EN EL TÚNEL', 'error', smoothstep(3.6, 4.05, t));
        rotulos.actualizarSubtitulo('beat_03', t);
      },
    },

    // BEAT 04 — Ablandar las costras primero (7.600 s)
    {
      id: 'beat_04',
      duracion: 7.6,
      actualizar(ctx, t) {
        prepararFrame(ctx, 'beat_04', t);
        activarCutaway(true);

        const pDisolucion = smoothstep(2.1, 3.9, t);
        const pSeco = smoothstep(4.25, 4.6, t) * (1 - smoothstep(6.65, 7.05, t));
        const pTiron = smoothstep(4.65, 6.0, t) * (1 - smoothstep(6.5, 6.9, t));
        const pDesgarro = smoothstep(5.8, 6.15, t) * (1 - smoothstep(6.6, 7.0, t));

        piel.actualizarCostras({
          opacidad: pSeco > 0.1 ? 1.0 : 1.0 - smoothstep(6.75, 7.3, t) * 0.9,
          disolucion: pSeco > 0.1 ? 0.0 : pDisolucion,
          humedad: pSeco > 0.1 ? 0.0 : smoothstep(1.9, 3.4, t),
          tiron: pTiron,
          desgarro: pDesgarro,
        });
        piel.fijarSeparacion(pDesgarro * 0.55, pDesgarro);

        const pGotero = smoothstep(0.75, 1.5, t) * (1 - smoothstep(3.6, 4.1, t));
        if (pGotero > 0.01) {
          instrumental.goteroGrupo.visible = true;
          instrumental.goteroGrupo.scale.setScalar(0.62);
          instrumental.goteroGrupo.position.set(lerp(1.15, -0.25, pGotero), lerp(1.75, 1.28, pGotero), 1.1);
          instrumental.goteroGrupo.rotation.set(0.08, 0, -0.78);
          for (let i = 0; i < instrumental.gotas.length; i++) {
            const pG = (t - (1.65 + i * 0.45)) / 0.52;
            const g = instrumental.gotas[i];
            if (pG >= 0 && pG <= 1) {
              g.visible = true;
              g.position.set(-0.55 + (i - 1.5) * 0.08, lerp(1.26, 0.78, pG * pG), 1.12);
            }
          }
        }
        if (pSeco > 0.02) {
          const yN = sutura.posNudoBase.y + pTiron * 0.36;
          sutura.grupoNudo.position.set(sutura.posNudoBase.x, yN, sutura.posNudoBase.z);
          instrumental.posicionarPinza(sutura.posNudoBase.x, yN + 0.05, sutura.posNudoBase.z, 0.1, -0.2, 0.18, 0.02);
        }

        ctx.hud.fijarTitular('ABLANDAR LAS COSTRAS', 'blanco', 1);
        if (t >= 1.8 && t < 4.25) rotulos.fijarInsigniaSuperior('SUERO ESTÉRIL · ABLANDA', 'cian', smoothstep(1.8, 2.2, t));
        else if (t >= 4.25 && t < 6.75) rotulos.fijarInsigniaSuperior('✕ JALAR EN SECO DESGARRA', 'error', smoothstep(4.25, 4.65, t));
        else if (t >= 6.75) rotulos.fijarInsigniaSuperior('PIEL NUEVA PROTEGIDA ✓', 'exito', smoothstep(6.75, 7.05, t));
        rotulos.actualizarSubtitulo('beat_04', t);
      },
    },

    // BEAT 05 — El corte bajo el nudo (7.300 s)
    {
      id: 'beat_05',
      duracion: 7.3,
      actualizar(ctx, t) {
        prepararFrame(ctx, 'beat_05', t);
        activarCutaway(true);

        const pEleva = smoothstep(0.35, 1.9, t);
        const elevY = pEleva * 0.34;
        const xNudo = sutura.posNudoBase.x - pEleva * 0.03;
        const yNudo = sutura.posNudoBase.y + elevY;
        sutura.grupoNudo.position.set(xNudo, yNudo, sutura.posNudoBase.z);
        sutura.mallaSup.position.set(-pEleva * 0.02, elevY * 0.82, 0);
        instrumental.posicionarPinza(xNudo, yNudo + 0.06, sutura.posNudoBase.z, 0.1, 0.15, -0.12, 0.02);

        if (pEleva > 0.08) {
          const altoCuello = Math.max(0.06, elevY * 0.92);
          sutura.cuelloLimpio.visible = true;
          sutura.cuelloLimpio.scale.set(1, altoCuello / 0.42, 1);
          sutura.cuelloLimpio.rotation.set(0, 0, 0.06);
          sutura.cuelloLimpio.position.set(-0.745 - pEleva * 0.01, 0.71 + altoCuello * 0.5, 1.202);
          sutura.matHiloLimpio.emissiveIntensity = 0.55 + smoothstep(1.6, 2.8, t) * 0.7;
        }
        const pTij = smoothstep(3.65, 5.25, t);
        const pCorte = smoothstep(5.55, 5.88, t);
        if (pTij > 0.01) {
          instrumental.posicionarTijera(lerp(1.85, -0.02, pTij), lerp(1.05, 0.82, pTij), 1.26, 0.12, -0.16, 0.04, 0.22 * (1 - pCorte) + 0.025);
        }
        if (sutura.anilloCorteBien) sutura.anilloCorteBien.position.set(-0.745, 0.82, 1.34);
        sutura.matAcierto.opacity = smoothstep(5.6, 5.95, t) * 0.94;

        ctx.hud.fijarTitular('EL CORTE BAJO EL NUDO', 'blanco', 1);
        if (t >= 1.75 && t < 5.45) rotulos.fijarInsigniaSuperior('HILO LIMPIO AL RAS', 'cian', smoothstep(1.75, 2.2, t));
        else if (t >= 5.45) rotulos.fijarInsigniaSuperior('1 CORTE ✓ PEGADO A LA PIEL', 'exito', smoothstep(5.45, 5.85, t));
        rotulos.actualizarSubtitulo('beat_05', t);
      },
    },

    // BEAT 06 — Nunca cortes dos veces (7.600 s)
    {
      id: 'beat_06',
      duracion: 7.6,
      actualizar(ctx, t) {
        prepararFrame(ctx, 'beat_06', t);
        activarCutaway(true);

        if (t < 3.5) {
          const pTijEntra = smoothstep(0.25, 1.35, t);
          const pCorte1 = smoothstep(1.5, 1.82, t);
          const pCorte2 = smoothstep(2.25, 2.58, t);
          const haciaDer = smoothstep(1.9, 2.35, t);
          if (pTijEntra > 0.02) {
            const xBase = lerp(2.4, -0.25, pTijEntra);
            const ap = haciaDer < 0.5 ? 0.24 * (1 - pCorte1) + 0.03 : 0.24 * (1 - pCorte2) + 0.03;
            instrumental.posicionarTijera(lerp(xBase, 1.1, haciaDer), lerp(1.45, 0.92, pTijEntra) + haciaDer * 0.24, 1.32, 0.16, -0.22, 0.14, ap);
          }
          sutura.matAlerta2.opacity = smoothstep(1.55, 1.85, t) * 0.92;
          sutura.matAlerta1.opacity = smoothstep(2.3, 2.6, t) * 0.92;
        } else {
          const pSubeNudo = smoothstep(3.5, 4.75, t);
          const pAtrapado = smoothstep(3.55, 4.9, t);
          const pInmune = smoothstep(5.05, 6.8, t);
          const yNudo = sutura.posNudoBase.y + pSubeNudo * 1.15;
          sutura.grupoNudo.position.set(sutura.posNudoBase.x, yNudo, sutura.posNudoBase.z);
          sutura.mallaSup.position.y = pSubeNudo * 1.15;
          if (pSubeNudo > 0.62) {
            sutura.mallaSup.visible = false;
            sutura.grupoNudo.visible = false;
          } else {
            instrumental.posicionarPinza(sutura.posNudoBase.x, yNudo + 0.05, sutura.posNudoBase.z, 0.1, 0.1, 0.12, 0.02, false);
          }
          sutura.mallaInf.visible = false;
          sutura.mallaAtrapado.visible = true;
          sutura.mallaAtrapado.position.y = -pAtrapado * 0.16;
          biologia.actualizarCelulasInmunes(pInmune, t);
          piel.haloInflamacion.position.set(0, -0.26, 1.18);
          piel.matInflamacion.opacity = pInmune * (0.56 + Math.sin(t * 9) * 0.12);
        }

        ctx.hud.fijarTitular('NUNCA CORTES DOS VECES', 'blanco', 1);
        if (t >= 1.6 && t < 3.65) rotulos.fijarInsigniaSuperior('2 CORTES ✗', 'error', smoothstep(1.6, 1.95, t));
        else if (t >= 3.65 && t < 5.65) rotulos.fijarInsigniaSuperior('TROZO ATRAPADO ADENTRO', 'ambar', smoothstep(3.65, 4.05, t));
        else if (t >= 5.65) rotulos.fijarInsigniaSuperior('REACCIÓN INMUNE · INVASOR', 'error', smoothstep(5.65, 6.05, t));
        rotulos.actualizarSubtitulo('beat_06', t);
      },
    },

    // BEAT 07 — Hacia dónde se jala (8.767 s)
    {
      id: 'beat_07',
      duracion: 8.766667,
      actualizar(ctx, t) {
        prepararFrame(ctx, 'beat_07', t);
        activarCutaway(true);

        if (t < 2.55) {
          const p = smoothstep(0.5, 2.35, t);
          const xPull = sutura.posNudoBase.x - p * 0.55;
          const yPull = sutura.posNudoBase.y + p * 0.25;
          sutura.grupoNudo.position.set(xPull, yPull, sutura.posNudoBase.z);
          instrumental.posicionarPinza(xPull, yPull + 0.05, sutura.posNudoBase.z, 0.15, 0.2, 0.35, 0.02);
          flechaTraccion.fijarEstado({ visible: true, esCorrecta: false, x: -0.75, y: 1.5, z: 1.24, rotZ: Math.PI, escala: 0.95 });
          piel.fijarSeparacion(p * 0.72, p * 0.9);
          biologia.posicionarBacteriasEnCurva(sutura.curvaLazo, { desplazamiento: 0, escala: 0.95, t, uMin: 0.1, uMax: 0.45 });
        } else if (t < 5.6) {
          const p = smoothstep(2.65, 5.3, t);
          const xPull = sutura.posNudoBase.x + p * 1.45;
          const yPull = sutura.posNudoBase.y + p * 0.42;
          sutura.grupoNudo.position.set(xPull, yPull, sutura.posNudoBase.z);
          sutura.mallaSup.position.set(p * 0.85, p * 0.22, 0);
          instrumental.posicionarPinza(xPull, yPull + 0.05, sutura.posNudoBase.z, 0.12, -0.15, -0.35, 0.02);
          flechaTraccion.fijarEstado({ visible: true, esCorrecta: true, x: -0.55, y: 1.52, z: 1.24, rotZ: 0.06, escala: 1.0 });
          biologia.posicionarBacteriasEnCurva(sutura.curvaLazo, { desplazamiento: 0, escala: 0.9, t, uMin: 0.12, uMax: 0.44 });
        } else {
          const pSale = smoothstep(5.6, 8.4, t);
          const xN = lerp(0.55, 1.45, pSale);
          const yN = lerp(1.42, 2.25, pSale);
          sutura.grupoNudo.position.set(xN, yN, sutura.posNudoBase.z);
          sutura.mallaSup.position.set(lerp(0.85, 1.75, pSale), lerp(0.22, 0.95, pSale), 0);
          sutura.mallaInf.position.set(pSale * 0.9, pSale * 0.75, 0);
          if (pSale > 0.82) {
            sutura.mallaSup.visible = false;
            sutura.mallaInf.visible = false;
          }
          instrumental.posicionarPinza(xN, yN + 0.05, sutura.posNudoBase.z, 0.1, -0.1, -0.25, 0.02, false);
        }

        ctx.hud.fijarTitular('HACIA DÓNDE SE JALA', 'blanco', 1);
        if (t < 2.55) rotulos.fijarInsigniaSuperior('✕ HACIA AFUERA ABRE BORDES', 'error', smoothstep(0.6, 1.1, t));
        else if (t < 5.6) rotulos.fijarInsigniaSuperior('CRUZA HACIA LA CICATRIZ ✓', 'exito', smoothstep(2.65, 3.05, t));
        else {
          rotulos.fijarInsigniaSuperior('SOLO HILO LIMPIO EN EL TÚNEL ✓', 'cian', smoothstep(5.65, 6.05, t));
          rotulos.fijarInsigniaInferior('BORDES CERRADOS Y SEGUROS', 'exito', smoothstep(6.5, 6.95, t));
        }
        rotulos.actualizarSubtitulo('beat_07', t);
      },
    },

    // BEAT 08 — Por qué el hilo es azul (8.767 s)
    {
      id: 'beat_08',
      duracion: 8.766667,
      actualizar(ctx, t) {
        prepararFrame(ctx, 'beat_08', t);
        const h = consultorioPaciente.heridaHeroe;

        if (t < 5.8) {
          activarCutaway(false);
          const flex = 0.08 + (0.5 - 0.5 * Math.cos(smoothstep(1.2, 5.4, t) * Math.PI * 2)) * 0.42;
          consultorioPaciente.fijarFlexionRodilla(flex);
          h.matHilo.emissiveIntensity = 0.24 + smoothstep(1.3, 2.2, t) * 0.42;
          h.matTension.opacity = smoothstep(4.2, 4.8, t) * (0.75 + Math.sin(t * 10) * 0.2);

          ctx.hud.fijarTitular('POR QUÉ EL HILO ES AZUL', 'blanco', 1);
          if (t >= 1.3 && t < 4.5) rotulos.fijarInsigniaSuperior('HILO NO ABSORBIBLE', 'cian', smoothstep(1.3, 1.7, t));
          else if (t >= 4.5) rotulos.fijarInsigniaSuperior('ALTA TENSIÓN EN RODILLA', 'ambar', smoothstep(4.5, 4.9, t));
        } else {
          const pCut = smoothstep(5.8, 6.3, t);
          activarCutaway(true, pCut);
          puntosInternos.actualizar(true, smoothstep(6.1, 8.6, t) * 0.6);
          ctx.hud.fijarTitular('POR QUÉ EL HILO ES AZUL', 'blanco', 1);
          rotulos.fijarInsigniaSuperior('AZUL EXTERNO · VISIBLE', 'cian', smoothstep(5.9, 6.3, t));
          rotulos.fijarInsigniaInferior('PUNTOS INTERNOS ABSORBIBLES', 'neutro', smoothstep(6.7, 7.15, t));
        }
        rotulos.actualizarSubtitulo('beat_08', t);
      },
    },

    // BEAT 09 — Solo veinte por ciento de fuerza (8.167 s)
    {
      id: 'beat_09',
      duracion: 8.166667,
      actualizar(ctx, t) {
        prepararFrame(ctx, 'beat_09', t);
        activarCutaway(false);
        const h = consultorioPaciente.heridaHeroe;

        if (t < 4.35) {
          const temblor = Math.sin(t * 14) * 0.02 * smoothstep(2.0, 3.8, t);
          consultorioPaciente.fijarFlexionRodilla(0.08 + temblor);
          rotulos.fijarBarraFuerza(smoothstep(0.6, 2.35, t) * 20, '2 SEMANAS', smoothstep(0.45, 0.9, t));
          ctx.hud.fijarTitular('SOLO 20 % DE FUERZA', 'blanco', 1);
          if (t >= 2.2) rotulos.fijarInsigniaSuperior('HERIDA AÚN FRÁGIL', 'ambar', smoothstep(2.2, 2.6, t));
        } else {
          // Retiro alternado de puntos #1 (0), #3 (2), #5 (4) sobre la rodilla del paciente
          const retiros = [
            { idx: 0, t0: 5.1, t1: 5.95 },
            { idx: 2, t0: 6.0, t1: 6.8 },
            { idx: 4, t0: 6.85, t1: 7.65 },
          ];
          for (const r of retiros) {
            const pt = h.puntos[r.idx];
            const pr = smoothstep(r.t0, r.t1, t);
            if (pr >= 0.99) pt.grupo.visible = false;
            else if (pr > 0.01) pt.grupo.position.set(pr * 0.032, pt.yBase + pr * 0.012, pt.zBase + pr * 0.042);
          }
          ctx.hud.fijarTitular('SOLO 20 % DE FUERZA', 'blanco', 1);
          rotulos.fijarInsigniaSuperior('RETIRO ALTERNADO · 1 SÍ · 1 NO', 'cian', smoothstep(4.45, 4.9, t));
          rotulos.fijarInsigniaInferior('LOS PARES SOSTIENEN LA HERIDA', 'exito', smoothstep(6.2, 6.65, t));
        }
        rotulos.actualizarSubtitulo('beat_09', t);
      },
    },

    // BEAT 10 — La prueba de los bordes (8.567 s)
    {
      id: 'beat_10',
      duracion: 8.566667,
      actualizar(ctx, t) {
        prepararFrame(ctx, 'beat_10', t);
        activarCutaway(false);
        const h = consultorioPaciente.heridaHeroe;
        h.puntos[0].grupo.visible = false;
        h.puntos[2].grupo.visible = false;
        h.puntos[4].grupo.visible = false;

        if (t < 3.9) {
          consultorioPaciente.fijarFlexionRodilla(0.08 + Math.sin(smoothstep(0.25, 2.3, t) * Math.PI) * 0.26);
          h.matTension.opacity = smoothstep(0.3, 0.9, t) * (1 - smoothstep(1.9, 2.4, t)) * 0.65;
          for (const r of [
            { idx: 1, t0: 2.35, t1: 2.85 },
            { idx: 3, t0: 2.85, t1: 3.35 },
            { idx: 5, t0: 3.35, t1: 3.85 },
          ]) {
            const pt = h.puntos[r.idx];
            const pr = smoothstep(r.t0, r.t1, t);
            if (pr >= 0.99) pt.grupo.visible = false;
            else if (pr > 0.01) pt.grupo.position.set(pr * 0.032, pt.yBase + pr * 0.01, pt.zBase + pr * 0.04);
          }
          ctx.hud.fijarTitular('LA PRUEBA DE LOS BORDES', 'blanco', 1);
          rotulos.fijarInsigniaSuperior('BORDES FIRMES ✓', 'exito', smoothstep(0.6, 1.05, t));
        } else {
          h.puntos[1].grupo.visible = false;
          h.puntos[3].grupo.visible = false;
          h.puntos[5].grupo.visible = false;
          for (let i = 0; i < h.tiras.length; i++) {
            const tira = h.tiras[i];
            const pT = smoothstep(3.95 + i * 0.52, 4.48 + i * 0.52, t);
            if (pT > 0.01) {
              tira.grupo.visible = true;
              tira.grupo.position.set(0, tira.yBase, lerp(tira.zBase + 0.022, tira.zBase, pT));
              if (i === 3 && t > 6.6) tira.grupo.rotation.z = -smoothstep(6.6, 7.9, t) * 0.05;
            }
          }
          ctx.hud.fijarTitular('LA PRUEBA DE LOS BORDES', 'blanco', 1);
          if (t < 6.35) rotulos.fijarInsigniaSuperior('TIRAS ADHESIVAS · STERI-STRIPS', 'cian', smoothstep(3.95, 4.3, t));
          else {
            rotulos.fijarInsigniaSuperior('NO ARRANCAR · CAEN SOLAS', 'ambar', smoothstep(6.35, 6.75, t));
            rotulos.fijarInsigniaInferior('PIEL CERRADA Y PROTEGIDA ✓', 'exito', smoothstep(6.65, 7.05, t));
          }
        }
        rotulos.actualizarSubtitulo('beat_10', t);
      },
    },

    // BEAT 11 — Días según la zona (7.767 s): TRAVELLING CONTINUO rodilla -> rostro -> antebrazo -> rodilla
    {
      id: 'beat_11',
      duracion: 7.766667,
      actualizar(ctx, t) {
        prepararFrame(ctx, 'beat_11', t);
        activarCutaway(false);
        consultorioPaciente.heridaCara.visible = true;
        if (consultorioPaciente.heridaBrazo) consultorioPaciente.heridaBrazo.visible = true;
        const h = consultorioPaciente.heridaHeroe;

        if (t >= 4.2) {
          const pFlex = smoothstep(4.2, 7.77, t);
          consultorioPaciente.fijarFlexionRodilla(0.1 + (0.5 - 0.5 * Math.cos(pFlex * Math.PI * 4)) * 0.56);
          h.matTension.opacity = 0.7 + Math.sin(t * 10) * 0.25;
        }

        ctx.hud.fijarTitular('DÍAS SEGÚN LA ZONA', 'blanco', 1);
        if (t < 2.2) {
          rotulos.fijarInsigniaSuperior('CARA · 5 DÍAS', 'cian', smoothstep(0.35, 0.75, t));
        } else if (t < 4.35) {
          rotulos.fijarInsigniaSuperior('BRAZOS · 10 DÍAS', 'ambar', smoothstep(2.3, 2.7, t));
        } else {
          rotulos.fijarInsigniaSuperior('RODILLA · 14 DÍAS', 'error', smoothstep(4.4, 4.75, t));
          rotulos.fijarInsigniaInferior('SE DOBLA TODO EL DÍA', 'ambar', smoothstep(5.85, 6.2, t));
        }
        rotulos.actualizarSubtitulo('beat_11', t);
      },
    },

    // BEAT 12 — Ni antes ni después (8.300 s)
    {
      id: 'beat_12',
      duracion: 8.3,
      actualizar(ctx, t) {
        prepararFrame(ctx, 'beat_12', t);

        if (t < 2.15) {
          activarCutaway(true);
          sutura.grupo.visible = false;
          const pAbre = smoothstep(0.3, 1.85, t);
          piel.fijarSeparacion(pAbre * 1.15, pAbre * 0.95);
          piel.matInflamacion.opacity = pAbre * 0.45;
          ctx.hud.fijarTitular('NI ANTES NI DESPUÉS', 'blanco', 1);
          rotulos.fijarInsigniaSuperior('ANTES: LA HERIDA SE ABRE ✕', 'error', smoothstep(0.3, 0.7, t));
        } else if (t < 4.05) {
          activarCutaway(true);
          sutura.grupo.visible = false;
          marcasTren.fijarOpacidad(smoothstep(2.15, 2.85, t));
          ctx.hud.fijarTitular('NI ANTES NI DESPUÉS', 'blanco', 1);
          rotulos.fijarInsigniaSuperior('DE MÁS: MARCAS DE VÍAS DE TREN', 'ambar', smoothstep(2.2, 2.55, t));
          if (t >= 3.1) {
            rotulos.fijarInsigniaInferior('MARCAS PERMANENTES', 'error', smoothstep(3.1, 3.45, t));
          }
        } else {
          activarCutaway(false);
          consultorioPaciente.fijarFlexionRodilla(0.12 + Math.sin(t * 2.5) * 0.08);
          ctx.hud.fijarTitular('NI ANTES NI DESPUÉS', 'blanco', 1);
          rotulos.fijarInsigniaInferior('RESPETA EL PLAZO CLÍNICO', 'cian', smoothstep(4.25, 4.7, t));
        }
        rotulos.actualizarSubtitulo('beat_12', t);
      },
    },

    // BEAT 13 — Señales de alerta y cierre (8.200 s)
    {
      id: 'beat_13',
      duracion: 8.2,
      actualizar(ctx, t) {
        prepararFrame(ctx, 'beat_13', t);
        activarCutaway(false);
        const h = consultorioPaciente.heridaHeroe;

        if (t < 4.45) {
          h.matCalor.opacity = smoothstep(1.2, 1.75, t) * (0.42 + Math.sin(t * 10) * 0.12);
          h.matPus.opacity = smoothstep(2.25, 2.7, t) * 0.92;
          h.matApertura.opacity = smoothstep(2.9, 3.45, t) * 0.92;
          ctx.hud.fijarTitular('SEÑALES DE ALERTA', 'blanco', 1);
          if (t >= 1.3 && t < 2.35) rotulos.fijarInsigniaSuperior('⚠ CALOR CRECIENTE', 'error', smoothstep(1.3, 1.65, t));
          else if (t >= 2.35 && t < 3.0) rotulos.fijarInsigniaSuperior('⚠ PUS LOCALIZADO', 'ambar', smoothstep(2.35, 2.65, t));
          else if (t >= 3.0) rotulos.fijarInsigniaSuperior('⚠ BORDES QUE SE ABREN', 'error', smoothstep(3.0, 3.3, t));
        } else {
          for (const pt of h.puntos) pt.grupo.visible = false;
          for (const tira of h.tiras) tira.grupo.visible = true;
          ctx.hud.fijarTitular('CUIDA TU RODILLA', 'blanco', 1);
          rotulos.fijarInsigniaSuperior('CONSULTA ANTE CUALQUIER ALERTA ✓', 'exito', smoothstep(4.6, 5.1, t));
        }
        rotulos.actualizarSubtitulo('beat_13', t);
      },
    },
  ];
}
