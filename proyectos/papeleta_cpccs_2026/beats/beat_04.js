// Beat 04 — No fue manipulación: barrido del sello TRAMPA hacia el filtro legal CNE.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat04 = {
  id: 'beat_04',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'blueprint_luminoso', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { diorama, selloTrampa, matriz40, visorMemes } = ctx.objetos;
    diorama.grupo.visible = true;

    // 0.00..0.48: el sello "¿TRAMPA?" cae limpio y luego se barre fuera hacia la izquierda
    const pCaida = progresoTramo(progreso, 0.0, 0.22, easing.easeOutBounce);
    const pBarrido = progresoTramo(progreso, 0.28, 0.56, easing.easeInOutCubic);
    selloTrampa.grupo.visible = pBarrido < 0.99;
    selloTrampa.grupo.position.set(mezclar(0, -6.8, pBarrido), mezclar(2.2, 0.08, pCaida), 0.35);
    selloTrampa.grupo.rotation.set(0, mezclar(0.12, -0.75, pBarrido), mezclar(0, 0.45, pBarrido));

    // 0.44..1.00: aparece el marco "FILTRO LEGAL CNE" con entrada suave sin sobrepaso y las 40 fichas completas
    const pArco = progresoTramo(progreso, 0.44, 0.72, easing.easeOutCubic);
    const pFichas = progresoTramo(progreso, 0.52, 0.96, easing.easeOutCubic);
    matriz40.grupo.visible = pArco > 0.01;
    matriz40.grupo.position.set(0, mezclar(-2.2, 0, pArco), 0);
    matriz40.grupo.scale.setScalar(1.0);
    matriz40.actualizar(pFichas * 0.27);

    visorMemes.mostrarFicha({
      titulo: 'NI ERROR DE IMPRENTA NI TRAMPA',
      subtitulo: 'Fue el resultado del filtro legal previo de requisitos',
      colorAcento: '#1d4ed8',
      y: 1045,
      progreso: progresoTramo(progreso, 0.28, 0.56),
    });

    ctx.camaraRig.posicion.set(mezclar(0.8, 0.0, progreso), mezclar(3.8, 5.2, progreso), 6.6);
    ctx.camaraRig.objetivo.set(0, 1.15, -0.25);
    ctx.camaraRig.zoom = mezclar(1.04, 0.92, progreso);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.85);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('NO FUE MANIPULACIÓN', 'negro', tLocal, 0.12);
  },
};
