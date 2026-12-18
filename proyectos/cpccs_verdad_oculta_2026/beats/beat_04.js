// Beat 04 — Presupuesto anual $7,45 millones: pastel 3D 85% nómina + lluvia de monedas.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat04 = {
  id: 'beat_04',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'estudio_claro', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { tarjetas2d, diorama, lluviaMonedas, pastelPresupuesto, fxVisual } = ctx.objetos;
    fxVisual.mostrarVigneta(0.14);
    fxVisual.anilloPulso(progreso, { y: 0.08, color: 0xf97316, inicio: 0.12 });

    diorama.grupo.visible = true;
    pastelPresupuesto.grupo.visible = true;
    pastelPresupuesto.grupo.rotation.set(0, mezclar(-0.35, 0.35, progreso), 0);

    lluviaMonedas.malla.visible = true;
    lluviaMonedas.actualizar(progreso * 2.5 + 1.5);

    tarjetas2d.mostrarFicha({
      titulo: '$7,45 MILLONES DE TUS IMPUESTOS / AÑO',
      subtitulo: 'La mayor parte del presupuesto se va en sueldos y nómina',
      colorAcento: '#ea580c',
      progreso: progresoTramo(progreso, 0.16, 0.44),
    });

    const ang = mezclar(0.35, -0.35, progreso);
    const r = mezclar(6.4, 5.9, easing.easeInOutCubic(progreso));
    ctx.camaraRig.posicion.set(Math.sin(ang) * r, mezclar(4.2, 4.8, progreso), Math.cos(ang) * r);
    ctx.camaraRig.objetivo.set(0, 1.35, 0);
    ctx.camaraRig.zoom = mezclar(1.0, 1.08, progreso);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.45);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('$7,45 MILLONES AL AÑO', 'negro', tLocal, 0.12);
  },
};
