import * as THREE from 'three';
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { crearEntornoOficina } from '../utileria/oficina.js';
import { crearEscritorioElegante } from '../utileria/escritorio.js';
import { crearPolvoImpacto } from '@libreria/fx.js';

// Estados de cámara compartidos para transiciones limpias
export const CAM_BASE = {
  posicion: new THREE.Vector3(8.4, 6.4, 8.8),
  objetivo: new THREE.Vector3(0, 1.35, 0),
  zoom: 1.12,
};

export const CAM_BEAT01_FIN = {
  posicion: new THREE.Vector3(7.6, 5.9, 8.3),
  objetivo: new THREE.Vector3(0, 1.3, 0),
  zoom: 1.18,
};

function guardarYBase(obj) {
  if (!obj) return 0;
  if (Array.isArray(obj)) {
    return obj.map((item) => (item?.position ? item.position.y : 0));
  }
  return obj.position ? obj.position.y : 0;
}

export function restaurarEscritorioReposo(ctx) {
  const { escritorio, yBase } = ctx.objetos;
  if (!escritorio || !yBase) return;

  const aplicarY = (obj, base) => {
    if (!obj) return;
    if (Array.isArray(obj)) {
      obj.forEach((item, idx) => {
        if (!item) return;
        item.visible = true;
        item.position.y = Array.isArray(base) ? base[idx] : 0;
        item.scale.set(1, 1, 1);
      });
    } else {
      obj.visible = true;
      obj.position.y = typeof base === 'number' ? base : 0;
      obj.scale.set(1, 1, 1);
    }
  };

  aplicarY(escritorio.partes.patas, yBase.patas);
  aplicarY(escritorio.partes.escuadras, yBase.escuadras);
  aplicarY(escritorio.partes.tablero, yBase.tablero);
}

export const beat01 = {
  id: 'beat_01',
  duracion: 4.0,

  preparar(ctx) {
    // 1. Diorama de oficina en L
    const oficina = crearEntornoOficina({ semilla: 404 });
    ctx.escena.add(oficina.grupo);
    ctx.objetos.oficina = oficina;

    // 2. Escritorio elegante (nogal oscuro + capa pintada revelable)
    const escritorio = crearEscritorioElegante({
      largo: 3.2,
      ancho: 1.6,
      alto: 1.35,
    });
    ctx.escena.add(escritorio.grupo);
    ctx.objetos.escritorio = escritorio;

    // Guardar alturas base de cada parte para animaciones deterministas
    ctx.objetos.yBase = {
      patas: guardarYBase(escritorio.partes.patas),
      escuadras: guardarYBase(escritorio.partes.escuadras),
      tablero: guardarYBase(escritorio.partes.tablero),
    };

    // 3. Polvo de impacto al caer patas (t=0.95s) y tablero (t=2.10s)
    const polvoPatas = crearPolvoImpacto({ x: 0, y: 0.02, z: 0 }, 0.95, {
      cantidad: 8,
      duracion: 0.58,
      radioDispersion: 0.55,
      alturaMaxima: 0.16,
      radioEsfera: 0.14,
      perimetro: { ancho: 2.95, profundidad: 1.45 },
      color: 0xf1ece3,
      semilla: 707,
    });
    ctx.escena.add(polvoPatas.grupo);
    ctx.registrarFX(polvoPatas);

    const polvoTablero = crearPolvoImpacto({ x: 0, y: 0.02, z: 0 }, 2.1, {
      cantidad: 10,
      duracion: 0.62,
      radioDispersion: 0.72,
      alturaMaxima: 0.18,
      radioEsfera: 0.16,
      perimetro: { ancho: 3.15, profundidad: 1.55 },
      color: 0xf5f1e8,
      semilla: 708,
    });
    ctx.escena.add(polvoTablero.grupo);
    ctx.registrarFX(polvoTablero);
  },

  actualizar(ctx, tLocal) {
    ctx.configurarEntorno({ preset: 'estudio_claro', mostrarCesped: false });
    const { oficina, escritorio, yBase, tornillos, rodillo, bolaDisco, personaje } = ctx.objetos;

    oficina.cambiarModoFiesta(false);
    escritorio.actualizarPintado(0);

    // Ocultar props de beats posteriores
    if (tornillos) tornillos.forEach((t) => (t.visible = false));
    if (rodillo) rodillo.grupo.visible = false;
    if (bolaDisco) bolaDisco.grupo.visible = false;
    if (personaje) personaje.grupo.visible = false;

    // 1. Caída de patas metálicas y escuadras (0.20 s -> 1.00 s)
    const fPatas = progresoTramo(tLocal, 0.2, 1.0, easing.easeOutBack);
    const mostrarPatas = tLocal >= 0.18;
    const aplicarCaida = (obj, base, factor, visible, alturaCaida) => {
      if (!obj) return;
      if (Array.isArray(obj)) {
        obj.forEach((item, idx) => {
          if (!item) return;
          const y0 = Array.isArray(base) ? base[idx] : 0;
          item.visible = visible;
          item.position.y = mezclar(y0 + alturaCaida, y0, factor);
          item.scale.set(1, 1, 1);
        });
      } else {
        const y0 = typeof base === 'number' ? base : 0;
        obj.visible = visible;
        obj.position.y = mezclar(y0 + alturaCaida, y0, factor);
        obj.scale.set(1, 1, 1);
      }
    };

    aplicarCaida(escritorio.partes.patas, yBase.patas, fPatas, mostrarPatas, 3.2);
    aplicarCaida(escritorio.partes.escuadras, yBase.escuadras, fPatas, mostrarPatas, 3.2);

    // 2. Caída del tablero de madera nogal (1.25 s -> 2.15 s)
    const fTablero = progresoTramo(tLocal, 1.25, 2.15, easing.easeOutBack);
    const mostrarTablero = tLocal >= 1.22;
    aplicarCaida(escritorio.partes.tablero, yBase.tablero, fTablero, mostrarTablero, 3.6);

    // 3. Cámara con acercamiento suave y deriva determinista
    const fCam = progresoTramo(tLocal, 0.0, 4.0, easing.easeInOutCubic);
    ctx.camaraRig.interpolar(CAM_BASE, CAM_BEAT01_FIN, fCam);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.55);
    ctx.camaraRig.aplicar();

    // 4. Titular negro superior
    ctx.hud.mostrarTitularPop('UN ESCRITORIO ELEGANTE', 'negro', tLocal, 0.14);
  },
};
