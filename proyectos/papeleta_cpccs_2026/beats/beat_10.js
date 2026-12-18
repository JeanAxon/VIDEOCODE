// Beat 10 — Los 65 calificados en total para el CPCCS: 38 hombres, 26 mujeres y 1 en pueblos.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat10 = {
  id: 'beat_10',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'estudio_claro', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { diorama, barrasCPCCS, visorMemes } = ctx.objetos;
    diorama.grupo.visible = true;
    barrasCPCCS.grupo.visible = true;

    const pH = progresoTramo(progreso, 0.08, 0.4, easing.easeOutBack);
    const pM = progresoTramo(progreso, 0.32, 0.64, easing.easeOutBack);
    const pP = progresoTramo(progreso, 0.56, 0.86, easing.easeOutBack);

    barrasCPCCS.hombres.fijarAltura(Math.max(0.38, 3.2 * Math.min(1, pH)));
    barrasCPCCS.hombres.fijarPlaca(String(Math.min(38, Math.round(38 * Math.min(1, pH)))), {
      nombre: 'HOMBRES',
      etiquetaSuperior: 'LISTA',
    });

    barrasCPCCS.mujeres.fijarAltura(Math.max(0.38, 2.2 * Math.min(1, pM)));
    barrasCPCCS.mujeres.fijarPlaca(String(Math.min(26, Math.round(26 * Math.min(1, pM)))), {
      nombre: 'MUJERES',
      etiquetaSuperior: 'LISTA',
    });

    barrasCPCCS.pueblos.fijarAltura(Math.max(0.52, 0.72 * Math.min(1, pP)));
    barrasCPCCS.pueblos.fijarPlaca(pP > 0.1 ? '1' : '0', {
      nombre: 'PUEBLOS',
      etiquetaSuperior: 'ÚNICA',
      destacarCabecera: true,
    });
    barrasCPCCS.pueblos.fijarLider(progreso > 0.7, tLocal);

    visorMemes.mostrarFicha({
      titulo: 'TOTAL: 65 CALIFICADOS AL CPCCS',
      subtitulo: '38 Hombres · 26 Mujeres · 1 Pueblos y Nacionalidades',
      colorAcento: '#ea580c',
      y: 1035,
      progreso: progresoTramo(progreso, 0.14, 0.36),
    });

    ctx.camaraRig.posicion.set(mezclar(-2.4, -1.5, progreso), 4.1, 6.4);
    ctx.camaraRig.objetivo.set(0, 1.55, 0);
    ctx.camaraRig.zoom = mezclar(0.96, 1.02, progreso);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.85);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('65 CALIFICADOS EN TOTAL', 'negro', tLocal, 0.12);
  },
};
