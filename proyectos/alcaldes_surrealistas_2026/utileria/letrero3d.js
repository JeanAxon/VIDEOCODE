import * as THREE from 'three';
import { agregarAristasNegras } from '@motor/materiales.js';

/**
 * Crea un letrero 3D (plano con textura de canvas) que muestra un texto.
 * No depende de fuentes externas: dibuja el texto en un canvas offscreen.
 * Devuelve { mesh, actualizarTexto(nuevoTexto) }.
 */
export function crearLetrero3D(texto, opciones = {}) {
  const {
    ancho = 4.0,
    alto = 1.0,
    colorFondo = 0xffffff,
    colorTexto = 0x141414,
    tamFuente = 64,
    nombre = 'letrero_3d',
    grosorArista = 1.2,
  } = opciones;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Fondo
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Sombra suave para legibilidad
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 2;

  // Texto
  ctx.fillStyle = '#141414';
  ctx.font = `bold ${tamFuente}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(texto, canvas.width / 2, canvas.height / 2);

  const textura = new THREE.CanvasTexture(canvas);
  textura.needsUpdate = true;

  const material = new THREE.MeshBasicMaterial({ map: textura, transparent: true });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), material);
  mesh.name = nombre;

  // Fondo blanco del plano (la textura ya lleva fondo blanco)
  agregarAristasNegras(mesh, { colorHex: 0x141414, grosor: grosorArista });

  mesh.actualizarTexto = function (nuevoTexto) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = '#141414';
    ctx.font = `bold ${tamFuente}px Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(nuevoTexto, canvas.width / 2, canvas.height / 2);
    textura.needsUpdate = true;
  };

  return { mesh };
}
