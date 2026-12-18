import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { configurarEstadoEscena } from '../utileria/estadoEscena.js';

/**
 * Beat 06: Pastel 3D completo en pantalla (R=2.58, tajada 21,1% naranja al frente-izquierda 187°..263°).
 * Los 4 candidatos menores se ubican con coordenadas polares exactas 100% DENTRO
 * de su cuña naranja del 21,1% (rodeados de naranja por los 4 lados).
 */
export const beat06 = {
  id: 'beat_06',
  duracion: 6.0,
  actualizar(ctx, tLocal, progreso) {
    configurarEstadoEscena(ctx, { fondo: 'estudio_claro', cintillo: false });

    const { candidatos, barrasOtros4, graficoDona } = ctx.objetos;

    const pPastel = progresoTramo(progreso, 0.04, 0.34, easing.easeOutBack);
    graficoDona.grupo.visible = pPastel > 0.02;
    graficoDona.grupo.position.set(0.0, 0, 0.10);
    graficoDona.grupo.rotation.set(0, 0, 0);
    graficoDona.grupo.scale.setScalar(Math.max(0.05, pPastel));

    // Coordenadas polares exactas dentro de la cuña naranja (centro 225°, rango 187°..263°, offset (-0.08, +0.18))
    const lista = [
      { id: 'nora_arias', x: -1.82, z: 1.06, alt: 0.95, placa: '~9%', delay: 0.12, nombre: 'NORA' },
      { id: 'julio_pena', x: -1.08, z: 0.88, alt: 0.76, placa: '~6%', delay: 0.26, nombre: 'JULIO' },
      { id: 'guadalupe_herrera', x: -1.02, z: 1.88, alt: 0.58, placa: '3,1%', delay: 0.40, nombre: 'HERRERA' },
      { id: 'alondra_calva', x: -0.68, z: 1.32, alt: 0.52, placa: '3%', delay: 0.54, nombre: 'CALVA' },
    ];

    for (const it of lista) {
      const p = progresoTramo(progreso, it.delay, it.delay + 0.26, easing.easeOutBack);
      const b = barrasOtros4[it.id];
      const c = candidatos[it.id];

      b.grupo.visible = p > 0.01;
      b.grupo.position.set(it.x, 0.17, it.z);
      b.grupo.scale.set(0.62, 1.0, 0.62);
      b.fijarAltura(mezclar(0.10, it.alt, p));
      b.fijarPlaca(it.placa, { nombre: it.nombre });

      c.grupo.visible = p > 0.05;
      c.grupo.position.set(it.x, 0.17 + b.obtenerCimaY(), it.z);
      c.grupo.scale.setScalar(0.62);
      c.actualizar(tLocal, 'neutral', 'neutral');
    }

    // Cámara continua desde beat_05 -> beat_07 (encuadre cómodo viendo el pastel 100% entero)
    const pCam = progresoTramo(progreso, 0.0, 1.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(mezclar(-2.4, -0.30, pCam), mezclar(5.2, 6.8, pCam), mezclar(8.8, 8.4, pCam));
    ctx.camaraRig.objetivo.set(mezclar(-0.35, 0.0, pCam), 0.70, 0.35);
    ctx.camaraRig.zoom = mezclar(0.96, 0.94, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.25);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('4 CANDIDATOS ≈ 21,1%', 'negro', tLocal, 0.12);
  },
};
