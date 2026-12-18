import * as THREE from 'three';
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { crearPersonajeBailando } from '@libreria/personajeBailando.js';
import { restaurarEscritorioReposo } from './beat_01.js';
import { colocarTornillosFinales } from './beat_02.js';
import { BOLA_DISCO_Y_FINAL } from './beat_04.js';

export const beat06 = {
  id: 'beat_06',
  duracion: 4.0,

  preparar(ctx) {
    const personaje = crearPersonajeBailando({ escala: 1.0 });
    personaje.grupo.visible = false;
    ctx.escena.add(personaje.grupo);
    ctx.objetos.personaje = personaje;
  },

  actualizar(ctx, tLocal) {
    ctx.configurarEntorno({ preset: 'estudio_oscuro', mostrarCesped: false });
    const { oficina, escritorio, rodillo, bolaDisco, personaje } = ctx.objetos;

    oficina.cambiarModoFiesta(true);
    restaurarEscritorioReposo(ctx);
    colocarTornillosFinales(ctx);
    escritorio.actualizarPintado(1);

    if (rodillo) rodillo.grupo.visible = false;

    bolaDisco.grupo.visible = true;
    bolaDisco.grupo.position.set(0, BOLA_DISCO_Y_FINAL, 0);
    bolaDisco.actualizar(ctx.tGlobal, 1.0);

    // 1. Entrada con salto/pop elástico exactamente sobre escritorio.alturaSuperficie
    const fPop = progresoTramo(tLocal, 0.0, 0.55, easing.easeOutBack);
    const fSaltoLineal = progresoTramo(tLocal, 0.0, 0.55, easing.lineal);
    const arcoSalto = Math.sin(fSaltoLineal * Math.PI) * 0.42;
    const escala = Math.max(0.001, fPop);

    personaje.grupo.visible = true;
    personaje.grupo.position.set(0, escritorio.alturaSuperficie + arcoSalto, 0);
    personaje.grupo.scale.set(escala, escala, escala);
    personaje.actualizar(tLocal);

    // 2. Cámara orbitando suavemente alrededor de la chica y el escritorio
    const radio = 12.5;
    const angInicio = Math.atan2(7.8, 9.8);
    const angFin = angInicio + 0.48; // ~27.5° de órbita suave
    const fOrbita = progresoTramo(tLocal, 0.0, 4.0, easing.easeInOutCubic);
    const ang = mezclar(angInicio, angFin, fOrbita);

    ctx.camaraRig.posicion.set(
      Math.sin(ang) * radio,
      mezclar(5.8, 5.5, fOrbita),
      Math.cos(ang) * radio
    );
    ctx.camaraRig.objetivo.set(0, 1.8, 0);
    ctx.camaraRig.zoom = mezclar(1.08, 1.14, fOrbita);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.5);
    ctx.camaraRig.aplicar();

    // 3. Titular blanco superior
    ctx.hud.mostrarTitularPop('ESCRITORIO APROBADO', 'blanco', tLocal, 0.14);
  },
};
