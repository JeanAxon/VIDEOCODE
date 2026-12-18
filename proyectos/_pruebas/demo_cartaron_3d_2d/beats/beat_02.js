// Beat 02 — Contraplano claro entre dos personajes. Cambio de expresión facial
// 2D (sonrisa → sorpresa) y de pose (hablar → sorpresa). Camara: contraplanoIzq → contraplanoDer.
import { crearBeatCartoon3D2D } from '@libreria/puente_cartoon_3d_2d.js';
import { PLANOS_3D, MOVIMIENTOS_3D } from '@libreria/presets_camara_3d.js';
import * as THREE from 'three';

export const beat02 = crearBeatCartoon3D2D({
  id: 'beat_02',
  numero: 2,
  duracion: 4,
  tipo: 'escalacion',
  titular: 'LAS APUESTAS SUBEN',
  palabraAcento: 'SUBEN',
  colorAcento: 'rojo',
  mundo3D: true,
  personajes: [
    { nombre: 'ana', semilla: 7, escala: 1, altura: 1.7, colorPiel: 0xffe2c2, colorRopa: 0xc99d6b },
    { nombre: 'luis', semilla: 11, escala: 1, altura: 1.75, colorPiel: 0xf5c9a0, colorRopa: 0x3d4440 },
  ],
  cortesCamara: [
    { t: 0, sujeto: 'ana', preset: PLANOS_3D.contraplanoIzq },
    { t: 2.0, sujeto: 'luis', preset: PLANOS_3D.contraplanoDer },
  ],
  construir3D(ctx, personajes) {
    // Suelo amplio
    const sueloRadio = 40;
    const sueloGeo = new THREE.PlaneGeometry(sueloRadio * 2, sueloRadio * 2);
    const sueloMat = new THREE.MeshToonMaterial({ color: 0xb8d0ec });
    const sueloMesh = new THREE.Mesh(sueloGeo, sueloMat);
    sueloMesh.rotation.x = -Math.PI / 2;
    sueloMesh.position.y = 0;
    sueloMesh.receiveShadow = true;
    sueloMesh.name = 'suelo_amplio';
    ctx.escena.add(sueloMesh);

    // Fondo
    const fondo = new THREE.Mesh(
      new THREE.BoxGeometry(22, 10, 1),
      new THREE.MeshToonMaterial({ color: 0xb8d0ec })
    );
    fondo.position.set(0, 5, -10);
    fondo.name = 'fondo_demo';
    ctx.escena.add(fondo);

    // Posicionar personajes
    personajes.ana.grupo.position.set(-2, 0, 0);
    personajes.luis.grupo.position.set(2, 0, 0);
  },
  render3D(personajes, tLocal, { tBomba }) {
    const p = Math.max(0, Math.min(1, tLocal / 4));
    const esSorpresa = p > 0.5;
    // Cambio de pose y expresión en la segunda mitad
    personajes.ana.posar(esSorpresa ? 'sorpresa' : 'hablar', p);
    personajes.ana.cambiarExpresion(esSorpresa ? 'shock' : 'grin');
    personajes.luis.posar(esSorpresa ? 'sorpresa' : 'neutral', p);
    personajes.luis.cambiarExpresion(esSorpresa ? 'shock' : 'neutral');
  },
});
