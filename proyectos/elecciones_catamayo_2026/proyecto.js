import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { PALETA } from '@motor/materiales.js';
import { crearFlecha3D, crearFlujoCurva } from '@libreria/diagramas.js';
import { crearPolvoImpacto } from '@libreria/fx.js';
import manifiesto from './proyecto.json';

import {
  DATOS_CANDIDATOS,
  precargarRetratosCandidatos,
  crearPersonajeCandidato,
} from './utileria/personajeCandidato.js';
import {
  precargarFondoParque,
  crearParqueCatamayo,
} from './utileria/parqueCatamayo.js';
import {
  crearUrnaElectoral,
  crearLluviaPapeletas,
  crearBarraCandidato,
  crearEstudioDatos,
} from './utileria/urnaYBarras.js';
import { crearMapaParroquias } from './utileria/mapaParroquias.js';
import {
  crearPapeletaDemostrativa,
  crearGraficoDona,
  crearGrafico2023,
  crearTablaModelo,
  crearCoronaLider,
  crearSelloEmpate,
  crearBalanzaEscenarios,
} from './utileria/graficosElectorales.js';
import { crearCintilloModelo } from './utileria/estadoEscena.js';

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
import { beat25 } from './beats/beat_25.js';
import { beat26 } from './beats/beat_26.js';
import { beat27 } from './beats/beat_27.js';
import { beat28 } from './beats/beat_28.js';

const contenedor = document.getElementById('app');

async function iniciarProyecto() {
  // 1. Precargar todas las texturas PNG cel-shaded ANTES de marcar listo el timeline
  const [texturasRetratos, texturaFondoParque] = await Promise.all([
    precargarRetratosCandidatos(Object.keys(DATOS_CANDIDATOS)),
    precargarFondoParque(),
  ]);

  // 2. Escena base cel-shaded 720x1280 @ 30 fps
  const base = crearEscenaBase({
    contenedor,
    colorFondo: PALETA.cielo,
    frustumAltura: 10.0,
    grosorContorno: 1.35,
  });

  // 3. HUD superior + etiquetas 3D + cintillo discreto obligatorio
  const hud = crearHUD({ contenedor });
  const cintillo = crearCintilloModelo(contenedor);

  // 4. Los 3 escenarios principales (activados explícitamente por cada beat)
  const parque = crearParqueCatamayo({ texturaFondo: texturaFondoParque });
  parque.grupo.visible = false;
  base.escena.add(parque.grupo);

  const estudio = crearEstudioDatos();
  estudio.grupo.visible = false;
  base.escena.add(estudio.grupo);

  const parroquias = crearMapaParroquias();
  parroquias.grupo.visible = false;
  base.escena.add(parroquias.grupo);

  // 5. Los 7 personajes candidatos con caricatura real + cuerpo 3D articulado
  const candidatos = {};
  for (const id of Object.keys(DATOS_CANDIDATOS)) {
    const p = crearPersonajeCandidato(id, {
      texturaRetrato: texturasRetratos[id],
    });
    p.grupo.visible = false;
    base.escena.add(p.grupo);
    candidatos[id] = p;
  }

  // 6. Barras 3D del Top 3, Otros 4, Barra 2023 y Bloque 21,1%
  const barrasTop3 = {
    armando_figueroa: crearBarraCandidato({ colorHex: 0x6d28d9, nombre: 'barra_figueroa' }),
    rommel_duran: crearBarraCandidato({ colorHex: 0xf2b705, nombre: 'barra_duran' }),
    juan_altamirano: crearBarraCandidato({ colorHex: 0x16a34a, nombre: 'barra_altamirano' }),
  };
  for (const b of Object.values(barrasTop3)) {
    b.grupo.visible = false;
    base.escena.add(b.grupo);
  }

  const barrasOtros4 = {
    nora_arias: crearBarraCandidato({ colorHex: 0xea580c, ancho: 0.96, profundidad: 0.78, nombre: 'barra_nora' }),
    julio_pena: crearBarraCandidato({ colorHex: 0xdc2626, ancho: 0.96, profundidad: 0.78, nombre: 'barra_julio' }),
    guadalupe_herrera: crearBarraCandidato({ colorHex: 0x1d4ed8, ancho: 0.96, profundidad: 0.78, nombre: 'barra_guadalupe' }),
    alondra_calva: crearBarraCandidato({ colorHex: 0x0284c7, ancho: 0.96, profundidad: 0.78, nombre: 'barra_alondra' }),
  };
  for (const b of Object.values(barrasOtros4)) {
    b.grupo.visible = false;
    base.escena.add(b.grupo);
  }

  const barra2023 = crearBarraCandidato({ colorHex: 0x2563eb, ancho: 1.55, profundidad: 1.05, nombre: 'barra_2023' });
  barra2023.grupo.visible = false;
  base.escena.add(barra2023.grupo);

  const bloque21 = crearBarraCandidato({ colorHex: 0x64748b, ancho: 1.25, profundidad: 0.92, nombre: 'bloque_21' });
  bloque21.grupo.visible = false;
  base.escena.add(bloque21.grupo);

  // 7. Urna electoral 3D, flechas 3D temporales, polvo de impacto y lluvia de papeletas
  const urna = crearUrnaElectoral();
  urna.visible = false;
  base.escena.add(urna);

  const flechaA = crearFlecha3D({ colorHex: 0xe5392e, grosor: 0.085, longitudPunta: 0.34, nombre: 'flecha_a' });
  flechaA.grupo.visible = false;
  base.escena.add(flechaA.grupo);

  const flechaB = crearFlecha3D({ colorHex: 0x16a34a, grosor: 0.085, longitudPunta: 0.34, nombre: 'flecha_b' });
  flechaB.grupo.visible = false;
  base.escena.add(flechaB.grupo);

  const polvoCentro = crearPolvoImpacto(new THREE.Vector3(0, 0, 0), 0, {
    cantidad: 8,
    duracion: 0.65,
    radioDispersion: 0.95,
    radioEsfera: 0.16,
    semilla: 101,
  });
  polvoCentro.grupo.visible = false;
  base.escena.add(polvoCentro.grupo);

  const polvoIzq = crearPolvoImpacto(new THREE.Vector3(0, 0, 0), 0, {
    cantidad: 8,
    duracion: 0.65,
    radioDispersion: 0.90,
    radioEsfera: 0.15,
    semilla: 202,
  });
  polvoIzq.grupo.visible = false;
  base.escena.add(polvoIzq.grupo);

  const polvoDer = crearPolvoImpacto(new THREE.Vector3(0, 0, 0), 0, {
    cantidad: 8,
    duracion: 0.65,
    radioDispersion: 0.90,
    radioEsfera: 0.15,
    semilla: 303,
  });
  polvoDer.grupo.visible = false;
  base.escena.add(polvoDer.grupo);

  const lluviaPapeletas = crearLluviaPapeletas({ tInicio: 0, cantidad: 44, semilla: 2026 });
  lluviaPapeletas.malla.visible = false;
  base.escena.add(lluviaPapeletas.malla);

  // 7b. Gráficos, tablas, papeleta demostrativa, corona #1, sello y balanza 3D
  const papeletaDemo = crearPapeletaDemostrativa({ escala: 1.0 });
  papeletaDemo.grupo.visible = false;
  base.escena.add(papeletaDemo.grupo);

  const graficoDona = crearGraficoDona();
  graficoDona.grupo.visible = false;
  base.escena.add(graficoDona.grupo);

  const grafico2023 = crearGrafico2023();
  grafico2023.grupo.visible = false;
  base.escena.add(grafico2023.grupo);

  const tablaModelo = crearTablaModelo(contenedor);

  const coronaLider = crearCoronaLider();
  coronaLider.visible = false;
  base.escena.add(coronaLider);

  const selloEmpate = crearSelloEmpate();
  selloEmpate.visible = false;
  base.escena.add(selloEmpate);

  const balanzaEscenarios = crearBalanzaEscenarios();
  balanzaEscenarios.grupo.visible = false;
  base.escena.add(balanzaEscenarios.grupo);

  const flujoConversion = crearFlujoCurva(
    [
      new THREE.Vector3(-1.65, 2.35, 0.25),
      new THREE.Vector3(0.0, 3.25, 0.55),
      new THREE.Vector3(1.65, 2.65, 0.25),
    ],
    { colorHex: 0xfacc15, cantidad: 20, radio: 0.08, velocidad: 0.55, forma: 'capsula', nombre: 'flujo_conversion' }
  );
  flujoConversion.malla.visible = false;
  base.escena.add(flujoConversion.malla);

  // 8. Registrar los 28 beats (150.0 s exactos = 4.500 frames @ 30 fps)
  //    Sin hooks por sufijo de beat.id: cada beat configura explícitamente su escena.
  const beatsBrutos = [
    beat01, beat02, beat03, beat04, beat05, beat06, beat07,
    beat08, beat09, beat10, beat11, beat12, beat13, beat14,
    beat15, beat16, beat17, beat18, beat19, beat20, beat21,
    beat22, beat23, beat24, beat25, beat26, beat27, beat28,
  ];

  // Inyectar referencias compartidas en ctx.objetos durante preparar() del primer beat
  const beats = beatsBrutos.map((beat, idx) =>
    idx === 0
      ? {
          ...beat,
          preparar(ctx) {
            ctx.objetos.parque = parque;
            ctx.objetos.estudio = estudio;
            ctx.objetos.parroquias = parroquias;
            ctx.objetos.candidatos = candidatos;
            ctx.objetos.barrasTop3 = barrasTop3;
            ctx.objetos.barrasOtros4 = barrasOtros4;
            ctx.objetos.barra2023 = barra2023;
            ctx.objetos.bloque21 = bloque21;
            ctx.objetos.urna = urna;
            ctx.objetos.flechaA = flechaA;
            ctx.objetos.flechaB = flechaB;
            ctx.objetos.polvoCentro = polvoCentro;
            ctx.objetos.polvoIzq = polvoIzq;
            ctx.objetos.polvoDer = polvoDer;
            ctx.objetos.lluviaPapeletas = lluviaPapeletas;
            ctx.objetos.papeletaDemo = papeletaDemo;
            ctx.objetos.graficoDona = graficoDona;
            ctx.objetos.grafico2023 = grafico2023;
            ctx.objetos.tablaModelo = tablaModelo;
            ctx.objetos.coronaLider = coronaLider;
            ctx.objetos.selloEmpate = selloEmpate;
            ctx.objetos.balanzaEscenarios = balanzaEscenarios;
            ctx.objetos.flujoConversion = flujoConversion;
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
