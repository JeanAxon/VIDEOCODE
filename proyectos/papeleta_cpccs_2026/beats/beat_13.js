// Beat 13 — Formación académica: Licenciada en Ciencias de la Educación (UCE) y Magíster (IAEN).
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat13 = {
  id: 'beat_13',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'maqueta_diorama', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { diorama, diplomas, visorMemes } = ctx.objetos;
    diorama.grupo.visible = true;
    diplomas.grupo.visible = true;

    const pUce = progresoTramo(progreso, 0.08, 0.44, easing.easeOutBack);
    const pIaen = progresoTramo(progreso, 0.44, 0.8, easing.easeOutBack);

    diplomas.uce.position.set(mezclar(-3.2, -1.25, pUce), mezclar(0.5, 1.35, pUce), 0.1);
    diplomas.uce.rotation.set(0, mezclar(-0.45, 0.16, pUce), 0);
    diplomas.uce.scale.setScalar(Math.max(0.01, pUce));

    diplomas.iaen.position.set(mezclar(3.2, 1.25, pIaen), mezclar(0.5, 1.35, pIaen), 0.1);
    diplomas.iaen.rotation.set(0, mezclar(0.45, -0.16, pIaen), 0);
    diplomas.iaen.scale.setScalar(Math.max(0.01, pIaen));

    visorMemes.mostrarFicha({
      titulo: 'LIC. CIENCIAS DE LA EDUCACIÓN (UCE)',
      subtitulo: 'Magíster por el IAEN (Instituto de Altos Estudios Nacionales)',
      colorAcento: '#1d4ed8',
      y: 1030,
      progreso: progresoTramo(progreso, 0.18, 0.46),
    });

    ctx.camaraRig.posicion.set(mezclar(-3.6, -2.4, progreso), 3.9, 5.8);
    ctx.camaraRig.objetivo.set(0, 1.3, 0);
    ctx.camaraRig.zoom = mezclar(1.0, 1.08, progreso);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.85);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('FORMACIÓN ACADÉMICA', 'negro', tLocal, 0.12);
  },
};
