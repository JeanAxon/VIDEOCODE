import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { crearPolvoImpacto } from '@libreria/fx.js';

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

export const beat09 = {
  id: 'beat_09',
  duracion: 4.0,

  preparar(ctx) {
    // Sin guías nuevas: las ruedas encajan por deslizamiento lateral real.

    // Polvo al asentar el par delantero: tGlobal = 35.7 + 1.8 = 37.5 s.
    const polvoRuedasDel = crearPolvoImpacto(
      { x: 1.4, y: 0.04, z: 0 },
      37.5,
      {
        cantidad: 8,
        duracion: 0.55,
        radioDispersion: 0.75,
        alturaMaxima: 0.12,
        radioEsfera: 0.12,
        perimetro: { ancho: 0.35, profundidad: 1.8 },
        semilla: 1915,
      }
    );
    ctx.escena.add(polvoRuedasDel.grupo);
    ctx.objetos.polvoRuedasDel = polvoRuedasDel;
    ctx.registrarFX(polvoRuedasDel);

    // Polvo al asentar el par trasero: tGlobal = 35.7 + 3.0 = 38.7 s.
    const polvoRuedasTras = crearPolvoImpacto(
      { x: -0.6, y: 0.04, z: 0 },
      38.7,
      {
        cantidad: 8,
        duracion: 0.55,
        radioDispersion: 0.75,
        alturaMaxima: 0.12,
        radioEsfera: 0.12,
        perimetro: { ancho: 0.35, profundidad: 1.8 },
        semilla: 1916,
      }
    );
    ctx.escena.add(polvoRuedasTras.grupo);
    ctx.objetos.polvoRuedasTras = polvoRuedasTras;
    ctx.registrarFX(polvoRuedasTras);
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

    const T_DEL_INI = 0.10 * 4.0; // 0.40 s
    const T_DEL_FIN = 0.45 * 4.0; // 1.80 s
    const T_TRAS_INI = 0.40 * 4.0; // 1.60 s
    const T_TRAS_FIN = 0.75 * 4.0; // 3.00 s

    // --- Entorno determinista ---
    ctx.configurarEntorno({
      preset: 'estudio_claro',
      fondoHex: 0xd8dfe6,
      mostrarCesped: false,
    });

    // --- Estado determinista compartido ---
    fabrica.cambiarModoFiesta(false);
    fabrica.actualizar(ctx.tGlobal, 1.6); // vel de estación E3
    ocultarPropsFiesta(ctx);
    ford.grupo.visible = true;
    ford.grupo.rotation.set(0, 0, 0);
    // Chasis..volante ya armados.
    ford.configurarEstadoArmado([
      'chasis',
      'ejeDelantero',
      'ejeTrasero',
      'motor',
      'radiador',
      'volante',
    ]);
    ocultarFantasmas(ford); // cero piezas fantasma azules en cualquier frame

    // --- Avance físico real sobre la banda: E3, x = 0.0 -> 0.8 ---
    const pAvance = progresoTramo(tLocal, 0, 4.0, easing.lineal);
    const xGrupo = mezclar(0.0, 0.8, pAvance);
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

    // --- Cámara: DETALLE BAJO a ras de banda + derivaSutil ---
    const pCam = progresoTramo(tLocal, 0, 4.0, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(
      mezclar(3.8, 4.6, pCam),
      mezclar(1.8, 1.6, pCam),
      mezclar(4.6, 4.0, pCam)
    );
    ctx.camaraRig.objetivo.set(
      mezclar(0.6, 1.0, pCam),
      mezclar(0.48, 0.46, pCam),
      0.2
    );
    ctx.camaraRig.zoom = mezclar(2.05, 2.28, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 1.0);

    // --- 4 ruedas de 12 radios: delanteras t=0.10–0.45, traseras t=0.40–0.75 ---
    const ruedas = ford.partes.ruedas;
    const posRuedas = ford.posicionesFinales.ruedas;

    for (let i = 0; i < ruedas.length; i++) {
      const rueda = ruedas[i];
      const posFinal = posRuedas[i];
      const esDelantera = i < 2; // 0,1 delanteras; 2,3 traseras
      const tIni = esDelantera ? T_DEL_INI : T_TRAS_INI;
      const tFin = esDelantera ? T_DEL_FIN : T_TRAS_FIN;
      const pEntrada = progresoTramo(tLocal, tIni, tFin, easing.easeOutBack);

      // Entrada lateral desde el exterior según lado z.
      const signoZ = posFinal.z >= 0 ? 1 : -1;
      const zInicio = posFinal.z + signoZ * 1.45;
      const zActual = mezclar(zInicio, posFinal.z, pEntrada);
      const encajada = tLocal >= tFin;

      rueda.visible = true;
      rueda.position.set(posFinal.x, posFinal.y, zActual);
      rueda.scale.set(1, 1, 1);
      const giroRodando = mezclar(
        -Math.PI * 2.5,
        0,
        progresoTramo(tLocal, tIni, tFin, easing.easeOutCubic)
      );
      rueda.rotation.set(0, 0, encajada ? 0 : giroRodando);
    }

    // Sin guías: ni fantasmas ni flechas se encienden en este beat.

    // --- HUD titular ---
    ctx.hud.mostrarTitularPop('RUEDAS CON RADIOS DE MADERA', 'negro', tLocal, 0.12);

    // --- Etiqueta 3D: 12 RADIOS DE HICKORY (t=0.76–0.95) ---
    const tEtqIni = 0.76 * 4.0;
    const tEtqFin = 0.95 * 4.0;
    if (tLocal >= tEtqIni && tLocal <= tEtqFin) {
      const pEnt = progresoTramo(tLocal, tEtqIni, tEtqIni + 0.24, easing.easeOutCubic);
      const pSal = progresoTramo(tLocal, tEtqFin - 0.2, tEtqFin, easing.easeOutCubic);
      const op = mezclar(0, 1, pEnt) * mezclar(1, 0, pSal);
      ctx.hud.etiqueta3D(
        new THREE.Vector3(1.0, 0.68, 0.85),
        '12 RADIOS DE HICKORY',
        ctx.camara,
        { opacidad: op, desfaseX: -100, desfaseY: 118 }
      );
    }
  },
};
