// Beat 15 — 2025: Multa de $32.000 y caída de las 4 sillas de la Liga Azul.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat15 = {
  id: 'beat_15',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'blueprint_luminoso', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { tarjetas2d, diorama, sillasLigaAzul, lluviaMonedas, fxVisual } = ctx.objetos;
    fxVisual.mostrarVigneta(0.12);

    diorama.grupo.visible = true;
    sillasLigaAzul.grupo.visible = true;
    sillasLigaAzul.actualizar(progreso);

    lluviaMonedas.malla.visible = progreso > 0.45;
    lluviaMonedas.actualizar((progreso - 0.45) * 3.0);

    tarjetas2d.mostrarFicha({
      titulo: 'LIGA AZUL: MULTAS DE +$32.000 C/U',
      subtitulo: 'TCE los destituyó y suspendió 4 años por campaña partidista',
      colorAcento: '#1d4ed8',
      progreso: progresoTramo(progreso, 0.16, 0.44),
    });

    const ang = mezclar(-0.35, 0.35, progreso);
    const r = mezclar(6.6, 5.8, easing.easeInOutCubic(progreso));
    ctx.camaraRig.posicion.set(Math.sin(ang) * r, mezclar(4.8, 4.0, progreso), Math.cos(ang) * r);
    ctx.camaraRig.objetivo.set(0, 1.4, 0);
    ctx.camaraRig.zoom = mezclar(0.98, 1.06, progreso);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.45);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('MULTA DE $32.000 A LA LIGA AZUL', 'rojo', tLocal, 0.12);
  },
};
