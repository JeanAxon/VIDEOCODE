// Beat 09 — El TCE ratificó las descalificaciones y dejó 1 sola candidatura en firme.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat09 = {
  id: 'beat_09',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'estudio_claro', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { diorama, mazoTCE, polvoCentro, visorMemes } = ctx.objetos;
    diorama.grupo.visible = true;
    mazoTCE.grupo.visible = true;
    mazoTCE.actualizarGolpe(progreso);

    if (progreso >= 0.48 && progreso <= 0.78) {
      polvoCentro.grupo.visible = true;
      polvoCentro.grupo.position.set(-0.95, 0.24, -1.05);
      polvoCentro.actualizar((progreso - 0.48) * 2.1);
    }

    visorMemes.mostrarFicha({
      titulo: 'TCE RATIFICÓ LAS DESCALIFICACIONES',
      subtitulo: 'Tras las apelaciones, quedó 1 sola candidatura en firme',
      colorAcento: '#1e293b',
      y: 1035,
      progreso: progresoTramo(progreso, 0.42, 0.7),
    });

    ctx.camaraRig.posicion.set(mezclar(4.4, 3.6, progreso), mezclar(4.0, 3.5, progreso), mezclar(4.8, 4.3, progreso));
    ctx.camaraRig.objetivo.set(-0.1, 0.7, -0.1);
    ctx.camaraRig.zoom = mezclar(1.16, 1.26, progreso);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.85);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('EL TCE LO RATIFICÓ', 'negro', tLocal, 0.12);
  },
};
