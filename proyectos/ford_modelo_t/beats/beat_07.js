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

export const beat07 = {
  id: 'beat_07',
  duracion: 4.5,

  preparar() {
    // Sin guías nuevas: el radiador encaja por movimiento físico real, sin flecha ni silueta.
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

    const T_ENCAJE_FIN = 0.49 * 4.5; // 2.205 s

    // --- Entorno determinista ---
    ctx.configurarEntorno({
      preset: 'estudio_claro',
      fondoHex: 0xd8dfe6,
      mostrarCesped: false,
    });

    // --- Estado determinista compartido ---
    fabrica.cambiarModoFiesta(false);
    fabrica.actualizar(ctx.tGlobal, 0.9); // vel de estación E2
    ocultarPropsFiesta(ctx);
    ford.grupo.visible = true;
    ford.grupo.rotation.set(0, 0, 0);
    // Chasis, ejes y motor ya armados.
    ford.configurarEstadoArmado(['chasis', 'ejeDelantero', 'ejeTrasero', 'motor']);
    ocultarFantasmas(ford); // cero piezas fantasma azules en cualquier frame

    // --- Avance físico real sobre la banda: E2, x = -1.2 -> -0.8 ---
    const pAvance = progresoTramo(tLocal, 0, 4.5, easing.lineal);
    const xGrupo = mezclar(-1.2, -0.8, pAvance);
    ford.grupo.position.set(xGrupo, fabrica.alturaBanda, 0);
    fabrica.fijarAlturaGancho(4.3, xGrupo);

    // --- Ninguna flecha heredada queda encendida; este beat no crea ninguna ---
    ocultarFlechasHeredadas(ctx);
    if (patin) patin.visible = false;
    if (flujoCarril) {
      flujoCarril.malla.visible = false;
      flujoCarril.malla.material.opacity = 0;
      flujoCarril.malla.material.transparent = true;
    }
    if (tornillosEjeTrasero) for (const t of tornillosEjeTrasero) t.malla.visible = false;
    if (tornillosMotor) for (const t of tornillosMotor) t.malla.visible = false;

    // --- Cámara: detalle 3/4 derecho-frontal desde el lado abierto (+Z) ---
    // pos (3.6,4.4,6.2)->(4.4,4.1,5.4), tracking easeInOutCubic + derivaSutil.
    const pCam = progresoTramo(tLocal, 0, 4.5, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(
      mezclar(3.6, 4.4, pCam),
      mezclar(4.4, 4.1, pCam),
      mezclar(6.2, 5.4, pCam)
    );
    ctx.camaraRig.objetivo.set(
      mezclar(-0.8, -0.6, pCam),
      mezclar(1.05, 1.08, pCam),
      0
    );
    ctx.camaraRig.zoom = mezclar(1.58, 1.72, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 1.0);

    // --- Radiador de latón: desciende y+2.4 al morro (t=0.11–0.49) ---
    const radiador = ford.partes.radiador;
    const posFinal = ford.posicionesFinales.radiador;
    const yInicio = posFinal.y + 2.4;
    const pEntrada = progresoTramo(tLocal, 0.11 * 4.5, T_ENCAJE_FIN, easing.easeOutBack);
    const yRadiador = mezclar(yInicio, posFinal.y, pEntrada);

    radiador.visible = true;
    radiador.position.set(posFinal.x, yRadiador, posFinal.z);
    radiador.rotation.set(0, 0, 0);
    radiador.scale.set(1, 1, 1);

    // Sin guías: ni fantasmas ni flechas se encienden en este beat.

    // --- HUD titular ---
    ctx.hud.mostrarTitularPop('RADIADOR DE LATÓN 1913', 'negro', tLocal, 0.12);

    // --- Etiqueta 3D: LATÓN PULIDO (t=0.51–0.91) ---
    // Hereda el estilo por defecto del HUD (pastilla oscura con texto blanco de alto contraste).
    const tEtqIni = 0.51 * 4.5;
    const tEtqFin = 0.91 * 4.5;
    if (tLocal >= tEtqIni && tLocal <= tEtqFin) {
      const pEnt = progresoTramo(tLocal, tEtqIni, tEtqIni + 0.18, easing.easeOutCubic);
      const pSal = progresoTramo(tLocal, tEtqFin - 0.18, tEtqFin, easing.easeOutCubic);
      const op = mezclar(0, 1, pEnt) * mezclar(1, 0, pSal);
      ctx.hud.etiqueta3D(
        new THREE.Vector3(-0.5, 1.28, 0.0),
        'LATÓN PULIDO',
        ctx.camara,
        { opacidad: op, desfaseX: -72, desfaseY: 115 }
      );
    }
  },
};
