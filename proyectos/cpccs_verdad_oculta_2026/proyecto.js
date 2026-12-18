import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import manifiesto from './proyecto.json';

import { crearTarjetas2D } from './utileria/tarjetas2d.js';
import { crearFXVisual } from './utileria/fxVisual.js';
import { precargarRetratoMartha, precargarBustoMartha, crearPersonajeMartha } from './utileria/personajeMartha.js';
import {
  crearLluviaMonedas,
  crearComparativa9SBU,
  crearPastelPresupuesto,
  crearRedPoderCPCCS,
  crearEngranajesTrabados,
  crearRejasEscandalo,
  crearMatriz100Votantes,
} from './utileria/animacionesAvanzadas.js';
import {
  crearDioramaPastel,
  crearUrnaCPCCS,
  crearPapeletaAnimada,
  crearCheque3D,
  crearPilasSueldo4Anios,
  crearEdificioCPCCS,
  crearLibroConstitucion2008,
  crearCincoPoderes,
  crearPanelAutoridades,
  crearEscudoCorte,
  crearSillasLigaAzul,
  crearRelojProrroga,
  crearMatriz40,
  crearBalanzaSinTraspasos,
  crearSelloRojo,
  crearBarrasUmbral,
  crearCalendario2031,
} from './utileria/escenaCPCCS.js';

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
  const [texturaCuerpo, texturaBusto] = await Promise.all([
    precargarRetratoMartha('./utileria/martha_cuerpo_completo.png'),
    precargarBustoMartha('./utileria/martha_ilustrada.png'),
  ]);

  const base = crearEscenaBase({
    contenedor,
    colorFondo: 0xf4d2ae,
    frustumAltura: 9.8,
    grosorContorno: 1.35,
  });

  const hud = crearHUD({ contenedor });
  const tarjetas2d = crearTarjetas2D(contenedor);
  const fxVisual = crearFXVisual(contenedor);
  base.escena.add(fxVisual.grupo3D);

  const diorama = crearDioramaPastel();
  base.escena.add(diorama.grupo);

  const martha = crearPersonajeMartha({ texturaRetrato: texturaCuerpo, escala: 1.0 });
  martha.grupo.visible = false;
  base.escena.add(martha.grupo);

  const urna = crearUrnaCPCCS();
  urna.grupo.visible = false;
  base.escena.add(urna.grupo);

  const papeleta3D = crearPapeletaAnimada({ texturaRetrato: texturaBusto });
  papeleta3D.grupo.visible = false;
  base.escena.add(papeleta3D.grupo);

  const cheque3D = crearCheque3D();
  cheque3D.grupo.visible = false;
  base.escena.add(cheque3D.grupo);

  const pilasSueldo = crearPilasSueldo4Anios();
  pilasSueldo.grupo.visible = false;
  base.escena.add(pilasSueldo.grupo);

  const edificioCPCCS = crearEdificioCPCCS();
  edificioCPCCS.grupo.visible = false;
  base.escena.add(edificioCPCCS.grupo);

  const libro2008 = crearLibroConstitucion2008();
  libro2008.grupo.visible = false;
  base.escena.add(libro2008.grupo);

  const cincoPoderes = crearCincoPoderes();
  cincoPoderes.grupo.visible = false;
  base.escena.add(cincoPoderes.grupo);

  const panelAutoridades = crearPanelAutoridades();
  panelAutoridades.grupo.visible = false;
  base.escena.add(panelAutoridades.grupo);

  const escudoCorte = crearEscudoCorte();
  escudoCorte.grupo.visible = false;
  base.escena.add(escudoCorte.grupo);

  const sillasLigaAzul = crearSillasLigaAzul();
  sillasLigaAzul.grupo.visible = false;
  base.escena.add(sillasLigaAzul.grupo);

  const relojProrroga = crearRelojProrroga();
  relojProrroga.grupo.visible = false;
  base.escena.add(relojProrroga.grupo);

  const matriz40 = crearMatriz40();
  matriz40.grupo.visible = false;
  base.escena.add(matriz40.grupo);

  const balanza = crearBalanzaSinTraspasos();
  balanza.grupo.visible = false;
  base.escena.add(balanza.grupo);

  const selloRojo = crearSelloRojo({ texto: 'NO (>54%)' });
  selloRojo.grupo.visible = false;
  base.escena.add(selloRojo.grupo);

  const barrasUmbral = crearBarrasUmbral();
  barrasUmbral.grupo.visible = false;
  base.escena.add(barrasUmbral.grupo);

  const calendario2031 = crearCalendario2031();
  calendario2031.grupo.visible = false;
  base.escena.add(calendario2031.grupo);

  const lluviaMonedas = crearLluviaMonedas();
  lluviaMonedas.malla.visible = false;
  base.escena.add(lluviaMonedas.malla);

  const comparativa9SBU = crearComparativa9SBU();
  comparativa9SBU.grupo.visible = false;
  base.escena.add(comparativa9SBU.grupo);

  const pastelPresupuesto = crearPastelPresupuesto();
  pastelPresupuesto.grupo.visible = false;
  base.escena.add(pastelPresupuesto.grupo);

  const redPoder = crearRedPoderCPCCS();
  redPoder.grupo.visible = false;
  base.escena.add(redPoder.grupo);

  const engranajesTrabados = crearEngranajesTrabados();
  engranajesTrabados.grupo.visible = false;
  base.escena.add(engranajesTrabados.grupo);

  const rejasEscandalo = crearRejasEscandalo();
  rejasEscandalo.grupo.visible = false;
  base.escena.add(rejasEscandalo.grupo);

  const matriz100 = crearMatriz100Votantes();
  matriz100.grupo.visible = false;
  base.escena.add(matriz100.grupo);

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
            ctx.objetos.tarjetas2d = tarjetas2d;
            ctx.objetos.fxVisual = fxVisual;
            ctx.objetos.diorama = diorama;
            ctx.objetos.martha = martha;
            ctx.objetos.urna = urna;
            ctx.objetos.papeleta3D = papeleta3D;
            ctx.objetos.cheque3D = cheque3D;
            ctx.objetos.pilasSueldo = pilasSueldo;
            ctx.objetos.edificioCPCCS = edificioCPCCS;
            ctx.objetos.libro2008 = libro2008;
            ctx.objetos.cincoPoderes = cincoPoderes;
            ctx.objetos.panelAutoridades = panelAutoridades;
            ctx.objetos.escudoCorte = escudoCorte;
            ctx.objetos.sillasLigaAzul = sillasLigaAzul;
            ctx.objetos.relojProrroga = relojProrroga;
            ctx.objetos.matriz40 = matriz40;
            ctx.objetos.balanza = balanza;
            ctx.objetos.selloRojo = selloRojo;
            ctx.objetos.barrasUmbral = barrasUmbral;
            ctx.objetos.calendario2031 = calendario2031;
            ctx.objetos.lluviaMonedas = lluviaMonedas;
            ctx.objetos.comparativa9SBU = comparativa9SBU;
            ctx.objetos.pastelPresupuesto = pastelPresupuesto;
            ctx.objetos.redPoder = redPoder;
            ctx.objetos.engranajesTrabados = engranajesTrabados;
            ctx.objetos.rejasEscandalo = rejasEscandalo;
            ctx.objetos.matriz100 = matriz100;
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
