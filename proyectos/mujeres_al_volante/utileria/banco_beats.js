// Beat de relleno: enseña piezas quietas, una por segundo, mientras no exista la escena real de ese beat.
import * as THREE from 'three';
import { componerEscena3D } from '@libreria/estudio3d/index.js';
import { ANCLAS } from './anclasPalabras.js';
import { VISTAS } from './banco.js';
import { crearRotulos } from './rotulos.js';

/** nombres: vistas de `banco.js`; la primera ocupa el segundo 0 a 1, la segunda el 1 a 2, etc. */
export function beatBanco(id, nombres = []) {
  return componerEscena3D({
    id, duracion: ANCLAS[id].duracion, atmosfera: null, construir: (ctx, { grupo }) => ({ grupo, puesta: null, nombre: '' }),
    actualizar(ctx, t, p, estado) {
      const e = estado.elementos; const n = nombres[Math.min(nombres.length - 1, Math.floor(t + 1e-3))]; crearRotulos(ctx.contenedor).ocultar(); if (!n) return;
      if (n !== e.nombre) { e.puesta?.removeFromParent(); e.puesta = new THREE.Group(); e.grupo.add(e.puesta); e.nombre = n; e.ambiente = 0.16; VISTAS[n]({ g: e.puesta, ctx, cam: (pos, obj, fov = 34, giro = 0) => { e.camara = [pos, obj, fov, giro]; }, ambiente: (v) => { e.ambiente = v; } }); }
      ctx.escena.environmentIntensity = e.ambiente; const [pos, obj, fov, giro] = e.camara; const c = ctx.camara; c.position.set(...pos); c.fov = fov; c.near = 0.03; c.far = 60; c.up.set(Math.sin(giro), Math.cos(giro), 0); c.updateProjectionMatrix(); c.lookAt(...obj); c.updateMatrixWorld(true);
    },
  });
}
