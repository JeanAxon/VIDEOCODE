// Beat 22 — Aterrizaje: cuidado con fotos sacadas de contexto y rumores en redes.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat22 = {
  id: 'beat_22',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'estudio_claro', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { diorama, papeleta3D, visorMemes } = ctx.objetos;
    diorama.grupo.visible = true;
    papeleta3D.grupo.visible = true;
    papeleta3D.cruzGrupo.visible = false;
    papeleta3D.grupo.position.set(0, 1.8, -0.6);
    papeleta3D.grupo.rotation.set(0, mezclar(-0.3, 0.3, progreso), 0);

    visorMemes.animarTarjetaEnTramo('papeleta_real', progreso, 0.1, 0.96, {
      x: 360,
      y: 620,
      ancho: 470,
      alto: 470,
      rotacionDeg: mezclar(-2.0, 1.5, progreso),
      colorBorde: '#1e293b',
      etiqueta: 'CONTEXTO ANTES QUE RUMORES',
    });

    visorMemes.mostrarFicha({
      titulo: 'VERIFICA ANTES DE COMPARTIR',
      subtitulo: 'Sin contexto legal, cualquier foto viral parece trampa',
      colorAcento: '#1e293b',
      y: 1030,
      progreso: progresoTramo(progreso, 0.24, 0.52),
    });

    ctx.camaraRig.posicion.set(-3.4, 4.4, 6.0);
    ctx.camaraRig.objetivo.set(0, 1.35, 0);
    ctx.camaraRig.zoom = 1.02;
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.85);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('CUIDADO CON EL RUMOR', 'negro', tLocal, 0.12);
  },
};
