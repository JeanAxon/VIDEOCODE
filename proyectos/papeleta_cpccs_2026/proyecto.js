import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { crearMaterialToon } from '@motor/materiales.js';
import { crearFlecha3D } from '@libreria/diagramas.js';
import { crearPolvoImpacto, crearLluviaObjetos } from '@libreria/fx.js';
import manifiesto from './proyecto.json';

import { precargarMemes, crearVisorMemes } from './utileria/visorMemes.js';
import {
  crearDioramaElectoral,
  crearUrnaElectoral,
  crearPapeleta3D,
  crearSelloGigante,
  crearMatriz40Postulantes,
  crearMazoTCE,
  crearBarrasCPCCS,
  crearDiplomasAcademicos,
  crearLineaTiempoTrayectoria,
  crearLibroCodigoDemocracia,
  crearBalanzaElectoral,
  crearDiagramaSuplente,
} from './utileria/escenaElectoral.js';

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
import { beat11 } from './beats/beat_11.js';
import { beat12 } from './beats/beat_12.js';
import { beat13 } from './beats/beat_13.js';
import { beat14 } from './beats/beat_14.js';
import { beat15 } from './beats/beat_15.js';
import { beat16 } from './beats/beat_16.js';
import { beat17 } from './beats/beat_17.js';
import { beat18 } from './beats/beat_18.js';
import { beat19 } from './beats/beat_19.js';
import { beat20 } from './beats/beat_20.js';
import { beat21 } from './beats/beat_21.js';
import { beat22 } from './beats/beat_22.js';
import { beat23 } from './beats/beat_23.js';
import { beat24 } from './beats/beat_24.js';

const contenedor = document.getElementById('app');

async function iniciarProyecto() {
  await precargarMemes();

  const base = crearEscenaBase({
    contenedor,
    colorFondo: 0xf4d2ae,
    frustumAltura: 9.8,
    grosorContorno: 1.35,
  });

  const hud = crearHUD({ contenedor });
  const visorMemes = crearVisorMemes(contenedor);

  const diorama = crearDioramaElectoral();
  base.escena.add(diorama.grupo);

  const urna = crearUrnaElectoral();
  urna.grupo.visible = false;
  base.escena.add(urna.grupo);

  const papeleta3D = crearPapeleta3D();
  papeleta3D.grupo.visible = false;
  base.escena.add(papeleta3D.grupo);

  const selloTrampa = crearSelloGigante({ texto: '¿TRAMPA?', colorHex: 0xe5392e });
  selloTrampa.grupo.visible = false;
  base.escena.add(selloTrampa.grupo);

  const selloNulo = crearSelloGigante({ texto: 'NULO', colorHex: 0xe5392e });
  selloNulo.grupo.visible = false;
  base.escena.add(selloNulo.grupo);

  const matriz40 = crearMatriz40Postulantes();
  matriz40.grupo.visible = false;
  base.escena.add(matriz40.grupo);

  const mazoTCE = crearMazoTCE();
  mazoTCE.grupo.visible = false;
  base.escena.add(mazoTCE.grupo);

  const barrasCPCCS = crearBarrasCPCCS();
  barrasCPCCS.grupo.visible = false;
  base.escena.add(barrasCPCCS.grupo);

  const diplomas = crearDiplomasAcademicos();
  diplomas.grupo.visible = false;
  base.escena.add(diplomas.grupo);

  const lineaTiempoTray = crearLineaTiempoTrayectoria();
  lineaTiempoTray.grupo.visible = false;
  base.escena.add(lineaTiempoTray.grupo);

  const libroCodigo = crearLibroCodigoDemocracia();
  libroCodigo.grupo.visible = false;
  base.escena.add(libroCodigo.grupo);

  const balanza = crearBalanzaElectoral();
  balanza.grupo.visible = false;
  base.escena.add(balanza.grupo);

  const diagramaSuplente = crearDiagramaSuplente();
  diagramaSuplente.grupo.visible = false;
  base.escena.add(diagramaSuplente.grupo);

  const flechaA = crearFlecha3D({ colorHex: 0xf97316, grosor: 0.08, longitudPunta: 0.32, nombre: 'flecha_a' });
  flechaA.grupo.visible = false;
  base.escena.add(flechaA.grupo);

  const polvoCentro = crearPolvoImpacto(new THREE.Vector3(0, 0.1, 0), 0, {
    cantidad: 8,
    duracion: 0.65,
    radioDispersion: 1.05,
    radioEsfera: 0.16,
    semilla: 404,
  });
  polvoCentro.grupo.visible = false;
  base.escena.add(polvoCentro.grupo);

  const geoHojaLluvia = new THREE.BoxGeometry(0.42, 0.02, 0.3);
  const matHojaLluvia = crearMaterialToon(0xf6b88e);
  const lluviaPapeletas = crearLluviaObjetos(geoHojaLluvia, matHojaLluvia, {
    cantidad: 36,
    tInicio: 0,
    ventanaAparicion: 2.2,
    alturaMin: 2.8,
    alturaMax: 4.5,
    radioX: 2.6,
    radioZ: 2.2,
    alturaSuelo: 0.12,
    semilla: 2026,
  });
  lluviaPapeletas.malla.visible = false;
  base.escena.add(lluviaPapeletas.malla);

  const beatsBrutos = [
    beat01, beat02, beat03, beat04, beat05, beat06, beat07, beat08,
    beat09, beat10, beat11, beat12, beat13, beat14, beat15, beat16,
    beat17, beat18, beat19, beat20, beat21, beat22, beat23, beat24,
  ];

  const beats = beatsBrutos.map((beat, idx) =>
    idx === 0
      ? {
          ...beat,
          preparar(ctx) {
            ctx.objetos.visorMemes = visorMemes;
            ctx.objetos.diorama = diorama;
            ctx.objetos.urna = urna;
            ctx.objetos.papeleta3D = papeleta3D;
            ctx.objetos.selloTrampa = selloTrampa;
            ctx.objetos.selloNulo = selloNulo;
            ctx.objetos.matriz40 = matriz40;
            ctx.objetos.mazoTCE = mazoTCE;
            ctx.objetos.barrasCPCCS = barrasCPCCS;
            ctx.objetos.diplomas = diplomas;
            ctx.objetos.lineaTiempo = lineaTiempoTray;
            ctx.objetos.libroCodigo = libroCodigo;
            ctx.objetos.balanza = balanza;
            ctx.objetos.diagramaSuplente = diagramaSuplente;
            ctx.objetos.flechaA = flechaA;
            ctx.objetos.polvoCentro = polvoCentro;
            ctx.objetos.lluviaPapeletas = lluviaPapeletas;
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
