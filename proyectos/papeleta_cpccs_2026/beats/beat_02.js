// Beat 02 — Reacción viral en redes: sospechas de trampa + meme "Quién es esta señora".
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat02 = {
  id: 'beat_02',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'estudio_claro', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { diorama, selloTrampa, lluviaPapeletas, visorMemes } = ctx.objetos;
    diorama.grupo.visible = true;
    lluviaPapeletas.malla.visible = true;
    lluviaPapeletas.actualizar(progreso * 2.6);

    selloTrampa.grupo.visible = true;
    const pSello = progresoTramo(progreso, 0.08, 0.34, easing.easeOutBounce);
    selloTrampa.grupo.position.set(-1.55, mezclar(1.8, 0.08, pSello), 0.75);
    selloTrampa.grupo.rotation.set(0, 0.35, 0);

    visorMemes.animarTarjetaEnTramo('meme_quien_es', progreso, 0.12, 0.98, {
      x: 360,
      y: 625,
      ancho: 560,
      alto: 430,
      rotacionDeg: mezclar(-3.0, 1.2, progreso),
      ajuste: 'cover',
      mostrarEtiqueta: false,
      sello: '¿TRAMPA?',
      colorSello: '#e5392e',
    });

    visorMemes.mostrarFicha({
      titulo: 'REACCIÓN INMEDIATA EN REDES',
      subtitulo: 'Miles sospecharon manipulación al ver un solo casillero',
      colorAcento: '#e5392e',
      y: 1030,
      progreso: progresoTramo(progreso, 0.28, 0.56),
    });

    ctx.camaraRig.posicion.set(-4.3, 4.5, 5.7);
    ctx.camaraRig.objetivo.set(0, 1.25, 0);
    ctx.camaraRig.zoom = 1.05;
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.85);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('¿TRAMPA EN REDES?', 'rojo', tLocal, 0.12);
  },
};
