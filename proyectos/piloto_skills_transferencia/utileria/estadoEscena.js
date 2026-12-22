import * as THREE from 'three';
import { crearPersonajeProcedural } from './personajeProcedural.js';
import { crearEntornoBanco } from './entornoBanco.js';

export function prepararMundo3D(ctx) {
  if (ctx.objetos.mundo3d) return ctx.objetos.mundo3d;

  const escena = ctx.escena;
  escena.background = new THREE.Color('#c8dff2');
  escena.fog = new THREE.Fog('#c8dff2', 9.5, 22);

  // Iluminación de 3 puntos
  const luzHemi = new THREE.HemisphereLight('#e8f3ff', '#9c907f', 0.9);
  escena.add(luzHemi);

  const sol = new THREE.DirectionalLight('#fff8eb', 2.2);
  sol.position.set(3.8, 6.2, 4.2);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  sol.shadow.camera.near = 0.5;
  sol.shadow.camera.far = 18;
  sol.shadow.camera.left = -4.2;
  sol.shadow.camera.right = 4.2;
  sol.shadow.camera.top = 4.2;
  sol.shadow.camera.bottom = -2.2;
  sol.shadow.bias = -0.0003;
  sol.shadow.normalBias = 0.02;
  escena.add(sol);

  const luzContorno = new THREE.DirectionalLight('#a8d0ff', 0.95);
  luzContorno.position.set(-3.2, 3.6, -2.5);
  escena.add(luzContorno);

  // Entorno bancario urbano + Smartphone + Módulo de cuenta (composición diagonal 9:16)
  const entorno = crearEntornoBanco();
  entorno.moduloCuenta.position.set(0.36, 0, -0.22);
  escena.add(entorno.grupo);

  // Personaje procedural anatómico con IK
  const personaje = crearPersonajeProcedural({
    height: 1.76,
    build: 'average',
    skinTone: '#e2ae8c',
    hairColor: '#231a16',
    topColor: '#224773',
    shirtInnerColor: '#f4f6f8',
    bottomColor: '#2c3948',
    shoeColor: '#1f252e',
  });
  personaje.root.position.set(-0.36, 0, 0.34);
  personaje.root.rotation.y = 0.34;
  escena.add(personaje.root);

  const mundo3d = { entorno, personaje };
  ctx.objetos.mundo3d = mundo3d;
  return mundo3d;
}

export function colocarCamara(ctx, pos, objetivo) {
  ctx.camara.position.set(pos[0], pos[1], pos[2]);
  ctx.camara.lookAt(objetivo[0], objetivo[1], objetivo[2]);
}
