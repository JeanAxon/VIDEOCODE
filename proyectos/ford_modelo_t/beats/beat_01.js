import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { crearFabricaFord } from '../utileria/fabricaFord.js';
import { crearFordModeloT } from '../utileria/fordModeloT.js';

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

export const beat01 = {
  id: 'beat_01',
  duracion: 4.6,

  // Plano General · tracking pos (12,8.5,12.8)->(9.8,7,10.8),
  // target (0,1.35,0)->(-1.5,1.25,0), zoom 0.88->1.04 + derivaSutil.
  // Guías: ninguna (cero flechas, cero siluetas, cero flujos).
  // Fondo: cuarta pared abierta y cartel "HIGHLAND PARK · 1913" limpio.

  preparar(ctx) {
    const fabrica = crearFabricaFord({ largoLinea: 18 });
    ctx.escena.add(fabrica.grupo);
    ctx.objetos.fabrica = fabrica;

    // El Ford existe ya para los beats siguientes, pero no aparece en este plano.
    const ford = crearFordModeloT({ escala: 1.0 });
    ford.grupo.position.set(-4.8, fabrica.alturaBanda, 0);
    ford.grupo.visible = false;
    ocultarFantasmas(ford);
    ctx.escena.add(ford.grupo);
    ctx.objetos.ford = ford;

    // Sin flecha de sentido de banda: el movimiento de rodillos y cadena basta.
  },

  actualizar(ctx, tLocal) {
    const { fabrica, ford } = ctx.objetos;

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
    fabrica.actualizar(ctx.tGlobal, 1.4); // banda vacía avanzando hacia E1

    ford.grupo.position.set(-4.8, fabrica.alturaBanda, 0);
    ford.grupo.rotation.set(0, 0, 0);
    ford.configurarEstadoArmado([]);
    ford.grupo.visible = false;
    ocultarFantasmas(ford);

    // --- Cámara: general, tracking suave hacia E1 ---
    const pCam = progresoTramo(tLocal, 0, 4.6, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(
      mezclar(12.0, 9.8, pCam),
      mezclar(8.5, 7.0, pCam),
      mezclar(12.8, 10.8, pCam)
    );
    ctx.camaraRig.objetivo.set(
      mezclar(0.0, -1.5, pCam),
      mezclar(1.35, 1.25, pCam),
      0
    );
    ctx.camaraRig.zoom = mezclar(0.88, 1.04, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 1.0);
    ctx.camaraRig.aplicar();
    ctx.camara.updateProjectionMatrix();
    ctx.camara.updateMatrixWorld();

    // --- HUD titular ---
    ctx.hud.mostrarTitularPop('ASÍ ENSAMBLABA FORD EN 1913', 'negro', tLocal, 0.12);

    // --- Etiqueta 3D: LÍNEA MÓVIL (t = 0.30–0.89) ---
    if (tLocal >= 1.38 && tLocal <= 4.094) {
      const pEnt = progresoTramo(tLocal, 1.38, 1.68, easing.easeOutCubic);
      const pSal = progresoTramo(tLocal, 3.79, 4.094, easing.easeOutCubic);
      const op = mezclar(0, 1, pEnt) * mezclar(1, 0, pSal);
      etiquetaSegura(
        ctx,
        new THREE.Vector3(0.0, 0.35, 0.75),
        'LÍNEA MÓVIL',
        op,
        -62,
        115
      );
    }

    // Barrera final: ningún prop de fiesta ni fantasma azul sobrevive al frame.
    ocultarPropsFiesta(ctx.objetos);
    ocultarFantasmas(ford);
  },
};
