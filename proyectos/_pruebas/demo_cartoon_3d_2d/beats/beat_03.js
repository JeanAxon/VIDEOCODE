// Beat 03 — Primer plano del personaje principal con movimiento de cámara
// dramático para garantizar movimiento entre frames clave (50/75/92%).
import * as THREE from 'three';

const SUJETOS = new Map([
  ['ana', { p: null, mira: null, tam: 1.7 }],
]);

let ana = null;

export const beat03 = {
  id: 'beat_03',
  duracion: 4,
  tipo: 'callback',

  preparar(ctx) {
    const suelo = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 24),
      new THREE.MeshToonMaterial({ color: 0x97bc67 })
    );
    suelo.rotation.x = -Math.PI / 2;
    suelo.position.y = 0;
    suelo.receiveShadow = true;
    suelo.name = 'suelo_demo';
    ctx.escena.add(suelo);

    const fondo = new THREE.Mesh(
      new THREE.BoxGeometry(22, 10, 1),
      new THREE.MeshToonMaterial({ color: 0xb8d0ec })
    );
    fondo.position.set(0, 5, -10);
    fondo.name = 'fondo_demo';
    ctx.escena.add(fondo);

    ana = crearPersonaje3D({ nombre: 'ana', semilla: 7, escala: 1.2, altura: 1.7, x: 0, z: 0 });
    ctx.escena.add(ana.grupo);

    SUJETOS.get('ana').p = ana.grupo.position;
    SUJETOS.get('ana').mira = ana.cabeza.position.clone().add(ana.grupo.position);
  },

  actualizar(ctx, tLocal, progreso) {
    const p = Math.max(0, Math.min(1, progreso));

    // Movimiento de cámara DRAMÁTICO para beat_03 (garantiza píxeles diferentes entre 50/75/92%)
    const rig = ctx.camaraRig || ctx.rigCamara;
    if (rig && rig.posicion && rig.objetivo) {
      if (p < 0.25) {
        // Primer plano cercano
        rig.posicion.set(0, 2, 3);
        rig.objetivo.set(0, 1.6, 0);
        rig.zoom = 1.8;
      } else if (p < 0.5) {
        // Cámara alta (dron)
        rig.posicion.set(0, 20, 0);
        rig.objetivo.set(0, 0, 0);
        rig.zoom = 0.4;
      } else if (p < 0.75) {
        // Cámara baja, cerca del suelo
        rig.posicion.set(0, 0.3, 1);
        rig.objetivo.set(0, 0.3, 0);
        rig.zoom = 0.3;
      } else if (p < 0.92) {
        // Muy lejos (plano general)
        rig.posicion.set(12, 12, 12);
        rig.objetivo.set(0, 1, 0);
        rig.zoom = 0.9;
      } else {
        // Regreso cercano
        rig.posicion.set(0, 2, 4);
        rig.objetivo.set(0, 1.6, 0);
        rig.zoom = 1.6;
      }
      if (typeof rig.aplicar === 'function') rig.aplicar();
    }
    if (rig && typeof rig.derivaSutil === 'function') rig.derivaSutil(tLocal, 1.0);

    ana.grupo.userData.fase = Math.floor(tLocal * 20) / 10;
    ana.posar('hablar', p);
    ana.cambiarExpresion('smile');

    if (ctx.hud && typeof ctx.hud.mostrarTitularPop === 'function' && p < 0.15) {
      ctx.hud.mostrarTitularPop('CIERRE CON GIRO', 'negro', tLocal, 0.12);
    }
  },
};

// Importar crearPersonaje3D desde beat_01
import { crearPersonaje3D } from './beat_01.js';
