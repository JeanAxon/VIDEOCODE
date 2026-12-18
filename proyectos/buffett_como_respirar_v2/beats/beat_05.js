// Beat 05 (L5) — Regla 2: El vecino nervioso + Crisis 2008 + 3 Siluetas (Anexo C) + Re-gancho (~34 s)
import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { PALETA_BUFFETT, easeOutQuart } from '../utileria/paleta.js';
import { ocultarTodosLosProps } from '../utileria/estadoEscena.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

export const beat05 = {
  id: 'beat_05',
  duracion: 34.0,
  actualizar(ctx, tLocal, progreso) {
    ocultarTodosLosProps(ctx);

    const { tablero, casaVecino, periodico2008, siluetasEspejo, buffett, fxOndas, editorial } = ctx.objetos;

    // 5 actos visuales:
    // 0.00..0.18: Fondo verde #1FA463 — Vecino feliz "HOY: EL DOBLE"
    // 0.18..0.46: Corte duro a rojo #E5372B — "MAÑANA: REGALADA" -> Casa inmóvil ("LA CASA SIGUE IGUAL")
    // 0.46..0.74: Anexo D Crisis 2008 — Periódico + maletín EFECTIVO + Buffett comprando en pánico
    // 0.74..0.91: Anexo C.2 Espejo — Fondo oscuro #14161A, 3 siluetas con ?, la del medio en amarillo
    // 0.91..1.00: Re-gancho "LA REGLA 3 ES LA QUE MÁS DUELE"

    let fondoHex = PALETA_BUFFETT.fondoRegla2Verde;
    let flashColor = '#E5372B';
    let flashOp = 0;

    if (progreso >= 0.18 && progreso < 0.74) {
      fondoHex = PALETA_BUFFETT.fondoRegla2Rojo;
      if (progreso >= 0.18 && progreso <= 0.205) flashOp = 0.7;
    } else if (progreso >= 0.74) {
      fondoHex = PALETA_BUFFETT.tintaNoticia;
    }

    ctx.configurarEntorno({
      fondoHex,
      luzSolColor: progreso >= 0.18 && progreso < 0.74 ? 0xffe4dc : 0xfff5e0,
      luzSolIntensidad: 1.5,
      luzHemiIntensidad: 0.70,
      mostrarCesped: false,
    });

    const escPill = 0.90 + 0.10 * progresoTramo(progreso, 0.0, 0.04, easing.easeOutBack);
    editorial.fijarProgresoVida(mezclar(0.30, 0.50, progreso), true);
    editorial.fijarRegla(2, 'EL VECINO NERVIOSO', escPill);

    let camPos = new THREE.Vector3(-4.5, 4.9, 8.2);
    let camObj = new THREE.Vector3(0.2, 1.05, 0.15);
    let zoom = 1.18;
    let textoOverride = null;

    if (progreso < 0.46) {
      if (tablero && tablero.grupo) tablero.grupo.visible = true;
      casaVecino.grupo.visible = true;
      casaVecino.grupo.position.set(0.2, 0, 0);

      const pGiro = progresoTramo(progreso, 0.18, 0.24, easing.easeOutBack);
      const vib = progreso < 0.34 ? 1.0 : 0.12;
      const pLlave = progresoTramo(progreso, 0.36, 0.45, easing.easeOutCubic);
      casaVecino.actualizar(tLocal, {
        progresoGiro: pGiro,
        vibracion: vib,
        progresoLlave: pLlave,
      });

      const modoPanico = progreso >= 0.18;
      fxOndas.actualizar(tLocal, vib > 0.5 ? 1.0 : 0.0, modoPanico, { x: 1.55, y: 0.92, z: 0.55 });

      const sacudida = progreso > 0.18 && progreso < 0.23 ? Math.sin(progreso * 380) * 0.07 : 0;
      if (progreso < 0.34) {
        camPos.set(-4.5, 4.9 + sacudida, 8.2);
        zoom = mezclar(1.14, 1.26, easeOutQuart(progreso / 0.34));
        editorial.fijarEtiqueta(modoPanico ? 'MAÑANA: REGALADA ↓' : 'HOY: EL DOBLE ↑', {
          fondoHex: modoPanico ? '#14161A' : '#FFD23F',
          textoHex: modoPanico ? '#FFD23F' : '#14161A',
          topPx: 225,
          rotDeg: modoPanico ? 3 : -3,
          tamPx: 36,
        });
      } else {
        // Casa completamente inmóvil: plano fijo + etiqueta LA CASA SIGUE IGUAL
        camPos.set(-2.2, 4.2, 8.0);
        camObj.set(0.0, 1.05, 0.0);
        zoom = 1.24;
        editorial.fijarEtiqueta('LA CASA SIGUE IGUAL', {
          fondoHex: '#FFFFFF',
          textoHex: '#14161A',
          topPx: 225,
          rotDeg: 0,
          tamPx: 34,
        });
      }
    } else if (progreso < 0.74) {
      // Anexo D: Crisis 2008 + Buffett con efectivo
      if (tablero && tablero.grupo) tablero.grupo.visible = true;
      periodico2008.grupo.visible = true;
      periodico2008.grupo.position.set(0.45, 0, -0.2);

      const entP = progresoTramo(progreso, 0.46, 0.53, easing.lineal);
      const pEf = progresoTramo(progreso, 0.58, 0.68, easing.lineal);
      periodico2008.actualizar(tLocal, { entrada: entP, mostrarEfectivo: pEf });

      buffett.grupo.visible = progreso > 0.56;
      if (buffett.grupo.visible) {
        const entB = progresoTramo(progreso, 0.56, 0.63, easing.easeOutBack);
        buffett.grupo.position.set(-1.55, 0, 0.55);
        buffett.grupo.scale.setScalar(0.92 * Math.max(0.001, entB));
        buffett.actualizar(tLocal, { animado: true, intensidad: 0.7 });
      }

      camPos.set(0.8, 3.8, 8.6);
      camObj.set(0.0, 1.35, 0.0);
      zoom = mezclar(1.12, 1.28, easeOutQuart((progreso - 0.46) / 0.28));

      editorial.fijarEtiqueta(progreso < 0.58 ? 'CRISIS 2008 · PÁNICO TOTAL' : 'COMPRABA EN EL PÁNICO', {
        fondoHex: progreso < 0.58 ? '#14161A' : '#1FA463',
        textoHex: '#FFFFFF',
        topPx: 225,
        rotDeg: progreso < 0.58 ? -2 : 2,
        tamPx: 32,
      });
    } else if (progreso < 0.91) {
      // Anexo C.2: Espejo del vecino nervioso (3 siluetas, la del medio en amarillo)
      if (tablero && tablero.grupo) tablero.grupo.visible = false;
      siluetasEspejo.grupo.visible = true;
      siluetasEspejo.grupo.position.set(0, 0.2, 0);
      const entS = progresoTramo(progreso, 0.74, 0.80, easing.lineal);
      const ilum = progresoTramo(progreso, 0.79, 0.85, easing.easeOutBack);
      siluetasEspejo.actualizar(tLocal, { entrada: entS, iluminarCentro: ilum });

      camPos.set(0.0, 2.3, 8.2);
      camObj.set(0.0, 1.25, 0.0);
      zoom = mezclar(1.14, 1.26, easeOutQuart((progreso - 0.74) / 0.17));

      editorial.fijarEtiqueta('¿CONOCES A UNO ASÍ?', {
        fondoHex: '#FFD23F',
        textoHex: '#14161A',
        topPx: 225,
        rotDeg: 0,
        tamPx: 36,
      });
      if (progreso >= 0.78) {
        textoOverride = '¿QUIÉN ES EL VECINO NERVIOSO DE TU FAMILIA?';
      }
    } else {
      // Re-gancho Anexo D -> Regla 3
      if (tablero && tablero.grupo) tablero.grupo.visible = false;
      siluetasEspejo.grupo.visible = true;
      siluetasEspejo.actualizar(tLocal, { entrada: 1.0, iluminarCentro: 1.0 });
      camPos.set(0.0, 2.3, 8.2);
      camObj.set(0.0, 1.25, 0.0);
      zoom = mezclar(1.26, 1.42, easeOutQuart((progreso - 0.91) / 0.09));

      editorial.fijarEtiqueta('LA REGLA 3 ES LA QUE MÁS DUELE', {
        fondoHex: '#E5372B',
        textoHex: '#FFFFFF',
        topPx: 225,
        rotDeg: -2,
        tamPx: 32,
      });
    }

    ctx.camaraRig.posicion.copy(camPos);
    ctx.camaraRig.objetivo.copy(camObj);
    ctx.camaraRig.zoom = zoom;
    ctx.camaraRig.derivaSutil(tLocal, progreso >= 0.34 && progreso < 0.46 ? 0.0 : 0.45);
    ctx.camaraRig.aplicar();

    const whipOut = progresoTramo(progreso, 0.97, 1.0, easing.lineal);
    editorial.fijarEfectoPantalla({
      desaturacion: 0,
      flashColor,
      flashOpacidad: flashOp,
      whipProgreso: whipOut,
    });
    editorial.actualizarSubtitulosKaraoke(tLocal, ANCLAS.beat_05?.palabras || [], {
      textoOverride,
      colorOverride: '#FFD23F',
    });
  },
};
