// Entrada principal del proyecto buffett_como_respirar_v2 (Anexo D · 2:16) en VIDEOCODE
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import manifiesto from './proyecto.json';

import { PALETA_BUFFETT } from './utileria/paleta.js';
import { crearTableroBarrio } from './utileria/tablero_barrio.js';
import {
  crearFichasFormulas,
  crearChispasFrio,
  crearNubesPanaderia,
  crearOndasMegafono,
  crearEstelaNieve,
  crearLluviaEstilizada,
} from './utileria/fx.js';
import { crearArbolReloj } from './utileria/arbol_reloj.js';
import { crearCajaRefrescos } from './utileria/caja_refrescos.js';
import { crearPanaderiaEsquina } from './utileria/panaderia_esquina.js';
import { crearCasaVecino } from './utileria/casa_vecino.js';
import { crearMesaCotidiana } from './utileria/mesa_cotidiana.js';
import { crearColinaNieve } from './utileria/colina_nieve.js';
import { crearEscenaPaciencia } from './utileria/escena_paciencia.js';
import { precargarRetratoBuffett, crearPersonajeBuffett } from './utileria/personaje_buffett.js';
import { crearCapaEditorial } from './utileria/capa_editorial.js';
import { crearTarjetasReglas } from './utileria/tarjetas_reglas.js';
import { crearBalanzaNegocio, crearChocolateria1972 } from './utileria/balanza.js';
import {
  crearSiluetasEspejo,
  crearPeriodicoCrisis2008,
  crearBurbujaPuntocom,
  crearCalendarioAcciones11,
} from './utileria/extras_anexo_d.js';

import { beat01 } from './beats/beat_01.js';
import { beat02 } from './beats/beat_02.js';
import { beat03 } from './beats/beat_03.js';
import { beat04 } from './beats/beat_04.js';
import { beat05 } from './beats/beat_05.js';
import { beat06 } from './beats/beat_06.js';
import { beat07 } from './beats/beat_07.js';
import { beat08 } from './beats/beat_08.js';

const contenedor = document.getElementById('app');

async function iniciarProyecto() {
  const texturaBuffett = await precargarRetratoBuffett('./utileria/buffett_caricatura.png');

  const base = crearEscenaBase({
    contenedor,
    colorFondo: PALETA_BUFFETT.tintaNoticia,
    frustumAltura: 10.0,
    grosorContorno: 1.9,
  });

  const hud = crearHUD({ contenedor });
  const editorial = crearCapaEditorial(contenedor);

  const tablero = crearTableroBarrio();
  tablero.grupo.scale.set(0.28, 1.0, 0.28);
  tablero.grupo.visible = false;
  base.escena.add(tablero.grupo);

  // Props reutilizados de v1
  const arbolReloj = crearArbolReloj();
  const cajaRefrescos = crearCajaRefrescos();
  const panaderia = crearPanaderiaEsquina();
  const casaVecino = crearCasaVecino();
  const mesaCotidiana = crearMesaCotidiana();
  const colinaNieve = crearColinaNieve();
  const escenaPaciencia = crearEscenaPaciencia();
  const buffett = crearPersonajeBuffett({ texturaRetrato: texturaBuffett, escala: 1.0 });

  // Props nuevos v2 (Sección 4.3 + Anexo C + Anexo D)
  const tarjetasReglas = crearTarjetasReglas();
  const balanza = crearBalanzaNegocio();
  const chocolateria1972 = crearChocolateria1972();
  const siluetasEspejo = crearSiluetasEspejo();
  const periodico2008 = crearPeriodicoCrisis2008();
  const burbujaPuntocom = crearBurbujaPuntocom();
  const calendario11 = crearCalendarioAcciones11();

  // Efectos deterministas (semilla 1930+)
  const fxFormulas = crearFichasFormulas(1930);
  const fxChispas = crearChispasFrio(1931);
  const fxNubes = crearNubesPanaderia(1932);
  const fxOndas = crearOndasMegafono();
  const fxNieve = crearEstelaNieve(1933);
  const fxLluvia = crearLluviaEstilizada(1934);

  const todos = [
    arbolReloj,
    cajaRefrescos,
    panaderia,
    casaVecino,
    mesaCotidiana,
    colinaNieve,
    escenaPaciencia,
    buffett,
    tarjetasReglas,
    balanza,
    chocolateria1972,
    siluetasEspejo,
    periodico2008,
    burbujaPuntocom,
    calendario11,
    fxFormulas,
    fxChispas,
    fxNubes,
    fxOndas,
    fxNieve,
    fxLluvia,
  ];
  for (const item of todos) {
    item.grupo.visible = false;
    base.escena.add(item.grupo);
  }

  const beatsBrutos = [beat01, beat02, beat03, beat04, beat05, beat06, beat07, beat08];

  const beats = beatsBrutos.map((beat, idx) =>
    idx === 0
      ? {
          ...beat,
          preparar(ctx) {
            ctx.objetos.editorial = editorial;
            ctx.objetos.tablero = tablero;
            ctx.objetos.arbolReloj = arbolReloj;
            ctx.objetos.cajaRefrescos = cajaRefrescos;
            ctx.objetos.panaderia = panaderia;
            ctx.objetos.casaVecino = casaVecino;
            ctx.objetos.mesaCotidiana = mesaCotidiana;
            ctx.objetos.colinaNieve = colinaNieve;
            ctx.objetos.escenaPaciencia = escenaPaciencia;
            ctx.objetos.buffett = buffett;
            ctx.objetos.tarjetasReglas = tarjetasReglas;
            ctx.objetos.balanza = balanza;
            ctx.objetos.chocolateria1972 = chocolateria1972;
            ctx.objetos.siluetasEspejo = siluetasEspejo;
            ctx.objetos.periodico2008 = periodico2008;
            ctx.objetos.burbujaPuntocom = burbujaPuntocom;
            ctx.objetos.calendario11 = calendario11;
            ctx.objetos.fxFormulas = fxFormulas;
            ctx.objetos.fxChispas = fxChispas;
            ctx.objetos.fxNubes = fxNubes;
            ctx.objetos.fxOndas = fxOndas;
            ctx.objetos.fxNieve = fxNieve;
            ctx.objetos.fxLluvia = fxLluvia;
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
