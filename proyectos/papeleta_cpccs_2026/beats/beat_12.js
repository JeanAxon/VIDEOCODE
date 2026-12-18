// Beat 12 — Raíces e identidad: indígena del pueblo Kayambi + casillero único P1.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat12 = {
  id: 'beat_12',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'maqueta_diorama', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { diorama, papeleta3D, visorMemes } = ctx.objetos;
    diorama.grupo.visible = true;
    papeleta3D.grupo.visible = true;
    papeleta3D.cruzGrupo.visible = false;
    papeleta3D.grupo.position.set(0, 1.4, -1.2);
    papeleta3D.grupo.rotation.set(0, mezclar(-0.3, 0.25, progreso), 0);
    papeleta3D.grupo.scale.setScalar(1.25);

    visorMemes.animarTarjetaEnTramo('papeleta_real', progreso, 0.22, 0.98, {
      x: 360,
      y: 615,
      ancho: 500,
      alto: 510,
      rotacionDeg: mezclar(2.0, -1.0, progreso),
      zoomImagen: mezclar(1.08, 1.28, progreso),
      focoX: 54,
      focoY: 46,
      colorBorde: '#ea580c',
      etiqueta: 'CASILLERO ÚNICO P1 · PUEBLO KAYAMBI',
      sello: 'P1',
      colorSello: '#ea580c',
    });

    visorMemes.mostrarFicha({
      titulo: 'AUTOIDENTIFICADA COMO INDÍGENA',
      subtitulo: 'Pueblo Kayambi · Cantón Pedro Moncayo (Pichincha)',
      colorAcento: '#ea580c',
      y: 1030,
      progreso: progresoTramo(progreso, 0.14, 0.4),
    });

    ctx.camaraRig.posicion.set(-3.2, 4.2, 5.8);
    ctx.camaraRig.objetivo.set(0, 1.35, 0);
    ctx.camaraRig.zoom = 1.04;
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.85);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('RAÍCES E IDENTIDAD', 'negro', tLocal, 0.12);
  },
};
