import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { prepararMundo3D, colocarCamara } from '../utileria/estadoEscena.js';
import { asignarManosSinCruce } from '../utileria/fisicaIK.js';

export const beat01 = {
  id: 'beat_01',
  duracion: 6.87,
  preparar(ctx) {
    prepararMundo3D(ctx);
  },
  actualizar(ctx, tLocal, progreso) {
    const { entorno, personaje } = prepararMundo3D(ctx);

    entorno.matTarjeta.color.set('#1b57a6');
    entorno.matHielo.opacity = 0;
    entorno.matLaser.opacity = 0;
    entorno.candado.visible = false;
    entorno.etiquetasRiesgo.forEach((e) => { e.visible = false; });
    entorno.expedientes.forEach((e) => { e.visible = false; });

    entorno.cuentaGrupo.position.set(0, 1.18 + Math.sin(tLocal * 2.2) * 0.025, 0);
    entorno.cuentaGrupo.rotation.y = -0.28 + Math.sin(tLocal * 1.1) * 0.08;

    // Smartphone delante del pecho del personaje (alcance IK cómodo)
    entorno.telefono.position.set(-0.22, 1.15, 0.66);
    entorno.telefono.rotation.set(-0.28, 0.34, 0.04);

    const tPulso = progresoTramo(progreso, 0.28, 0.42, easing.easeInOutCubic);
    const tAlerta = progresoTramo(progreso, 0.44, 0.56, easing.easeOutCubic);
    entorno.fijarPantalla(tAlerta > 0.3 ? 'bloqueado' : 'broma');

    if (tAlerta > 0.1) {
      entorno.matTarjeta.color.lerpColors(new THREE.Color('#1b57a6'), new THREE.Color('#b91c1c'), tAlerta);
    }

    const { agarreIzq, toque } = entorno.obtenerAnclasTelefonoMundo();
    const toqueRepos = toque.clone().add(new THREE.Vector3(-0.07, -0.05, 0.08));
    const manoToque = toqueRepos.lerp(toque, tPulso);
    const { manoIzq, manoDer } = asignarManosSinCruce(personaje.root, agarreIzq, manoToque);

    personaje.actualizarPose({
      torsoPitch: mezclar(0.04, 0.08, tPulso),
      torsoYaw: mezclar(0.02, 0.16, tAlerta),
      cabezaPitch: mezclar(0.16, 0.03, tAlerta),
      cabezaYaw: mezclar(0.04, 0.32, tAlerta),
      expresion: tAlerta > 0.35 ? 'surprised' : 'happy',
      objetivoManoIzqMundo: manoIzq,
      objetivoManoDerMundo: manoDer,
      tRespiracion: tLocal,
    });

    // Plano general 3/4 completo (pies a cabeza + banco + módulo)
    colocarCamara(
      ctx,
      [mezclar(0.02, 0.10, progreso), mezclar(1.36, 1.32, progreso), mezclar(3.85, 3.55, progreso)],
      [0.02, 1.06, 0.0]
    );

    ctx.hud.mostrarTitularPop('BROMA BANCARIA', 'rojo', tLocal, 0.0);
  },
};
