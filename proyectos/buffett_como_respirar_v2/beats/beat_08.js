// Beat 08 (L8) — Cierre sobrio, tarjeta guardable (Anexo B + C) y empalme de bucle exacto al Frame 0
import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { PALETA_BUFFETT, easeOutQuart } from '../utileria/paleta.js';
import { ocultarTodosLosProps } from '../utileria/estadoEscena.js';
import { CAM_INICIO_LOOP } from './beat_01.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

export const beat08 = {
  id: 'beat_08',
  duracion: 10.0,
  actualizar(ctx, tLocal, progreso) {
    ocultarTodosLosProps(ctx);

    const { tablero, buffett, arbolReloj, fxChispas, editorial } = ctx.objetos;
    if (tablero && tablero.grupo) tablero.grupo.visible = false;

    ctx.configurarEntorno({
      fondoHex: PALETA_BUFFETT.tintaNoticia,
      luzSolColor: 0xffe4b5,
      luzSolIntensidad: 1.6,
      luzHemiIntensidad: 0.55,
      mostrarCesped: false,
    });

    // Últimos 6% (bucle): corte exacto al frame 0 idéntico (misma pose, luz y portada)
    const enBucle = progreso >= 0.94;

    if (enBucle) {
      buffett.grupo.visible = true;
      buffett.grupo.position.set(0.0, 0.0, 0.0);
      buffett.grupo.scale.setScalar(1.38);
      buffett.actualizar(0, { animado: true, intensidad: 0.45 });

      ctx.camaraRig.posicion.copy(CAM_INICIO_LOOP.posicion);
      ctx.camaraRig.objetivo.copy(CAM_INICIO_LOOP.objetivo);
      ctx.camaraRig.zoom = CAM_INICIO_LOOP.zoom;
      ctx.camaraRig.aplicar();

      editorial.fijarPortada(true, { subtitulo: '1930 – 2026 · 96 AÑOS', opacidad: 1.0, escala: 1.0 });
      editorial.fijarEfectoPantalla({ desaturacion: 0.80, flashOpacidad: 0 });
      return;
    }

    // S8.1 Emergencia desde el white-out (0.0..0.58): Buffett + ArbolReloj dorado
    buffett.grupo.visible = progreso < 0.58;
    if (buffett.grupo.visible) {
      buffett.grupo.position.set(-0.65, 0.0, 0.0);
      buffett.grupo.scale.setScalar(1.24);
      buffett.actualizar(tLocal, { animado: true, intensidad: 0.45 });
    }

    arbolReloj.grupo.visible = progreso < 0.58;
    if (arbolReloj.grupo.visible) {
      arbolReloj.grupo.position.set(1.25, 0.0, -0.35);
      arbolReloj.grupo.scale.setScalar(0.88);
      arbolReloj.actualizar(tLocal, { ritmoRespiracion: 0.35, crecimiento: 1.0 });
    }

    fxChispas.actualizar(tLocal, 0.55, { x: 0.2, y: 1.6, z: 0.2 });

    const zoom = mezclar(CAM_INICIO_LOOP.zoom, 1.26, easeOutQuart(progresoTramo(progreso, 0.0, 0.58, easing.lineal)));
    ctx.camaraRig.posicion.copy(CAM_INICIO_LOOP.posicion);
    ctx.camaraRig.objetivo.copy(CAM_INICIO_LOOP.objetivo);
    ctx.camaraRig.zoom = zoom;
    ctx.camaraRig.derivaSutil(tLocal, 0.3);
    ctx.camaraRig.aplicar();

    // S8.1-S8.2 Homenaje sobrio (0.0..0.58)
    if (progreso < 0.58) {
      editorial.fijarEtiqueta('1930 – 2026 · 96 AÑOS', {
        fondoHex: '#14161A',
        textoHex: '#FFD23F',
        topPx: 165,
        rotDeg: 0,
        tamPx: 34,
      });
      editorial.actualizarSubtitulosKaraoke(tLocal, ANCLAS.beat_08?.palabras || [], { topPx: 685 });
    } else {
      // S8.3 Tarjeta final guardable (>= 3.5 s legible) con las 4 reglas + salida clara + pregunta de bandos
      const pTarjeta = progresoTramo(progreso, 0.58, 0.68, easing.lineal);
      editorial.fijarTarjetaFinal(pTarjeta, tLocal);
    }

    const whiteOutEntrada = 1.0 - progresoTramo(progreso, 0.0, 0.10, easeOutQuart);
    const desat = mezclar(0.48, 0.72, progreso);
    editorial.fijarEfectoPantalla({
      desaturacion: desat,
      flashColor: '#FFFFFF',
      flashOpacidad: whiteOutEntrada,
    });
  },
};
