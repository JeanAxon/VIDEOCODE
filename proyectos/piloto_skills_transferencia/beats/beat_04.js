import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { prepararMundo3D, colocarCamara } from '../utileria/estadoEscena.js';

export const beat04 = {
  id: 'beat_04',
  duracion: 8.07,
  preparar(ctx) {
    prepararMundo3D(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const { entorno, personaje } = prepararMundo3D(ctx);

    entorno.fijarPantalla('limpio');
    entorno.matLaser.opacity = 0;
    entorno.etiquetasRiesgo.forEach((e) => { e.visible = false; });
    entorno.expedientes.forEach((e) => { e.visible = false; });

    // Descongelamiento y apertura limpia del candado en verde
    const pAbrir = progresoTramo(progreso, 0.08, 0.42, easing.easeOutCubic);
    entorno.matHielo.opacity = (1 - pAbrir) * 0.6;
    entorno.matTarjeta.color.lerpColors(new THREE.Color('#991b1b'), new THREE.Color('#159957'), pAbrir);

    entorno.candado.visible = pAbrir < 0.92;
    entorno.arcoCandado.position.y = mezclar(0.1, 0.17, pAbrir);
    entorno.candado.position.y = mezclar(1.24, 1.78, pAbrir);
    entorno.matCandadoCuerpo.color.lerpColors(new THREE.Color('#d92638'), new THREE.Color('#16a34a'), pAbrir);

    // Fase C viva y continua hasta el 100%: tarjeta verde gira y asciende suavemente
    const pAscenso = progresoTramo(progreso, 0.35, 0.98, easing.easeInOutCubic);
    entorno.cuentaGrupo.position.set(0, mezclar(1.18, 1.42, pAscenso), mezclar(0, 0.14, pAscenso));
    entorno.cuentaGrupo.rotation.y = mezclar(-0.22, 0.72, progreso);

    // Personaje muestra pantalla limpia y levanta la mano derecha continuamente en saludo/aprobación
    entorno.telefono.position.set(-0.20, 1.18, 0.66);
    entorno.telefono.rotation.set(-0.18, 0.18, 0.02);
    const { agarreIzq } = entorno.obtenerAnclasTelefonoMundo();

    const pGesto = progresoTramo(progreso, 0.08, 0.55, easing.easeOutBack);
    const saludo = Math.sin(tLocal * 5.2) * 0.035;
    const manoDerObjetivo = new THREE.Vector3(
      mezclar(-0.48, -0.56, pGesto) + saludo,
      mezclar(1.24, 1.54, pGesto),
      mezclar(0.52, 0.58, pGesto)
    );

    personaje.actualizarPose({
      torsoPitch: mezclar(0.04, -0.02, pGesto),
      torsoYaw: mezclar(0.10, -0.06, pGesto),
      cabezaPitch: -0.03,
      cabezaYaw: mezclar(0.12, -0.04, pGesto),
      expresion: 'happy',
      objetivoManoIzqMundo: agarreIzq,
      objetivoManoDerMundo: manoDerObjetivo,
      tRespiracion: tLocal,
    });

    // Plano dinámico heroico en órbita suave manteniendo al personaje entero dentro del encuadre
    colocarCamara(
      ctx,
      [mezclar(-0.42, 0.34, progreso), mezclar(1.44, 1.26, progreso), mezclar(3.35, 2.95, progreso)],
      [mezclar(-0.04, 0.02, progreso), mezclar(1.14, 1.22, progreso), 0.12]
    );

    ctx.hud.mostrarTitularPop('CONCEPTO CLARO', 'verde', tLocal, 0.05);
  },
};
