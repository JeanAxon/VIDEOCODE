import * as THREE from 'three';
import { easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { crearFlecha3D } from '@libreria/diagramas.js';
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

export const beat06 = {
  id: 'beat_06',
  duracion: 4.8,

  preparar(ctx) {
    // Guía NUEVA de este beat: flecha roja vertical de bajada del motor.
    const flechaMotor = crearFlecha3D({
      colorHex: 0xe5392e,
      grosor: 0.055,
      longitudPunta: 0.22,
      nombre: 'flecha_motor_drop_b06',
    });
    ctx.escena.add(flechaMotor.grupo);
    ctx.objetos.flechaMotor = flechaMotor;

    // Polvo suave al asentar el motor: tGlobal = 22.2 + 2.88 = 25.08 s.
    const polvoMotor = crearPolvoImpacto(
      { x: -0.75, y: 0.27, z: 0 },
      25.08,
      {
        cantidad: 7,
        duracion: 0.58,
        radioDispersion: 0.7,
        alturaMaxima: 0.12,
        radioEsfera: 0.13,
        perimetro: { ancho: 0.95, profundidad: 0.55 },
        semilla: 1914,
      }
    );
    ctx.escena.add(polvoMotor.grupo);
    ctx.objetos.polvoMotor = polvoMotor;
    ctx.registrarFX(polvoMotor);
  },

  actualizar(ctx, tLocal) {
    const {
      fabrica,
      ford,
      flechaMotor,
      patin,
      flujoCarril,
      tornillosEjeTrasero,
      tornillosMotor,
    } = ctx.objetos;

    const T_BAJADA_INI = 0.08 * 4.8; // 0.384 s
    const T_BAJADA_FIN = 0.60 * 4.8; // 2.88 s
    const T_GANCHO_SUBE_INI = 0.62 * 4.8; // 2.976 s
    const T_GANCHO_SUBE_FIN = 0.92 * 4.8; // 4.416 s

    // --- Entorno determinista ---
    ctx.configurarEntorno({
      preset: 'estudio_claro',
      fondoHex: 0xd8dfe6,
      mostrarCesped: false,
    });

    // --- Estado determinista compartido (frame aislado === render completo) ---
    fabrica.cambiarModoFiesta(false);
    fabrica.actualizar(ctx.tGlobal, 0.8); // vel lenta de estación E2
    ocultarPropsFiesta(ctx);
    ford.grupo.visible = true;
    ford.grupo.rotation.set(0, 0, 0);
    ford.configurarEstadoArmado(['chasis', 'ejeDelantero', 'ejeTrasero']);
    ocultarFantasmas(ford); // cero piezas fantasma azules en cualquier frame

    // --- Avance físico real sobre la banda: E2, x = -1.6 -> -1.2 ---
    const pAvance = progresoTramo(tLocal, 0, 4.8, easing.lineal);
    const xGrupo = mezclar(-1.6, -1.2, pAvance);
    ford.grupo.position.set(xGrupo, fabrica.alturaBanda, 0);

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

    // --- Cámara: PLANO DETALLE, tracking vertical suave + derivaSutil ---
    const pCam = progresoTramo(tLocal, 0, 4.8, easing.easeInOutCubic);
    ctx.camaraRig.posicion.set(
      mezclar(5.2, 4.6, pCam),
      mezclar(4.0, 3.6, pCam),
      mezclar(5.4, 4.8, pCam)
    );
    ctx.camaraRig.objetivo.set(
      mezclar(-1.4, -1.2, pCam),
      mezclar(1.05, 1.02, pCam),
      0
    );
    ctx.camaraRig.zoom = mezclar(1.72, 1.92, pCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 1.0);

    // --- Motor: bajada con grúa desde y=3.8 hasta la cuna (t=0.08–0.60) ---
    const motor = ford.partes.motor;
    const posFinal = ford.posicionesFinales.motor;
    const pBajada = progresoTramo(tLocal, T_BAJADA_INI, T_BAJADA_FIN, easing.easeOutCubic);
    const yMotor = mezclar(3.8, posFinal.y, pBajada);

    motor.visible = true;
    motor.position.set(posFinal.x, yMotor, posFinal.z);
    motor.rotation.set(0, 0, 0);
    motor.scale.set(1, 1, 1);

    // Gancho acompaña al motor y sube vacío en t=0.62–0.92.
    const xGancho = xGrupo + posFinal.x;
    const yGanchoEnganche = fabrica.alturaBanda + yMotor + 0.52;
    if (tLocal < T_GANCHO_SUBE_INI) {
      fabrica.fijarAlturaGancho(yGanchoEnganche, xGancho);
    } else {
      const pSubida = progresoTramo(tLocal, T_GANCHO_SUBE_INI, T_GANCHO_SUBE_FIN, easing.easeInOutCubic);
      const yGanchoSuelto = fabrica.alturaBanda + posFinal.y + 0.52;
      fabrica.fijarAlturaGancho(mezclar(yGanchoSuelto, 4.2, pSubida), xGancho);
    }

    // --- Guía propia: solo flecha roja; escala 0 y visible=false en t=0.60 (2.88 s) ---
    const guiaActiva = tLocal < T_BAJADA_FIN;
    const pFlechaIn = progresoTramo(tLocal, 0, 0.3, easing.easeOutCubic);
    flechaMotor.grupo.visible = guiaActiva;
    flechaMotor.actualizar(
      { x: xGancho, y: fabrica.alturaBanda + posFinal.y + 1.45, z: 0 },
      { x: xGancho, y: fabrica.alturaBanda + posFinal.y + 0.5, z: 0 },
      guiaActiva ? pFlechaIn : 0
    );

    // --- HUD titular ---
    ctx.hud.mostrarTitularPop('MOTOR DE 4 CILINDROS', 'negro', tLocal, 0.12);

    // --- Etiqueta 3D: 20 CABALLOS DE FUERZA (t=0.63–0.94) ---
    const tEtqIni = 0.63 * 4.8;
    const tEtqFin = 0.94 * 4.8;
    if (tLocal >= tEtqIni && tLocal <= tEtqFin) {
      const pEnt = progresoTramo(tLocal, tEtqIni, tEtqIni + 0.3, easing.easeOutCubic);
      const pSal = progresoTramo(tLocal, tEtqFin - 0.3, tEtqFin, easing.easeOutCubic);
      const op = mezclar(0, 1, pEnt) * mezclar(1, 0, pSal);
      ctx.hud.etiqueta3D(
        new THREE.Vector3(-1.2, 1.12, 0.35),
        '20 CABALLOS DE FUERZA',
        ctx.camara,
        { opacidad: op, desfaseX: -105, desfaseY: 118 }
      );
    }
  },
};
