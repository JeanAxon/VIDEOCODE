// Cargador determinista de personajes y props .glb para VIDEOCODE (Three.js)
// Soporta reproducción exacta por tiempo tSeg para renderizado frame a frame en Playwright.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const cargadorCompartido = new GLTFLoader();

/**
 * Carga un modelo .glb (personaje con rig + animaciones o prop estático).
 * Normaliza su escala a `alturaObjetivo` (metros) y alinea los pies en y = 0.
 */
export async function cargarModeloGLB(rutaUrl, opciones = {}) {
  const {
    alturaObjetivo = 1.7,
    rugosidad = 0.78,
    metalicidad = 0.04,
    proyectarSombra = true,
    recibirSombra = true,
  } = opciones;

  const gltf = await cargadorCompartido.loadAsync(encodeURI(rutaUrl));
  const escenaModelo = gltf.scene;

  escenaModelo.traverse((nodo) => {
    if (nodo.isMesh) {
      nodo.castShadow = proyectarSombra;
      nodo.receiveShadow = recibirSombra;
      nodo.frustumCulled = false;
      const mats = Array.isArray(nodo.material) ? nodo.material : [nodo.material];
      for (const m of mats) {
        if (!m) continue;
        if ('roughness' in m) m.roughness = rugosidad;
        if ('metalness' in m) m.metalness = metalicidad;
        if (m.map) m.map.colorSpace = THREE.SRGBColorSpace;
        m.needsUpdate = true;
      }
    }
  });

  // Medir caja real para normalizar altura y apoyar pies exactamente en y = 0
  escenaModelo.updateMatrixWorld(true);
  const caja = new THREE.Box3().setFromObject(escenaModelo);
  const tam = new THREE.Vector3();
  caja.getSize(tam);
  const factorEscala = tam.y > 0.001 ? alturaObjetivo / tam.y : 1;

  const contenedor = new THREE.Group();
  escenaModelo.scale.setScalar(factorEscala);
  escenaModelo.updateMatrixWorld(true);
  const cajaEscalada = new THREE.Box3().setFromObject(escenaModelo);
  escenaModelo.position.y = -cajaEscalada.min.y;
  contenedor.add(escenaModelo);

  // Configurar AnimationMixer y mapa de clips por nombre
  const mezclador = new THREE.AnimationMixer(escenaModelo);
  const clips = {};
  const acciones = {};
  for (const clip of gltf.animations || []) {
    clips[clip.name] = clip;
    acciones[clip.name] = mezclador.clipAction(clip);
  }

  // Índice rápido de huesos/nodos por nombre
  const huesos = {};
  escenaModelo.traverse((n) => {
    if (n.name) huesos[n.name] = n;
  });

  /**
   * Evalúa de forma 100 % determinista una animación en `tiempoSeg`.
   * Permite saltar a cualquier frame en cualquier orden sin deriva de reloj.
   */
  function aplicarAnimacion(nombreClip, tiempoSeg = 0, { velocidad = 1.0, bucle = true } = {}) {
    const clave = acciones[nombreClip] ? nombreClip : (acciones.idle ? 'idle' : Object.keys(acciones)[0]);
    if (!clave) return;
    const clip = clips[clave];
    const accion = acciones[clave];
    const dur = Math.max(clip.duration || 1, 0.001);
    const tEscalado = tiempoSeg * velocidad;
    const tPose = bucle
      ? ((tEscalado % dur) + dur) % dur
      : Math.min(Math.max(tEscalado, 0), Math.max(0, dur - 0.001));

    mezclador.stopAllAction();
    accion.reset();
    accion.setLoop(bucle ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
    accion.clampWhenFinished = !bucle;
    accion.play();
    accion.time = tPose;
    mezclador.update(0);
    contenedor.updateMatrixWorld(true);
  }

  /**
   * Adjunta un objeto 3D (cinta métrica, gafas, estaca) a un hueso del esqueleto.
   */
  function adjuntarAHueso(nombreHueso, objeto3D, { posicion = [0, 0, 0], rotacion = [0, 0, 0], escala = 1 } = {}) {
    const hueso = huesos[nombreHueso];
    if (!hueso) return false;
    // Compensar la escala normalizada si hace falta o usar unidades locales del modelo
    objeto3D.position.set(posicion[0], posicion[1], posicion[2]);
    objeto3D.rotation.set(rotacion[0], rotacion[1], rotacion[2]);
    objeto3D.scale.setScalar(escala);
    hueso.add(objeto3D);
    return true;
  }

  return {
    grupo: contenedor,
    modelo: escenaModelo,
    mezclador,
    clips: Object.keys(clips),
    huesos,
    aplicarAnimacion,
    adjuntarAHueso,
  };
}
