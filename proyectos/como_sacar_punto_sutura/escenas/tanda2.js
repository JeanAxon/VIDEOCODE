// Tanda 2 (Beats 07–13) — Escenas 3D cinematográficas estilo DeepLook
// Mínimo 2 ángulos de cámara 3D reales por beat, sombras proyectadas, cero solapes con HUD.
import * as THREE from 'three';
import { clamp01, smoothstep, lerp } from '../utileria/piezasAnatomicas.js';

const COLOR_CONSULTORIO_SALVIA = new THREE.Color(0x475c58);
const COLOR_CONSULTORIO_AZUL = new THREE.Color(0x3b4d63);
const COLOR_ESTUDIO_CLINICO = new THREE.Color(0x1b2838);

export function crearBeatsTanda2({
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
  function resetearTodo(ctx, colorFondo = COLOR_CONSULTORIO_SALVIA) {
    ctx.escena.background = colorFondo;
    if (ctx.escena.fog) ctx.escena.fog.color.copy(colorFondo);
    rodilla.grupo.visible = false;
    lazoAislado.grupo.visible = false;
    piel.resetear();
    sutura.resetear();
    instrumental.resetear();
    biologia.resetear();
    rodillaInt.resetear();
    flechaTraccion.fijarEstado({ visible: false });
    puntosInternos.actualizar(false);
    siluetaZonas.mostrarZona('ninguna');
    marcasTren.fijarOpacidad(0);
    rotulos.ocultarInsignias();
    ctx.hud.limpiarEtiquetas3D();
  }

  // =========================================================================
  // BEAT 07 — Hacia dónde se jala (8.767 s)
  // Toma 7A (0.00–2.55 s): Plano oblicuo-cenital 3D jalando HACIA AFUERA (rojo, bordes se abren)
  // Toma 7B (2.55–5.80 s): Inversión a flecha VERDE cruzando HACIA LA CICATRIZ (pinza tira, parte sucia queda afuera)
  // Toma 7C (5.80–8.77 s): Corte transversal 3D 3/4 mostrando solo hilo azul limpio saliendo del túnel + bordes cerrados
  // =========================================================================
  const beat07 = {
    id: 'beat_07',
    duracion: 8.766667,
    actualizar(ctx, t) {
      resetearTodo(ctx, t < 5.6 ? COLOR_CONSULTORIO_AZUL : COLOR_CONSULTORIO_SALVIA);

      if (t < 2.55) {
        // TOMA 7A: Jalar hacia afuera (error rojo — abre bordes)
        const p = smoothstep(0.5, 2.35, t);
        ctx.camara.position.set(lerp(-0.4, -0.85, p), lerp(4.65, 4.1, p), lerp(3.95, 3.65, p));
        ctx.camara.lookAt(-0.1, 0.72, 0.4);

        const xPull = sutura.posNudoBase.x - p * 0.55;
        const yPull = sutura.posNudoBase.y + p * 0.25;
        sutura.grupoNudo.position.set(xPull, yPull, sutura.posNudoBase.z);
        instrumental.posicionarPinza(xPull, yPull + 0.05, sutura.posNudoBase.z, 0.15, 0.2, 0.35, 0.02);
        flechaTraccion.fijarEstado({
          visible: true,
          esCorrecta: false,
          x: -0.75,
          y: 1.5,
          z: 1.24,
          rotZ: Math.PI, // hacia -X (afuera de la cicatriz)
          escala: 0.95 + Math.sin(t * 10) * 0.06,
        });
        piel.fijarSeparacion(p * 0.72, p * 0.9);
        biologia.posicionarBacteriasEnCurva(sutura.curvaLazo, { desplazamiento: 0, escala: 0.95, t, uMin: 0.1, uMax: 0.45 });

        ctx.hud.fijarTitular('HACIA DÓNDE SE JALA', 'blanco', 1);
        rotulos.fijarInsigniaSuperior('✕ HACIA AFUERA ABRE BORDES', 'error', smoothstep(0.6, 1.1, t));
        rotulos.actualizarSubtitulo('beat_07', t);
        return;
      }

      if (t < 5.6) {
        // TOMA 7B: Corrección — flecha VERDE cruzando hacia la cicatriz (+X)
        const p = smoothstep(2.65, 5.3, t);
        ctx.camara.position.set(lerp(-0.85, 0.65, p), lerp(4.0, 3.45, p), lerp(3.75, 4.05, p));
        ctx.camara.lookAt(0.05, 0.75, 0.55);

        const xPull = sutura.posNudoBase.x + p * 1.45;
        const yPull = sutura.posNudoBase.y + p * 0.42;
        sutura.grupoNudo.position.set(xPull, yPull, sutura.posNudoBase.z);
        sutura.mallaSup.position.set(p * 0.85, p * 0.22, 0);
        instrumental.posicionarPinza(xPull, yPull + 0.05, sutura.posNudoBase.z, 0.12, -0.15, -0.35, 0.02);

        flechaTraccion.fijarEstado({
          visible: true,
          esCorrecta: true,
          x: -0.55,
          y: 1.52,
          z: 1.24,
          rotZ: 0.06, // cruzando hacia +X sobre la cicatriz
          escala: 1.0 + Math.sin(t * 8) * 0.05,
        });
        piel.fijarSeparacion(0, 0);
        biologia.posicionarBacteriasEnCurva(sutura.curvaLazo, { desplazamiento: 0, escala: 0.9, t, uMin: 0.12, uMax: 0.44 });

        ctx.hud.fijarTitular('HACIA DÓNDE SE JALA', 'blanco', 1);
        rotulos.fijarInsigniaSuperior('CRUZA HACIA LA CICATRIZ ✓', 'exito', smoothstep(2.65, 3.05, t));
        rotulos.actualizarSubtitulo('beat_07', t);
        return;
      }

      // TOMA 7C: Corte transversal 3D 3/4 — solo el tramo azul limpio desliza y sale, bordes cerrados
      const pSale = smoothstep(5.6, 8.4, t);
      ctx.camara.position.set(lerp(-1.25, -0.45, pSale), lerp(2.15, 1.55, pSale), lerp(6.45, 5.95, pSale));
      ctx.camara.lookAt(0.05, 0.22, 0.78);

      const xNudo = lerp(0.55, 1.45, pSale);
      const yNudo = lerp(1.42, 2.25, pSale);
      sutura.grupoNudo.position.set(xNudo, yNudo, sutura.posNudoBase.z);
      sutura.mallaSup.position.set(lerp(0.85, 1.75, pSale), lerp(0.22, 0.95, pSale), 0);
      sutura.mallaInf.position.set(pSale * 0.9, pSale * 0.75, 0);
      if (pSale > 0.82) {
        sutura.mallaSup.visible = false;
        sutura.mallaInf.visible = false;
      }
      instrumental.posicionarPinza(xNudo, yNudo + 0.05, sutura.posNudoBase.z, 0.1, -0.1, -0.25, 0.02, false);

      ctx.hud.fijarTitular('HACIA DÓNDE SE JALA', 'blanco', 1);
      rotulos.fijarInsigniaSuperior('SOLO HILO LIMPIO EN EL TÚNEL ✓', 'cian', smoothstep(5.65, 6.05, t));
      rotulos.fijarInsigniaInferior('BORDES CERRADOS Y SEGUROS', 'exito', smoothstep(6.5, 6.95, t));
      rotulos.actualizarSubtitulo('beat_07', t);
    },
  };

  // =========================================================================
  // BEAT 08 — Por qué el hilo es azul (8.767 s)
  // Toma 8A (0.00–5.90 s): Rodilla 3D articulada flexionándose con líneas de tensión en los hilos azules
  // Toma 8B (5.90–8.77 s): Corte transversal 3D mostrando puntos internos absorbibles translúcidos bajo la dermis
  // =========================================================================
  const beat08 = {
    id: 'beat_08',
    duracion: 8.766667,
    actualizar(ctx, t) {
      if (t < 5.85) {
        // TOMA 8A: Rodilla 3D articulada flexionándose con tensión mecánica real
        resetearTodo(ctx, COLOR_CONSULTORIO_AZUL);
        piel.grupo.visible = false;
        sutura.grupo.visible = false;
        rodillaInt.grupo.visible = true;

        const p = smoothstep(0, 5.85, t);
        const flex = 0.12 + Math.sin(smoothstep(1.2, 5.4, t) * Math.PI * 2) * 0.24 + 0.24;
        rodillaInt.fijarFlexion(flex);
        rodillaInt.matHiloBase.emissiveIntensity = 0.22 + smoothstep(1.3, 2.2, t) * 0.45;
        rodillaInt.matTension.opacity = smoothstep(4.3, 4.9, t) * (0.75 + Math.sin(t * 10) * 0.2);

        ctx.camara.position.set(lerp(-1.95, -2.55, p), lerp(0.55, 0.15, p), lerp(6.8, 5.65, p));
        ctx.camara.lookAt(0.0, 0.05, 0.65);

        ctx.hud.fijarTitular('POR QUÉ EL HILO ES AZUL', 'blanco', 1);
        if (t >= 1.3 && t < 4.5) {
          rotulos.fijarInsigniaSuperior('HILO NO ABSORBIBLE', 'cian', smoothstep(1.3, 1.7, t));
        } else if (t >= 4.5) {
          rotulos.fijarInsigniaSuperior('ALTA TENSIÓN EN RODILLA', 'ambar', smoothstep(4.5, 4.9, t));
        }
        rotulos.actualizarSubtitulo('beat_08', t);
        return;
      }

      // TOMA 8B: Corte transversal 3D revelando puntos internos absorbibles translúcidos en la dermis
      resetearTodo(ctx, COLOR_CONSULTORIO_SALVIA);
      const pInt = smoothstep(5.85, 8.77, t);
      ctx.camara.position.set(lerp(-1.35, -0.5, pInt), lerp(2.05, 1.38, pInt), lerp(6.45, 5.8, pInt));
      ctx.camara.lookAt(0, -0.02, 0.85);

      puntosInternos.actualizar(true, pInt * 0.65);
      sutura.matHiloSucio.color.setHex(0x1d4ed8);
      sutura.matHiloSucio.emissive.setHex(0x2563eb);
      sutura.matHiloSucio.emissiveIntensity = 0.35;

      ctx.hud.fijarTitular('POR QUÉ EL HILO ES AZUL', 'blanco', 1);
      rotulos.fijarInsigniaSuperior('AZUL EXTERNO · VISIBLE', 'cian', smoothstep(5.9, 6.3, t));
      rotulos.fijarInsigniaInferior('PUNTOS INTERNOS ABSORBIBLES', 'neutro', smoothstep(6.7, 7.15, t));
      rotulos.actualizarSubtitulo('beat_08', t);
    },
  };

  // =========================================================================
  // BEAT 09 — Solo veinte por ciento de fuerza (8.167 s)
  // Toma 9A (0.00–4.35 s): Rodilla 3D en perspectiva + medidor clínico frenado en 20% (2 SEMANAS)
  // Toma 9B (4.35–8.17 s): Acercamiento 3D a la fila de 6 puntos retirando #1, #3 y #5 alternados con pinza
  // =========================================================================
  const beat09 = {
    id: 'beat_09',
    duracion: 8.166667,
    actualizar(ctx, t) {
      resetearTodo(ctx, COLOR_CONSULTORIO_AZUL);
      piel.grupo.visible = false;
      sutura.grupo.visible = false;
      rodillaInt.grupo.visible = true;

      if (t < 4.35) {
        // TOMA 9A: Plano medio 3/4 + barra frenada en 20%
        const p = smoothstep(0, 4.35, t);
        const temblor = Math.sin(t * 14) * 0.025 * smoothstep(2.0, 3.8, t);
        rodillaInt.fijarFlexion(0.1 + temblor);

        ctx.camara.position.set(lerp(-1.45, -0.85, p), lerp(0.15, -0.05, p), lerp(7.3, 6.3, p));
        ctx.camara.lookAt(0, -0.35, 0.75);

        const pctBarra = smoothstep(0.6, 2.35, t) * 20;
        rotulos.fijarBarraFuerza(pctBarra, '2 SEMANAS', smoothstep(0.45, 0.9, t));

        ctx.hud.fijarTitular('SOLO 20 % DE FUERZA', 'blanco', 1);
        if (t >= 2.2) {
          rotulos.fijarInsigniaSuperior('HERIDA AÚN FRÁGIL', 'ambar', smoothstep(2.2, 2.6, t));
        }
        rotulos.actualizarSubtitulo('beat_09', t);
        return;
      }

      // TOMA 9B: Zoom 3D a la rodilla retirando puntos alternados #1 (idx 0), #3 (idx 2), #5 (idx 4)
      const pAlt = smoothstep(4.35, 8.17, t);
      rodillaInt.fijarFlexion(0.08);
      ctx.camara.position.set(lerp(-0.75, 0.65, pAlt), lerp(0.32, 0.08, pAlt), lerp(4.75, 4.35, pAlt));
      ctx.camara.lookAt(0, 0.08, 1.05);

      const retiros = [
        { idx: 0, t0: 5.2, t1: 6.0 },
        { idx: 2, t0: 6.05, t1: 6.85 },
        { idx: 4, t0: 6.9, t1: 7.7 },
      ];
      let activo = null;
      for (const r of retiros) {
        const pt = rodillaInt.puntos[r.idx];
        const pr = smoothstep(r.t0, r.t1, t);
        if (pr >= 0.99) {
          pt.grupo.visible = false;
        } else if (pr > 0.01) {
          pt.grupo.position.set(pr * 0.45, pt.yBase + pr * 0.15, pt.zBase + pr * 0.65);
          activo = { x: pr * 0.45, y: 0.08 + pt.yBase + pr * 0.15, z: 1.15 + pt.zBase + pr * 0.65 };
        }
      }
      if (activo) {
        instrumental.posicionarPinza(activo.x, activo.y + 0.04, activo.z + 0.05, 0.25, 0.2, -0.35, 0.02, true);
      }

      ctx.hud.fijarTitular('SOLO 20 % DE FUERZA', 'blanco', 1);
      rotulos.fijarInsigniaSuperior('RETIRO ALTERNADO · 1 SÍ · 1 NO', 'cian', smoothstep(4.45, 4.9, t));
      rotulos.fijarInsigniaInferior('LOS PARES SOSTIENEN LA HERIDA', 'exito', smoothstep(6.2, 6.65, t));
      rotulos.actualizarSubtitulo('beat_09', t);
    },
  };

  // =========================================================================
  // BEAT 10 — La prueba de los bordes (8.567 s)
  // Toma 10A (0.00–4.20 s): Prueba de flexión suave con #2, #4, #6 firmes y retiro del resto
  // Toma 10B (4.20–8.57 s): Colocación secuencial de 4 Steri-Strips (tiras adhesivas) sobre la cicatriz
  // =========================================================================
  const beat10 = {
    id: 'beat_10',
    duracion: 8.566667,
    actualizar(ctx, t) {
      resetearTodo(ctx, COLOR_CONSULTORIO_SALVIA);
      piel.grupo.visible = false;
      sutura.grupo.visible = false;
      rodillaInt.grupo.visible = true;

      // Los impares (#1, #3, #5) ya fueron retirados en Beat 09
      rodillaInt.puntos[0].grupo.visible = false;
      rodillaInt.puntos[2].grupo.visible = false;
      rodillaInt.puntos[4].grupo.visible = false;

      if (t < 4.2) {
        // TOMA 10A: Leve flexión de prueba + retiro de #2, #4, #6
        const flexPrueba = 0.08 + Math.sin(smoothstep(0.3, 2.3, t) * Math.PI) * 0.22;
        rodillaInt.fijarFlexion(flexPrueba);

        const p = smoothstep(0, 4.2, t);
        ctx.camara.position.set(lerp(1.15, -0.75, p), lerp(0.38, 0.2, p), lerp(4.95, 4.45, p));
        ctx.camara.lookAt(0, 0.08, 1.0);

        const retirosResto = [
          { idx: 1, t0: 2.55, t1: 3.05 },
          { idx: 3, t0: 3.1, t1: 3.6 },
          { idx: 5, t0: 3.65, t1: 4.15 },
        ];
        let activo = null;
        for (const r of retirosResto) {
          const pt = rodillaInt.puntos[r.idx];
          const pr = smoothstep(r.t0, r.t1, t);
          if (pr >= 0.99) {
            pt.grupo.visible = false;
          } else if (pr > 0.01) {
            pt.grupo.position.set(pr * 0.45, pt.yBase + pr * 0.12, pt.zBase + pr * 0.6);
            activo = { x: pr * 0.45, y: 0.08 + pt.yBase + pr * 0.12, z: 1.15 + pt.zBase + pr * 0.6 };
          }
        }
        if (activo) {
          instrumental.posicionarPinza(activo.x, activo.y + 0.04, activo.z + 0.05, 0.25, 0.15, -0.3, 0.02, true);
        }

        ctx.hud.fijarTitular('LA PRUEBA DE LOS BORDES', 'blanco', 1);
        rotulos.fijarInsigniaSuperior('BORDES FIRMES ✓', 'exito', smoothstep(0.7, 1.2, t));
        rotulos.actualizarSubtitulo('beat_10', t);
        return;
      }

      // TOMA 10B: Todos los puntos fuera; entran 4 tiras adhesivas (Steri-Strips) cruzando la cicatriz
      rodillaInt.puntos[1].grupo.visible = false;
      rodillaInt.puntos[3].grupo.visible = false;
      rodillaInt.puntos[5].grupo.visible = false;
      rodillaInt.fijarFlexion(0.08);

      const pB = smoothstep(4.2, 8.57, t);
      ctx.camara.position.set(lerp(-0.95, 0.55, pB), lerp(0.45, 0.18, pB), lerp(4.7, 4.15, pB));
      ctx.camara.lookAt(0, 0.06, 1.05);

      for (let i = 0; i < rodillaInt.tiras.length; i++) {
        const tira = rodillaInt.tiras[i];
        const pT = smoothstep(4.45 + i * 0.42, 4.95 + i * 0.42, t);
        if (pT > 0.01) {
          tira.grupo.visible = true;
          tira.grupo.position.set(0, tira.yBase, lerp(tira.zBase + 0.75, tira.zBase, pT));
          // Caída natural muy sutil en la última tira al final del beat
          if (i === 3 && t > 6.4) {
            const pCae = smoothstep(6.4, 7.6, t);
            tira.grupo.rotation.z = -pCae * 0.08;
          }
        }
      }

      ctx.hud.fijarTitular('LA PRUEBA DE LOS BORDES', 'blanco', 1);
      if (t < 6.4) {
        rotulos.fijarInsigniaSuperior('TIRAS ADHESIVAS · STERI-STRIPS', 'cian', smoothstep(4.35, 4.8, t));
      } else {
        rotulos.fijarInsigniaSuperior('NO ARRANCAR · CAEN SOLAS', 'ambar', smoothstep(6.4, 6.8, t));
      }
      rotulos.actualizarSubtitulo('beat_10', t);
    },
  };

  // =========================================================================
  // BEAT 11 — Días según la zona (7.767 s)
  // Mismo universo orgánico PBR + consultorio clínico en 3 tomas anatómicas + contraplano de ritmo:
  // Toma 11A (0.00–2.10 s): Rostro/mejilla PBR 3D con 3 puntos finos (CARA · 5 DÍAS)
  // Toma 11B (2.10–3.85 s): Antebrazo/brazo PBR 3D con manga oscura y 5 puntos (BRAZOS · 10 DÍAS)
  // Toma 11C (3.85–5.85 s): Rodilla 3D articulada flexionándose lateral (RODILLA · 14 DÍAS)
  // Toma 11D (5.85–7.77 s): Contraplano cercano 3/4 de la flexión y tensión (rompe hueco >2.6s en ritmo)
  // =========================================================================
  const beat11 = {
    id: 'beat_11',
    duracion: 7.766667,
    actualizar(ctx, t) {
      if (t < 2.1) {
        // TOMA 11A: Rostro / mejilla orgánica PBR 3D (CARA · 5 DÍAS)
        resetearTodo(ctx, COLOR_CONSULTORIO_AZUL);
        piel.grupo.visible = false;
        sutura.grupo.visible = false;
        siluetaZonas.mostrarZona('cara');

        const p = smoothstep(0, 2.1, t);
        siluetaZonas.caraGrupo.rotation.y = lerp(-0.28, -0.06, p);
        ctx.camara.position.set(lerp(1.95, 1.55, p), lerp(0.18, 0.02, p), lerp(4.65, 3.95, p));
        ctx.camara.lookAt(0.32, -0.02, 0.55);

        ctx.hud.fijarTitular('DÍAS SEGÚN LA ZONA', 'blanco', 1);
        rotulos.fijarInsigniaSuperior('CARA · 5 DÍAS', 'cian', smoothstep(0.25, 0.65, t));
        rotulos.actualizarSubtitulo('beat_11', t);
        return;
      }

      if (t < 4.3) {
        // TOMA 11B: Antebrazo / brazo orgánico PBR 3D en diagonal-horizontal apoyado (BRAZOS · 10 DÍAS)
        resetearTodo(ctx, COLOR_CONSULTORIO_SALVIA);
        piel.grupo.visible = false;
        sutura.grupo.visible = false;
        siluetaZonas.mostrarZona('brazo');

        const p = smoothstep(2.1, 4.3, t);
        siluetaZonas.brazoGrupo.rotation.set(0.15, lerp(-0.22, 0.12, p), 1.18);
        ctx.camara.position.set(lerp(-0.95, 0.45, p), lerp(0.55, 0.25, p), lerp(5.4, 4.65, p));
        ctx.camara.lookAt(0.15, -0.1, 0.55);

        ctx.hud.fijarTitular('DÍAS SEGÚN LA ZONA', 'blanco', 1);
        rotulos.fijarInsigniaSuperior('BRAZOS · 10 DÍAS', 'ambar', smoothstep(2.2, 2.55, t));
        rotulos.actualizarSubtitulo('beat_11', t);
        return;
      }

      // TOMA 11C / 11D: Rodilla 3D articulada flexionándose (perfil lateral + contraplano cercano a t = 6.05 s)
      resetearTodo(ctx, COLOR_CONSULTORIO_SALVIA);
      piel.grupo.visible = false;
      sutura.grupo.visible = false;
      rodillaInt.grupo.visible = true;

      const pFlex = smoothstep(4.3, 7.77, t);
      const angFlex = 0.12 + (0.5 - 0.5 * Math.cos(pFlex * Math.PI * 4)) * 0.58;
      rodillaInt.fijarFlexion(angFlex);
      rodillaInt.matTension.opacity = 0.7 + Math.sin(t * 10) * 0.25;

      if (t < 6.05) {
        // Perfil lateral dramático donde se ve claramente la articulación doblarse
        const pC = smoothstep(4.3, 6.05, t);
        ctx.camara.position.set(lerp(-3.65, -4.05, pC), lerp(0.25, -0.05, pC), lerp(4.8, 4.35, pC));
        ctx.camara.lookAt(0, -0.15, 0.35);
      } else {
        // Contraplano cercano derecho 3/4 de la flexión y tensión
        const pD = smoothstep(6.05, 7.77, t);
        ctx.camara.position.set(lerp(2.15, 1.45, pD), lerp(0.22, -0.08, pD), lerp(4.55, 4.05, pD));
        ctx.camara.lookAt(0, 0.05, 0.92);
      }

      ctx.hud.fijarTitular('DÍAS SEGÚN LA ZONA', 'blanco', 1);
      rotulos.fijarInsigniaSuperior('RODILLA · 14 DÍAS', 'error', 1);
      rotulos.fijarInsigniaInferior('SE DOBLA TODO EL DÍA', 'ambar', smoothstep(5.85, 6.2, t));
      rotulos.actualizarSubtitulo('beat_11', t);
    },
  };

  // =========================================================================
  // BEAT 12 — Ni antes ni después (8.300 s)
  // Toma 12A (0.00–2.40 s): Sacarlos ANTES -> plano cenital/3/4 con herida sin puntos abriéndose (dehiscencia)
  // Toma 12B (2.40–5.50 s): Dejarlos DE MÁS -> marcas permanentes en «vías de tren» 3D
  // Toma 12C (5.50–8.30 s): Plano cercano empático sobre la rodilla 3D con puntos en espera
  // =========================================================================
  const beat12 = {
    id: 'beat_12',
    duracion: 8.3,
    actualizar(ctx, t) {
      if (t < 2.4) {
        // TOMA 12A: Sacarlos antes -> dehiscencia (bordes abriéndose)
        resetearTodo(ctx, COLOR_CONSULTORIO_SALVIA);
        sutura.grupo.visible = false;
        const pAbre = smoothstep(0.35, 1.95, t);
        piel.fijarSeparacion(pAbre * 1.15, pAbre * 0.95);
        piel.matInflamacion.opacity = pAbre * 0.45;

        ctx.camara.position.set(lerp(-0.9, -0.4, pAbre), lerp(4.2, 3.6, pAbre), lerp(3.8, 3.3, pAbre));
        ctx.camara.lookAt(0, 0.65, -0.4);

        ctx.hud.fijarTitular('NI ANTES NI DESPUÉS', 'blanco', 1);
        rotulos.fijarInsigniaSuperior('ANTES: LA HERIDA SE ABRE ✕', 'error', smoothstep(0.35, 0.75, t));
        rotulos.actualizarSubtitulo('beat_12', t);
        return;
      }

      if (t < 5.5) {
        // TOMA 12B: Dejarlos de más -> marcas 3D de «vías de tren»
        resetearTodo(ctx, COLOR_CONSULTORIO_AZUL);
        sutura.grupo.visible = false;
        const pTren = smoothstep(2.4, 3.6, t);
        marcasTren.fijarOpacidad(pTren);

        const pCam = smoothstep(2.4, 5.5, t);
        ctx.camara.position.set(lerp(1.45, 0.75, pCam), lerp(3.85, 3.2, pCam), lerp(3.6, 2.4, pCam));
        ctx.camara.lookAt(0, 0.72, lerp(-0.9, -1.9, pCam));

        ctx.hud.fijarTitular('NI ANTES NI DESPUÉS', 'blanco', 1);
        rotulos.fijarInsigniaSuperior('DE MÁS: MARCAS DE VÍAS DE TREN', 'ambar', smoothstep(2.55, 2.95, t));
        rotulos.actualizarSubtitulo('beat_12', t);
        return;
      }

      // TOMA 12C: Plano cercano empático de la rodilla con puntos en espera
      resetearTodo(ctx, COLOR_CONSULTORIO_AZUL);
      piel.grupo.visible = false;
      sutura.grupo.visible = false;
      rodillaInt.grupo.visible = true;
      rodillaInt.fijarFlexion(0.12);

      const pC = smoothstep(5.5, 8.3, t);
      ctx.camara.position.set(lerp(-1.2, 0.45, pC), lerp(0.38, 0.22, pC), lerp(5.4, 4.9, pC));
      ctx.camara.lookAt(0, 0.1, 0.85);

      ctx.hud.fijarTitular('NI ANTES NI DESPUÉS', 'blanco', 1);
      rotulos.fijarInsigniaInferior('RESPETA EL PLAZO CLÍNICO', 'cian', smoothstep(5.75, 6.2, t));
      rotulos.actualizarSubtitulo('beat_12', t);
    },
  };

  // =========================================================================
  // BEAT 13 — Señales de alerta y cierre (8.200 s)
  // Toma 13A (0.00–4.45 s): 3 señales sobre la rodilla 3D (CALOR CRECIENTE, PUS estilizado/sutil, BORDES ABIERTOS)
  // Toma 13B (4.45–8.20 s): Transición limpia a rodilla sana protegida con Steri-Strips y alejamiento final
  // =========================================================================
  const beat13 = {
    id: 'beat_13',
    duracion: 8.2,
    actualizar(ctx, t) {
      resetearTodo(ctx, t < 4.45 ? COLOR_CONSULTORIO_AZUL : COLOR_CONSULTORIO_SALVIA);
      piel.grupo.visible = false;
      sutura.grupo.visible = false;
      rodillaInt.grupo.visible = true;
      rodillaInt.fijarFlexion(0.08);

      if (t < 4.45) {
        // TOMA 13A: 3 señales claras de alarma sobre la rodilla 3D
        const p = smoothstep(0, 4.45, t);
        ctx.camara.position.set(lerp(-0.95, 0.65, p), lerp(0.32, 0.14, p), lerp(5.2, 4.35, p));
        ctx.camara.lookAt(0, 0.08, 1.0);

        const pCalor = smoothstep(1.2, 1.75, t);
        const pPus = smoothstep(2.25, 2.7, t);
        const pBordes = smoothstep(2.9, 3.45, t);

        rodillaInt.matCalor.opacity = pCalor * (0.36 + Math.sin(t * 10) * 0.1);
        rodillaInt.matPus.opacity = pPus * 0.9;
        rodillaInt.matApertura.opacity = pBordes * 0.92;

        ctx.hud.fijarTitular('SEÑALES DE ALERTA', 'blanco', 1);
        if (t >= 1.3 && t < 2.35) {
          rotulos.fijarInsigniaSuperior('⚠ CALOR CRECIENTE', 'error', smoothstep(1.3, 1.65, t));
        } else if (t >= 2.35 && t < 3.0) {
          rotulos.fijarInsigniaSuperior('⚠ PUS LOCALIZADO', 'ambar', smoothstep(2.35, 2.65, t));
        } else if (t >= 3.0) {
          rotulos.fijarInsigniaSuperior('⚠ BORDES QUE SE ABREN', 'error', smoothstep(3.0, 3.3, t));
        }
        rotulos.actualizarSubtitulo('beat_13', t);
        return;
      }

      // TOMA 13B: Cierre positivo — rodilla sana protegida con 4 tiras adhesivas y alejamiento cinematográfico
      for (const pt of rodillaInt.puntos) pt.grupo.visible = false;
      for (const tira of rodillaInt.tiras) tira.grupo.visible = true;

      const pFin = smoothstep(4.45, 8.2, t);
      ctx.camara.position.set(lerp(0.65, -0.55, pFin), lerp(0.2, 0.55, pFin), lerp(4.7, 7.1, pFin));
      ctx.camara.lookAt(0, 0.18, 0.65);

      ctx.hud.fijarTitular('CUIDA TU RODILLA', 'blanco', 1);
      rotulos.fijarInsigniaSuperior('CONSULTA ANTE CUALQUIER ALERTA ✓', 'exito', smoothstep(4.6, 5.1, t));
      rotulos.actualizarSubtitulo('beat_13', t);
    },
  };

  return [beat07, beat08, beat09, beat10, beat11, beat12, beat13];
}
