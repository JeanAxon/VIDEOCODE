// Beat 05 — Qué elige la papeleta naranja: vocal del CPCCS para pueblos, nacionalidades y exterior.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat05 = {
  id: 'beat_05',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'estudio_claro', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { diorama, urna, papeleta3D, visorMemes } = ctx.objetos;
    diorama.grupo.visible = true;
    urna.grupo.visible = true;
    papeleta3D.grupo.visible = true;
    papeleta3D.cruzGrupo.visible = false;

    urna.grupo.position.set(0, 0, -0.35);
    urna.grupo.rotation.set(0, mezclar(-0.35, 0.35, progreso), 0);

    const pPap = progresoTramo(progreso, 0.08, 0.44, easing.easeOutBack);
    papeleta3D.grupo.position.set(0, mezclar(1.65, 2.7, pPap), 0.35);
    papeleta3D.grupo.rotation.set(-0.08, mezclar(-0.22, 0.22, progreso), 0);
    papeleta3D.grupo.scale.setScalar(Math.max(0.01, pPap) * 1.12);

    visorMemes.mostrarFicha({
      titulo: 'CONSEJO DE PARTICIPACIÓN (CPCCS)',
      subtitulo: '1 vocal para Pueblos, Nacionalidades y Ecuatorianos en el Exterior',
      colorAcento: '#ea580c',
      y: 1030,
      progreso: progresoTramo(progreso, 0.16, 0.44),
    });

    ctx.camaraRig.posicion.set(mezclar(-3.6, -2.4, progreso), 4.6, 6.0);
    ctx.camaraRig.objetivo.set(0, 1.5, 0);
    ctx.camaraRig.zoom = mezclar(1.0, 1.08, progreso);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.85);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('¿QUÉ ELIGE ESTA HOJA?', 'negro', tLocal, 0.12);
  },
};
