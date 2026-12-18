// Beat 07 (L7) — Regla 4: El tiempo (Candado se abre + 11 años 1942 + Bola de nieve + Hit-stop 50 AÑOS + White-out)
import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { PALETA_BUFFETT, easeOutQuart } from '../utileria/paleta.js';
import { ocultarTodosLosProps } from '../utileria/estadoEscena.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

export const beat07 = {
  id: 'beat_07',
  duracion: 22.0,
  actualizar(ctx, tLocal, progreso) {
    ocultarTodosLosProps(ctx);

    const { tablero, tarjetasReglas, calendario11, colinaNieve, fxNieve, editorial } = ctx.objetos;

    // Fondo: tinta oscura (candado) -> azul invierno -> dorado al cruzar los 50 años (progreso >= 0.66)
    let fondoHex = PALETA_BUFFETT.fondoRegla4Azul;
    if (progreso < 0.18) {
      fondoHex = PALETA_BUFFETT.tintaNoticia;
    } else if (progreso >= 0.66) {
      fondoHex = PALETA_BUFFETT.fondoRegla4Dorado;
    }

    ctx.configurarEntorno({
      fondoHex,
      luzSolColor: progreso >= 0.66 ? 0xffe4a0 : 0xfff3d8,
      luzSolIntensidad: 1.55,
      luzHemiIntensidad: 0.74,
      mostrarCesped: false,
    });

    const escPill = 0.90 + 0.10 * progresoTramo(progreso, 0.0, 0.05, easing.easeOutBack);
    editorial.fijarProgresoVida(mezclar(0.68, 0.96, progreso), true);
    editorial.fijarRegla(4, 'EL TIEMPO', escPill);

    let camPos = new THREE.Vector3(0, 1.55, 8.8);
    let camObj = new THREE.Vector3(0, 1.5, 0);
    let zoom = 1.12;
    let whiteOut = 0;

    if (progreso < 0.18) {
      // S7.1 Pago del bucle abierto: la llave dorada abre el candado de la Tarjeta 4
      if (tablero && tablero.grupo) tablero.grupo.visible = false;
      tarjetasReglas.grupo.visible = true;
      const pAbrir = progresoTramo(progreso, 0.02, 0.16, easing.lineal);
      tarjetasReglas.actualizar(tLocal, {
        soloTarjeta4: true,
        progresoAbrirCandado: pAbrir,
      });

      zoom = mezclar(1.06, 1.24, easeOutQuart(progreso / 0.18));
      editorial.fijarEtiqueta(progreso < 0.10 ? 'REGLA 4 DESBLOQUEADA' : 'EL TIEMPO', {
        fondoHex: '#FFD23F',
        textoHex: '#14161A',
        topPx: 225,
        rotDeg: 0,
        tamPx: 40,
      });
    } else if (progreso < 0.38) {
      // Anexo D: Primeras acciones a los 11 años (1942)
      if (tablero && tablero.grupo) tablero.grupo.visible = true;
      calendario11.grupo.visible = true;
      calendario11.grupo.position.set(0, 0, 0);
      const entC = progresoTramo(progreso, 0.18, 0.30, easing.lineal);
      calendario11.actualizar(tLocal, { entrada: entC });

      camPos.set(-2.4, 3.6, 8.2);
      camObj.set(0.1, 1.25, 0.0);
      zoom = mezclar(1.12, 1.28, easeOutQuart((progreso - 0.18) / 0.20));

      editorial.fijarEtiqueta('PRIMERAS ACCIONES A LOS 11 AÑOS', {
        fondoHex: '#1FA463',
        textoHex: '#FFFFFF',
        topPx: 225,
        rotDeg: -2,
        tamPx: 28,
      });
    } else {
      // S7.2-S7.4 Bola de nieve en colina + hit-stop en 50 AÑOS + explosión dorada + white-out
      if (tablero && tablero.grupo) tablero.grupo.visible = true;
      colinaNieve.grupo.visible = true;
      colinaNieve.grupo.position.set(0, 0, 0);

      // Hit-stop de 4 frames (~0.13s ≈ 0.006 progreso) al cruzar 50 AÑOS (progreso 0.654..0.662)
      let pRaw = progresoTramo(progreso, 0.38, 0.94, easing.lineal);
      if (progreso >= 0.654 && progreso <= 0.664) {
        pRaw = (0.654 - 0.38) / (0.94 - 0.38);
      }

      colinaNieve.actualizar(tLocal, { progresoBajada: pRaw });
      const { pos: posBola, radio: radioBola } = colinaNieve.obtenerEstadoBola();
      fxNieve.actualizar(tLocal, pRaw > 0.12 ? pRaw : 0, posBola, radioBola);

      const sacudida =
        progreso > 0.664 && progreso < 0.94
          ? Math.sin(progreso * 340) * 0.085 * progresoTramo(progreso, 0.664, 0.92, easing.lineal)
          : 0;

      const pCam = easeOutQuart(progresoTramo(progreso, 0.38, 0.94, easing.lineal));
      const targetX = mezclar(-1.2, 0.18, pCam);
      const targetY = mezclar(1.85, 1.25, pCam);
      zoom = mezclar(1.26, 0.80, pCam);
      camPos.set(targetX + 1.8, 4.6 + sacudida, 9.2);
      camObj.set(targetX, targetY, 0.0);

      if (progreso < 0.65) {
        editorial.fijarEtiqueta('CADA AÑO QUE ESPERAS, LA BOLA ES MÁS CHICA', {
          fondoHex: '#FFFBF2',
          textoHex: '#14161A',
          topPx: 225,
          rotDeg: -1,
          tamPx: 25,
        });
      } else {
        editorial.fijarEtiqueta('50 AÑOS · CASI TODO SU DINERO', {
          fondoHex: '#FFD23F',
          textoHex: '#14161A',
          topPx: 225,
          rotDeg: 0,
          tamPx: 32,
          escala: 0.88 + 0.12 * progresoTramo(progreso, 0.66, 0.72, easing.easeOutBack),
        });
      }

      // White-out final (0.93..1.0)
      whiteOut = progresoTramo(progreso, 0.93, 1.0, easeOutQuart);
    }

    ctx.camaraRig.posicion.copy(camPos);
    ctx.camaraRig.objetivo.copy(camObj);
    ctx.camaraRig.zoom = zoom;
    ctx.camaraRig.derivaSutil(tLocal, 0.4);
    ctx.camaraRig.aplicar();

    editorial.fijarEfectoPantalla({
      desaturacion: 0,
      flashColor: '#FFFFFF',
      flashOpacidad: whiteOut,
    });
    editorial.actualizarSubtitulosKaraoke(tLocal, ANCLAS.beat_07?.palabras || []);
  },
};
