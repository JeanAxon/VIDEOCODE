// Beat 02 — Contraplano claro entre dos personajes. Cambio de expresión facial
// 2D (sonrisa → sorpresa) y de pose (hablar → sorpresa).
import * as THREE from 'three';
import { camaraPorPlanos, aplicarMovimientoCamara } from '@motor/camaraPlanos.js';

const SUJETOS = new Map([
  ['ana', { p: null, mira: null, tam: 1.7 }],
  ['luis', { p: null, mira: null, tam: 1.75 }],
]);

let ana = null;
let luis = null;
let planos = [];

export const beat02 = {
  id: 'beat_02',
  duracion: 4,
  tipo: 'escalacion',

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

    ana = crearPersonaje3D({ nombre: 'ana', semilla: 7, altura: 1.7, x: -2, z: 0 });
    luis = crearPersonaje3D({ nombre: 'luis', semilla: 11, altura: 1.75, x: 2, z: 0 });
    ctx.escena.add(ana.grupo);
    ctx.escena.add(luis.grupo);

    SUJETOS.get('ana').p = ana.grupo.position;
    SUJETOS.get('ana').mira = ana.cabeza.position.clone().add(ana.grupo.position);
    SUJETOS.get('luis').p = luis.grupo.position;
    SUJETOS.get('luis').mira = luis.cabeza.position.clone().add(luis.grupo.position);

    planos = [
      { t: 0, sujeto: 'ana', tipo: 'medio', angulo: 'izq', altura: 'normal', mov: 'acercar', intensidad: 0.8, llegada: 1.5 },
      { t: 1.5, sujeto: 'ana', tipo: 'primer', angulo: 'frente', altura: 'normal', mov: 'acercar', intensidad: 1, llegada: 3.0 },
      { t: 3.0, sujeto: 'luis', tipo: 'medio', angulo: 'dcha', altura: 'normal', mov: 'acercar', intensidad: 1, llegada: 4 },
    ];
  },

  actualizar(ctx, tLocal, progreso) {
    const p = Math.max(0, Math.min(1, progreso));
    const estado = camaraPorPlanos(planos, tLocal, SUJETOS);
    const estadoConMov = aplicarMovimientoCamara(estado, 'rodearIzq', p, 1.2);
    const rig = ctx.camaraRig || ctx.rigCamara;
    if (rig && rig.posicion && rig.objetivo) {
      rig.posicion.copy(estadoConMov.posicion);
      rig.objetivo.copy(estadoConMov.objetivo);
      rig.zoom = estadoConMov.zoom;
      if (typeof rig.aplicar === 'function') rig.aplicar();
    }
    if (rig && typeof rig.derivaSutil === 'function') rig.derivaSutil(tLocal, 0.6);

    const fase = Math.floor(tLocal * 20) / 10;
    ana.grupo.userData.fase = fase;
    luis.grupo.userData.fase = fase;

    const esSorpresa = p > 0.5;
    ana.posar(esSorpresa ? 'sorpresa' : 'hablar', p);
    ana.cambiarExpresion(esSorpresa ? 'shock' : 'grin');
    luis.posar(esSorpresa ? 'sorpresa' : 'neutral', p);
    luis.cambiarExpresion(esSorpresa ? 'shock' : 'neutral');

    if (ctx.hud && typeof ctx.hud.mostrarTitularPop === 'function' && p < 0.15) {
      ctx.hud.mostrarTitularPop('LAS APUESTAS SUBEN', 'negro', tLocal, 0.12);
    }
  },
};

// Importar crearPersonaje3D desde beat_01
import { crearPersonaje3D } from './beat_01.js';
