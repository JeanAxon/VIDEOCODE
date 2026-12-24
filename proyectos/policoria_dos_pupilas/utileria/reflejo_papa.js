// Retrato del papá que se refleja en el ojo del niño (escena 14): el mismo personaje, dibujado una sola vez a una textura.
import * as THREE from 'three';
import { crearPersona } from './persona.js';
import { sala, luces } from './lugares.js';

/** Ancho entre alto igual al del brillo sobre la córnea (ver uSilueta en ojo.js). */
export function retratoPapa(renderizador, ambiente) {
  const escena = new THREE.Scene(); escena.environment = ambiente; escena.environmentIntensity = 0.35; escena.background = new THREE.Color('#f3dfb6');
  escena.add(sala({ hora: 'dia' })); luces(escena, { colorSol: '#fff1d2', relleno: 0.35, sol: 2.5, area: 3 });
  const papa = crearPersona('papa').tono(1.12); escena.add(papa.grupo); papa.brilloOjos({ luz: 1.9 });
  papa.posar({ pos: [0, 1.33, 0], inclina: 0.05, cabeza: [0.02, 0.05, 0.05], cara: { boca: 0.7, ancho: 0.075, ceja: 0.45, pena: 0.25, abre: 1, luz: 0.3 } });
  const camara = new THREE.PerspectiveCamera(23, 0.265 / 0.215, 0.1, 40); camara.position.set(0, 2.56, 3.35); camara.lookAt(0, 2.50, 0);
  const lienzo = new THREE.WebGLRenderTarget(640, 520, { samples: 4, type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const previo = renderizador.getRenderTarget(); renderizador.setRenderTarget(lienzo); renderizador.clear(); renderizador.render(escena, camara); renderizador.setRenderTarget(previo); return lienzo.texture;
}
