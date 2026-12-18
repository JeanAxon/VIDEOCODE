import { easing, progresoTramo } from '@motor/escenaBase.js';
import { PALETA_HEX } from '../utileria/paletaObra.js';
import { aplicarCamaraObra } from '../utileria/rutaCamara.js';
import { prepararFrameObra, ventanaOp, mostrarTitularObra } from '../utileria/escenaObra.js';

// BEAT 14 — Sale la regadera -> se instala pretil + pendiente de drenaje + canaletas a ras de la losa curada -> personaje gracioso sale celebrando de la casa!
export const beat14 = {
  id: 'beat_14',
  duracion: 12.63,
  actualizar(ctx, tLocal, progreso) {
    const o = prepararFrameObra(ctx, 'beat_14', tLocal, progreso);
    const { tReal, tGlobal } = o;

    // 0.00..1.65 s: regadera vuelve al acopio dejando la losa curada intacta
    const pRegVuelve = progresoTramo(tReal, 0.05, 1.65, easing.easeInOutCubic);
    const pSeca = progresoTramo(tReal, 0.60, 4.20, easing.easeOutCubic);

    // 1.85 s: pretil + pendiente de drenaje + canaletas quedan acoplados a ras de la losa curada (cero doble losa!)
    const hayDrenaje = tReal >= 1.85;
    const pPolvoTecho = hayDrenaje ? Math.min(0.97, (tReal - 1.85) / 0.65) : 0;

    // Breve prueba de lluvia limpia una vez instalado el drenaje (2.8..6.4 s), luego despejado soleado
    const lluviaSuave = tReal >= 2.80 && tReal <= 6.40
      ? Math.sin(((tReal - 2.80) / 3.60) * Math.PI) * 0.75
      : 0;

    // Personaje gracioso sale caminando feliz por la puerta frontal (4.40..6.15 s) y gira hacia la cámara celebrando con ambos brazos!
    const pSaleFinal = progresoTramo(tReal, 4.40, 6.15, easing.easeOutCubic);
    const pGiraFinal = progresoTramo(tReal, 5.85, 6.45, easing.easeInOutCubic);
    const caminandoFinal = tReal >= 4.40 && tReal < 6.15;
    const celebrando = tReal >= 6.10;
    const personaje = tReal >= 4.35
      ? {
          visible: true,
          x: -0.14 * pSaleFinal,
          y: 0,
          z: 0.68 + pSaleFinal * 1.82,
          rotY: -0.58 * pGiraFinal + (celebrando ? Math.sin((tReal - 6.10) * 2.4) * 0.16 : 0),
          faseCaminata: tReal * (caminandoFinal ? 12.0 : 9.0),
          amplitudPaso: caminandoFinal ? 1.05 : 0.0,
          saludo: celebrando ? 1.0 : 0.0,
          brazosArriba: celebrando ? 0.92 : 0.0,
          salto: celebrando ? Math.abs(Math.sin((tReal - 6.10) * 4.8)) * 0.24 : 0,
        }
      : { visible: false };

    o.maqueta.aplicarEstado({
      tGlobal,
      losaRetiradaProgreso: 0,
      mostrarTechoPendiente: hayDrenaje,
      mostrarCanaletas: hayDrenaje,
      techoDescensoY: 0,
      polvoLosaProgreso: pPolvoTecho,
      lluviaActiva: lluviaSuave,
      escalaLosa: 1,
      inclinacionMuros: 0,
      mostrarEsquinasLadrillo: false,
      armadurasInstaladas: 1,
      vigasInstaladas: 1,
      concretoSecundario: 1,
      mostrarColumnaProt: true,
      aperturaTapa: 0,
      posDucto: 'instalado',
      posPVC: 'en_ducto',
      solActivo: 0,
      losaFrescaProgreso: Math.max(0, 0.45 * (1 - pSeca)),
      humedadLosaOp: hayDrenaje ? 0 : Math.max(0, 0.92 * (1 - pSeca)),
      regaderaProgreso: Math.max(0, 1 - pRegVuelve),
      riegoActivo: Math.max(0, 1 - pRegVuelve * 2.5),
      personaje,
    });

    aplicarCamaraObra(ctx, 14, progreso, tGlobal);

    mostrarTitularObra(ctx, 'OBRA SEGURA 100%', PALETA_HEX.verde, tReal, 0.16);

    const opLista = ventanaOp(progreso, 0.24, 0.72, 0.06);
    o.capas2D.mostrarResumenCierre(progreso, opLista);

    const opPregunta = ventanaOp(progreso, 0.70, 0.99, 0.06);
    o.capas2D.mostrarBadge('¿CUÁL DE ESTOS 3 ERRORES EVITARÍAS HOY?', {
      opacidad: opPregunta,
      fondo: PALETA_HEX.verde,
      color: '#FFFFFF',
      y: 266,
      escala: 0.94 + Math.sin(progreso * Math.PI * 3) * 0.02,
    });
  },
};
