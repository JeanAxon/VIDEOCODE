// Beat 23 — Resumen en 3 claves: 40 inscritos, 39 fuera y Art. 147 entre válidos y nulos.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat23 = {
  id: 'beat_23',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'estudio_claro', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { diorama, barrasCPCCS, visorMemes } = ctx.objetos;
    diorama.grupo.visible = true;
    barrasCPCCS.grupo.visible = true;

    const p = progresoTramo(progreso, 0.05, 0.45, easing.easeOutCubic);
    barrasCPCCS.hombres.fijarAltura(mezclar(0.5, 2.8, p));
    barrasCPCCS.hombres.fijarPlaca('40', { nombre: 'INSCRITOS', etiquetaSuperior: 'INICIO' });
    barrasCPCCS.mujeres.fijarAltura(mezclar(0.5, 2.7, p));
    barrasCPCCS.mujeres.fijarPlaca('39', { nombre: 'FUERA', etiquetaSuperior: 'CNE/TCE' });
    barrasCPCCS.pueblos.fijarAltura(mezclar(0.5, 0.9, p));
    barrasCPCCS.pueblos.fijarPlaca('1', { nombre: 'EN FIRME', etiquetaSuperior: 'ART. 147', destacarCabecera: true });
    barrasCPCCS.pueblos.fijarLider(true, tLocal);

    visorMemes.mostrarFicha({
      titulo: '40 INSCRITOS · 39 FUERA · ART. 147',
      subtitulo: 'Todo se define entre votos válidos y votos nulos',
      colorAcento: '#ea580c',
      y: 1035,
      progreso: progresoTramo(progreso, 0.16, 0.44),
    });

    ctx.camaraRig.posicion.set(mezclar(2.6, 1.8, progreso), 4.2, 6.2);
    ctx.camaraRig.objetivo.set(0, 1.4, 0);
    ctx.camaraRig.zoom = 1.0;
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.85);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('EL MAPA EN 3 CLAVES', 'negro', tLocal, 0.12);
  },
};
