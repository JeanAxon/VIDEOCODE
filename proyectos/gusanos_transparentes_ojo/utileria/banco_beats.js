// Beat de relleno: enseña vistas del banco de piezas quietas (una por segundo) mientras no existan los beats animados.
import * as THREE from 'three';
import { componerEscena3D } from '@libreria/estudio3d/index.js';
import { ANCLAS } from './anclasPalabras.js';
import { VISTAS } from './banco.js';
import { crearRotulos } from './rotulos.js';

export function beatBanco(id, nombres = []) {
  return componerEscena3D({
    id,
    duracion: ANCLAS[id].duracion,
    atmosfera: null,
    construir: (ctx, { grupo }) => ({ grupo, puesta: null, nombre: '', ambiente: 0.34, camara: [[0, 0, 4], [0, 0, 0], 34, 0] }),
    actualizar(ctx, t, p, estado) {
      const e = estado.elementos;
      const n = nombres[Math.min(nombres.length - 1, Math.floor(t + 1e-3))];
      crearRotulos(ctx.contenedor).ocultar();
      if (!n || !VISTAS[n]) return;
      if (n !== e.nombre) {
        e.puesta?.removeFromParent();
        e.puesta = new THREE.Group();
        e.grupo.add(e.puesta);
        e.nombre = n;
        e.ambiente = 0.34;
        VISTAS[n]({
          g: e.puesta,
          ctx,
          cam: (pos, obj, fov = 34, giro = 0) => { e.camara = [pos, obj, fov, giro]; },
          ambiente: (v) => { e.ambiente = v; },
        });
      }
      ctx.escena.environmentIntensity = e.ambiente;
      const [pos, obj, fov, giro] = e.camara;
      const c = ctx.camara;
      c.position.set(...pos);
      c.fov = fov;
      c.near = 0.02;
      c.far = 80;
      c.up.set(Math.sin(giro), Math.cos(giro), 0);
      c.updateProjectionMatrix();
      c.lookAt(...obj);
      c.updateMatrixWorld(true);
    },
  });
}
