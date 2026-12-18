// Beat 14 — Trayectoria (exconcejala, MIES) y postulación a título personal + foto oficial CNE.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat14 = {
  id: 'beat_14',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'estudio_claro', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { diorama, lineaTiempo, visorMemes } = ctx.objetos;
    diorama.grupo.visible = true;
    lineaTiempo.grupo.visible = true;

    const tramos = [
      [0.05, 0.28],
      [0.24, 0.48],
      [0.44, 0.7],
    ];
    lineaTiempo.hitos.forEach((h, idx) => {
      const p = progresoTramo(progreso, tramos[idx][0], tramos[idx][1], easing.easeOutBack);
      h.scale.setScalar(Math.max(0.01, p));
    });

    visorMemes.animarTarjetaEnTramo('martha_cne', progreso, 0.42, 0.99, {
      x: 360,
      y: 790,
      ancho: 490,
      alto: 320,
      rotacionDeg: 1.2,
      focoX: 50,
      focoY: 42,
      colorBorde: '#0d9488',
      mostrarEtiqueta: false,
      sello: 'SIN PARTIDO',
      colorSello: '#0d9488',
    });

    visorMemes.mostrarFicha({
      titulo: 'EXCONCEJALA · EXFUNCIONARIA MIES',
      subtitulo: 'Postulada a título personal, sin respaldo de partidos',
      colorAcento: '#0d9488',
      y: 1065,
      progreso: progresoTramo(progreso, 0.16, 0.42),
    });

    ctx.camaraRig.posicion.set(mezclar(2.2, 1.3, progreso), 3.4, 6.2);
    ctx.camaraRig.objetivo.set(0, 0.65, -0.3);
    ctx.camaraRig.zoom = 1.02;
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.85);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('SIN PARTIDO POLÍTICO', 'negro', tLocal, 0.12);
  },
};
