// Beat 16 — Diferencia legal entre voto en blanco y voto nulo.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat16 = {
  id: 'beat_16',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'estudio_claro', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { diorama, papeleta3D, selloNulo, visorMemes } = ctx.objetos;
    diorama.grupo.visible = true;
    papeleta3D.grupo.visible = true;

    const pCambio = progresoTramo(progreso, 0.45, 0.65, easing.easeOutBack);
    papeleta3D.cruzGrupo.visible = progreso > 0.46;
    papeleta3D.cruzGrupo.scale.setScalar(Math.max(0.01, pCambio));
    papeleta3D.grupo.position.set(0, 1.75, 0);
    papeleta3D.grupo.rotation.set(-0.08, mezclar(-0.25, 0.25, progreso), 0);
    papeleta3D.grupo.scale.setScalar(1.22);

    selloNulo.grupo.visible = progreso > 0.44;
    const pS = progresoTramo(progreso, 0.44, 0.72, easing.easeOutBounce);
    selloNulo.grupo.position.set(1.6, mezclar(1.6, 0.08, pS), 0.85);
    selloNulo.grupo.rotation.set(0, -0.4, 0);

    visorMemes.mostrarFicha({
      titulo: 'BLANCO NO ANULA · SOLO EL NULO',
      subtitulo: 'La ley compara votos nulos frente a votos válidos',
      colorAcento: '#e5392e',
      y: 1030,
      progreso: progresoTramo(progreso, 0.22, 0.52),
    });

    ctx.camaraRig.posicion.set(mezclar(3.4, 2.2, progreso), 3.8, 5.8);
    ctx.camaraRig.objetivo.set(0, 1.4, 0);
    ctx.camaraRig.zoom = mezclar(1.04, 1.12, progreso);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.85);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('BLANCO VS. VOTO NULO', 'negro', tLocal, 0.12);
  },
};
