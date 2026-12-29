// Une planos, actuación, cámara, rótulos, subtítulos y marcas de revisión.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { componerEscena3D } from '@libreria/estudio3d/index.js';
import { ANCLAS } from './anclasPalabras.js';
import { palabras, reloj } from './animar.js';
import { crearRotulos } from './rotulos.js';
import { pintarMarcas } from './marcas.js';

export const taller = { render: null, entorno: null };
export function prepararBase(base) {
  const r = base.renderizador; taller.render = r; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.localClippingEnabled = true;
  base.escena.traverse((o) => { if (o.isLight) { o.intensity = 0; o.castShadow = false; } });
  taller.entorno = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture; base.escena.environment = taller.entorno; base.escena.environmentIntensity = 0.38;
}

/**
 * planos: [{ tipo, en: 'palabra' | ['palabra', n], luz: 'atardecer', cuadros: [['a', 'qué se ve', segundo, 'palabra']], montar(e, camara, t) }]
 * Cada plano se monta completo (visibilidad, poses y cámara) para que cualquier fotograma se dibuje solo.
 * camara(pos, objetivo, fov, { alto, giro }): el objetivo queda en la línea `alto` (px desde arriba), por encima del subtítulo.
 */
export function armarBeat({ id, planos, construir, rotulos = [] }) {
  const { duracion } = ANCLAS[id]; const w = palabras(id); const seg = (en) => w(...[].concat(en));
  const lista = planos.map((p) => ({ ...p, t0: seg(p.en) - (p.antes ?? 0.05) })); lista[0].t0 = 0; const rots = rotulos.map((r) => ({ ...r, de: r.de === 0 ? 0 : seg(r.en), a: r.hasta ? seg(r.hasta) - 0.05 : r.a }));
  (window.__STYLEFRAMES__ ||= []).push(...planos.flatMap((p) => (p.cuadros || []).map(([letra, nombre, t, palabra]) => ({ beat: id, cuadro: `${id.slice(5)}${letra}`, nombre, t, palabra, tipo: p.tipo }))));
  return componerEscena3D({
    id, duracion, atmosfera: null, construir: (ctx, api) => ({ grupo: api.grupo, api }),
    actualizar(ctx, t, p, estado) {
      const k = Math.max(0, lista.findLastIndex((x) => t + 1e-3 >= x.t0)); const pl = lista[k]; const e = estado.elementos; window.__ALCANCE__ = [];
      if (!e.inicio) { const g = e.grupo; Object.assign(e, construir(ctx, e.api)); e.grupo = g; e.inicio = fotografiar(g, Object.values(e).flat()); } // se arma la primera vez que se ve
      if (e.planoPuesto !== k) { restaurar(e.inicio); e.planoPuesto = k; }
      reloj.t = t; const av = 1 + (pl.avance ?? 0.05) * Math.max(0, 1 - (t - pl.t0) / ((lista[k + 1]?.t0 ?? duracion) - pl.t0)) ** 1.4; // la cámara entra despacio y acaba en el encuadre aprobado
      if (e.luces) ctx.escena.environmentIntensity = e.luces.poner(pl.luz);
      const camara = (pos, obj, fov = 34, { alto = 560, giro = 0 } = {}) => { const c = ctx.camara; c.position.set(...pos.map((v, i) => obj[i] + (v - obj[i]) * av)); c.fov = fov; c.near = 0.03; c.far = 60; c.up.set(Math.sin(giro), Math.cos(giro), 0); c.setViewOffset(720, 1280, 0, 640 - alto, 720, 1280); c.updateProjectionMatrix(); c.lookAt(...obj); c.updateMatrixWorld(true); return c; };
      pl.montar(e, camara, t); ctx.camara.updateMatrixWorld(true);
      crearRotulos(ctx.contenedor).pintar(t, ANCLAS[id].palabras, { id: `${id}_${k + 1}`, rotulos: rots }); pintarMarcas(document.getElementById('app'), ctx.camara, `${id}_${k + 1}`, e.marcas);
    },
  });
}
/** Estado de partida de cada objeto: al cambiar de plano se vuelve a él, así ningún fotograma depende del anterior. */
function fotografiar(g, sueltos) { const l = []; for (const r of [g, ...sueltos.filter((o) => o?.isObject3D && !o.parent && o !== g)]) r.traverse((o) => { if (o !== g) l.push([o, o.parent, o.visible, o.position.clone(), o.quaternion.clone(), o.scale.clone()]); }); return l; }
function restaurar(l) { for (const [o, padre, v, p, q, s] of l) { if (o.parent !== padre) { if (padre) padre.add(o); else o.removeFromParent(); } o.visible = v; o.position.copy(p); o.quaternion.copy(q); o.scale.copy(s); } }
/** Enseña solo lo nombrado de una lista de grupos. */
export const solo = (e, ...ver) => { for (const k of e.partes) e[k].visible !== undefined ? (e[k].visible = ver.includes(k)) : (e[k].grupo.visible = ver.includes(k)); };
