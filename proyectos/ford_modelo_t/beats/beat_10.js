import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';

// --- Utilería local de ciclo de vida estricto de guías (nacen y mueren en el beat) ---
function ocultarFlecha(flecha) {
  if (!flecha) return;
  flecha.actualizar({ x: 0, y: 0, z: 0 }, { x: 0, y: 0.01, z: 0 }, 0);
  if (flecha.grupo) flecha.grupo.visible = false;
}

function ocultarFlechasHeredadas(ctx) {
  for (const [clave, valor] of Object.entries(ctx.objetos)) {
    if (clave.startsWith('flecha')) ocultarFlecha(valor);
  }
  for (const clave of ['tornillosEjeTrasero', 'tornillosMotor']) {
    const tornillos = ctx.objetos[clave];
    if (!Array.isArray(tornillos)) continue;
    for (const tornillo of tornillos) ocultarFlecha(tornillo?.flecha);
  }
}

function ocultarFantasmas(ford) {
  for (const fantasma of Object.values(ford.fantasmas)) {
    if (Array.isArray(fantasma)) {
      for (const f of fantasma) if (f) f.visible = false;
    } else if (fantasma) {
      fantasma.visible = false;
    }
  }
}

function ocultarPropsFiesta(ctx) {
  for (const candidato of [
    ctx.objetos.chicaDespiezada,
    ctx.objetos.chica,
    ctx.objetos.personajeBailando,
    ctx.objetos.personaje,
    ctx.objetos.bolaDisco,
  ]) {
    if (!candidato) continue;
    const grupo = candidato.grupo ?? candidato;
    if (grupo && 'visible' in grupo) grupo.visible = false;
  }
}

export const beat10 = {
  id: 'beat_10',
  duracion: 4.8,

  preparar() {
    // Sin guías nuevas: plano de verificación post-montaje, limpio de flechas y fantasmas.
  },

  actualizar(ctx, tLocal) {
    const {
      fabrica,
      ford,
      patin,
      flujoCarril,
      tornillosEjeTrasero,
      tornillosMotor,
    } = ctx.objetos;

    // --- Entorno determinista ---
    ctx.configurarEntorno({
      preset: 'estudio_claro',
      fondoHex: 0xd8dfe6,
      mostrarCesped: false,
    });

    // --- Estado determinista compartido ---
    fabrica.cambiarModoFiesta(false);
    fabrica.actualizar(ctx.tGlobal, 1.8); // vel hacia E4
    ocultarPropsFiesta(ctx);
    ford.grupo.visible = true;
    ford.grupo.rotation.set(0, 0, 0);
    // Tren rodante completo: chasis..ruedas armados.
    ford.configurarEstadoArmado([
      'chasis',
      'ejeDelantero',
      'ejeTrasero',
      'motor',
      'radiador',
      'volante',
      'ruedas',
    ]);
    ocultarFantasmas(ford); // cero piezas fantasma azules en cualquier frame

    // --- Avance físico real sobre la banda: E3 -> E4, x = 0.8 -> 1.8 ---
    const pAvance = progresoTramo(tLocal, 0, 4.8, easing.lineal);
    const xGrupo = mezclar(0.8, 1.8, pAvance);

    // Vibración mecánica leve y determinista en t=0.10–0.35; fuera de ventana, cero.
    let vibracion = 0;
    const tVibIni = 0.10 * 4.8;
    const tVibFin = 0.35 * 4.8;
    if (tLocal >= tVibIni && tLocal <= tVibFin) {
      const pVib = progresoTramo(tLocal, tVibIni, tVibFin, easing.easeInOutCubic);
      vibracion = Math.sin(pVib * Math.PI * 6) * 0.014 * Math.sin(pVib * Math.PI);
    }
    ford.grupo.position.set(xGrupo, fabrica.alturaBanda + vibracion, 0);
    ford.grupo.rotation.set(0, 0, vibracion * 0.6);
    fabrica.fijarAlturaGancho(4.3, xGrupo);

    // Ruedas sincronizadas con el avance real de la banda.
    ford.girarRuedas(-(xGrupo - 0.8) / 0.34);

    // Las cuatro ruedas quedan asentadas en su posición final.
    const ruedas = ford.partes.ruedas;
    const posRuedas = ford.posicionesFinales.ruedas;
    for (let i = 0; i < ruedas.length; i++) {
      ruedas[i].visible = true;
      ruedas[i].position.copy(posRuedas[i]);
      ruedas[i].scale.set(1, 1, 1);
    }

    // --- Ninguna flecha ni guía heredada queda encendida ---
    ocultarFlechasHeredadas(ctx);
    if (patin) patin.visible = false;
    if (flujoCarril) {
      flujoCarril.malla.visible = false;
      flujoCarril.malla.material.opacity = 0;
      flujoCarril.malla.material.transparent = true;
    }
    if (tornillosEjeTrasero) for (const t of tornillosEjeTrasero) t.malla.visible = false;
    if (tornillosMotor) for (const t of tornillosMotor) t.malla.visible = false;

    // --- Cámara: PLANO CENITAL, tracking acompañando el rodaje + derivaSutil ---
    const pCam = progresoTramo(tLocal, 0, 4.8, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(
      mezclar(4.2, 5.0, pCam),
      mezclar(9.4, 9.0, pCam),
      mezclar(3.6, 4.2, pCam)
    );
    ctx.camaraRig.objetivo.set(
      mezclar(1.0, 1.8, pCam),
      0.55,
      0
    );
    ctx.camaraRig.zoom = mezclar(1.36, 1.20, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 1.0);

    // --- HUD titular ---
    ctx.hud.mostrarTitularPop('TREN RODANTE COMPLETO', 'negro', tLocal, 0.12);

    // --- Etiqueta 3D: EJES · RUEDAS · CHASIS (t=0.30–0.88) ---
    const tEtqIni = 0.30 * 4.8;
    const tEtqFin = 0.88 * 4.8;
    if (tLocal >= tEtqIni && tLocal <= tEtqFin) {
      const pEnt = progresoTramo(tLocal, tEtqIni, tEtqIni + 0.3, easing.easeOutCubic);
      const pSal = progresoTramo(tLocal, tEtqFin - 0.3, tEtqFin, easing.easeOutCubic);
      const op = mezclar(0, 1, pEnt) * mezclar(1, 0, pSal);
      ctx.hud.etiqueta3D(
        new THREE.Vector3(1.6, 0.52, 0.72),
        'EJES · RUEDAS · CHASIS',
        ctx.camara,
        { opacidad: op, desfaseX: -100, desfaseY: 112 }
      );
    }
  },
};
