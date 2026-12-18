// Beat 02 (L2) — El origen: La caja de refrescos a los 6 años (color pleno mostaza)
import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { PALETA_BUFFETT, easeOutQuart, easeInOutQuart } from '../utileria/paleta.js';
import { ocultarTodosLosProps } from '../utileria/estadoEscena.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

export const beat02 = {
  id: 'beat_02',
  duracion: 6.0,
  actualizar(ctx, tLocal, progreso) {
    ocultarTodosLosProps(ctx);

    const { tablero, cajaRefrescos, fxChispas, editorial } = ctx.objetos;
    if (tablero && tablero.grupo) tablero.grupo.visible = true;

    ctx.configurarEntorno({
      fondoHex: PALETA_BUFFETT.fondoRegla1,
      luzSolColor: 0xfff5e0,
      luzSolIntensidad: 1.52,
      luzHemiIntensidad: 0.72,
      mostrarCesped: false,
    });

    // S2.1 Caja cae con peso y rebote en 0.0..0.14
    cajaRefrescos.grupo.visible = true;
    const caida = progresoTramo(progreso, 0.0, 0.14, easing.easeOutBounce);
    cajaRefrescos.grupo.position.set(0, (1 - caida) * 2.4, 0);

    // S2.2-S2.3 Botellas saltan y 6 monedas se apilan
    const botellasVendidas = progresoTramo(progreso, 0.22, 0.76, easing.lineal) * 6.0;
    const mostrarMoneda25 = progresoTramo(progreso, 0.12, 0.24, easing.easeOutBack);
    const mostrarGanancia = progresoTramo(progreso, 0.74, 0.86, easing.easeOutBack);

    cajaRefrescos.actualizar(tLocal, {
      botellasVendidas,
      mostrarMoneda25,
      mostrarGanancia,
    });

    // Chispas frescas cuando saltan las botellas
    const chispasActivas = progreso > 0.22 && progreso < 0.80 ? 1.0 : 0.0;
    fxChispas.actualizar(tLocal, chispasActivas, { x: -0.1, y: 0.95, z: 0.15 });

    // Micro-sacudida al caer la caja
    const sacudida = progreso > 0.10 && progreso < 0.18 ? Math.sin(progreso * 240) * 0.06 : 0;

    // Cámara: picado 32°, punch-in a caja (S2.2), dolly lateral (S2.3), punch-in a moneda dorada (S2.4)
    let zoom = 1.18;
    let camX = -5.2;
    let objX = 0.0;
    if (progreso < 0.25) {
      zoom = mezclar(1.14, 1.22, easeOutQuart(progreso / 0.25));
    } else if (progreso < 0.56) {
      zoom = mezclar(1.22, 1.40, easeOutQuart((progreso - 0.25) / 0.31));
    } else if (progreso < 0.82) {
      const pDolly = easeInOutQuart((progreso - 0.56) / 0.26);
      camX = mezclar(-5.2, -2.6, pDolly);
      objX = mezclar(0.0, 0.55, pDolly);
      zoom = mezclar(1.40, 1.32, pDolly);
    } else {
      const pFin = easeOutQuart((progreso - 0.82) / 0.18);
      camX = -2.6;
      objX = 0.55;
      zoom = mezclar(1.32, 1.46, pFin);
    }

    ctx.camaraRig.posicion.set(camX, 5.4 + sacudida, 6.8);
    ctx.camaraRig.objetivo.set(objX, 0.82, 0.0);
    ctx.camaraRig.zoom = zoom;
    ctx.camaraRig.derivaSutil(tLocal, 0.55);
    ctx.camaraRig.aplicar();

    // Reloj de vida arranca en 6 años
    editorial.fijarProgresoVida(mezclar(0.02, 0.08, progreso), true);

    // Etiquetas kraft dinámicas según fase
    if (progreso < 0.28) {
      editorial.fijarEtiqueta('6 AÑOS', {
        fondoHex: '#FFD23F',
        textoHex: '#14161A',
        topPx: 168,
        rotDeg: -4,
        tamPx: 42,
        escala: 0.85 + 0.15 * progresoTramo(progreso, 0.04, 0.16, easing.easeOutBack),
      });
    } else if (progreso < 0.58) {
      editorial.fijarEtiqueta('COMPRA: 6 POR 25¢', {
        fondoHex: '#FFFFFF',
        textoHex: '#14161A',
        topPx: 168,
        rotDeg: 2,
        tamPx: 34,
        escala: 0.90 + 0.10 * progresoTramo(progreso, 0.28, 0.38, easing.easeOutBack),
      });
    } else if (progreso < 0.80) {
      editorial.fijarEtiqueta('VENDE CADA UNO A 5¢', {
        fondoHex: '#1FA463',
        textoHex: '#FFFFFF',
        topPx: 168,
        rotDeg: -2,
        tamPx: 34,
      });
    } else {
      editorial.fijarEtiqueta('30¢ − 25¢ = 5¢ GANANCIA', {
        fondoHex: '#FFD23F',
        textoHex: '#14161A',
        topPx: 168,
        rotDeg: 0,
        tamPx: 36,
        escala: 0.88 + 0.12 * progresoTramo(progreso, 0.80, 0.88, easing.easeOutBack),
      });
    }

    const whipOut = progresoTramo(progreso, 0.92, 1.0, easing.lineal);
    editorial.fijarEfectoPantalla({ desaturacion: 0, whipProgreso: whipOut });
    editorial.actualizarSubtitulosKaraoke(tLocal, ANCLAS.beat_02?.palabras || []);
  },
};
