// Beat 03 (L3) — Bucle abierto: Las 4 reglas (Tarjeta 4 con candado + Anexo C)
import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { PALETA_BUFFETT, easeOutQuart } from '../utileria/paleta.js';
import { ocultarTodosLosProps } from '../utileria/estadoEscena.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

export const beat03 = {
  id: 'beat_03',
  duracion: 4.0,
  actualizar(ctx, tLocal, progreso) {
    ocultarTodosLosProps(ctx);

    const { tablero, tarjetasReglas, editorial } = ctx.objetos;
    if (tablero && tablero.grupo) tablero.grupo.visible = false;

    ctx.configurarEntorno({
      fondoHex: PALETA_BUFFETT.tintaNoticia,
      luzSolColor: 0xfff5e0,
      luzSolIntensidad: 1.55,
      luzHemiIntensidad: 0.72,
      mostrarCesped: false,
    });

    tarjetasReglas.grupo.visible = true;
    tarjetasReglas.grupo.position.set(0, 0.72, 0);
    const pEntrada = progresoTramo(progreso, 0.0, 0.52, easing.lineal);
    const vibrarCandado = progresoTramo(progreso, 0.56, 0.88, easing.lineal);
    const expandirTarjeta1 = progresoTramo(progreso, 0.86, 1.0, easeOutQuart);

    tarjetasReglas.actualizar(tLocal, {
      progresoEntrada: pEntrada,
      vibrarCandado,
      expandirTarjeta1,
      soloTarjeta4: false,
    });

    // Plano frontal limpio con punch-in ligero al vibrar el candado
    const zoom = mezclar(1.06, 1.16, progresoTramo(progreso, 0.56, 0.86, easeOutQuart));
    const sacudida = vibrarCandado > 0.1 && progreso < 0.86 ? Math.sin(progreso * 280) * 0.04 : 0;

    ctx.camaraRig.posicion.set(sacudida, 1.55, 8.8);
    ctx.camaraRig.objetivo.set(0.0, 1.50, 0.0);
    ctx.camaraRig.zoom = zoom;
    ctx.camaraRig.derivaSutil(tLocal, 0.25);
    ctx.camaraRig.aplicar();

    editorial.fijarProgresoVida(mezclar(0.08, 0.12, progreso), true);
    editorial.fijarEtiqueta('4 REGLAS SIMPLES', {
      fondoHex: '#FFD23F',
      textoHex: '#14161A',
      topPx: 145,
      rotDeg: 0,
      tamPx: 36,
    });

    // Anexo C.1: cuando la voz dice "casi nadie la cumple", subtítulo especial de miedo a equivocarse
    const mostrarAnexoC = progreso >= 0.56;
    editorial.actualizarSubtitulosKaraoke(tLocal, ANCLAS.beat_03?.palabras || [], {
      textoOverride: mostrarAnexoC ? 'LA 4 LA ROMPEMOS CASI TODOS' : null,
      colorOverride: '#FFD23F',
      topPx: 705,
    });

    editorial.fijarEfectoPantalla({ desaturacion: 0 });
  },
};
