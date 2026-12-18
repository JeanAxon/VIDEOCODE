import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { crearFlecha3D } from '@libreria/diagramas.js';
import { crearTornillo } from '@libreria/tornillo.js';

const ALTO_BASE = 1280;
const LIMITE_SUPERIOR = 0.24 * ALTO_BASE;
const FIN_GUIAS = 2.2; // t = 0.50 del beat: encaje del eje trasero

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

export const beat05 = {
  id: 'beat_05',
  duracion: 4.4,

  // Plano 3/4 Opuesto derecho-frontal (lado abierto +Z) · tracking pos (7.2,4.8,6.8)->(6.0,5.1,5.8),
  // target (-2.4,0.95,0)->(-2.0,0.95,0), zoom 1.45->1.58 + derivaSutil.
  // Guías: flecha roja horizontal viva t=0.00–0.49, muerta en t=0.50 (2.20 s).
  // Cero flechas heredadas y cero siluetas fantasma.

  preparar(ctx) {
    // Flecha roja horizontal de encaje del eje trasero desde -X.
    const flechaEjeTras = crearFlecha3D({
      colorHex: 0xe5392e,
      grosor: 0.05,
      longitudPunta: 0.2,
      nombre: 'flecha_eje_trasero',
    });
    flechaEjeTras.grupo.visible = false;
    ctx.escena.add(flechaEjeTras.grupo);
    ctx.objetos.flechaEjeTras = flechaEjeTras;

    // 4 tornillos de fijación del eje trasero (bajan girando hasta t = 0.77).
    const offsetsTornillos = [
      { x: -0.72, z: -0.28 },
      { x: -0.72, z: 0.28 },
      { x: -1.38, z: -0.28 },
      { x: -1.38, z: 0.28 },
    ];
    const tornillosEjeTrasero = offsetsTornillos.map((off, i) => {
      const tornillo = crearTornillo({
        escala: 0.22,
        color: 0x8f98a2,
        nombre: `tornillo_eje_tras_${i}`,
        conAristas: true,
      });
      tornillo.visible = false;
      ctx.escena.add(tornillo);
      return { malla: tornillo, off };
    });
    ctx.objetos.tornillosEjeTrasero = tornillosEjeTrasero;
  },

  actualizar(ctx, tLocal) {
    const { fabrica, ford, flechaEjeTras, patin, tornillosEjeTrasero } = ctx.objetos;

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
    fabrica.actualizar(ctx.tGlobal, 1.4); // banda a vel = 1.4

    ford.grupo.visible = true;
    // Avance real del conjunto: x = -2.8 -> -2.0 durante todo el beat (E1 -> E2).
    const pLinea = progresoTramo(tLocal, 0, 4.4, easing.lineal);
    const xConjunto = mezclar(-2.8, -2.0, pLinea);
    ford.grupo.position.set(xConjunto, fabrica.alturaBanda, 0);
    ford.grupo.rotation.set(0, 0, 0);
    ford.configurarEstadoArmado(['chasis', 'ejeDelantero']);
    ocultarFantasmas(ford); // se rehace después de configurarEstadoArmado

    if (patin) {
      patin.visible = true;
      patin.position.set(xConjunto, fabrica.alturaBanda, 0);
      patin.rotation.set(0, 0, 0);
    }

    // --- Cámara: 3/4 opuesto desde el lado derecho-frontal abierto (+Z) ---
    const pCam = progresoTramo(tLocal, 0, 4.4, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(
      mezclar(7.2, 6.0, pCam),
      mezclar(4.8, 5.1, pCam),
      mezclar(6.8, 5.8, pCam)
    );
    ctx.camaraRig.objetivo.set(
      mezclar(-2.4, -2.0, pCam),
      0.95,
      0
    );
    ctx.camaraRig.zoom = mezclar(1.45, 1.58, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 1.0);
    ctx.camaraRig.aplicar();
    ctx.camara.updateProjectionMatrix();
    ctx.camara.updateMatrixWorld();

    // --- Eje trasero: entra desde -X y encaja a 2.2 s ---
    const eje = ford.partes.ejeTrasero;
    const posFinal = ford.posicionesFinales.ejeTrasero;
    const pEntrada = progresoTramo(tLocal, 0.528, FIN_GUIAS, easing.easeOutBack);
    const xEje = posFinal.x - 2.6 * mezclar(1, 0, pEntrada);
    const yEje = mezclar(
      posFinal.y - 0.45,
      posFinal.y,
      progresoTramo(tLocal, 0.528, FIN_GUIAS, easing.easeOutCubic)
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
        flechaEjeTras,
        { x: xFlecha - 1.7, y: yFlecha, z: 0.35 },
        { x: xFlecha - 0.55, y: yFlecha, z: 0.35 },
        escalaFlecha
      );
    } else {
      ocultarGuias(ctx);
    }

    // --- 4 tornillos bajan girando: t = 0.50–0.77 ---
    const yTornilloFinal = fabrica.alturaBanda + 0.62;
    const yTornilloInicio = yTornilloFinal + 1.15;
    for (let i = 0; i < tornillosEjeTrasero.length; i++) {
      const { malla, off } = tornillosEjeTrasero[i];
      const inicio = 2.2 + i * 0.05;
      const fin = 3.25 + i * 0.046;
      const pBajada = progresoTramo(tLocal, inicio, fin, easing.easeOutCubic);
      malla.visible = tLocal >= inicio;
      if (!malla.visible) continue;

      malla.position.set(
        xConjunto + off.x,
        mezclar(yTornilloInicio, yTornilloFinal, pBajada),
        off.z
      );
      malla.rotation.set(Math.PI, pBajada * Math.PI * 4, 0);
      malla.scale.setScalar(0.22);
    }

    // --- HUD titular ---
    ctx.hud.mostrarTitularPop('EJE TRASERO Y DIFERENCIAL', 'negro', tLocal, 0.12);

    // --- Etiqueta 3D: DIFERENCIAL CENTRAL (t = 0.55–0.93) ---
    if (tLocal >= 2.42 && tLocal <= 4.092) {
      const pEnt = progresoTramo(tLocal, 2.42, 2.72, easing.easeOutCubic);
      const pSal = progresoTramo(tLocal, 3.792, 4.092, easing.easeOutCubic);
      const op = mezclar(0, 1, pEnt) * mezclar(1, 0, pSal);
      etiquetaSegura(
        ctx,
        new THREE.Vector3(-2.3, 0.68, 0.1),
        'DIFERENCIAL CENTRAL',
        op,
        -95,
        120
      );
    }

    ocultarPropsFiesta(ctx.objetos);
    ocultarFantasmas(ford);
  },
};
