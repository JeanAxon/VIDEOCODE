// Montaje: mundo compartido (casa, mesita, lámpara, luces), subtítulos, rótulo y molde de cada parte. Uso en FICHA_ESCENAS.md.
import * as THREE from 'three';
import { crearSubtitulosLab } from '@libreria/laboratorio2d/subtitulos.js';
import { palabras } from '@libreria/piezas3d/index.js';
import { ANCLAS } from './anclasPalabras.js';
import { crearLuz } from './luz.js';
import { PALETA, lienzo, azar } from './materiales.js';
import { crearCasa, SITIOS } from './casa.js';
import { crearMesita, crearLampara, crearPuf, MESA_ALTO } from './mesita.js';

let M = null;
export function preparar(base, contenedor) {
  base.configurarEntorno({ mostrarCesped: false, fondoHex: 0x3a5688 }); const { escena, camara } = base; camara.near = 0.02; camara.far = 80; camara.updateProjectionMatrix();
  M = { base, escena, camara, contenedor, luz: crearLuz(base), rotulo: crearRotulo(contenedor), grupos: new Map(), casa: null };
  escena.background = lienzo(720, 1280, (c, W, H) => { const d = c.createLinearGradient(0, 0, 0, H * 0.62); d.addColorStop(0, '#1E3563'); d.addColorStop(1, '#5674AB'); c.fillStyle = d; c.fillRect(0, 0, W, H); for (let i = 0; i < 60; i += 1) { c.fillStyle = `rgba(255,244,214,${0.35 + 0.5 * azar(i)})`; c.beginPath(); c.arc(W * azar(i + 5), H * 0.5 * azar(i + 90), 0.9 + 1.5 * azar(i + 40), 0, 7); c.fill(); } }); return M;
}
/** Cámara sin adornos: posición, a dónde mira y campo de visión. */
export function camaraEn(camara, pos, mira, fov = 37) { if (camara.fov !== fov) { camara.fov = fov; } camara.up.set(0, 1, 0); camara.position.set(...(pos.isVector3 ? pos.toArray() : pos)); camara.lookAt(...(mira.isVector3 ? mira.toArray() : mira)); camara.updateProjectionMatrix(); camara.updateMatrixWorld(true); }
/** Casa con mesita, lámpara y puf en su sitio. Se construye una vez, la primera que se pide. */
export function pedirCasa(m = M) {
  if (m.casa) return m.casa; const casa = crearCasa(); const mesita = crearMesita(); mesita.position.set(...SITIOS.mesita); const lampara = crearLampara(); lampara.position.set(SITIOS.mesita[0] + 0.11, MESA_ALTO, SITIOS.mesita[2] - 0.05); const puf = crearPuf(); puf.position.set(...SITIOS.puf); casa.add(mesita, lampara, puf); Object.assign(casa, { mesita, lampara, puf }); m.escena.add(casa); m.casa = casa; return casa;
}
function reposo(m) {
  const c = m.casa; if (c) { c.visible = true; c.lampara.encender(1); c.medidor.poner(0); for (const q of Object.values(c.cuartos)) q.luz(0.45); for (const e of Object.values(c.enchufes)) e.aflojar(0).quemar(0); c.mesita.visible = c.puf.visible = c.lampara.visible = true; } m.rotulo.poner('', 0);
}
/** Rótulo 2D arriba: poner(texto, k, { color: 'tinta' | 'centavos' | 'gasto' }). k 0..1 entra. Acepta <br>. */
function crearRotulo(contenedor) {
  const d = document.createElement('div'); d.style.cssText = `position:absolute;left:50%;top:92px;padding:18px 34px;border-radius:22px;background:${PALETA.papel};font:800 58px/1.08 'Bricolage Grotesque','Montserrat',sans-serif;text-align:center;white-space:nowrap;z-index:20;visibility:hidden;box-shadow:0 8px 26px rgba(20,22,40,.28)`; contenedor.appendChild(d); let ult = '';
  const tonos = { tinta: PALETA.tinta, centavos: '#23795A', gasto: '#C93F25' };
  return { nodo: d, poner(texto, k = 1, { color = 'tinta' } = {}) { const ver = k > 0.01 && texto; d.style.visibility = ver ? 'visible' : 'hidden'; if (!ver) return; if (ult !== texto) { ult = texto; d.innerHTML = texto; } d.style.color = tonos[color] || color; /* siempre opaco: baja desde el borde de arriba, y así se lee en cualquier fondo */ d.style.transform = `translateX(-50%) translateY(${((1 - k) * -270).toFixed(2)}px) scale(${(0.92 + 0.08 * k).toFixed(4)})`; } };
}
/**
 * Molde de una parte. construir(m) corre una vez y devuelve la función de cada fotograma:
 *   export default parte('beat_04', (m) => { const tv = ...; m.grupo.add(tv); return (t, w) => {...}; });
 * m: { grupo, casa, luz, camara, rotulo, SITIOS, mirar(pos, mira, fov) } · w('palabra', n = 0) = segundo en que se dice.
 */
export function parte(id, construir, { enfasis = [] } = {}) {
  let cada = null; let subs = null; let m = null; let capa = null; let w = null;
  return {
    id, duracion: ANCLAS[id].duracion, preparacionPerezosa: true,
    preparar() { const g = new THREE.Group(); g.name = id; M.escena.add(g); M.grupos.set(id, { g }); capa = document.createElement('div'); capa.style.cssText = 'position:absolute;inset:0;z-index:18;pointer-events:none'; M.contenedor.appendChild(capa); M.grupos.get(id).capa = capa; m = { ...M, casa: pedirCasa(), grupo: g, SITIOS, mirar: (p, q, f) => camaraEn(M.camara, p, q, f) }; w = palabras(ANCLAS, id); cada = construir(m); subs = crearSubtitulosLab(capa, ANCLAS[id], { enfasis }); },
    actualizar(ctx, t) { for (const [k, x] of M.grupos) { x.g.visible = k === id; x.capa.style.display = k === id ? '' : 'none'; } reposo(M); cada(t, w); subs.poner(t); },
  };
}
