// Retrato en sepia del señor de sombrero: la foto más antigua del comedor, igual en todo el video.
// Se cuelga con el grupo `fotos`, así que `e.fotos.visible = false` también lo esconde. `montarEn` lo retrata solo: ninguna escena tiene que llamarlo.
import * as THREE from 'three';
import { dePie, brillo } from './familia.js';
import { crearFoto, camaraRetrato } from './prop_b10.js';
import { crearSombrero } from './prop_b15.js';

export const PARED = [-1.75, 2.55, -2.655];
/** Cuelga el marco y devuelve `retratar(beat)`: hace la foto la primera vez y después no cuesta nada. */
export function colgarRetrato(e) {
  const foto = crearFoto({ ancho: 0.52, alto: 0.68, paspartu: 0.045, moldura: 0.065, sepia: true, color: '#4e2c18' }); foto.position.set(...PARED); e.fotos.add(foto);
  const telon = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ color: '#b9a88c' })); telon.position.set(0, 2.4, -1.6); telon.visible = false; e.grupo.add(telon);
  const sombrero = crearSombrero(); sombrero.position.set(0, 0.17, 0); sombrero.rotation.x = -0.10; sombrero.visible = false;
  return (beat) => {
    if (foto.lista) return; let raiz = e.grupo; while (raiz.parent) raiz = raiz.parent; const luz = raiz.environmentIntensity; const otros = beat.children.filter((o) => o !== e.grupo && o.visible); for (const o of otros) o.visible = false; // las piezas propias del beat no salen en la foto
    raiz.environmentIntensity = 0.34; const y0 = 1.62; const y1 = 3.22; const h = e.hermano;
    foto.retratar(e, camaraRetrato({ y0, y1, ancho: (y1 - y0) * (0.52 / 0.68), zPlano: 0.2 }), () => { e.solo('hermano'); telon.visible = true; h.cabeza.add(sombrero); sombrero.visible = true; h.tono(1).posar(dePie(h, 0, 0.2, { giro: 0.10, cabeza: [0, -0.06, 0], cara: { ceja: 0.15, boca: 0.10, ancho: 0.050, abre: 0.88, mira: [0.02, 0] } })); brillo(h); });
    raiz.environmentIntensity = luz; telon.visible = false; h.cabeza.remove(sombrero); for (const o of otros) o.visible = true;
  };
}
