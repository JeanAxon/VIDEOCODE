// Muestra «Ojo gigante»: el gancho entero se cuenta desde el ojo del niño.
import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { crearEntornoCieloIBL } from '@proyectos/_pruebas/demo_skill_3d_procedural/utileria/texturasPBR.js';
import { crearGlobo } from '../comun/ojo.js';
import { crearParpados } from '../comun/parpados.js';
import { crearRotulos, paso, mez } from '../comun/rotulos.js';
import manifiesto from './proyecto.json';
import anclas from './anclas.json';

const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0x120b0a, tipoCamara: 'perspectiva', fov: 26, grosorContorno: 0 });
base.renderizador.toneMapping = THREE.ACESFilmicToneMapping;
base.renderizador.toneMappingExposure = 1.05;
base.renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
base.escena.traverse((o) => { if (o.isLight) { o.intensity = 0; o.castShadow = false; } });
base.escena.environment = crearEntornoCieloIBL(base.renderizador);
base.escena.environmentIntensity = 0.28;

const { id, duracion } = manifiesto.beats[0];
const { palabras } = anclas[id];
const T = (txt) => palabras.find((p) => p.txt.startsWith(txt)).t0;

const clave = new THREE.DirectionalLight(0xfff0e2, 2.3); clave.position.set(-3.2, 4.4, 5); clave.castShadow = true;
clave.shadow.mapSize.set(2048, 2048); Object.assign(clave.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 14 }); clave.shadow.bias = -0.0008; clave.shadow.normalBias = 0.02; clave.shadow.radius = 5;
const relleno = new THREE.DirectionalLight(0x7fb4ff, 0.7); relleno.position.set(5, -0.5, 3);
const linterna = new THREE.SpotLight(0xfff3d6, 0, 14, 0.2, 0.75, 1.1); linterna.position.set(2.1, 0.7, 6.2); linterna.target.position.set(0.05, -0.02, 1);
base.escena.add(clave, relleno, linterna, linterna.target);

const globo = crearGlobo({ ext: '#2d7c93', med: '#8fd0cf', int: '#d49a45', anillo: '#c98a48', anchoAnillo: 0.085, fuerzaAnillo: 0.8, esclera: '#e2dad2', rIris: 0.56, venas: 0.8 });
const cara = crearParpados({});
base.escena.add(globo.malla, cara.grupo);


const rotular = await crearRotulos(contenedor, palabras, { rotulos: [{ t0: T('dos') - 0.05, t1: 99, texto: 'DOS PUPILAS' }], acento: '#ffd98a' });

const gancho = {
  id,
  duracion,
  actualizar(ctx, t) {
    const abre = paso(t, 1.35, 2.35); const tarde = paso(t, 3.6, 4.4); const luz = paso(t, 5.3, 6.1); const cerca = paso(t, 4.9, 6.9);
    const parp = Math.exp(-(((t - 3.55) / 0.09) ** 2));
    const temblor = (1 - abre) * 0.012 * Math.sin(t * 31);
    const ap = Math.max(0.0, mez(0.0, mez(0.72, 1, tarde), abre) * (1 - parp));
    cara.actualizar({ arriba: mez(-0.165, 0.6, ap) + temblor, abajo: mez(0.13, 0.47, ap), aprieta: 1 - mez(0.0, mez(0.6, 1, tarde), abre) });
    globo.malla.rotation.set(mez(0.10, 0.0, tarde), mez(-0.34, 0.0, tarde) + 0.012 * Math.sin(t * 2.1), 0);
    globo.pupilas(mez(0.0, 1, luz));
    globo.u.uParpado.value.set(cara.yArriba(0) + 0.02, cara.yAbajo(0), 0.24, 0.9);
    globo.u.uLuz.value = mez(0.9, 1.12, luz); globo.u.uTiraLuces.value = 0; globo.u.uReflejo.value = mez(0.85, 0.3, luz);
    globo.u.uVentana.value.set(-0.62, 0.95, 0.75);
    globo.u.uLampInt.value = luz; globo.u.uLampara.value.set(0.62, 0.62, 1); globo.u.uDirLuz.value.set(mez(-0.5, 0.6, luz), 0.6);
    linterna.intensity = 42 * luz; clave.intensity = mez(2.3, 1.5, luz);
    const z = mez(mez(8.4, 7.4, paso(t, 0, 2.6)), 4.75, cerca);
    ctx.camara.fov = 26; ctx.camara.updateProjectionMatrix();
    ctx.camara.position.set(mez(0.9, 0.0, paso(t, 0, 4.6)) + 0.03 * Math.sin(t), mez(0.45, 0.0, paso(t, 0, 4.6)), z);
    ctx.camara.lookAt(0.02, mez(0.22, 0.02, cerca), 0.6);
    rotular(t);
  },
};

crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([gancho], manifiesto), { fpsPorDefecto: 30 });
