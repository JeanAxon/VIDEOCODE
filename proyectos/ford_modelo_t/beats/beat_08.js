import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { crearFlecha3D } from '@libreria/diagramas.js';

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

export const beat08 = {
  id: 'beat_08',
  duracion: 4.2,

  preparar(ctx) {
    // Guía NUEVA de este beat: flecha roja diagonal de encaje de la columna.
    const flechaVolante = crearFlecha3D({
      colorHex: 0xe5392e,
      grosor: 0.05,
      longitudPunta: 0.2,
      nombre: 'flecha_volante_diagonal_b08',
    });
    ctx.escena.add(flechaVolante.grupo);
    ctx.objetos.flechaVolante = flechaVolante;
  },

  actualizar(ctx, tLocal) {
    const {
      fabrica,
      ford,
      flechaVolante,
      patin,
      flujoCarril,
      tornillosEjeTrasero,
      tornillosMotor,
    } = ctx.objetos;

    const T_ENCAJE_FIN = 0.50 * 4.2; // 2.10 s

    // --- Entorno determinista ---
    ctx.configurarEntorno({
      preset: 'estudio_claro',
      fondoHex: 0xd8dfe6,
      mostrarCesped: false,
    });

    // --- Estado determinista compartido ---
    fabrica.cambiarModoFiesta(false);
    fabrica.actualizar(ctx.tGlobal, 1.6); // vel de transición E2 -> E3
    ocultarPropsFiesta(ctx);
    ford.grupo.visible = true;
    ford.grupo.rotation.set(0, 0, 0);
    // Chasis..radiador ya armados.
    ford.configurarEstadoArmado([
      'chasis',
      'ejeDelantero',
      'ejeTrasero',
      'motor',
      'radiador',
    ]);
    ocultarFantasmas(ford); // cero piezas fantasma azules en cualquier frame

    // --- Avance físico real sobre la banda: E2 -> E3, x = -0.8 -> 0.0 ---
    const pAvance = progresoTramo(tLocal, 0, 4.2, easing.lineal);
    const xGrupo = mezclar(-0.8, 0.0, pAvance);
    ford.grupo.position.set(xGrupo, fabrica.alturaBanda, 0);
    fabrica.fijarAlturaGancho(4.3, xGrupo);

    // --- Ninguna flecha heredada queda encendida; la guía propia se rearma abajo ---
    ocultarFlechasHeredadas(ctx);
    if (patin) patin.visible = false;
    if (flujoCarril) {
      flujoCarril.malla.visible = false;
      flujoCarril.malla.material.opacity = 0;
      flujoCarril.malla.material.transparent = true;
    }
    if (tornillosEjeTrasero) for (const t of tornillosEjeTrasero) t.malla.visible = false;
    if (tornillosMotor) for (const t of tornillosMotor) t.malla.visible = false;

    // --- Cámara: PLANO MEDIO, tracking lateral easeInOutCubic + derivaSutil ---
    const pCam = progresoTramo(tLocal, 0, 4.2, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(
      mezclar(5.4, 4.6, pCam),
      mezclar(4.8, 4.6, pCam),
      mezclar(6.4, 5.8, pCam)
    );
    ctx.camaraRig.objetivo.set(
      mezclar(-0.2, 0.0, pCam),
      mezclar(1.22, 1.25, pCam),
      -0.1
    );
    ctx.camaraRig.zoom = mezclar(1.48, 1.64, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 1.0);

    // --- Volante: entra en diagonal por el eje de la columna (t=0.12–0.50) ---
    const volante = ford.partes.volante;
    const posFinal = ford.posicionesFinales.volante;
    const pEntrada = progresoTramo(tLocal, 0.12 * 4.2, T_ENCAJE_FIN, easing.easeOutBack);

    const origen = { x: posFinal.x - 0.75, y: posFinal.y + 1.15, z: posFinal.z - 0.45 };
    volante.visible = true;
    volante.position.set(
      mezclar(origen.x, posFinal.x, pEntrada),
      mezclar(origen.y, posFinal.y, pEntrada),
      mezclar(origen.z, posFinal.z, pEntrada)
    );
    volante.scale.set(1, 1, 1);

    // Giro de verificación ±35° en t=0.57–0.83.
    let giroPrueba = 0;
    if (tLocal >= 0.57 * 4.2 && tLocal <= 0.83 * 4.2) {
      const pGiro = progresoTramo(tLocal, 0.57 * 4.2, 0.83 * 4.2, easing.lineal);
      giroPrueba = Math.sin(pGiro * Math.PI * 2) * (35 * Math.PI / 180) * Math.sin(pGiro * Math.PI);
    }
    volante.rotation.set(0, giroPrueba, 0);

    // --- Guía propia: solo flecha roja diagonal; escala 0 y visible=false en t=0.50 (2.10 s) ---
    const guiaActiva = tLocal < T_ENCAJE_FIN;
    const pFlechaIn = progresoTramo(tLocal, 0, 0.3, easing.easeOutCubic);
    const xVolante = xGrupo + posFinal.x;
    const yVolante = fabrica.alturaBanda + posFinal.y;
    flechaVolante.grupo.visible = guiaActiva;
    flechaVolante.actualizar(
      { x: xVolante - 0.62, y: yVolante + 0.95, z: posFinal.z - 0.38 },
      { x: xVolante, y: yVolante + 0.2, z: posFinal.z },
      guiaActiva ? pFlechaIn : 0
    );

    // --- HUD titular ---
    ctx.hud.mostrarTitularPop('COLUMNA Y VOLANTE', 'negro', tLocal, 0.12);

    // --- Etiqueta 3D: ARO DE MADERA (t=0.52–0.90) ---
    const tEtqIni = 0.52 * 4.2;
    const tEtqFin = 0.90 * 4.2;
    if (tLocal >= tEtqIni && tLocal <= tEtqFin) {
      const pEnt = progresoTramo(tLocal, tEtqIni, tEtqIni + 0.25, easing.easeOutCubic);
      const pSal = progresoTramo(tLocal, tEtqFin - 0.3, tEtqFin, easing.easeOutCubic);
      const op = mezclar(0, 1, pEnt) * mezclar(1, 0, pSal);
      ctx.hud.etiqueta3D(
        new THREE.Vector3(0.0, 1.52, -0.32),
        'ARO DE MADERA',
        ctx.camara,
        { opacidad: op, desfaseX: -72, desfaseY: 110 }
      );
    }
  },
};
