// La cocina de Carmen con el sartén prendido: la comparten las dos muestras de estilo. Medidas en metros; el mundo se centra en la estufa.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { crearActuacion } from '@libreria/actuacion3d/index.js';
import { crearCasa } from '@libreria/casa3d/index.js';
import { crearSarten, crearPelicula } from './_reuso/pollo_naranja/utileria/sarten.js';
import { crearFuegoAceite } from './fuego_aceite.js';
import { ASA, crearJarraAgua } from './jarra_agua.js';

globalThis.MITAD ??= 0; // actuacion3d lo usa sin declararlo (libreria/actuacion3d/index.js:176): quitar esta línea cuando se corrija allí
const ESC = 0.0571; // el sartén prestado mide 4,9 unidades de ancho: así queda en 28 cm
export const CARMEN = { nombre: 'carmen', base: 'mayor', piel: '#c08a63', pelo: '#b9b4ad', peinado: 'mono', forma: 'redonda', ropa: 'vestido', colores: { ropa: '#7d4f86' }, mandil: '#e8dcc0', lentes: true, aretes: true, canas: 1 };

export function crearCocina(base) {
  const { escena, camara, renderizador } = base;
  renderizador.toneMapping = THREE.ACESFilmicToneMapping; renderizador.toneMappingExposure = base.exposicion ?? 0.78; renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
  const pm = new THREE.PMREMGenerator(renderizador); escena.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture;
  const A = crearActuacion({ escena, camara, renderizador, luces: true, ancho: 720, alto: 1280 });
  const casa = crearCasa({ tema: 'calida', estudio: true }); quitarOlla(casa); A.pieza(casa);
  const { nombre, ...ficha } = CARMEN; const carmen = A.persona({ nombre, ...ficha });
  const sarten = new THREE.Group(); sarten.add(crearSarten()); const pelicula = crearPelicula(); sarten.add(pelicula.m); sarten.scale.setScalar(ESC); A.pieza(sarten, [0, 0, 0], 0, ESC);
  const fuego = crearFuegoAceite({ radio: 0.128, alto: 0.44, borde: 0.036, techo: 0.6 }); A.pieza(fuego.grupo);
  const jarra = crearJarraAgua(); A.pieza(jarra.grupo); A.pieza(jarra.suelto);
  const W = (x, y, z) => casa.grupo.localToWorld(new THREE.Vector3(x, y, z)).toArray();
  /** Pone el sartén en la hornilla libre de delante. */
  const cocinar = (t, o = {}) => {
    casa.centrar('estufa').poner({ hora: 'noche', t, hornilla: 1, lamparas: { cocina: 1 } });
    const p = W(-4.67, 0.929, -4.05); sarten.position.set(...p); sarten.rotation.y = 0.75; pelicula.poner(t, 1);
    fuego.poner({ en: [p[0], p[1] + 0.018, p[2]], t: t + 3, camara, ...o }); return p;
  };
  /** Jarra en el mundo y las dos manos que la sujetan: la derecha en el asa y la izquierda en la panza. */
  const manosDeJarra = (o, giro) => {
    jarra.poner({ ...o, giro });
    const c = Math.cos(o.inclina || 0), s = Math.sin(o.inclina || 0), gira = ([x, y, z]) => [x, y * c - z * s, y * s + z * c]; // la mano se inclina con la jarra
    const der = A.asir(carmen, 'D', jarra.punto(ASA), { giro, dedos: gira([0.45, -0.05, 1]), palma: gira([1, -0.1, -0.35]), codo: [-0.7, -0.6, -0.4] });
    const izq = A.asir(carmen, 'I', jarra.punto([0.052, 0.07, 0.01]), { giro, dedos: gira([-0.35, -0.1, 1]), palma: gira([-1, 0.1, 0.1]), pose: 'copa', codo: [0.8, -0.6, -0.3] });
    return { manoD: der, manoI: izq };
  };
  return { A, casa, carmen, sarten, fuego, jarra, W, cocinar, manosDeJarra, todo: [casa, carmen, sarten, fuego.grupo, jarra.grupo, jarra.suelto] };
}

/** La estufa de la casa trae una olla en la hornilla de delante: se hunde dentro del mueble para dejar sitio al sartén. */
function quitarOlla(casa) {
  casa.grupo.updateMatrixWorld(true); const v = new THREE.Vector3(), inv = casa.grupo.matrixWorld.clone().invert();
  casa.grupo.traverse((o) => {
    if (!o.isMesh || !o.geometry?.attributes.position || o.isInstancedMesh) return; const a = o.geometry.attributes.position, m = inv.clone().multiply(o.matrixWorld), n = m.clone().invert(); let tocado = false;
    for (let i = 0; i < a.count; i += 1) { v.fromBufferAttribute(a, i).applyMatrix4(m); if (v.y > 0.9345 && v.y < 1.13 && Math.abs(v.x + 4.67) < 0.14 && Math.abs(v.z + 4.05) < 0.178) { v.set(-4.67, 0.6, -4.05).applyMatrix4(n); a.setXYZ(i, v.x, v.y, v.z); tocado = true; } }
    if (tocado) a.needsUpdate = true;
  });
}

/** Texto de la voz, por trozos, abajo y sin tapar caras. */
export function crearRotulo(contenedor, trozos) {
  const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:40px;right:40px;bottom:150px;text-align:center;font:900 58px/1.08 "Montserrat","Poppins","Arial Black",sans-serif;color:#fff;-webkit-text-stroke:10px #1a0d08;paint-order:stroke fill;z-index:20'; contenedor.appendChild(d);
  return (t) => { d.dataset.t = t.toFixed(2); const q = trozos.filter((x) => t >= x[0]).at(-1); d.innerHTML = q ? q[1] : ''; const k = q ? Math.min(1, (t - q[0]) / 0.14) : 0; d.style.transform = `scale(${(0.9 + 0.1 * k).toFixed(3)})`; };
}
export const TROZOS = [[0, 'Para quemar<br>tu <b style="color:#ffb23e">cocina</b>'], [1.38, 'basta con que<br><b style="color:#ffb23e">corras</b>'], [2.75, 'a salvarla<br>con <b style="color:#7fd4ff">agua</b>']];
