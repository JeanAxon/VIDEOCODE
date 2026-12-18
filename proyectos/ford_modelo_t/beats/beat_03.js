import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { crearFlecha3D } from '@libreria/diagramas.js';
import { crearPolvoImpacto } from '@libreria/fx.js';

const ALTO_BASE = 1280;
const LIMITE_SUPERIOR = 0.24 * ALTO_BASE;
const FIN_GUIAS = 1.98; // t = 0.44 del beat: encaje exacto del chasis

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

export const beat03 = {
  id: 'beat_03',
  duracion: 4.5,

  // Plano Detalle · tracking pos (5.8,4.2,6.4)->(6.4,3.8,5.8),
  // target (-4.8,0.82,0)->(-4.4,0.78,0), zoom 1.55->1.72 + derivaSutil.
  // Guías: una flecha roja vertical, viva t=0.00–0.43 y muerta en t=0.44 (1.98 s).
  // Cero siluetas fantasma. Fondo: cuarta pared abierta y cartel limpio.

  preparar(ctx) {
    // Flecha vertical roja: nace y muere en este beat, jamás se reactiva.
    const flechaChasis = crearFlecha3D({
      colorHex: 0xe5392e,
      grosor: 0.055,
      longitudPunta: 0.22,
      nombre: 'flecha_chasis_drop',
    });
    flechaChasis.grupo.visible = false;
    ctx.escena.add(flechaChasis.grupo);
    ctx.objetos.flechaChasis = flechaChasis;

    // Polvo al impactar el chasis contra la banda: 9.0 s + 1.98 s = 10.98 s.
    const polvoChasis = crearPolvoImpacto(
      { x: -4.8, y: 0.27, z: 0 },
      10.98,
      {
        cantidad: 8,
        duracion: 0.62,
        radioDispersion: 0.95,
        alturaMaxima: 0.14,
        radioEsfera: 0.15,
        perimetro: { ancho: 2.74, profundidad: 0.72 },
        semilla: 1913,
      }
    );
    ctx.escena.add(polvoChasis.grupo);
    ctx.objetos.polvoChasis = polvoChasis;
    ctx.registrarFX(polvoChasis);
  },

  actualizar(ctx, tLocal) {
    const { fabrica, ford, flechaChasis, patin } = ctx.objetos;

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
    fabrica.actualizar(ctx.tGlobal, 1.4);

    ford.grupo.visible = true;
    ford.grupo.rotation.set(0, 0, 0);
    ford.configurarEstadoArmado(['chasis']);
    ocultarFantasmas(ford); // se rehace después de configurarEstadoArmado

    // El chasis cae en x = -4.8 y luego avanza realmente hasta x = -4.0.
    const pAvance = progresoTramo(tLocal, 3.15, 4.5, easing.lineal);
    const xConjunto = mezclar(-4.8, -4.0, pAvance);
    ford.grupo.position.set(xConjunto, fabrica.alturaBanda, 0);

    if (patin) {
      patin.visible = true;
      patin.position.set(xConjunto, fabrica.alturaBanda, 0);
      patin.rotation.set(0, 0, 0);
    }

    // --- Cámara: detalle, tracking corto sobre el chasis ---
    const pCam = progresoTramo(tLocal, 0, 4.5, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(
      mezclar(5.8, 6.4, pCam),
      mezclar(4.2, 3.8, pCam),
      mezclar(6.4, 5.8, pCam)
    );
    ctx.camaraRig.objetivo.set(
      mezclar(-4.8, -4.4, pCam),
      mezclar(0.82, 0.78, pCam),
      0
    );
    ctx.camaraRig.zoom = mezclar(1.55, 1.72, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 1.0);
    ctx.camaraRig.aplicar();
    ctx.camara.updateProjectionMatrix();
    ctx.camara.updateMatrixWorld();

    // --- Chasis: caída física con easeOutBounce entre 0.585 s y 1.98 s ---
    const chasis = ford.partes.chasis;
    const posFinal = ford.posicionesFinales.chasis;
    const yFinal = posFinal.y;
    const yInicio = yFinal + 3.4;
    let yChasis = yFinal;

    if (tLocal < 0.585) {
      yChasis = yInicio;
    } else if (tLocal < FIN_GUIAS) {
      const pCaida = progresoTramo(tLocal, 0.585, FIN_GUIAS, easing.easeOutBounce);
      yChasis = mezclar(yInicio, yFinal, pCaida);
    } else if (tLocal < 2.475) {
      // Micro-asentamiento residual determinista.
      const pSettle = progresoTramo(tLocal, FIN_GUIAS, 2.475, easing.lineal);
      yChasis = yFinal + Math.sin(pSettle * Math.PI) * 0.018 * (1 - pSettle);
    }

    chasis.visible = true;
    chasis.position.set(posFinal.x, yChasis, posFinal.z);
    chasis.rotation.set(0, 0, 0);
    chasis.scale.set(1, 1, 1);
    ocultarFantasmas(ford);

    // --- Flecha vertical: escala 0 y visible = false justo al encajar ---
    if (tLocal < FIN_GUIAS) {
      const escalaFlecha = Math.max(
        0.001,
        progresoTramo(tLocal, 0, 0.12, easing.easeOutBack)
      );
      mostrarFlecha(
        flechaChasis,
        { x: -4.8, y: fabrica.alturaBanda + yFinal + 1.35, z: 0 },
        { x: -4.8, y: fabrica.alturaBanda + yFinal + 0.45, z: 0 },
        escalaFlecha
      );
    } else {
      ocultarGuias(ctx);
    }

    // --- HUD titular ---
    ctx.hud.mostrarTitularPop('PASO 1: CHASIS ESCALERA', 'negro', tLocal, 0.12);

    // --- Etiqueta 3D: ACERO VANADIO (t = 0.49–0.93) ---
    if (tLocal >= 2.205 && tLocal <= 4.185) {
      const pEnt = progresoTramo(tLocal, 2.205, 2.505, easing.easeOutCubic);
      const pSal = progresoTramo(tLocal, 3.885, 4.185, easing.easeOutCubic);
      const op = mezclar(0, 1, pEnt) * mezclar(1, 0, pSal);
      etiquetaSegura(
        ctx,
        new THREE.Vector3(-4.4, 0.68, 0.42),
        'ACERO VANADIO',
        op,
        -80,
        120
      );
    }

    ocultarPropsFiesta(ctx.objetos);
    ocultarFantasmas(ford);
  },
};
