import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { crearMaterialToon, agregarAristasNegras } from '@motor/materiales.js';

const ALTO_BASE = 1280;
const LIMITE_SUPERIOR = 0.24 * ALTO_BASE;

// Props de la fiesta apagados durante todo el lote 1 (beats 01–05).
function ocultarPropsFiesta(objetos) {
  for (const [clave, valor] of Object.entries(objetos)) {
    if (!/chica|personaje|bail|disco|bola/i.test(clave)) continue;
    const destino = valor?.grupo ?? valor?.malla ?? valor;
    if (destino && 'visible' in destino) destino.visible = false;
  }
}

// Cero piezas fantasma azules: nunca se muestran, ni al preparar ni al actualizar.
function ocultarFantasmas(ford) {
  if (!ford?.fantasmas) return;
  for (const fantasma of Object.values(ford.fantasmas)) {
    if (!fantasma) continue;
    if ('visible' in fantasma) fantasma.visible = false;
    if (fantasma.scale) fantasma.scale.set(0, 0, 0);
  }
}

// Ninguna guía se hereda: flechas y flujos cianos se apagan al entrar el beat.
function ocultarGuias(ctx) {
  for (const [clave, valor] of Object.entries(ctx.objetos)) {
    const grupo = valor?.grupo ?? valor;
    if (/flecha/i.test(clave) || /^flecha/i.test(grupo?.name ?? '')) {
      if (grupo && 'visible' in grupo) grupo.visible = false;
      if (valor?.actualizar) {
        valor.actualizar({ x: 0, y: 0, z: 0 }, { x: 0, y: 0.01, z: 0 }, 0);
      }
    }
    if (/flujo/i.test(clave)) {
      const malla = valor?.malla ?? valor;
      if (malla && 'visible' in malla) malla.visible = false;
      if (malla?.material && 'opacity' in malla.material) malla.material.opacity = 0;
    }
  }
}

// Proyecta la etiqueta y la empuja por debajo del 24 % superior del lienzo.
function etiquetaSegura(ctx, posicion3D, texto, opacidad, desfaseX, desfaseY = 120) {
  if (opacidad <= 0) return;
  ctx.camara.updateMatrixWorld();
  const proyectado = posicion3D.clone().project(ctx.camara);
  const yPx = (1 - proyectado.y) * 0.5 * ALTO_BASE;
  const desfaseYSeguro = Math.max(desfaseY, LIMITE_SUPERIOR + 28 - yPx);
  ctx.hud.etiqueta3D(posicion3D, texto, ctx.camara, {
    desfaseX,
    desfaseY: desfaseYSeguro,
    opacidad,
  });
}

export const beat02 = {
  id: 'beat_02',
  duracion: 4.4,

  // Plano Medio · tracking pos (8.8,5.2,8.2)->(7.2,4.6,7.0),
  // target (-3.2,0.95,0)->(-4.2,0.85,0), zoom 1.18->1.38 + derivaSutil.
  // Guías: cero flujo cian sobre los carriles, cero flechas, cero fantasmas.
  // Fondo: cuarta pared abierta y cartel "HIGHLAND PARK · 1913" limpio.

  preparar(ctx) {
    // Patín / soporte de montaje que se desliza sobre la banda hacia E1.
    const patin = new THREE.Group();
    patin.name = 'patin_montaje';

    const matBase = crearMaterialToon(0x69717e);
    const matDetalle = crearMaterialToon(0xd4a63a);

    const base = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.9), matBase);
    base.position.y = 0.04;
    base.castShadow = true;
    base.receiveShadow = true;
    agregarAristasNegras(base, { anguloUmbral: 28 });
    patin.add(base);

    for (const sz of [-1, 1]) {
      const riel = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.05, 0.08), matDetalle);
      riel.position.set(0, 0.095, sz * 0.34);
      riel.castShadow = true;
      agregarAristasNegras(riel, { anguloUmbral: 28 });
      patin.add(riel);

      const taco = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.12), matBase);
      taco.position.set(sz * 0.42, 0.13, 0);
      taco.castShadow = true;
      agregarAristasNegras(taco, { anguloUmbral: 28 });
      patin.add(taco);
    }

    ctx.escena.add(patin);
    ctx.objetos.patin = patin;

    // Sin flujo cian: solo la cadena real de la fábrica arrastra el patín.
  },

  actualizar(ctx, tLocal) {
    const { fabrica, ford, patin } = ctx.objetos;

    // --- Entorno determinista ---
    ctx.configurarEntorno({
      preset: 'estudio_claro',
      fondoHex: 0xd8dfe6,
      mostrarCesped: false,
    });

    // --- Estado determinista compartido ---
    ocultarPropsFiesta(ctx.objetos);
    ocultarGuias(ctx);
    fabrica.cambiarModoFiesta(false);
    fabrica.fijarAlturaGancho(4.3, 0);
    fabrica.actualizar(ctx.tGlobal, 1.8); // banda a vel = 1.8

    ford.grupo.position.set(-4.8, fabrica.alturaBanda, 0);
    ford.grupo.rotation.set(0, 0, 0);
    ford.configurarEstadoArmado([]);
    ford.grupo.visible = false;
    ocultarFantasmas(ford);

    // --- Cámara: medio, tracking del patín hacia E1 ---
    const pCam = progresoTramo(tLocal, 0, 4.4, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(
      mezclar(8.8, 7.2, pCam),
      mezclar(5.2, 4.6, pCam),
      mezclar(8.2, 7.0, pCam)
    );
    ctx.camaraRig.objetivo.set(
      mezclar(-3.2, -4.2, pCam),
      mezclar(0.95, 0.85, pCam),
      0
    );
    ctx.camaraRig.zoom = mezclar(1.18, 1.38, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 1.0);
    ctx.camaraRig.aplicar();
    ctx.camara.updateProjectionMatrix();
    ctx.camara.updateMatrixWorld();

    // --- Patín: avance físico real de x = -8.0 a x = -4.8 (t = 0.05–0.75) ---
    const pPatin = progresoTramo(tLocal, 0.22, 3.3, easing.lineal);
    patin.visible = true;
    patin.position.set(mezclar(-8.0, -4.8, pPatin), fabrica.alturaBanda, 0);
    patin.rotation.set(0, 0, 0);

    // --- HUD titular ---
    ctx.hud.mostrarTitularPop('LA BANDA NUNCA SE DETIENE', 'negro', tLocal, 0.12);

    // --- Etiqueta 3D: CADENA DE ARRASTRE (t = 0.23–0.86) ---
    if (tLocal >= 1.012 && tLocal <= 3.784) {
      const pEnt = progresoTramo(tLocal, 1.012, 1.312, easing.easeOutCubic);
      const pSal = progresoTramo(tLocal, 3.484, 3.784, easing.easeOutCubic);
      const op = mezclar(0, 1, pEnt) * mezclar(1, 0, pSal);
      etiquetaSegura(
        ctx,
        new THREE.Vector3(-3.6, 0.30, 0.45),
        'CADENA DE ARRASTRE',
        op,
        -96,
        120
      );
    }

    // Barrera final: ningún prop de fiesta ni fantasma azul sobrevive al frame.
    ocultarPropsFiesta(ctx.objetos);
    ocultarFantasmas(ford);
  },
};
