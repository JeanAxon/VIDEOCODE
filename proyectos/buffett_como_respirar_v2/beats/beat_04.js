// Beat 04 (L4) — Regla 1: La panadería + Chocolatería 1972 (See's Candies) + Re-gancho (~32 s)
import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { PALETA_BUFFETT, easeOutQuart, easeInOutQuart } from '../utileria/paleta.js';
import { ocultarTodosLosProps } from '../utileria/estadoEscena.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

export const beat04 = {
  id: 'beat_04',
  duracion: 32.0,
  actualizar(ctx, tLocal, progreso) {
    ocultarTodosLosProps(ctx);

    const { tablero, panaderia, balanza, chocolateria1972, buffett, fxNubes, fxChispas, editorial } = ctx.objetos;
    if (tablero && tablero.grupo) tablero.grupo.visible = true;

    ctx.configurarEntorno({
      fondoHex: PALETA_BUFFETT.fondoRegla1,
      luzSolColor: 0xffeacc,
      luzSolIntensidad: 1.5,
      luzHemiIntensidad: 0.72,
      mostrarCesped: false,
    });

    const escPill = 0.90 + 0.10 * progresoTramo(progreso, 0.0, 0.04, easing.easeOutBack);
    editorial.fijarProgresoVida(mezclar(0.12, 0.30, progreso), true);
    editorial.fijarRegla(1, 'NEGOCIOS REALES', escPill);

    // 4 actos visuales con cambios cada ~2s dentro de los 32s:
    // Acto 1 (0.00..0.38): Pantalla nerviosa tachada -> Panadería pop-up + fila de clientes
    // Acto 2 (0.38..0.56): Balanza (gráfico diminuto vs panadería real) + sello VALE MÁS
    // Acto 3 (0.56..0.90): Anexo D — Chocolatería 1972 (See's Candies sin logos) + monedas
    // Acto 4 (0.90..1.00): Re-gancho "¿Y SI EL PRECIO CAE MAÑANA?"

    let camPos = new THREE.Vector3(6.2, 5.1, 7.6);
    let camObj = new THREE.Vector3(-0.1, 1.35, 0.2);
    let zoom = 1.08;

    if (progreso < 0.38) {
      panaderia.grupo.visible = true;
      panaderia.grupo.position.set(0.15, 0, -0.2);

      const pPantalla = progresoTramo(progreso, 0.02, 0.14, easing.easeInOutCubic);
      const escalaPan = progresoTramo(progreso, 0.13, 0.22, easing.easeOutBack);
      const clientes = progresoTramo(progreso, 0.20, 0.36, easing.lineal) * 5.0;

      panaderia.actualizar(tLocal, {
        progresoPantalla: pPantalla,
        escalaPanaderia: escalaPan,
        clientesEnFila: clientes,
        pulsoHorno: 1.0,
      });

      const intNubes = progresoTramo(progreso, 0.18, 0.26, easing.easeOutCubic);
      fxNubes.actualizar(tLocal, intNubes, { x: 1.0, y: 2.85, z: -0.55 });

      const sacudida = progreso > 0.16 && progreso < 0.20 ? Math.sin(progreso * 400) * 0.06 : 0;
      camPos.set(6.2, 5.1 + sacudida, 7.6);
      zoom = mezclar(1.06, 1.24, easeOutQuart(progreso / 0.38));

      if (progreso < 0.14) {
        editorial.fijarEtiqueta('NO NÚMEROS EN PANTALLA', {
          fondoHex: '#E5372B',
          textoHex: '#FFFFFF',
          topPx: 225,
          rotDeg: -2,
          tamPx: 30,
        });
      } else {
        editorial.fijarEtiqueta('PAN BUENO + FILA EN LA PUERTA', {
          fondoHex: '#FFD23F',
          textoHex: '#14161A',
          topPx: 225,
          rotDeg: 2,
          tamPx: 28,
        });
      }
    } else if (progreso < 0.56) {
      balanza.grupo.visible = true;
      balanza.grupo.position.set(0, 0, 0);
      const pInc = progresoTramo(progreso, 0.40, 0.48, easing.lineal);
      balanza.actualizar(tLocal, { inclinacion: pInc });

      camPos.set(0.4, 3.2, 8.2);
      camObj.set(0.0, 1.35, 0.0);
      zoom = mezclar(1.16, 1.30, easeOutQuart((progreso - 0.38) / 0.18));

      if (progreso >= 0.46) {
        editorial.fijarEtiqueta('VALE MÁS QUE UN GRÁFICO', {
          fondoHex: '#1FA463',
          textoHex: '#FFFFFF',
          topPx: 225,
          rotDeg: -3,
          tamPx: 32,
          escala: 0.85 + 0.15 * progresoTramo(progreso, 0.46, 0.50, easing.easeOutBack),
        });
      }
    } else {
      // Anexo D: Chocolatería sencilla en California (1972) + Buffett
      chocolateria1972.grupo.visible = true;
      chocolateria1972.grupo.position.set(0.35, 0, 0.15);
      const pTapa = progresoTramo(progreso, 0.58, 0.66, easing.lineal);
      const pMonedas = progresoTramo(progreso, 0.72, 0.88, easing.lineal);
      chocolateria1972.actualizar(tLocal, { abrirTapa: pTapa, monedas: pMonedas });

      buffett.grupo.visible = true;
      const entB = progresoTramo(progreso, 0.58, 0.64, easing.easeOutBack);
      buffett.grupo.position.set(-1.65, 0, 0.35);
      buffett.grupo.scale.setScalar(0.88 * Math.max(0.001, entB));
      buffett.actualizar(tLocal, { animado: true, intensidad: 0.75 });

      fxChispas.actualizar(tLocal, pMonedas > 0.1 ? 0.85 : 0.2, { x: 1.7, y: 1.0, z: 0.3 });

      const pCam = easeInOutQuart(progresoTramo(progreso, 0.56, 0.90, easing.lineal));
      camPos.set(mezclar(-4.2, 3.8, pCam), 4.8, 7.4);
      camObj.set(0.1, 1.05, 0.1);
      zoom = mezclar(1.16, 1.32, pCam);

      if (progreso < 0.90) {
        editorial.fijarEtiqueta(progreso < 0.74 ? '1972 · CHOCOLATERÍA REAL' : 'CLIENTES FIELES → MILES DE MILLONES', {
          fondoHex: progreso < 0.74 ? '#FFFBF2' : '#FFD23F',
          textoHex: '#14161A',
          topPx: 225,
          rotDeg: progreso < 0.74 ? -2 : 1,
          tamPx: 28,
        });
      } else {
        // Re-gancho Anexo D
        zoom = mezclar(1.32, 1.46, easeOutQuart((progreso - 0.90) / 0.10));
        editorial.fijarEtiqueta('¿Y SI EL PRECIO CAE MAÑANA?', {
          fondoHex: '#E5372B',
          textoHex: '#FFFFFF',
          topPx: 225,
          rotDeg: 0,
          tamPx: 34,
          escala: 0.90 + 0.10 * progresoTramo(progreso, 0.90, 0.94, easing.easeOutBack),
        });
      }
    }

    ctx.camaraRig.posicion.copy(camPos);
    ctx.camaraRig.objetivo.copy(camObj);
    ctx.camaraRig.zoom = zoom;
    ctx.camaraRig.derivaSutil(tLocal, 0.55);
    ctx.camaraRig.aplicar();

    const whipOut = progresoTramo(progreso, 0.97, 1.0, easing.lineal);
    editorial.fijarEfectoPantalla({ desaturacion: 0, whipProgreso: whipOut });
    editorial.actualizarSubtitulosKaraoke(tLocal, ANCLAS.beat_04?.palabras || []);
  },
};
