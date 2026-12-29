// Lo que comparten los beats 11 a 13 y 15: la agenda de la madre, la pantalla de llamada terminada, cámara de frente al cristal y celular que cambia de sitio.
import * as THREE from 'three';
import { V3, aV3, mez, lienzo } from './malla.js';
import { crearCelular } from './entrada.js';
import { pantallaContactos } from './contactos.js';
import { sostener } from './telefono.js';
import { enPantalla } from './pulgar.js';

export const NOMBRES = ['FARMACIA', 'VECINA', 'HIJO', 'SU PAREJA', 'SU HERMANO', 'DOCTORA', 'MERCADO']; export const FILA_HIJO = 2; export const FILA_PAREJA = 3; export const FILA_HERMANO = 4;
/** Celular con la lista de contactos: `.lista.poner({ baja, marca, toca, entra, ondas })`. */
export function agenda(e) { if (e.agenda) return e.agenda; const lista = pantallaContactos(NOMBRES.map((n) => (n === 'HIJO' ? [n, e.foto] : [n])), e.foto); const cel = e.extra(crearCelular(lista)); e.agenda = { lista, cel }; return e.agenda; }
/** Celular con la llamada ya cortada: la foto se apaga y no queda botón. */
export function terminada(e) {
  if (e.terminada) return e.terminada; const t = lienzo(512, 1040, (c, W, H) => { const f = c.createLinearGradient(0, 0, 0, H); f.addColorStop(0, '#39434d'); f.addColorStop(1, '#171c22'); c.fillStyle = f; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '800 150px SoraVideo, sans-serif'; c.fillText('HIJO', W / 2, 160); c.save(); c.globalAlpha = 0.45; c.beginPath(); c.arc(W / 2, 470, 190, 0, 7); c.clip(); c.drawImage(e.foto, W / 2 - 200, 270, 400, 400); c.restore(); c.strokeStyle = '#8d98a3'; c.lineWidth = 12; c.beginPath(); c.arc(W / 2, 470, 192, 0, 7); c.stroke(); c.font = '800 76px SoraVideo, sans-serif'; c.fillText('LLAMADA', W / 2, 740); c.fillText('CORTADA', W / 2, 820); });
  e.terminada = e.extra(crearCelular(t)); return e.terminada;
}
/** Cámara de frente a la pantalla: el punto (u, v) del cristal queda en la altura `y` del cuadro (px) y a `d` metros. */
export function deFrente(cel, { u = 0, v = 0, d = 0.9, y = 640, fov = 34 } = {}) { const p = enPantalla(cel, u, v); const n = V3(0, 0, 1).transformDirection(cel.matrixWorld); const a = V3(0, 1, 0).transformDirection(cel.matrixWorld); const m = p.addScaledVector(a, ((y - 640) / 1280) * 2 * d * Math.tan((fov * Math.PI) / 360)); return [m.clone().addScaledVector(n, d).toArray(), m.toArray(), fov]; }
/** El celular va de A a B sin soltarse de la mano. A y B: opciones de `sostener`. */
export function trasladar(p, s, cel, A, B, k, arco = [0, 0, 0]) { const m = (x, y) => aV3(x).lerp(aV3(y), k).toArray(); const h = 4 * k * (1 - k); return sostener(p, s, cel, { ...(k < 0.5 ? A : B), centro: aV3(A.centro).lerp(aV3(B.centro), k).addScaledVector(V3(...arco), h), mira: m(A.mira, B.mira), arriba: m(A.arriba, B.arriba), codo: m(A.codo, B.codo), angulo: mez(A.angulo ?? 1, B.angulo ?? 1, k), baja: mez(A.baja ?? 0, B.baja ?? 0, k), q: m(A.q ?? [0.004, -0.040, 0.092], B.q ?? [0.004, -0.040, 0.092]) }); }
/** El pulgar no llegaba al botón ni a las filas con el agarre normal (medido): la mano se mete más detrás del celular. */
export const AGARRE_BOTON = { baja: 0.10, q: [0.020, -0.052, 0.058] }; export const AGARRE_LISTA = { baja: 0, q: [0.010, -0.052, 0.068] }; export const AGARRE_MEDIO = { baja: 0.035, q: [0.010, -0.052, 0.060] };
/** Cuadro partido de día, igual que en 09 y 10, y el cuarto gris con el suéter puesto. Aquí para no depender de otro beat. */
export const LADO = [-0.62, -1.9]; export const CAM_PARTIDA = [[-0.03, 2.0, 4.1], [-0.03, 1.70, -1.9], 34];
export const cuartoRojo = (e, sueter = {}) => { e.lado('gris'); e.sueter.poner({ torso: 1, mangas: [1, 1], ...sueter }); e.hilo.visible = e.mesa.visible = e.monitor.visible = false; e.lGris.pantalla.intensity = 0; };
void THREE;
