// Une planos, actuación, cámara, rótulos, subtítulos y marcas de revisión.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { componerEscena3D } from '@libreria/estudio3d/index.js';
import { ANCLAS } from './anclasPalabras.js';
import { palabras } from './animar.js';
import { crearRotulos } from './rotulos.js';
import { pintarMarcas } from './marcas.js';

const SIN_VOZ = [];
export let renderizador = null;
export function prepararBase(base) {
  renderizador = base.renderizador; base.renderizador.toneMapping = THREE.ACESFilmicToneMapping; base.renderizador.toneMappingExposure = 0.80;
  base.escena.traverse((o) => { if (o.isLight) { o.intensity = 0; o.castShadow = false; } });
  base.escena.environment = new THREE.PMREMGenerator(base.renderizador).fromScene(new RoomEnvironment(), 0.04).texture; base.escena.environmentIntensity = 0.14;
}

/**
 * planos: [{ tipo: 'PP', en: 'palabra' | ['palabra', n], antes, cuadros: [['01a', 'nombre', segundo]], ambiente, montar(e, camara, t) }]
 * `montar` recibe el segundo del beat, así que cualquier fotograma se dibuja solo. camara(pos, objetivo, fov, giro).
 * rebobina: [desde, hasta] pinta la señal de «hacia atrás» en ese tramo.
 * rotulos: [{ texto, de, a, y, px, color }] · etiquetas: igual, con x, y o `en` (punto del mundo). cuenta: (t) => puntos encendidos.
 */
export function armarBeat({ id, planos, construir, ambiente = 0.3, rotulos = [], cuenta = null, foto = 0, rebobina = null }) {
  // `foto`: segundos de un cuadro de prueba sin voz ni subtítulos (sus planos usan en: 0)
  const duracion = foto || ANCLAS[id].duracion; const w = foto ? (s) => Number(s) : palabras(id);
  const lista = planos.map((p) => ({ ...p, t0: w(...[].concat(p.en)) - (p.antes ?? 0.06) })); lista[0].t0 = 0;
    (window.__CORTES__ ||= []).push(...lista.map((p) => ({ beat: id, t: p.t0, tipo: p.tipo })));
  return componerEscena3D({
    id, duracion, atmosfera: null, construir,
    actualizar(ctx, t, p, estado) {
      const k = Math.max(0, lista.findLastIndex((x) => t + 1e-3 >= x.t0)); const pl = lista[k]; const e = estado.elementos;
      ctx.escena.environmentIntensity = typeof pl.ambiente === 'function' ? pl.ambiente(t) : pl.ambiente ?? ambiente;
      const camara = (pos, obj, fov = 34, giro = 0) => { const c = ctx.camara; c.position.set(...pos); c.fov = fov; c.near = 0.03; c.far = 60; c.up.set(Math.sin(giro), Math.cos(giro), 0); c.updateProjectionMatrix(); c.lookAt(...obj); c.updateMatrixWorld(true); return c; };
      pl.montar(e, camara, t); ctx.camara.updateMatrixWorld(true);
      crearRotulos(ctx.contenedor).pintar(t, foto ? SIN_VOZ : ANCLAS[id].palabras, { id: `${id}_${k + 1}`, rotulos, rebobina, cuenta: cuenta ? cuenta(t) : 0 }, ctx.camara);
      pintarMarcas(document.getElementById('app'), ctx.camara, `${id}_${k + 1}`, e?.marcas);
    },
  });
}
