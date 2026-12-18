// Beat 24 — Cierre ritual: avatar cuerpo completo de Martha junto a la urna.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat24 = {
  id: 'beat_24',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'estudio_claro', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { tarjetas2d, diorama, martha, urna, papeleta3D, fxVisual } = ctx.objetos;
    fxVisual.mostrarVigneta(0.14);
    fxVisual.anilloPulso(progreso, { y: 0.08, color: 0xf97316, inicio: 0.12 });

    diorama.grupo.visible = true;
    urna.grupo.visible = true;
    urna.grupo.position.set(0.95, 0, -0.15);
    urna.grupo.rotation.set(0, -0.22, 0);

    martha.grupo.visible = true;
    martha.grupo.position.set(-1.15, 0.08, 0.25);
    martha.grupo.rotation.set(0, 0.18, 0);
    martha.grupo.scale.setScalar(1.04);
    martha.actualizar(tLocal);

    papeleta3D.grupo.visible = true;
    papeleta3D.cruz.visible = false;
    const pB = progresoTramo(progreso, 0.12, 0.68, easing.easeInOutCubic);
    const pE = progresoTramo(progreso, 0.56, 0.78, easing.easeInOutCubic);
    papeleta3D.grupo.position.set(0.95, mezclar(3.0, 1.78, pB), -0.15);
    papeleta3D.grupo.scale.set(mezclar(0.8, 0.48, pB), mezclar(0.8, 0.04, pE), 0.8);

    tarjetas2d.mostrarFicha({
      titulo: 'YA PUEDES DEBATIR CON DATOS REALES',
      subtitulo: 'Sueldo, escándalos y trampa del nulo: sin tragarte el show',
      colorAcento: '#ea580c',
      progreso: progresoTramo(progreso, 0.2, 0.52),
    });

    const camBase = 1.0 + Math.sin(progreso * Math.PI) * 0.03;
    ctx.camaraRig.posicion.set(mezclar(2.8, 1.4, easing.easeInOutCubic(progreso)), mezclar(4.2, 3.8, progreso), mezclar(6.6, 5.9, progreso));
    ctx.camaraRig.objetivo.set(mezclar(0, 0.1, progreso), 1.45, 0);
    ctx.camaraRig.zoom = camBase;
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.55);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('YA TIENES EL MAPA REAL', 'negro', tLocal, 0.12);
  },
};
