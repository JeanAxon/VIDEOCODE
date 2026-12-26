// Lámina de control, solo cabezas: la guía del dueño está para comparar al lado del dibujo; nunca entra en el video.
import { DEFS_ESCENA } from '@libreria/personajes2d/index.js';
import { jugador } from './jugador.js';
import { DEFS, busto } from './planos.js';
const q = Object.fromEntries(['marcado', 'sobrio'].map((v) => [v, jugador('portugal', v, false)])), GUIA = '/Referencias/cristiano_rostro/00_dibujo_del_dueno.png';
const marco = (t, dentro) => `<figure><div class="m">${dentro}</div><figcaption>${t}</figcaption></figure>`;
const cara = (t, v, gesto, guinada = 0) => marco(t, `<svg viewBox="0 0 452 544">${DEFS_ESCENA}${DEFS}${busto(q[v], gesto, { x: 226, y: 272, e: 1.5 / 0.6, guinada })}</svg>`);
const guia = (t, esc, w, h) => marco(t, `<img src="${GUIA}" style="width:${452 * esc}px;left:${w / 2 - 212 * esc}px;top:${h * 0.48 - 160 * esc}px">`);
document.body.innerHTML = `<div class="f">${guia('Guía del dueño', 1.9, 565, 680)}${cara('A · grito', 'marcado', { boca: 'grito' })}${cara('B · grito', 'sobrio', { boca: 'grito' })}${cara('A · seguro', 'marcado', { boca: 'seguro' })}</div>
<div class="f">${cara('A · tres cuartos', 'marcado', { boca: 'grito', gira: -32 })}${cara('B · tres cuartos', 'sobrio', { boca: 'seguro', gira: 32 })}${cara('A · espaldas', 'marcado', {}, 180)}${cara('B · seguro', 'sobrio', { boca: 'seguro' })}</div>
<div class="f p">${guia('Tamaño celular', 0.92, 276, 340)}${cara('A', 'marcado', { boca: 'grito' })}${cara('B', 'sobrio', { boca: 'grito' })}${cara('A', 'marcado', { boca: 'seguro' })}${cara('B', 'sobrio', { boca: 'seguro' })}${cara('A · girado 14°', 'marcado', { boca: 'seguro', gira: 14 })}${cara('B · serio', 'sobrio', {})}</div>`;
await Promise.all([...document.images].map((i) => i.decode()));
window.__LISTA__ = true;
