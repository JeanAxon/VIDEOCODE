// Beat 01 (L1) — Gancho: Murió Warren Buffett (Portada Frame 0 + Odómetro + De luto a color)
import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { PALETA_BUFFETT, easeOutQuart } from '../utileria/paleta.js';
import { ocultarTodosLosProps } from '../utileria/estadoEscena.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

export const CAM_INICIO_LOOP = {
  posicion: new THREE.Vector3(0.0, 2.35, 7.2),
  objetivo: new THREE.Vector3(0.0, 1.55, 0.0),
  zoom: 1.18,
};

export const beat01 = {
  id: 'beat_01',
  duracion: 4.0,
  actualizar(ctx, tLocal, progreso) {
    ocultarTodosLosProps(ctx);

    const { buffett, tablero, fxChispas, editorial } = ctx.objetos;
    if (tablero && tablero.grupo) tablero.grupo.visible = false;

    // Fondo tinta oscura de luto -> mostaza en transición final (f114..f120)
    const transColor = progresoTramo(progreso, 0.90, 1.0, easeOutQuart);
    ctx.configurarEntorno({
      fondoHex: transColor > 0.5 ? PALETA_BUFFETT.fondoRegla1 : PALETA_BUFFETT.tintaNoticia,
      luzSolColor: 0xffe4b5,
      luzSolIntensidad: 1.6,
      luzHemiIntensidad: 0.55,
      mostrarCesped: false,
    });

    // Caricatura de Buffett GRANDE y centrada desde el frame 0 (sin fundido)
    buffett.grupo.visible = true;
    buffett.grupo.position.set(0.0, 0.0, 0.0);
    buffett.grupo.scale.setScalar(1.38);
    buffett.actualizar(tLocal, { animado: true, intensidad: 0.45 });

    // Polvo dorado sutil a la deriva
    fxChispas.actualizar(tLocal, 0.45, { x: 0, y: 1.8, z: -0.4 });

    // S1.1 Punch-in lento 1.18 -> 1.29 + S1.2 sacudida al bloquear odómetro en 0.62
    const zoom = mezclar(CAM_INICIO_LOOP.zoom, 1.30, easeOutQuart(progreso));
    const sacudida =
      progreso > 0.60 && progreso < 0.72 ? Math.sin(progreso * 320) * 0.07 * (1 - (progreso - 0.60) / 0.12) : 0;

    ctx.camaraRig.posicion.set(
      CAM_INICIO_LOOP.posicion.x + sacudida,
      CAM_INICIO_LOOP.posicion.y + sacudida * 0.5,
      CAM_INICIO_LOOP.posicion.z
    );
    ctx.camaraRig.objetivo.copy(CAM_INICIO_LOOP.objetivo);
    ctx.camaraRig.zoom = zoom;
    ctx.camaraRig.derivaSutil(tLocal, 0.35);
    ctx.camaraRig.aplicar();

    // Portada Frame 0 visible inmediatamente (sin fade-in)
    editorial.fijarPortada(true, {
      subtitulo: '1930 – 2026 · 96 AÑOS',
      opacidad: 1.0,
      escala: 1.0,
    });

    // Odómetro $ 100.000.000.000+ aparece en 0.36 y se bloquea en 0.62
    const mostrarOdo = progreso >= 0.36 && progreso < 0.94;
    const pOdo = progresoTramo(progreso, 0.36, 0.62, easeOutQuart);
    const popBloqueo = progreso >= 0.62 && progreso < 0.72 ? 1.0 + Math.sin(((progreso - 0.62) / 0.10) * Math.PI) * 0.14 : 1.0;
    editorial.fijarOdometro(mostrarOdo, { progreso: pOdo, escala: popBloqueo });

    // Efectos de pantalla: desaturación 80% -> 0%, flash 2 frames en bloqueo, whip-pan al salir
    const desat = mezclar(0.80, 0.0, transColor);
    const flashOp = progreso >= 0.61 && progreso <= 0.65 ? 0.75 : 0;
    const whip = progresoTramo(progreso, 0.90, 1.0, easing.lineal);
    editorial.fijarEfectoPantalla({
      desaturacion: desat,
      flashColor: '#FFFFFF',
      flashOpacidad: flashOp,
      whipProgreso: whip,
    });

    editorial.actualizarSubtitulosKaraoke(tLocal, ANCLAS.beat_01?.palabras || [], { topPx: 710 });
  },
};
