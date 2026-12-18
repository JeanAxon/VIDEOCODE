// Beat 01 — Hook: plano general de dos personajes 3D con contorno negro,
// acercando progresivamente. Titular 2D en zona segura.
// Usa los módulos reales de @libreria/ (no funciones inline).
import { crearBeatCartoon3D2D } from '@libreria/puente_cartoon_3d_2d.js';
import { PLANOS_3D, MOVIMIENTOS_3D } from '@libreria/presets_camara_3d.js';
import * as THREE from 'three';

export const beat01 = crearBeatCartoon3D2D({
  id: 'beat_01',
  numero: 1,
  duracion: 4,
  tipo: 'hook',
  titular: 'EL HECHO IMPOSIBLE',
  palabraAcento: 'HECHO',
  colorAcento: 'naranja',
  mundo3D: true,
  personajes: [
    { nombre: 'ana', semilla: 7, escala: 1, altura: 1.7, colorPiel: 0xffe2c2, colorRopa: 0xc99d6b },
    { nombre: 'luis', semilla: 11, escala: 1, altura: 1.75, colorPiel: 0xf5c9a0, colorRopa: 0x3d4440 },
  ],
  cortesCamara: [
    { t: 0, sujeto: 'ana', preset: PLANOS_3D.planoGeneral },
    { t: 2.0, sujeto: 'ana', preset: PLANOS_3D.planoMedio, mov: MOVIMIENTOS_3D.acercar, intensidad: 1 },
  ],
  construir3D(ctx, personajes) {
    // Suelo amplio (radio >= 40) para no ver bordes ni vacío blanco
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

    // Prop detras de los personajes (no clipping)
    const prop = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, 0.8, 0.8),
      new THREE.MeshToonMaterial({ color: 0xe5392e })
    );
    prop.position.set(0, 0.4, 3.5);
    prop.castShadow = true;
    prop.receiveShadow = true;
    prop.name = 'prop_demo';
    ctx.escena.add(prop);

    // Posicionar personajes en el mundo (separados para no atravesarse)
    personajes.ana.grupo.position.set(-2, 0, 0);
    personajes.luis.grupo.position.set(2, 0, 0);
  },
  render3D(personajes, tLocal, { tBomba }) {
    const p = Math.max(0, Math.min(1, tLocal / 4));
    // Ana habla en la primera mitad, luego neutral
    personajes.ana.posar(p < 0.5 ? 'hablar' : 'neutral', p);
    personajes.luis.posar('neutral', p);
    personajes.ana.actualizarRostro();
  },
});
