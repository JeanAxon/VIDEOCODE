// Une planos, cámara, rótulos, subtítulos y marcas de revisión de cada beat.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { componerEscena3D } from '@libreria/estudio3d/index.js';
import { ANCLAS } from './anclasPalabras.js';
import { palabras } from './animar.js';
import { crearRotulos } from './rotulos.js';
import { pintarMarcas } from './base3d.js';

export function prepararBase(base) {
  const r = base.renderizador; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.0; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  base.escena.traverse((o) => { if (o.isLight) { o.intensity = 0; o.castShadow = false; } });
  base.escena.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture; base.escena.environmentIntensity = 0.3;
}

/**
 * planos: [{ tipo: 'PP', en: 'palabra' | ['palabra', n], antes, ambiente, fondo, montar(e, camara, t) }]
 * camara(pos, objetivo, fov, { giro, sube }): `sube` corre el encuadre hacia arriba en píxeles sin inclinar la cámara (así los pies quedan sobre el subtítulo).
 * rotulos: [{ texto, de, a, y, px, color, fondo }]
 */
export function armarBeat({ id, planos, construir, ambiente = 0.3, rotulos = [] }) {
  const { duracion } = ANCLAS[id]; const w = palabras(id);
  const lista = planos.map((p) => ({ ...p, t0: w(...[].concat(p.en)) - (p.antes ?? 0.06) })); lista[0].t0 = 0;
  return componerEscena3D({
    id, duracion, atmosfera: null, construir: () => null,
    actualizar(ctx, t, p, estado) {
      const k = Math.max(0, lista.findLastIndex((x) => t + 1e-3 >= x.t0)); const pl = lista[k]; const e = (estado.elementos ||= construir(ctx, estado)); // se construye al verse
      ctx.escena.environmentIntensity = pl.ambiente ?? ambiente; ctx.escena.background = new THREE.Color(pl.fondo || '#20303a'); ctx.escena.fog = null;
      const camara = (pos, obj, fov = 34, { giro = 0, sube = 0 } = {}) => {
        const c = ctx.camara; c.position.set(...pos); c.fov = fov; c.aspect = 720 / 1280; c.near = 0.05; c.far = 140; c.up.set(Math.sin(giro), Math.cos(giro), 0);
        if (sube) c.setViewOffset(720, 1280, 0, sube, 720, 1280); else c.clearViewOffset(); c.updateProjectionMatrix(); c.lookAt(...obj); c.updateMatrixWorld(true); return c;
      };
      pl.montar(e, camara, t); ctx.camara.updateMatrixWorld(true);
      crearRotulos(ctx.contenedor).pintar(t, ANCLAS[id].palabras, { id: `${id}_${k + 1}`, rotulos });
      pintarMarcas(document.getElementById('app'), ctx.camara, `${id}_${k + 1}`, e?.marcas);
    },
  });
}
