// La actuación 3D fuera de Flash (libreria/actuacion3d) posa un plano de verdad, sin navegador. El módulo se copia de los archivos de Flash:
// si allí se usa una variable que solo existe en un video de Flash, aquí se nota (pasó con MITAD, de la pantalla partida).
import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import * as THREE from 'three';

const RAIZ = new URL('../', import.meta.url).href;
registerHooks({ resolve: (s, c, sigue) => sigue(s.startsWith('@libreria/') ? `${RAIZ}libreria/${s.slice(10)}` : s.startsWith('@motor/') ? `${RAIZ}motor/${s.slice(7)}` : s, c) });
const datos = (w, h) => ({ data: new Uint8ClampedArray(4 * w * h), width: w, height: h });
const pincel = new Proxy({}, { get: (_, k) => (k === 'createImageData' ? datos : k === 'getImageData' ? (_x, _y, w, h) => datos(w, h) : /Gradient/.test(String(k)) ? () => ({ addColorStop() {} }) : k === 'measureText' ? () => ({ width: 10 }) : () => {}), set: () => true });
globalThis.document = { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => pincel }) };
globalThis.fetch = async () => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(8), blob: async () => new Blob([]) }); // la letra de los dibujos 2D
globalThis.FileReader ??= class { readAsDataURL() { this.result = 'data:,'; queueMicrotask(() => this.onload?.()); } };
const { crearActuacion } = await import('../libreria/actuacion3d/index.js');

test('posa planos seguidos y al volver atrás sale lo mismo', () => {
  const camara = new THREE.PerspectiveCamera(30, 9 / 16, 0.1, 60), A = crearActuacion({ escena: new THREE.Scene(), camara, renderizador: {} }), p = A.persona('vecino', {});
  const planos = [[0, (t, u) => { A.mundo({ ver: [p] }); A.gente(p, u, [{ en: [0, 0], giro: 0, cara: A.cara('calma') }]); A.toma(u, A.enc(p, 'medio')); }], [2, (t, u) => { A.mundo({ ver: [p] }); A.camina(p, u, { de: [0, 0], a: [0, 2] }); A.toma(u, A.enc(p, 'medio')); }]];
  const foto = (n, t) => { A.plano(n, planos[n][0], planos[n][1], t); p.marco.updateMatrixWorld(true); return [...p.cabeza.getWorldPosition(new THREE.Vector3()).toArray(), ...camara.position.toArray()].map((x) => +x.toFixed(6)); };
  const a = foto(0, 1), b = foto(1, 3); assert.ok([...a, ...b].every(Number.isFinite)); assert.notDeepEqual(a, b); assert.deepEqual(foto(0, 1), a); assert.deepEqual(foto(1, 3), b);
});
