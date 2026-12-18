// Beat 03 — Primer plano del personaje principal para comprobar nitidez del
// rostro 2D en canvas y del contorno negro (EdgesGeometry). Cierra con texto 2D
// en zona segura sin solapes. Camara: primerPlano -> alejar con movimiento dramático.
import { crearBeatCartoon3D2D } from '@libreria/puente_cartoon_3d_2d.js';
import { PLANOS_3D, MOVIMIENTOS_3D } from '@libreria/presets_camara_3d.js';
import * as THREE from 'three';

export const beat03 = crearBeatCartoon3D2D({
  id: 'beat_03',
  numero: 3,
  duracion: 4,
  tipo: 'callback',
  titular: 'CIERRE CON GIRO',
  palabraAcento: 'GIRO',
  colorAcento: 'naranja',
  mundo3D: true,
  personajes: [
    { nombre: 'ana', semilla: 7, escala: 1.2, altura: 1.7, colorPiel: 0xffe2c2, colorRopa: 0xc99d6b },
  ],
  cortesCamara: [
    { t: 0, sujeto: 'ana', preset: PLANOS_3D.primerPlano },
    { t: 2.0, sujeto: 'ana', preset: PLANOS_3D.planoMedio, mov: MOVIMIENTOS_3D.alejar, intensidad: 1 },
    { t: 3.0, sujeto: 'ana', preset: PLANOS_3D.planoGeneral, mov: MOVIMIENTOS_3D.alejar, intensidad: 1.5 },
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

    // Posicionar personaje centrado
    personajes.ana.grupo.position.set(0, 0, 0);
  },
  render3D(personajes, tLocal, { tBomba }) {
    const p = Math.max(0, Math.min(1, tLocal / 4));
    personajes.ana.posar('hablar', p);
    personajes.ana.cambiarExpresion('smile');
  },
});
