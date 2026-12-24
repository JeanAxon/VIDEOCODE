// Tanda 1 (Beats 01–06) — Verdadero 3D cinematográfico estilo DeepLook
// Cada beat alterna al menos 2 ángulos de cámara 3D reales:
// - Rodilla completa 3D en consultorio
// - Lazo azul 3D aislado rotando en espacio 3D
// - Macro rasante 3D sobre la fila de 6 puntos en perspectiva Z con sombras reales
// - Corte transversal 3D en perspectiva 3/4 elevada (con otros puntos visibles atrás + glóbulos de grasa 3D)
// - Macro 3D ultra-cerrado con pinza vertical y tijera rasante sobre cuello azul limpio
import * as THREE from 'three';
import { clamp01, smoothstep, lerp } from '../utileria/piezasAnatomicas.js';

const COLOR_CONSULTORIO_SALVIA = new THREE.Color(0x475c58);
const COLOR_CONSULTORIO_AZUL = new THREE.Color(0x3b4d63);
const COLOR_ESTUDIO_OSCURO = new THREE.Color(0x160f28);

export function crearBeatsTanda1({
  rodilla,
  lazoAislado,
  piel,
  sutura,
  instrumental,
  biologia,
  rodillaInt,
  flechaTraccion,
  puntosInternos,
  siluetaZonas,
  marcasTren,
  rotulos,
}) {
  function resetearMundo(ctx, colorFondo = COLOR_CONSULTORIO_SALVIA) {
    ctx.escena.background = colorFondo;
    if (ctx.escena.fog) {
      ctx.escena.fog.color.copy(colorFondo);
    }
    rodilla.grupo.visible = false;
    lazoAislado.grupo.visible = false;
    if (rodillaInt) rodillaInt.resetear();
    if (flechaTraccion) flechaTraccion.fijarEstado({ visible: false });
    if (puntosInternos) puntosInternos.actualizar(false);
    if (siluetaZonas) siluetaZonas.grupo.visible = false;
    if (marcasTren) marcasTren.fijarOpacidad(0);
    piel.resetear();
    sutura.resetear();
    instrumental.resetear();
    biologia.resetear();
    rotulos.ocultarInsignias();
    ctx.hud.limpiarEtiquetas3D();
  }

  // =========================================================================
  // BEAT 01 — El corte que infecta (4.433 s)
  // Toma 1A (0.00–1.55 s): Rodilla completa 3D en consultorio (zoom hacia los 6 puntos)
  // Toma 1B (1.55–4.43 s): Corte transversal 3D en ángulo 3/4 elevado (otros puntos atrás + bacterias en túnel)
  // =========================================================================
  const beat01 = {
    id: 'beat_01',
    duracion: 4.433333,
    actualizar(ctx, t) {
      if (t < 1.55) {
        // TOMA 1A: Rodilla completa 3D en consultorio
        resetearMundo(ctx, COLOR_CONSULTORIO_AZUL);
        piel.grupo.visible = false;
        sutura.grupo.visible = false;
        rodilla.grupo.visible = true;

        const p = smoothstep(0, 1.55, t);
        ctx.camara.position.set(lerp(-0.95, -0.35, p), lerp(0.85, 0.35, p), lerp(8.3, 6.4, p));
        ctx.camara.lookAt(0.05, 0.38, 0.5);

        // Tijera entrando sutilmente por la derecha hacia la rodilla
        instrumental.posicionarTijera(lerp(2.5, 1.35, p), lerp(0.55, 0.22, p), 1.7, 0.2, -0.35, 0.35, 0.25);

        ctx.hud.fijarTitular('EL CORTE QUE INFECTA', 'blanco', 1);
        rotulos.actualizarSubtitulo('beat_01', t);
        return;
      }

      // TOMA 1B: Corte transversal 3D en perspectiva 3/4 elevada (fiel a cuadro 5 DeepLook)
      resetearMundo(ctx, COLOR_CONSULTORIO_SALVIA);
      const pB = smoothstep(1.55, 4.43, t);
      ctx.camara.position.set(
        lerp(-1.25, -0.45, pB),
        lerp(2.35, 1.55, pB),
        lerp(6.4, 5.8, pB)
      );
      ctx.camara.lookAt(0.05, 0.15, 0.65);

      // Tijera corta arriba en "toca" (2.02 s) y se retira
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

      // Pinza vertical entra y tira hacia arriba arrastrando bacterias al túnel
      const pArrastre = smoothstep(2.3, 4.3, t);
      const yNudo = sutura.posNudoBase.y + pArrastre * 0.72;
      sutura.grupoNudo.position.set(sutura.posNudoBase.x - pArrastre * 0.12, yNudo, sutura.posNudoBase.z);
      if (pArrastre > 0.02) {
        instrumental.posicionarPinza(
          sutura.grupoNudo.position.x,
          yNudo + 0.05,
          sutura.posNudoBase.z + 0.02,
          0.1,
          0.15,
          0.14,
          0.02
        );
      }

      const pulsoMal = smoothstep(1.88, 2.15, t) * (1 - smoothstep(3.1, 3.7, t));
      sutura.matAlerta1.opacity = pulsoMal * 0.92;
      sutura.anilloCorteMal.scale.setScalar(0.95 + Math.sin(t * 14) * 0.08);

      biologia.posicionarBacteriasEnCurva(sutura.curvaLazo, {
        desplazamiento: pArrastre * 0.46,
        escala: 1.05 + pArrastre * 0.25,
        t,
      });
      piel.matInflamacion.opacity = smoothstep(2.75, 4.1, t) * 0.52;

      ctx.hud.fijarTitular('EL CORTE QUE INFECTA', 'blanco', 1);
      rotulos.fijarInsigniaSuperior('✕ CORTE INCORRECTO', 'error', smoothstep(1.85, 2.2, t));
      if (t >= 2.75) {
        rotulos.fijarInsigniaInferior('BACTERIAS BAJO LA PIEL', 'ambar', smoothstep(2.75, 3.1, t));
      }
      rotulos.actualizarSubtitulo('beat_01', t);
    },
  };

  // =========================================================================
  // BEAT 02 — Un solo lazo (6.567 s)
  // Toma 2A (0.00–2.05 s): Lazo azul 3D aislado rotando en estudio oscuro (cuadro 2 DeepLook)
  // Toma 2B (2.05–3.75 s): Macro rasante 3D sobre la fila de 6 puntos sucios en Z (cuadro 3 DeepLook)
  // Toma 2C (3.75–6.57 s): Corte transversal 3D 3/4 enfocando mitad inferior limpia bajo la piel
  // =========================================================================
  const beat02 = {
    id: 'beat_02',
    duracion: 6.566667,
    actualizar(ctx, t) {
      if (t < 2.05) {
        // TOMA 2A: Lazo 3D aislado girando
        resetearMundo(ctx, COLOR_ESTUDIO_OSCURO);
        piel.grupo.visible = false;
        sutura.grupo.visible = false;
        lazoAislado.grupo.visible = true;

        const p = smoothstep(0, 2.05, t);
        lazoAislado.grupo.rotation.set(0.18, -0.55 + p * 1.15, Math.sin(t * 1.2) * 0.08);
        lazoAislado.grupo.position.set(0, -0.18, 0);
        ctx.camara.position.set(0, 0.05, lerp(6.6, 5.9, p));
        ctx.camara.lookAt(0, -0.1, 0);

        ctx.hud.fijarTitular('UN SOLO LAZO', 'blanco', 1);
        rotulos.actualizarSubtitulo('beat_02', t);
        return;
      }

      if (t < 3.75) {
        // TOMA 2B: Macro 3D rasante sobre la fila de 6 puntos en perspectiva Z (cuadro 3 DeepLook!)
        resetearMundo(ctx, COLOR_CONSULTORIO_AZUL);
        const p = smoothstep(2.05, 3.75, t);
        ctx.camara.position.set(lerp(1.55, 1.15, p), lerp(2.65, 2.15, p), lerp(3.4, 2.55, p));
        ctx.camara.lookAt(-0.15, 0.82, lerp(-1.1, -1.9, p));

        biologia.posicionarBacteriasEnCurva(sutura.curvaLazo, {
          desplazamiento: 0,
          escala: 1.05,
          t,
          uMin: 0.08,
          uMax: 0.48,
        });

        ctx.hud.fijarTitular('UN SOLO LAZO', 'blanco', 1);
        rotulos.fijarInsigniaSuperior('MITAD EXTERNA · SUCIA', 'ambar', smoothstep(2.05, 2.4, t));
        rotulos.actualizarSubtitulo('beat_02', t);
        return;
      }

      // TOMA 2C: Corte transversal 3D 3/4 revelando la mitad interna limpia bajo la piel
      resetearMundo(ctx, COLOR_CONSULTORIO_SALVIA);
      const p = smoothstep(3.75, 6.57, t);
      ctx.camara.position.set(lerp(-1.35, -0.55, p), lerp(2.1, 1.45, p), lerp(6.6, 5.9, p));
      ctx.camara.lookAt(0, 0.08, 0.72);

      sutura.matHiloLimpio.emissiveIntensity = 0.55 + p * 0.75;
      biologia.posicionarBacteriasEnCurva(sutura.curvaLazo, {
        desplazamiento: 0,
        escala: 0.85,
        t,
        uMin: 0.1,
        uMax: 0.46,
      });

      ctx.hud.fijarTitular('UN SOLO LAZO', 'blanco', 1);
      rotulos.fijarInsigniaInferior('MITAD INTERNA · LIMPIA', 'cian', smoothstep(3.85, 4.3, t));
      rotulos.actualizarSubtitulo('beat_02', t);
    },
  };

  // =========================================================================
  // BEAT 03 — El error común (7.667 s)
  // Toma 3A (0.00–3.50 s): Macro 3D diagonal sobre la fila de puntos (cuadro 4 DeepLook: pinza bajando + tijera)
  // Toma 3B (3.50–7.67 s): Corte transversal 3D 3/4 con hilo sucio y bacterias cruzando todo el túnel
  // =========================================================================
  const beat03 = {
    id: 'beat_03',
    duracion: 7.666667,
    actualizar(ctx, t) {
      if (t < 3.5) {
        // TOMA 3A: Plano 3D diagonal sobre la fila de 6 puntos (fiel a cuadro 4 DeepLook)
        resetearMundo(ctx, COLOR_CONSULTORIO_AZUL);
        const p = smoothstep(0, 3.5, t);
        ctx.camara.position.set(lerp(2.45, 1.85, p), lerp(2.55, 2.05, p), lerp(4.15, 3.45, p));
        ctx.camara.lookAt(-0.15, 0.88, -0.55);

        // Tijera corta arriba (1.6 -> 2.0 s)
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

        // Pinza baja verticalmente desde arriba a sujetar el nudo (cuadro 4 DeepLook)
        const pPinza = smoothstep(1.9, 2.8, t);
        if (pPinza > 0.01) {
          const yPull = smoothstep(2.8, 3.5, t) * 0.25;
          sutura.grupoNudo.position.set(sutura.posNudoBase.x, sutura.posNudoBase.y + yPull, sutura.posNudoBase.z);
          instrumental.posicionarPinza(
            sutura.posNudoBase.x,
            lerp(2.6, sutura.posNudoBase.y + yPull + 0.05, pPinza),
            sutura.posNudoBase.z,
            0.12,
            0.2,
            -0.25,
            lerp(0.14, 0.02, smoothstep(2.5, 2.9, t))
          );
        }

        sutura.matAlerta1.opacity = smoothstep(1.65, 2.0, t) * 0.9;
        biologia.posicionarBacteriasEnCurva(sutura.curvaLazo, { desplazamiento: 0, escala: 1.0, t, uMin: 0.1, uMax: 0.48 });

        ctx.hud.fijarTitular('EL ERROR COMÚN', 'blanco', 1);
        if (t >= 1.65) {
          rotulos.fijarInsigniaSuperior('ERROR ✗ · CORTE ARRIBA', 'error', smoothstep(1.65, 2.0, t));
        }
        rotulos.actualizarSubtitulo('beat_03', t);
        return;
      }

      // TOMA 3B: Corte transversal 3D 3/4 viendo la mitad sucia cruzar por dentro del túnel
      resetearMundo(ctx, COLOR_CONSULTORIO_SALVIA);
      const pJala = smoothstep(3.5, 6.8, t);
      ctx.camara.position.set(lerp(-1.45, -0.35, pJala), lerp(2.25, 1.55, pJala), lerp(6.45, 5.95, pJala));
      ctx.camara.lookAt(0.05, 0.18, 0.7);

      const yNudo = sutura.posNudoBase.y + 0.25 + pJala * 0.95;
      sutura.grupoNudo.position.set(sutura.posNudoBase.x - pJala * 0.28, yNudo, sutura.posNudoBase.z);
      instrumental.posicionarPinza(
        sutura.grupoNudo.position.x,
        yNudo + 0.05,
        sutura.posNudoBase.z,
        0.1,
        0.12,
        0.18,
        0.02
      );

      sutura.matHiloSucio.color.setHex(0xd97706);
      sutura.matHiloSucio.emissive.setHex(0xf59e0b);
      sutura.matHiloSucio.emissiveIntensity = 0.45;

      biologia.posicionarBacteriasEnCurva(sutura.curvaLazo, {
        desplazamiento: pJala * 0.56,
        escala: 1.12,
        t,
      });
      piel.matInflamacion.opacity = smoothstep(4.2, 6.4, t) * 0.6;
      piel.fijarSeparacion(0, smoothstep(5.8, 6.9, t));

      ctx.hud.fijarTitular('EL ERROR COMÚN', 'blanco', 1);
      rotulos.fijarInsigniaSuperior('CONTAMINACIÓN EN EL TÚNEL', 'error', smoothstep(3.6, 4.05, t));
      rotulos.actualizarSubtitulo('beat_03', t);
    },
  };

  // =========================================================================
  // BEAT 04 — Ablandar las costras primero (7.600 s)
  // Toma 4A (0.00–4.20 s): Plano 3/4 alto sobre fila de puntos con gotero de suero disolviendo costras
  // Toma 4B (4.20–7.60 s): Macro rasante 3D cercano al borde de la cicatriz (desgarro en seco vs piel protegida)
  // =========================================================================
  const beat04 = {
    id: 'beat_04',
    duracion: 7.6,
    actualizar(ctx, t) {
      if (t < 4.2) {
        // TOMA 4A: Plano 3/4 sobre la superficie de piel + fila de puntos + gotero diagonal
        resetearMundo(ctx, COLOR_CONSULTORIO_AZUL);
        const p = smoothstep(0, 4.2, t);
        ctx.camara.position.set(lerp(-2.55, -2.0, p), lerp(3.4, 2.85, p), lerp(5.95, 5.25, p));
        ctx.camara.lookAt(-0.28, 0.68, 0.15);

        const pDisolucion = smoothstep(2.1, 3.9, t);
        piel.actualizarCostras({
          opacidad: 1.0,
          disolucion: pDisolucion,
          humedad: smoothstep(1.9, 3.4, t),
        });

        // Gotero compacto entrando en diagonal baja por la derecha (cero solape con titular ni insignia)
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
              const esc = pG > 0.85 ? lerp(1, 0.25, (pG - 0.85) / 0.15) : 1;
              g.scale.set(0.82 * esc, 1.28 * esc, 0.82 * esc);
            }
          }
        }

        ctx.hud.fijarTitular('ABLANDAR LAS COSTRAS', 'blanco', 1);
        if (t >= 1.8) {
          rotulos.fijarInsigniaSuperior('SUERO ESTÉRIL · ABLANDA', 'cian', smoothstep(1.8, 2.2, t));
        }
        rotulos.actualizarSubtitulo('beat_04', t);
        return;
      }

      // TOMA 4B: Macro rasante 3D cercano al nudo y borde de la epidermis
      resetearMundo(ctx, COLOR_CONSULTORIO_SALVIA);
      const pTiron = smoothstep(4.55, 6.0, t) * (1 - smoothstep(6.5, 6.9, t));
      const pDesgarro = smoothstep(5.8, 6.15, t) * (1 - smoothstep(6.6, 7.0, t));
      const pCalma = smoothstep(6.75, 7.4, t);

      ctx.camara.position.set(lerp(1.45, 0.95, pCalma), lerp(1.95, 2.25, pCalma), lerp(3.85, 4.45, pCalma));
      ctx.camara.lookAt(-0.45, 0.82, 0.65);

      piel.actualizarCostras({
        opacidad: 1.0 - pCalma * 0.9,
        disolucion: pCalma,
        humedad: pCalma,
        tiron: pTiron,
        desgarro: pDesgarro,
      });
      piel.fijarSeparacion(pDesgarro * 0.55, pDesgarro);

      const yNudo = sutura.posNudoBase.y + pTiron * 0.36;
      sutura.grupoNudo.position.set(sutura.posNudoBase.x, yNudo, sutura.posNudoBase.z);
      if (pCalma < 0.7) {
        instrumental.posicionarPinza(
          sutura.posNudoBase.x,
          yNudo + 0.05,
          sutura.posNudoBase.z,
          0.1,
          -0.2,
          0.18,
          0.02
        );
      }

      ctx.hud.fijarTitular('ABLANDAR LAS COSTRAS', 'blanco', 1);
      if (t < 6.75) {
        rotulos.fijarInsigniaSuperior('✕ JALAR EN SECO DESGARRA', 'error', smoothstep(4.3, 4.7, t));
      } else {
        rotulos.fijarInsigniaSuperior('PIEL NUEVA PROTEGIDA ✓', 'exito', smoothstep(6.75, 7.05, t));
      }
      rotulos.actualizarSubtitulo('beat_04', t);
    },
  };

  // =========================================================================
  // BEAT 05 — El corte bajo el nudo (7.300 s)
  // Toma 5A (0.00–3.65 s): Macro 3D ultra-cerrado 3/4 elevando nudo hasta asomar hilo azul limpio (cuadro 6 DeepLook!)
  // Toma 5B (3.65–7.30 s): Contraplano macro rasante 3D con tijera Iris entrando paralela a la piel (cuadro 7 DeepLook!)
  // =========================================================================
  const beat05 = {
    id: 'beat_05',
    duracion: 7.3,
    actualizar(ctx, t) {
      resetearMundo(ctx, COLOR_CONSULTORIO_AZUL);
      const pEleva = smoothstep(0.35, 1.9, t);
      const elevY = pEleva * 0.34;
      const xNudo = sutura.posNudoBase.x - pEleva * 0.03;
      const yNudo = sutura.posNudoBase.y + elevY;

      sutura.grupoNudo.position.set(xNudo, yNudo, sutura.posNudoBase.z);
      sutura.mallaSup.position.set(-pEleva * 0.02, elevY * 0.82, 0);

      // Pinza vertical bajando desde arriba sujetando el nudo (cuadros 6 y 7 DeepLook!)
      instrumental.posicionarPinza(
        xNudo,
        yNudo + 0.06,
        sutura.posNudoBase.z,
        0.1,
        0.15,
        -0.12,
        lerp(0.12, 0.02, smoothstep(0.1, 0.5, t))
      );

      // Cuello azul eléctrico 100 % LIMPIO que emerge del orificio izquierdo sobre la epidermis
      if (pEleva > 0.08) {
        sutura.cuelloLimpio.visible = true;
        sutura.cuelloLimpio.scale.y = Math.max(0.25, pEleva * 1.15);
        sutura.cuelloLimpio.position.set(-0.92, 0.74 + elevY * 0.65, 1.22);
        sutura.cuelloLimpio.rotation.z = -0.18;
        sutura.matHiloLimpio.emissiveIntensity = 0.55 + smoothstep(1.6, 2.8, t) * 0.7;
      }

      if (t < 3.65) {
        // TOMA 5A: Macro 3D 3/4 sobre el nudo elevado con los otros puntos atrás (cuadro 6 DeepLook)
        const pA = smoothstep(0, 3.65, t);
        ctx.camara.position.set(lerp(-2.25, -1.85, pA), lerp(2.15, 1.62, pA), lerp(4.15, 3.35, pA));
        ctx.camara.lookAt(-0.72, 0.96, 0.65);

        ctx.hud.fijarTitular('EL CORTE BAJO EL NUDO', 'blanco', 1);
        if (t >= 1.75) {
          rotulos.fijarInsigniaSuperior('HILO LIMPIO AL RAS', 'cian', smoothstep(1.75, 2.2, t));
        }
        rotulos.actualizarSubtitulo('beat_05', t);
        return;
      }

      // TOMA 5B: Contraplano macro rasante desde el lado derecho con tijera Iris paralela a la piel (cuadro 7 DeepLook)
      const pTij = smoothstep(3.65, 5.25, t);
      const pCorte = smoothstep(5.55, 5.88, t);
      ctx.camara.position.set(lerp(1.45, 0.95, pTij), lerp(1.78, 1.48, pTij), lerp(3.75, 3.35, pTij));
      ctx.camara.lookAt(-0.68, 0.92, 0.95);

      const xTij = lerp(1.85, -0.22, pTij);
      const yTij = lerp(1.05, 0.86, pTij);
      instrumental.posicionarTijera(xTij, yTij, 1.28, 0.14, -0.18, 0.04, 0.22 * (1 - pCorte) + 0.025);

      const pBien = smoothstep(5.6, 5.95, t);
      sutura.matAcierto.opacity = pBien * 0.94;
      sutura.anilloCorteBien.scale.setScalar(0.9 + Math.sin(t * 10) * 0.07 + pBien * 0.18);

      ctx.hud.fijarTitular('EL CORTE BAJO EL NUDO', 'blanco', 1);
      if (t < 5.45) {
        rotulos.fijarInsigniaSuperior('HILO LIMPIO AL RAS', 'cian', 1);
      } else {
        rotulos.fijarInsigniaSuperior('1 CORTE ✓ PEGADO A LA PIEL', 'exito', smoothstep(5.45, 5.85, t));
      }
      rotulos.actualizarSubtitulo('beat_05', t);
    },
  };

  // =========================================================================
  // BEAT 06 — Nunca cortes dos veces (7.600 s)
  // Toma 6A (0.00–3.50 s): Macro 3D 3/4 sobre la fila de puntos haciendo doble corte (izq y der del nudo)
  // Toma 6B (3.50–7.60 s): Corte transversal 3D 3/4 (otros puntos arriba + trozo atrapado en dermis + células inmunes)
  // =========================================================================
  const beat06 = {
    id: 'beat_06',
    duracion: 7.6,
    actualizar(ctx, t) {
      if (t < 3.5) {
        // TOMA 6A: Plano 3D 3/4 sobre la superficie con doble corte
        resetearMundo(ctx, COLOR_CONSULTORIO_AZUL);
        const p = smoothstep(0, 3.5, t);
        ctx.camara.position.set(lerp(1.95, 1.25, p), lerp(2.55, 2.15, p), lerp(4.55, 4.05, p));
        ctx.camara.lookAt(-0.15, 0.9, 0.25);

        const pTijEntra = smoothstep(0.25, 1.35, t);
        const pCorte1 = smoothstep(1.5, 1.82, t);
        const pCorte2 = smoothstep(2.25, 2.58, t);
        const haciaDer = smoothstep(1.9, 2.35, t);
        if (pTijEntra > 0.02) {
          const xBase = lerp(2.4, -0.25, pTijEntra);
          const xTij = lerp(xBase, 1.1, haciaDer);
          const yTij = lerp(1.45, 0.92, pTijEntra) + haciaDer * 0.24;
          const ap = haciaDer < 0.5 ? 0.24 * (1 - pCorte1) + 0.03 : 0.24 * (1 - pCorte2) + 0.03;
          instrumental.posicionarTijera(xTij, yTij, 1.32, 0.16, -0.22, 0.14, ap);
        }

        sutura.matAlerta2.opacity = smoothstep(1.55, 1.85, t) * 0.92;
        sutura.matAlerta1.opacity = smoothstep(2.3, 2.6, t) * 0.92;

        ctx.hud.fijarTitular('NUNCA CORTES DOS VECES', 'blanco', 1);
        if (t >= 1.6) {
          rotulos.fijarInsigniaSuperior('2 CORTES ✗', 'error', smoothstep(1.6, 1.95, t));
        }
        rotulos.actualizarSubtitulo('beat_06', t);
        return;
      }

      // TOMA 6B: Corte transversal 3D 3/4 viendo el trozo caer en la dermis y ser atacado por células inmunes
      resetearMundo(ctx, COLOR_CONSULTORIO_SALVIA);
      const pSubeNudo = smoothstep(3.5, 4.75, t);
      const pAtrapado = smoothstep(3.55, 4.9, t);
      const pInmune = smoothstep(5.05, 6.8, t);

      ctx.camara.position.set(lerp(-1.55, -0.6, pInmune), lerp(2.0, 1.38, pInmune), lerp(6.85, 6.25, pInmune));
      ctx.camara.lookAt(0, lerp(0.12, -0.18, pInmune), 0.85);

      const yNudo = sutura.posNudoBase.y + pSubeNudo * 1.15;
      sutura.grupoNudo.position.set(sutura.posNudoBase.x, yNudo, sutura.posNudoBase.z);
      sutura.mallaSup.position.y = pSubeNudo * 1.15;
      if (pSubeNudo > 0.62) {
        sutura.mallaSup.visible = false;
        sutura.grupoNudo.visible = false;
      }

      if (pSubeNudo < 0.62) {
        instrumental.posicionarPinza(sutura.posNudoBase.x, yNudo + 0.05, sutura.posNudoBase.z, 0.1, 0.1, 0.12, 0.02, false);
      }

      sutura.mallaInf.visible = false;
      sutura.mallaAtrapado.visible = true;
      sutura.mallaAtrapado.position.y = -pAtrapado * 0.16;

      biologia.actualizarCelulasInmunes(pInmune, t);
      piel.haloInflamacion.position.set(0, -0.26, 1.18);
      piel.matInflamacion.opacity = pInmune * (0.56 + Math.sin(t * 9) * 0.12);

      ctx.hud.fijarTitular('NUNCA CORTES DOS VECES', 'blanco', 1);
      if (t < 5.65) {
        rotulos.fijarInsigniaSuperior('TROZO ATRAPADO ADENTRO', 'ambar', smoothstep(3.65, 4.05, t));
      } else {
        rotulos.fijarInsigniaSuperior('REACCIÓN INMUNE · INVASOR', 'error', smoothstep(5.65, 6.05, t));
      }
      rotulos.actualizarSubtitulo('beat_06', t);
    },
  };

  return [beat01, beat02, beat03, beat04, beat05, beat06];
}
