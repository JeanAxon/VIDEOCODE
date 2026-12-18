import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { crearFlecha3D } from '@libreria/diagramas.js';

const ALTO_BASE = 1280;
const LIMITE_SUPERIOR = 0.24 * ALTO_BASE;
const FIN_GUIAS = 3.096; // t = 0.72 del beat: encaje del eje delantero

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

function mostrarFlecha(flecha, origen, destino, escala) {
  if (!flecha) return;
  flecha.grupo.visible = escala > 0;
  flecha.actualizar(origen, destino, escala);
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

export const beat04 = {
  id: 'beat_04',
  duracion: 4.3,

  // Plano Detalle 3/4 · tracking pos (-4.8,4.0,6.6)->(-3.6,3.8,6.0),
  // target (-3.2,0.58,0)->(-2.8,0.58,0), zoom 1.42->1.56 + derivaSutil.
  // Lado abierto (+Z) con inclinación elevada: riel amarillo fuera del eje del eje.
  // Guías: flecha roja horizontal viva t=0.00–0.71, muerta en t=0.72 (3.10 s).
  // La flecha vertical del chasis queda apagada. Cero siluetas fantasma.

  preparar(ctx) {
    const flechaEjeDel = crearFlecha3D({
      colorHex: 0xe5392e,
      grosor: 0.05,
      longitudPunta: 0.2,
      nombre: 'flecha_eje_delantero',
    });
    flechaEjeDel.grupo.visible = false;
    ctx.escena.add(flechaEjeDel.grupo);
    ctx.objetos.flechaEjeDel = flechaEjeDel;
  },

  actualizar(ctx, tLocal) {
    const { fabrica, ford, flechaEjeDel, patin } = ctx.objetos;

    // --- Entorno determinista ---
    ctx.configurarEntorno({
      preset: 'estudio_claro',
      fondoHex: 0xd8dfe6,
      mostrarCesped: false,
    });

    // --- Estado determinista compartido ---
    ocultarPropsFiesta(ctx.objetos);
    ocultarGuias(ctx); // apaga también la flecha roja vertical del beat 03
    fabrica.cambiarModoFiesta(false);
    fabrica.fijarAlturaGancho(4.3, 0);
    fabrica.actualizar(ctx.tGlobal, 1.5); // banda a vel = 1.5

    ford.grupo.visible = true;
    // Avance real del conjunto: x = -4.0 -> -2.8 durante todo el beat (E1 -> E2).
    const pLinea = progresoTramo(tLocal, 0, 4.3, easing.lineal);
    const xConjunto = mezclar(-4.0, -2.8, pLinea);
    ford.grupo.position.set(xConjunto, fabrica.alturaBanda, 0);
    ford.grupo.rotation.set(0, 0, 0);
    ford.configurarEstadoArmado(['chasis']);
    ocultarFantasmas(ford); // se rehace después de configurarEstadoArmado

    if (patin) {
      patin.visible = true;
      patin.position.set(xConjunto, fabrica.alturaBanda, 0);
      patin.rotation.set(0, 0, 0);
    }

    // --- Cámara: detalle 3/4 desde el lado abierto, inclinada para evitar el riel amarillo ---
    const pCam = progresoTramo(tLocal, 0, 4.3, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(
      mezclar(-4.8, -3.6, pCam),
      mezclar(4.0, 3.8, pCam),
      mezclar(6.6, 6.0, pCam)
    );
    ctx.camaraRig.objetivo.set(
      mezclar(-3.2, -2.8, pCam),
      0.58,
      0
    );
    ctx.camaraRig.zoom = mezclar(1.42, 1.56, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 1.0);
    ctx.camaraRig.aplicar();
    ctx.camara.updateProjectionMatrix();
    ctx.camara.updateMatrixWorld();

    // --- Eje delantero: entra desde +2.6 relativo y encaja a 3.096 s ---
    const eje = ford.partes.ejeDelantero;
    const posFinal = ford.posicionesFinales.ejeDelantero;
    const pEntrada = progresoTramo(tLocal, 1.505, FIN_GUIAS, easing.easeOutBack);
    const xEje = posFinal.x + 2.6 * mezclar(1, 0, pEntrada);
    const yEje = mezclar(
      posFinal.y - 0.55,
      posFinal.y,
      progresoTramo(tLocal, 1.505, FIN_GUIAS, easing.easeOutCubic)
    );

    eje.visible = true;
    eje.position.set(xEje, yEje, posFinal.z);
    eje.rotation.set(0, 0, 0);
    eje.scale.set(1, 1, 1);
    ocultarFantasmas(ford);

    // --- Flecha horizontal: escala 0 y visible = false al encajar ---
    if (tLocal < FIN_GUIAS) {
      const escalaFlecha = Math.max(
        0.001,
        progresoTramo(tLocal, 0, 0.12, easing.easeOutCubic)
      );
      const xFlecha = xConjunto + posFinal.x;
      const yFlecha = fabrica.alturaBanda + posFinal.y;
      mostrarFlecha(
        flechaEjeDel,
        { x: xFlecha + 1.7, y: yFlecha, z: 0.45 },
        { x: xFlecha + 0.55, y: yFlecha, z: 0.45 },
        escalaFlecha
      );
    } else {
      ocultarGuias(ctx);
    }

    // --- HUD titular ---
    ctx.hud.mostrarTitularPop('EJE DELANTERO Y BALLESTA', 'negro', tLocal, 0.12);

    // --- Etiqueta 3D: BALLESTA TRANSVERSAL (t = 0.74–0.93) ---
    if (tLocal >= 3.182 && tLocal <= 3.999) {
      const pEnt = progresoTramo(tLocal, 3.182, 3.432, easing.easeOutCubic);
      const pSal = progresoTramo(tLocal, 3.699, 3.999, easing.easeOutCubic);
      const op = mezclar(0, 1, pEnt) * mezclar(1, 0, pSal);
      etiquetaSegura(
        ctx,
        new THREE.Vector3(-2.8, 0.65, 0.55),
        'BALLESTA TRANSVERSAL',
        op,
        -108,
        120
      );
    }

    ocultarPropsFiesta(ctx.objetos);
    ocultarFantasmas(ford);
  },
};
