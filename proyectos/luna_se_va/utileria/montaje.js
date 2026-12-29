// Une planos, cielo, cámara, rótulos, globos, subtítulos y marcas de rostro para la revisión.
import * as THREE from 'three';
import { componerEscena3D } from '@libreria/estudio3d/index.js';
import { ANCLAS } from './anclasPalabras.js';
import { palabras } from './tiempo.js';
import { crearRotulos } from './rotulos.js';
import { pintarCielo } from './planeta.js';

export function prepararBase(base) {
  base.renderizador.toneMapping = THREE.NoToneMapping; // blancos y colores planos, como un dibujo
  base.escena.traverse((o) => { if (o.isLight) { o.intensity = 0; o.castShadow = false; } });
}
let capa = null;
function marcarRostros(cam, id, planetas) {
  if (!capa) { capa = document.createElement('div'); capa.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:50'; document.getElementById('app').append(capa); }
  capa.dataset.vcPlano = id;
  capa.innerHTML = planetas.filter((p) => p.grupo.visible && p.grupo.parent?.visible !== false).map((p) => {
    const c = p.punto(0, 0.05), d = c.clone().sub(p.grupo.getWorldPosition(new THREE.Vector3())).normalize(); if (d.dot(cam.position.clone().sub(c).normalize()) < 0.2) return '';
    const z = -c.clone().applyMatrix4(cam.matrixWorldInverse).z; if (z < 0.3) return ''; const r = (p.radio * 0.52 / z) * 640 / Math.tan(cam.fov * Math.PI / 360); c.project(cam);
    return `<div data-vc-personaje="${p.tipo}" style="position:absolute;left:${((c.x * 0.5 + 0.5) * 720 - r).toFixed(1)}px;top:${((0.5 - c.y * 0.5) * 1280 - r).toFixed(1)}px;width:${(2 * r).toFixed(1)}px;height:${(2 * r).toFixed(1)}px"><div data-vc-rostro="${p.tipo}" style="position:absolute;inset:0;border-radius:50%"></div></div>`;
  }).join('');
}

/**
 * planos: [{ tipo:'PP', en:'palabra' | ['palabra', n] | segundo, antes, cielo, ver:['tierra', ...], montar(e, camara, t) }]
 * `ver` enciende solo esos nombres de lo que devuelve construir() (los demás se apagan). camara(pos, objetivo, fov, giro).
 * El fondo es el cielo compartido con brillo `cielo` (0.5 en el espacio, 0.24 de noche en el suelo).
 */
export function armarBeat({ id, planos, construir, rotulos = [], globos = [] }) {
  const { duracion } = ANCLAS[id], w = palabras(id);
  const lista = planos.map((p) => ({ ...p, t0: typeof p.en === 'number' ? p.en : w(...[].concat(p.en)) - (p.antes ?? 0.06) })); lista[0].t0 = 0;
  (window.__CORTES__ ||= []).push(...lista.map((p) => ({ beat: id, t: p.t0, tipo: p.tipo })));
  return componerEscena3D({
    id, duracion, atmosfera: null,
    construir: (ctx, { grupo }) => { const e = construir(grupo, ctx); for (const o of Object.values(e)) { const n = o?.grupo || o; if (n?.isObject3D && !n.parent) grupo.add(n); } return e; },
    actualizar(ctx, t, _p, estado) {
      const k = Math.max(0, lista.findLastIndex((x) => t + 1e-3 >= x.t0)), pl = lista[k], e = estado.elementos;
      if (pl.ver) for (const [n, o] of Object.entries(e)) { const nodo = o?.grupo || o; if (nodo?.isObject3D) nodo.visible = pl.ver.includes(n); }
      ctx.escena.background = pintarCielo(); ctx.escena.backgroundIntensity = pl.cielo ?? 0.5; ctx.escena.fog = null;
      const camara = (pos, obj, fov = 36, giro = 0) => { const c = ctx.camara; c.position.copy(pos); c.fov = fov; c.zoom = 1; c.near = 0.1; c.far = 120; c.up.set(Math.sin(giro), Math.cos(giro), 0); c.updateProjectionMatrix(); c.lookAt(obj); c.updateMatrixWorld(true); return c; };
      pl.montar(e, camara, t); estado.grupo.updateMatrixWorld(true);
      crearRotulos(document.getElementById('app')).pintar(t, ANCLAS[id].palabras, { id: `${id}_${k + 1}`, rotulos, globos }, e, ctx.camara);
      marcarRostros(ctx.camara, `${id}_${k + 1}`, Object.values(e).filter((o) => o?.cabeza));
    },
  });
}
