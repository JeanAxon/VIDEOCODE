import * as THREE from 'three';
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { crearTornillo } from '@libreria/tornillo.js';
import { CAM_BEAT01_FIN, restaurarEscritorioReposo } from './beat_01.js';

function extraerDatosTornillo(entrada) {
  if (!entrada) {
    return { pos: new THREE.Vector3(0, 1.2, 0), dir: new THREE.Vector3(0, -1, 0) };
  }
  if (entrada.isVector3) {
    return { pos: entrada.clone(), dir: new THREE.Vector3(0, -1, 0) };
  }
  const p = entrada.posicion || entrada.pos || entrada.position || entrada;
  const pos = new THREE.Vector3(p.x ?? 0, p.y ?? 1.2, p.z ?? 0);
  const d = entrada.normal || entrada.direccion || entrada.dir || null;
  const dir = d
    ? new THREE.Vector3(d.x ?? 0, d.y ?? -1, d.z ?? 0).normalize()
    : new THREE.Vector3(0, -1, 0);
  return { pos, dir };
}

export function colocarTornillosFinales(ctx) {
  const { tornillos, datosTornillos } = ctx.objetos;
  if (!tornillos || !datosTornillos) return;
  tornillos.forEach((tornillo, i) => {
    const { pos } = datosTornillos[i];
    tornillo.visible = true;
    tornillo.position.copy(pos);
    tornillo.rotation.set(Math.PI, 0, 0);
    tornillo.scale.set(1, 1, 1);
  });
}

export const beat02 = {
  id: 'beat_02',
  duracion: 4.0,

  preparar(ctx) {
    const { escritorio } = ctx.objetos;
    const listaCruda = escritorio?.partes?.posicionesTornillos || [];

    // Tomamos los 4 tornillos de la escuadra frontal derecha (x > 0, z > 0) o los primeros 4
    const todos = listaCruda.map(extraerDatosTornillo);
    const frenteDerecha = todos.filter((d) => d.pos.x >= 0 && d.pos.z >= 0);
    const seleccionados = (frenteDerecha.length >= 4 ? frenteDerecha : todos).slice(0, 4);

    // Fallback si hubiera menos de 4 posiciones declaradas
    while (seleccionados.length < 4) {
      const idx = seleccionados.length;
      seleccionados.push({
        pos: new THREE.Vector3(1.18 + (idx % 2) * 0.16, 1.18, 0.56 + Math.floor(idx / 2) * 0.16),
        dir: new THREE.Vector3(0, -1, 0),
      });
    }

    const centro = new THREE.Vector3();
    seleccionados.forEach((d) => centro.add(d.pos));
    centro.multiplyScalar(1 / seleccionados.length);

    const tornillos = seleccionados.map((_, i) => {
      const malla = crearTornillo({
        escala: 0.42,
        color: 0xd0d8e0,
        nombre: `tornillo_escuadra_${i + 1}`,
        conAristas: true,
      });
      malla.visible = false;
      escritorio.grupo.add(malla);
      return malla;
    });

    ctx.objetos.tornillos = tornillos;
    ctx.objetos.datosTornillos = seleccionados;
    ctx.objetos.centroEscuadra = centro;
  },

  actualizar(ctx, tLocal) {
    ctx.configurarEntorno({ preset: 'estudio_claro', mostrarCesped: false });
    const { oficina, escritorio, tornillos, datosTornillos, centroEscuadra, rodillo, bolaDisco, personaje } =
      ctx.objetos;

    oficina.cambiarModoFiesta(false);
    restaurarEscritorioReposo(ctx);
    escritorio.actualizarPintado(0);

    if (rodillo) rodillo.grupo.visible = false;
    if (bolaDisco) bolaDisco.grupo.visible = false;
    if (personaje) personaje.grupo.visible = false;

    // 1. Zoom suave hacia la escuadra frontal derecha desde un ángulo bajo para ver los 4 tornillos
    const camDetalleInicio = {
      posicion: new THREE.Vector3(centroEscuadra.x + 5.2, 0.95, centroEscuadra.z + 5.8),
      objetivo: new THREE.Vector3(centroEscuadra.x - 0.12, centroEscuadra.y + 0.12, centroEscuadra.z - 0.08),
      zoom: 2.25,
    };
    const camDetalleFin = {
      posicion: new THREE.Vector3(centroEscuadra.x + 4.4, 0.85, centroEscuadra.z + 6.2),
      objetivo: new THREE.Vector3(centroEscuadra.x - 0.15, centroEscuadra.y + 0.15, centroEscuadra.z - 0.08),
      zoom: 2.45,
    };

    if (tLocal < 1.05) {
      const fZoom = progresoTramo(tLocal, 0.0, 1.05, easing.easeInOutCubic);
      ctx.camaraRig.interpolar(CAM_BEAT01_FIN, camDetalleInicio, fZoom);
    } else {
      const fPaneo = progresoTramo(tLocal, 1.05, 4.0, easing.easeInOutCubic);
      ctx.camaraRig.interpolar(camDetalleInicio, camDetalleFin, fPaneo);
    }
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.25);
    ctx.camaraRig.aplicar();

    // 2. Entrada escalonada de los 4 tornillos girando y ajustándose en la escuadra
    tornillos.forEach((tornillo, i) => {
      const inicio = 0.45 + i * 0.34;
      const fin = inicio + 0.85;
      const f = progresoTramo(tLocal, inicio, fin, easing.easeOutCubic);
      const { pos } = datosTornillos[i];

      if (tLocal < inicio - 0.02) {
        tornillo.visible = false;
        return;
      }

      tornillo.visible = true;
      // Entran desde abajo girando sobre Y hacia la escuadra (cabeza hacia abajo para atornillar hacia arriba)
      const desplazamiento = mezclar(-0.65, 0, f);
      tornillo.position.set(pos.x, pos.y + desplazamiento, pos.z);
      tornillo.rotation.set(Math.PI, (1 - f) * Math.PI * 6, 0);

      const fEsc = progresoTramo(tLocal, inicio, inicio + 0.16, easing.easeOutBack);
      const s = Math.max(0.01, fEsc);
      tornillo.scale.set(s, s, s);
    });

    // 3. Etiqueta 3D blanca "NOGAL OSCURO" señalando el canto/superficie del tablero
    const opEtiqueta = progresoTramo(tLocal, 1.65, 2.0, easing.easeOutCubic);
    if (opEtiqueta > 0.01) {
      const anclajeTablero = new THREE.Vector3(
        centroEscuadra.x - 0.35,
        escritorio.alturaSuperficie - 0.03,
        centroEscuadra.z + 0.05
      );
      ctx.hud.etiqueta3D(anclajeTablero, 'NOGAL OSCURO', ctx.camara, {
        desfaseX: -135,
        desfaseY: -120,
        opacidad: opEtiqueta,
      });
    }

    // 4. Titular negro breve
    ctx.hud.mostrarTitularPop('ENSAMBLAJE PERFECTO', 'negro', tLocal, 0.14);
  },
};
