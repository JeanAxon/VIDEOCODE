// Beat 22 — La otra cara del debate: voto protesta (Osvaldo Hurtado) vs efecto práctico.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat22 = {
  id: 'beat_22',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'maqueta_diorama', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { tarjetas2d, diorama, urna, fxVisual } = ctx.objetos;
    fxVisual.mostrarVigneta(0.12);

    diorama.grupo.visible = true;
    urna.grupo.visible = true;
    urna.grupo.position.set(0, 0, -1.6);
    urna.grupo.rotation.set(0, mezclar(-0.2, 0.2, progreso), 0);

    tarjetas2d.mostrarComparativa({
      tituloIzq: 'PRO-NULO (PROTESTA)',
      textoIzq: 'Osvaldo Hurtado y colectivos: quitar legitimidad política al órgano.',
      tituloDer: 'CRÍTICOS DEL NULO',
      textoDer: 'Analistas: baja el umbral y facilita el triunfo de maquinarias.',
      progreso: progresoTramo(progreso, 0.08, 0.42),
    });

    tarjetas2d.mostrarFicha({
      titulo: 'DOS LECTURAS DEL MISMO VOTO',
      subtitulo: 'Protesta simbólica frente a efecto matemático real',
      colorAcento: '#1e293b',
      progreso: progresoTramo(progreso, 0.28, 0.56),
    });

    ctx.camaraRig.posicion.set(mezclar(0.8, 0.2, progreso), mezclar(4.6, 3.7, progreso), mezclar(6.8, 5.2, easing.easeInOutCubic(progreso)));
    ctx.camaraRig.objetivo.set(0, mezclar(1.2, 1.55, progreso), 0);
    ctx.camaraRig.zoom = mezclar(1.0, 1.16, easing.easeOutCubic(progreso));
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.35);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('LA OTRA CARA: VOTO PROTESTA', 'negro', tLocal, 0.12);
  },
};
