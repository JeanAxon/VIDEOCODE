import fs from 'node:fs';
import path from 'node:path';

const RAIZ = path.resolve('C:/Users/Jean/Desktop/VIDEOCODE');
const PROY = path.join(RAIZ, 'proyectos', 'cosas_de_antes');
const BEATS = path.join(PROY, 'beats');

const plan = JSON.parse(fs.readFileSync(path.join(RAIZ, 'plan_cosas.json'), 'utf8'));

// 1. proyecto.json
const manifiesto = {
  id: 'cosas_de_antes',
  titulo: 'Las cosas de antes NO duraban más',
  descripcion: 'Mito de la calidad eterna vs sesgo del superviviente.',
  resolucion: { ancho: 720, alto: 1280 },
  fps: 30,
  duracionSeg: plan.reduce((a, b) => a + b.duracionSeg, 0),
  estado: 'borrador',
  beats: plan.map((b) => ({ id: b.id, archivo: `beats/${b.id}.js`, duracionSeg: b.duracionSeg, titulo: b.titulo })),
};
fs.writeFileSync(path.join(PROY, 'proyecto.json'), JSON.stringify(manifiesto, null, 2), 'utf8');

// 2. guion.json
const guion = {
  version: 'guion/1',
  proyecto: 'cosas_de_antes',
  voz: { motor: 'qwen3tts', modelo: 'Qwen/Qwen3-TTS-12Hz-0.6B-Base', referenciaWav: null, idioma: 'es' },
  beats: plan.map((b) => ({
    id: b.id,
    texto: b.texto,
    pausaPreSeg: 0.08,
    pausaPostSeg: 0.3,
    duracionMinSeg: Math.max(2, b.duracionSeg - 1),
    sfx: b.sfx,
  })),
};
fs.writeFileSync(path.join(PROY, 'guion.json'), JSON.stringify(guion, null, 2), 'utf8');

// 3. beat files
const colores = [0xe74c3c, 0x2ecc71, 0x3498db, 0xf1c40f, 0x9b59b6, 0x1abc9c, 0xe67e22];
plan.forEach((b, idx) => {
  const color = colores[idx % colores.length];
  const code = `import * as THREE from 'three';
import { easing, progresoTramo } from '@motor/escenaBase.js';
import { crearMaterialToon, agregarAristasNegras } from '@motor/materiales.js';

let grupo = null;

export const ${b.id.replace('beat_', 'beat')} = {
  id: '${b.id}',
  duracion: ${b.duracionSeg},
  preparar(ctx) {
    if (grupo) return;
    const fondo = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), crearMaterialToon(0x3a1520));
    fondo.position.set(0, 0, -3);
    ctx.escena.add(fondo);
    grupo = new THREE.Group();
    const malla = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 1.6, 1.6),
      crearMaterialToon(0x${color.toString(16).padStart(6, '0')})
    );
    malla.position.set(0, 1.0, 0);
    agregarAristasNegras(malla);
    grupo.add(malla);
    // esferas orbitantes
    for (let i=0;i<3;i++){
      const esf = new THREE.Mesh(new THREE.SphereGeometry(0.3,10,10), crearMaterialToon([0xff3b30,0x34c759,0x007aff][i]));
      esf.position.set(0,1.0,0);
      esf.userData.radio = 1.6 + i*0.2;
      esf.userData.vel = 1.2 + i*0.4;
      esf.userData.fase = i*2.1;
      agregarAristasNegras(esf);
      grupo.add(esf);
    }
    ctx.escena.add(grupo);
  },
  actualizar(ctx, tLocal) {
    ctx.configurarEntorno({ preset: 'estudioClaro', mostrarCesped: false });
    ctx.hud.limpiarEtiquetas3D();
    const fCam = progresoTramo(tLocal, 0, ${b.duracionSeg}, easing.easeInOutCubic);
    ctx.camaraRig.interpolar(
      { posicion: new THREE.Vector3(0, 8, 11), objetivo: new THREE.Vector3(0, 1.0, 0), zoom: 0.95 },
      { posicion: new THREE.Vector3(2, 6, 9), objetivo: new THREE.Vector3(0, 1.0, 0), zoom: 1.08 },
      fCam
    );
    ctx.camaraRig.aplicar();
    if (grupo) {
      grupo.visible = true;
      // pulso de la caja central
      const caja = grupo.children[0];
      if (caja) {
        const s = 1 + Math.sin(tLocal*3)*0.12;
        caja.scale.setScalar(s);
      }
      // orbitar esferas
      for (let i=1;i<grupo.children.length;i++){
        const e = grupo.children[i];
        if (e.userData && e.userData.radio){
          const ang = tLocal*e.userData.vel + e.userData.fase;
          e.position.set(Math.cos(ang)*e.userData.radio, 1.0 + Math.sin(tLocal*2+i)*0.2, Math.sin(ang)*e.userData.radio);
        }
      }
    }
    ctx.hud.mostrarTitularPop(${JSON.stringify(b.titulo)}, 'negro', tLocal, 0.12);
  },
};
`;
  fs.writeFileSync(path.join(BEATS, `${b.id}.js`), code, 'utf8');
});

// 4. proyecto.js
const imports = plan.map((b) => `import { ${b.id.replace('beat_', 'beat')} } from './beats/${b.id}.js';`).join('\n');
const ids = plan.map((b) => b.id.replace('beat_', 'beat'));
const pj = `${imports}

import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearMaterialToon } from '@motor/materiales.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import manifiesto from './proyecto.json';

const contenedor = document.getElementById('app');
const COLOR_FONDO = 0x111111;
const base = crearEscenaBase({ contenedor, colorFondo: COLOR_FONDO, frustumAltura: 9.4, grosorContorno: 1.4 });
base.configurarEntorno({ preset: 'estudioClaro', mostrarCesped: false });
const hud = crearHUD({ contenedor });
const suelo = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), crearMaterialToon(0x111111));
suelo.rotation.x = -Math.PI / 2;
suelo.position.y = -0.02;
base.escena.add(suelo);
const beats = [${ids.join(', ')}];
const beatsSincronizados = sincronizarBeatsConProyecto(beats, manifiesto);
crearTimeline(base, hud, beatsSincronizados, { fpsPorDefecto: 30 });
window.__VIDEOCODE_CTX__ = null;
`;
fs.writeFileSync(path.join(PROY, 'proyecto.js'), pj, 'utf8');

console.log('Generado. Beats:', plan.length, 'Duración:', manifiesto.duracionSeg);
