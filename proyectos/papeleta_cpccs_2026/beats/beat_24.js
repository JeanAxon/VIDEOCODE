// Beat 24 — Cierre ritual sereno: ya puedes votar, debatir y compartir con las reglas claras.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat24 = {
  id: 'beat_24',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'estudio_claro', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { diorama, urna, papeleta3D, visorMemes } = ctx.objetos;
    diorama.grupo.visible = true;
    urna.grupo.visible = true;
    papeleta3D.grupo.visible = true;
    papeleta3D.cruzGrupo.visible = false;

    urna.grupo.position.set(0, 0, 0);
    urna.grupo.rotation.set(0, mezclar(0.15, -0.08, progreso), 0);

    const pBaja = progresoTramo(progreso, 0.12, 0.68, easing.easeInOutCubic);
    const pEsc = progresoTramo(progreso, 0.56, 0.78, easing.easeInOutCubic);
    papeleta3D.grupo.position.set(0, mezclar(3.05, 1.68, pBaja), 0);
    papeleta3D.grupo.rotation.set(0, mezclar(0.25, 0, pBaja), 0);
    papeleta3D.grupo.scale.set(
      mezclar(0.85, 0.52, pBaja),
      mezclar(0.85, 0.04, pEsc),
      0.85
    );

    visorMemes.mostrarFicha({
      titulo: 'SI VOTASTE NULO, YA SABES QUÉ PASA',
      subtitulo: 'En democracia, entender las reglas pesa más que el rumor',
      colorAcento: '#ea580c',
      y: 1030,
      progreso: progresoTramo(progreso, 0.22, 0.54),
    });

    ctx.camaraRig.posicion.set(mezclar(4.2, 4.9, progreso), mezclar(4.5, 5.1, progreso), mezclar(6.0, 6.7, progreso));
    ctx.camaraRig.objetivo.set(0, 1.25, 0);
    ctx.camaraRig.zoom = mezclar(1.08, 0.98, progreso);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.85);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('¿VOTASTE NULO? YA LO SABES', 'negro', tLocal, 0.12);
  },
};
