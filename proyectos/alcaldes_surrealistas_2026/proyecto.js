import * as THREE from 'three';
import { crearEscenaBase, easing, progresoTramo, mezclar } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { PALETA, crearMaterialToon, agregarAristasNegras } from '@motor/materiales.js';
import { crearPolvoImpacto } from '@libreria/fx.js';
import manifiesto from './proyecto.json';

import { crearCintilloModelo, configurarEstadoEscena } from './utileria/estadoEscena.js';
import { crearOficinaAlcalde } from './utileria/oficina.js';
import { crearCeldaPanama } from './utileria/celda.js';
import { crearLetrero3D } from './utileria/letrero3d.js';

import { beat01 } from './beats/beat_01.js';
import { beat02 } from './beats/beat_02.js';
import { beat03 } from './beats/beat_03.js';
import { beat04 } from './beats/beat_04.js';
import { beat05 } from './beats/beat_05.js';
import { beat06 } from './beats/beat_06.js';
import { beat07 } from './beats/beat_07.js';
import { beat08 } from './beats/beat_08.js';
import { beat09 } from './beats/beat_09.js';
import { beat10 } from './beats/beat_10.js';

const contenedor = document.getElementById('app');

async function iniciarProyecto() {
  // 1. Escena base cel-shaded 720x1280 @ 30 fps
  const base = crearEscenaBase({
    contenedor,
    colorFondo: 0x7aa2c3,
    frustumAltura: 10.0,
    grosorContorno: 1.35,
  });

  // 2. HUD superior + cintillo discreto
  const hud = crearHUD({ contenedor });
  const cintillo = crearCintilloModelo();

  // Helper para crear cajas toon con aristas negras
  function crearCaja(tope, sx, sy, sz, x = 0, y = 0, z = 0) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), crearMaterialToon(tope));
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    agregarAristasNegras(m, { colorHex: 0x141414, grosor: 1.1 });
    base.escena.add(m);
    return m;
  }

  // 3. Escenarios principales (activados por fondo)
  const oficina = crearOficinaAlcalde();
  oficina.grupo.visible = false;
  base.escena.add(oficina.grupo);

  const celda = crearCeldaPanama();
  celda.grupo.visible = false;
  base.escena.add(celda.grupo);

  // 4. Objetos escénicos adicionales (ocultos por defecto, cada beat los enciende)
  // Pantalla de videollamada (beat 03)
  const pantallaVideo = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 1.3, 0.06),
    crearMaterialToon(0x3b82f6)
  );
  pantallaVideo.position.set(0, 1.9, 1.1);
  pantallaVideo.castShadow = true;
  const aristasP = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.92, 1.32, 0.08));
  const lineaP = new THREE.LineSegments(aristasP, new THREE.LineBasicMaterial({ color: 0x141414 }));
  pantallaVideo.add(lineaP);
  pantallaVideo.visible = false;
  pantallaVideo.name = 'pantalla_video';
  oficina.grupo.add(pantallaVideo);

  // Teléfono en la celda (beat 05)
  const telefonoCelda = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.14, 0.62), crearMaterialToon(0x141414));
  telefonoCelda.position.set(3.45, 0.75, -2.85);
  telefonoCelda.rotation.z = 0.35;
  telefonoCelda.castShadow = true;
  const aristasT = new THREE.EdgesGeometry(new THREE.BoxGeometry(0.37, 0.16, 0.64));
  const lineaT = new THREE.LineSegments(aristasT, new THREE.LineBasicMaterial({ color: 0x141414 }));
  telefonoCelda.add(lineaT);
  telefonoCelda.visible = false;
  telefonoCelda.name = 'telefono_celda';
  celda.grupo.add(telefonoCelda);

  // Puente al espacio exterior (beat 04)
  const puente = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.45, 0.45), crearMaterialToon(0xfbbf24));
  puente.position.set(0, 1.4, 0);
  puente.rotation.z = -0.62;
  puente.castShadow = true;
  const aristasPu = new THREE.EdgesGeometry(new THREE.BoxGeometry(5.3, 0.49, 0.49));
  const lineaPu = new THREE.LineSegments(aristasPu, new THREE.LineBasicMaterial({ color: 0x141414 }));
  puente.add(lineaPu);
  puente.visible = false;
  puente.name = 'puente_espacio';
  base.escena.add(puente);

  const destino = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), crearMaterialToon(0xfacc15));
  destino.position.set(2.9, 5.6, 0);
  destino.castShadow = true;
  const aristasD = new THREE.EdgesGeometry(new THREE.SphereGeometry(0.30, 12, 12));
  const lineaD = new THREE.LineSegments(aristasD, new THREE.LineBasicMaterial({ color: 0x141414 }));
  destino.add(lineaD);
  destino.visible = false;
  destino.name = 'destino_espacio';
  base.escena.add(destino);

  // Barras de dato/porcentaje (beats 07, 08)
  const barraDato = [];
  for (let i = 0; i < 3; i++) {
    const b = crearCaja(0x3b82f6, 1.1, 0.6, 0.45, -1.5 + i * 1.5, 1.3, 0);
    b.visible = false;
    b.name = `barra_dato_${i}`;
    barraDato.push(b);
  }

  // Silla vacía (beat 09)
  const sillaVacia = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 1.0), crearMaterialToon(0xc99d6b));
  sillaVacia.position.set(0, 0.42, -0.3);
  sillaVacia.castShadow = true;
  sillaVacia.receiveShadow = true;
  const aristasS = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.42, 0.16, 1.02));
  const lineaS = new THREE.LineSegments(aristasS, new THREE.LineBasicMaterial({ color: 0x141414 }));
  sillaVacia.add(lineaS);
  sillaVacia.visible = false;
  sillaVacia.name = 'silla_vacia';
  oficina.grupo.add(sillaVacia);

  // 5. Polvo de impacto determinista (reutilizable entre beats)
  const polvoCentro = crearPolvoImpacto(new THREE.Vector3(0, 0, 0), 0, {
    cantidad: 8, duracion: 0.65, radioDispersion: 0.95, radioEsfera: 0.16, semilla: 101,
  });
  polvoCentro.grupo.visible = false;
  base.escena.add(polvoCentro.grupo);

  const polvoIzq = crearPolvoImpacto(new THREE.Vector3(0, 0, 0), 0, {
    cantidad: 8, duracion: 0.65, radioDispersion: 0.90, radioEsfera: 0.15, semilla: 202,
  });
  polvoIzq.grupo.visible = false;
  base.escena.add(polvoIzq.grupo);

  const polvoDer = crearPolvoImpacto(new THREE.Vector3(0, 0, 0), 0, {
    cantidad: 8, duracion: 0.65, radioDispersion: 0.90, radioEsfera: 0.15, semilla: 303,
  });
  polvoDer.grupo.visible = false;
  base.escena.add(polvoDer.grupo);

  // 6. Letreros 3D (texto sin fuentes externas)
  const letreros = {};
  const datosLetreros = {
    tituloPanama: { texto: 'ALCALDE DESDE PANAMÁ', ancho: 5.2, alto: 1.1 },
    titulo2026: { texto: 'LOS MÁS SURREALISTAS DE 2026', ancho: 6.4, alto: 1.1 },
    casoCantón: { texto: 'NUNCA PISÓ SU CANTÓN', ancho: 5.0, alto: 1.0 },
    casoPuente: { texto: 'PUENTE AL ESPACIO EXTERIOR', ancho: 6.0, alto: 1.0 },
    casoTelefono: { texto: 'GOBIERNA POR TELÉFONO', ancho: 5.2, alto: 1.0 },
    casoManabi: { texto: 'MANABÍ', ancho: 3.4, alto: 1.0 },
    casoPanama: { texto: 'PANAMÁ', ancho: 3.4, alto: 1.0 },
    datoTres: { texto: 'MENOS DEL 30 %', ancho: 4.2, alto: 1.1 },
    cierre: { texto: 'COMENTA Y COMPARTE', ancho: 5.4, alto: 1.1 },
    reflexion: { texto: 'VOTO INFORMADO', ancho: 4.8, alto: 1.0 },
  };
  for (const [clave, cfg] of Object.entries(datosLetreros)) {
    const l = crearLetrero3D(cfg.texto, { ancho: cfg.ancho, alto: cfg.alto, nombre: clave });
    l.mesh.visible = false;
    base.escena.add(l.mesh);
    letreros[clave] = l;
  }

  // 7. Registrar los 10 beats (57.0 s exactos = 1.710 frames @ 30 fps)
  const beatsBrutos = [
    beat01, beat02, beat03, beat04, beat05,
    beat06, beat07, beat08, beat09, beat10,
  ];

  // Inyectar referencias compartidas en ctx.objetos durante preparar() del primer beat
  const beats = beatsBrutos.map((beat, idx) =>
    idx === 0
      ? {
          ...beat,
          preparar(ctx) {
            ctx.objetos.oficina = oficina;
            ctx.objetos.celda = celda;
            ctx.objetos.pantallaVideo = pantallaVideo;
            ctx.objetos.telefonoCelda = telefonoCelda;
            ctx.objetos.espacio = { puente, destino };
            ctx.objetos.barraDato = barraDato;
            ctx.objetos.sillaVacia = sillaVacia;
            ctx.objetos.polvoCentro = polvoCentro;
            ctx.objetos.polvoIzq = polvoIzq;
            ctx.objetos.polvoDer = polvoDer;
            ctx.objetos.letreros = letreros;
            ctx.objetos.cintillo = cintillo;
            if (beat.preparar) beat.preparar(ctx);
          },
        }
      : beat
  );

  const beatsSincronizados = sincronizarBeatsConProyecto(beats, manifiesto);

  const lineaTiempo = crearTimeline(base, hud, beatsSincronizados, {
    idProyecto: manifiesto.id,
    fpsPorDefecto: manifiesto.fps || 30,
  });

  window.__VIDEOCODE_CTX__ = lineaTiempo.ctx;
}

iniciarProyecto();
