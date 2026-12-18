import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { crearPolvoImpacto } from '@libreria/fx.js';

const T_INICIO = 66.7;
const DURACION = 4.4;
const seg = (f) => f * DURACION;

function actualizarFlecha(flecha, origen, destino, escala) {
  if (!flecha) return;
  flecha.actualizar(origen, destino, escala);
  flecha.grupo.visible = escala > 0;
  if (escala <= 0) flecha.grupo.scale.set(0, 0, 0);
}

function ocultarGuias(ctx) {
  for (const nombre of [
    'flechaChica',
    'flechaPiernas',
    'flechaTorso',
    'flechaBrazoIzq',
    'flechaBrazoDer',
    'flechaCabeza',
  ]) {
    actualizarFlecha(ctx.objetos[nombre], { x: 0, y: 0, z: 0 }, { x: 0, y: 0.01, z: 0 }, 0);
  }
}

function ocultarFantasmas(obj) {
  if (!obj?.fantasmas) return;
  for (const fantasma of Object.values(obj.fantasmas)) {
    if (!fantasma) continue;
    fantasma.visible = false;
    fantasma.scale?.set(0, 0, 0);
  }
}

export const beat16 = {
  id: 'beat_16',
  duracion: DURACION,

  preparar(ctx) {
    const polvoPiernas = crearPolvoImpacto(
      { x: 0, y: 0.24, z: 0 },
      T_INICIO + seg(0.36),
      {
        cantidad: 7,
        duracion: 0.5,
        radioDispersion: 0.62,
        alturaMaxima: 0.12,
        radioEsfera: 0.12,
        semilla: 1916,
      }
    );
    ctx.escena.add(polvoPiernas.grupo);
    ctx.registrarFX(polvoPiernas);

    const polvoTorso = crearPolvoImpacto(
      { x: 0, y: 0.24, z: 0 },
      T_INICIO + seg(0.75),
      {
        cantidad: 8,
        duracion: 0.5,
        radioDispersion: 0.7,
        alturaMaxima: 0.13,
        radioEsfera: 0.13,
        semilla: 1917,
      }
    );
    ctx.escena.add(polvoTorso.grupo);
    ctx.registrarFX(polvoTorso);
  },

  actualizar(ctx, tLocal) {
    const { fabrica, ford, chica } = ctx.objetos;

    // --- Estado determinista al inicio (frame aislado = render completo) ---
    ford.configurarEstadoArmado('todas');
    chica.configurarEstadoArmado([]);
    ocultarFantasmas(ford);
    ocultarFantasmas(chica);
    ctx.configurarEntorno({
      preset: 'estudio_claro',
      fondoHex: 0xd8dfe6,
      mostrarCesped: false,
    });
    fabrica.cambiarModoFiesta(false);
    fabrica.fijarAlturaGancho(4.3, 0);

    // Banda a vel = 0.8: el patín entra desde x = -0.4 y se fija en x = 0.0.
    fabrica.actualizar(ctx.tGlobal, 0.8);
    const pBase = progresoTramo(tLocal, 0, seg(0.2), easing.easeInOutCubic);

    ford.grupo.visible = true;
    ford.grupo.position.set(6.2, fabrica.alturaBanda, 0); // T estacionado fuera de acción
    ford.grupo.rotation.set(0, 0, 0);
    ford.girarRuedas(0);

    chica.grupo.visible = true;
    chica.grupo.position.set(mezclar(-0.4, 0, pBase), fabrica.alturaBanda, 0);
    chica.grupo.rotation.set(0, 0, 0);

    if (ctx.objetos.personaje) {
      ctx.objetos.personaje.grupo.visible = false;
      ctx.objetos.personaje.actualizar(0);
    }
    if (ctx.objetos.bola) {
      ctx.objetos.bola.grupo.visible = false;
      ctx.objetos.bola.actualizar(ctx.tGlobal, 0);
    }

    ocultarGuias(ctx);

    // --- Cámara: plano medio con leve push-in (ficha beat_16) ---
    const pCam = progresoTramo(tLocal, 0, DURACION, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(
      mezclar(6.2, 5.4, pCam),
      mezclar(4.2, 4.0, pCam),
      mezclar(7.2, 6.4, pCam)
    );
    ctx.camaraRig.objetivo.set(0, mezclar(0.95, 1.05, pCam), 0);
    ctx.camaraRig.zoom = mezclar(1.52, 1.68, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 1.0);

    // --- Piernas: entran desde -X y encajan en t = 0.36 (1.58 s) ---
    const pPiernas = progresoTramo(tLocal, seg(0.07), seg(0.36), easing.easeOutBack);
    const posPiernas = chica.posicionesFinales.piernas;
    const piernas = chica.partes.piernas;
    piernas.visible = true;
    piernas.position.set(
      mezclar(posPiernas.x - 1.8, posPiernas.x, pPiernas),
      posPiernas.y,
      mezclar(posPiernas.z + 0.22, posPiernas.z, pPiernas)
    );
    piernas.rotation.set(0, 0, 0);
    piernas.scale.set(1, 1, 1);

    // --- Vestido/Torso: baja desde arriba y encaja en t = 0.75 (3.30 s) ---
    const pTorso = progresoTramo(tLocal, seg(0.41), seg(0.75), easing.easeOutBounce);
    const posTorso = chica.posicionesFinales.vestidoTorso;
    const torso = chica.partes.vestidoTorso;
    torso.visible = true;
    torso.position.set(
      mezclar(posTorso.x + 0.12, posTorso.x, pTorso),
      mezclar(posTorso.y + 2.0, posTorso.y, pTorso),
      posTorso.z
    );
    torso.rotation.set(0, 0, 0);
    torso.scale.set(1, 1, 1);

    // --- HUD + etiqueta 3D (t = 0.76–0.95, sin cola muerta) ---
    ctx.hud.mostrarTitularPop('ENSAMBLANDO... ¿UNA CHICA?', 'rojo', tLocal - 0.08, 0.12);

    if (tLocal >= seg(0.76) && tLocal <= seg(0.95)) {
      const pEnt = progresoTramo(tLocal, seg(0.76), seg(0.82), easing.easeOutCubic);
      const pSal = progresoTramo(tLocal, seg(0.91), seg(0.95), easing.easeOutCubic);
      const op = mezclar(0, 1, pEnt) * mezclar(1, 0, pSal);
      ctx.hud.etiqueta3D(
        new THREE.Vector3(0.0, 0.85, 0.35),
        'VESTIDO DE FIESTA',
        ctx.camara,
        { opacidad: op, desfaseX: -96, desfaseY: 116 }
      );
    }
  },
};
