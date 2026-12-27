// Ayudas del acabado «3D con tinta».
import * as THREE from 'three';
export const TINTA = '#17201c';
export const plano = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });
/** Fuera del trazo automático del motor: ni línea ni sombra. */
export const sinTinta = (m) => { m.userData.sinContorno = true; m.castShadow = false; m.receiveShadow = false; return m; };
