// Props planos v2.1 (papel recortado, contorno tinta, sombra dura). Deterministas.
import * as THREE from 'three';
import { V2, hexNum, planoSticker, texturaTexto, bloqueColor } from './estudioV2.js';
import { crearTicketTurno } from './ticketTurno.js';
import { crearBovedaEstado } from './bovedaEstado.js';
import { crearBilletes } from './billetes.js';
import { crearFamiliaRecortes } from './familiaRecortes.js';
import { crearDocumentoSticker } from './documentoSticker.js';
import { crearChipBanco } from './chipBanco.js';
import { crearMapaPuntos } from './mapaPuntos.js';
import { crearTexturaSello, crearTexturaEtiqueta, crearTexturaPlaca } from './texturas.js';

export { crearTicketTurno, crearBovedaEstado, crearBilletes, crearFamiliaRecortes, crearDocumentoSticker, crearChipBanco, crearMapaPuntos };

// Sello de goma que cae con rebote (POSESIÓN EFECTIVA, HERENCIA, POD, PROHIBIDO...).
export function selloRojo(texto, { color = V2.rojo, ancho = 1.9, alto = 1.9 } = {}) {
  const tex = crearTexturaSello({ texto, color });
  return planoSticker(tex, ancho, alto, {});
}

// Etiqueta adhesiva de una línea.
export function etiqueta(texto, { fondo = V2.blanco, color = V2.tinta, ancho = 1.8, alto = 0.5, anchoPx = 720, altoPx = 200 } = {}) {
  const tex = crearTexturaEtiqueta({ texto, fondo, colorTexto: color });
  return planoSticker(tex, ancho, alto, {});
}

// Cajero automático de papel.
export function cajeroPapel() {
  const g = new THREE.Group();
  const cuerpo = bloqueColor(2.4, 2.6, V2.blanco, {});
  cuerpo.position.z = 0;
  g.add(cuerpo);
  // pantalla
  const pantalla = bloqueColor(1.7, 0.9, V2.tinta, {});
  pantalla.position.set(0, 0.45, 0.05);
  g.add(pantalla);
  // ranura
  const ranura = bloqueColor(1.4, 0.12, V2.tinta, {});
  ranura.position.set(0, -0.35, 0.06);
  g.add(ranura);
  // teclado
  const teclado = bloqueColor(1.5, 0.7, V2.lila, {});
  teclado.position.set(0, -0.95, 0.05);
  g.add(teclado);
  return g;
}

// Candado (peligro) sobre tarjeta.
export function candado(color = V2.tinta) {
  const g = new THREE.Group();
  const cuerpo = bloqueColor(0.8, 0.62, color, {});
  g.add(cuerpo);
  const arco = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.07, 8, 20, Math.PI), new THREE.MeshBasicMaterial({ color: hexNum(V2.violeta) }));
  arco.position.y = 0.3;
  arco.userData.sinContorno = false;
  g.add(arco);
  return g;
}

// Reloj de arena.
export function relojArena(etiquetaTxt = '', { saldo = 1 } = {}) {
  const g = new THREE.Group();
  const alto = 1.4;
  // dos triángulos
  const tri = (dir) => {
    const shape = new THREE.Shape();
    if (dir === 'up') { shape.moveTo(-0.5, -alto / 2); shape.lineTo(0.5, -alto / 2); shape.lineTo(0, alto / 2); }
    else { shape.moveTo(-0.5, alto / 2); shape.lineTo(0.5, alto / 2); shape.lineTo(0, -alto / 2); }
    const m = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshBasicMaterial({ color: hexNum(V2.blanco) }));
    m.userData.sinContorno = false;
    return m;
  };
  g.add(tri('up')); g.add(tri('down'));
  // arena (verde dinero), cantidad según saldo
  const arena = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.4 * Math.max(0.05, saldo)), new THREE.MeshBasicMaterial({ color: hexNum(V2.verde) }));
  arena.position.y = 0.25; arena.userData.sinContorno = true;
  g.add(arena);
  if (etiquetaTxt) {
    const tex = texturaTexto(etiquetaTxt, { anchoPx: 512, altoPx: 200, color: V2.tinta, tam: 110 });
    const lab = planoSticker(tex, 1.1, 0.45, {});
    lab.position.y = -1.0;
    g.add(lab);
  }
  return g;
}

// Barra comparativa (Pichincha vs Guayaquil) sin solapes.
export function barraComparativa(izq, der, valIzq, valDer, maxVal) {
  const g = new THREE.Group();
  const ancho = 1.5;
  const construir = (x, nombre, val, color) => {
    const sub = new THREE.Group();
    const tex = crearTexturaPlaca({ ancho: 512, alto: 300, fondo: V2.blanco, borde: V2.tinta, titulo: nombre, subtitulo: `$${val}`, tamTitulo: 90, tamSubtitulo: 70, colorTitulo: V2.tinta, colorSubtitulo: V2.tinta });
    const lab = planoSticker(tex, ancho, ancho * 300 / 512, {});
    lab.position.set(x, 1.25, 0);
    sub.add(lab);
    const altoBarra = 1.6 * (val / maxVal);
    const barra = bloqueColor(ancho * 0.5, altoBarra, color, {});
    barra.position.set(x, altoBarra / 2 - 0.55, 0);
    sub.add(barra);
    return sub;
  };
  g.add(construir(-1.05, izq, valIzq, V2.amarillo === undefined ? V2.verde : V2.violeta));
  g.add(construir(1.05, der, valDer, V2.verde));
  return g;
}

// Fila de 5 pasos numerados (tickets) para beats 17-21.
export function ticketPaso(n, total, rotulo, sellado = false) {
  const t = crearTicketTurno({ numero: `${n}/${total}`, rotulo, tipo: 'estado', ancho: 2.2, alto: 2.9, etiquetaSuperior: `PASO ${n}` });
  return t.grupo;
}
