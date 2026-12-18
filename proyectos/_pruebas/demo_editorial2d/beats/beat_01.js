// beat_01.js — mundo parque persistente: chica y perro caminan; la camara inicia el plano continuo.
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import {
  crearEscenaEditorial2D,
  crearCasaEditorial2D,
  crearArbolEditorial2D,
  crearPersonajeEditorial2D,
  crearPerroEditorial2D,
  crearSillaEditorial2D,
  crearElSvg,
  asegurarSvgContenedor,
  hash01,
  lim,
  modPositivo,
  obtenerMundoEditorial2D,
  calcularPlanoPersonaje,
  interpolarCamaraContinua,
  aplicarCamaraContinua
} from '@libreria/editorial2d/index.js';

const SUELO_Y = 975;
const TILE_MUNDO = 1440;

/**
 * Mundo parque completo (compartido por beat_01 y beat_02): se construye una sola vez.
 * El estado mutable se fija desde cada beat en cada fotograma, sin acumular deltas.
 */
export function construirMundoParque(padreSvg) {
  const escena = crearEscenaEditorial2D(padreSvg, { ambiente: 'parque_dia', sueloY: SUELO_Y });

  const grupoCasas = crearElSvg('g', {}, escena.capas.lejana);
  const casas = [];
  const configuracionesCasas = [
    { ancho: 300, alto: 240, pisos: 2, colorFachada: '#f2d5a0', colorTecho: '#b55242', semilla: 21 },
    { ancho: 340, alto: 285, pisos: 2, colorFachada: '#a8d3b8', colorTecho: '#5d7a6e', semilla: 33 },
    { ancho: 280, alto: 225, pisos: 1, colorFachada: '#f2b8c6', colorTecho: '#7a4a3a', semilla: 47 }
  ];
  const desfasesCasas = [40, 520, 1000];
  for (let tTile = -1; tTile <= 1; tTile++) {
    for (let i = 0; i < configuracionesCasas.length; i++) {
      casas.push(crearCasaEditorial2D(grupoCasas, {
        ...configuracionesCasas[i],
        x: tTile * TILE_MUNDO + desfasesCasas[i],
        ySuelo: 845,
        chimenea: i !== 1
      }));
    }
  }

  const grupoArboles = crearElSvg('g', {}, escena.capas.media);
  const arboles = [];
  const desfasesArboles = [300, 820, 1260];
  for (let tTile = -1; tTile <= 1; tTile++) {
    for (let i = 0; i < desfasesArboles.length; i++) {
      arboles.push(crearArbolEditorial2D(grupoArboles, {
        tipo: i === 1 ? 'pino' : 'frondoso',
        x: tTile * TILE_MUNDO + desfasesArboles[i],
        ySuelo: 888,
        escala: 1.18 + i * 0.1,
        colorCopa: ['#3f915f', '#2f7d4f', '#57aa6b'][i],
        semilla: 31 + i * 17 + tTile * 3
      }));
    }
  }
  const coloresFlores = ['#ff5f6d', '#ffd23f', '#ffffff', '#ff8ac2', '#7ee0a3'];
  for (let i = 0; i < 54; i++) {
    const cxArbusto = -1600 + i * 60 + hash01(i * 5.7 + 1) * 20;
    crearElSvg('circle', { cx: cxArbusto.toFixed(1), cy: 812, r: (15 + hash01(i * 3.9 + 2) * 10).toFixed(1), fill: i % 2 ? '#1e5c3a' : '#4da869' }, grupoArboles);
  }
  for (let i = 0; i < 72; i++) {
    const indiceColor = Math.floor(hash01(i * 11.3 + 7) * coloresFlores.length) % coloresFlores.length;
    crearElSvg('circle', {
      cx: (-1600 + hash01(i * 7.7 + 5) * 3200).toFixed(1),
      cy: (798 + hash01(i * 3.9 + 2) * 46).toFixed(1),
      r: (4 + hash01(i * 6.3 + 3) * 4).toFixed(1),
      fill: coloresFlores[indiceColor]
    }, grupoArboles);
  }

  const estado = { expresionHombre: 'alegre', giroHombre: 0, mirarHombre: 0 };

  const banca = crearSillaEditorial2D(escena.capas.entidades, {
    tipo: 'banca', x: 150, ySuelo: 935, color: '#8a5f3d', direccion: -1
  });
  escena.registrarProp(banca, { zSuelo: 935 });

  const marcoPersonaje = crearElSvg('g', {}, escena.capas.entidades);
  const chica = crearPersonajeEditorial2D(marcoPersonaje, {
    preset: 'chica_editorial',
    escala: 1.0,
    direccion: -1,
    sueloY: SUELO_Y,
    x: 335,
    idInstancia: 'mundo-parque-chica'
  });
  escena.registrarPersonaje(chica, {
    grupo: marcoPersonaje,
    zSuelo: SUELO_Y,
    actualizar: (tSeg) => chica.actualizar(tSeg, { accion: 'caminar', expresion: 'alegre', direccion: -1 })
  });

  const marcoPerro = crearElSvg('g', {}, escena.capas.entidades);
  const perro = crearPerroEditorial2D(marcoPerro, {
    idInstancia: 'mundo-parque-perro',
    x: 578,
    ySuelo: 990,
    escala: 0.95,
    colorPelaje: '#c98d5a',
    direccion: -1
  });
  escena.registrarCriatura(perro, {
    grupo: marcoPerro,
    zSuelo: 990,
    actualizar: (tSeg) => perro.actualizar(tSeg, { accion: 'caminar', direccion: -1 })
  });

  const marcoHombre = crearElSvg('g', { opacity: 0 }, escena.capas.entidades);
  const hombre = crearPersonajeEditorial2D(marcoHombre, {
    preset: 'hombre_casual',
    escala: 1.0,
    direccion: -1,
    sueloY: SUELO_Y,
    x: 560,
    idInstancia: 'mundo-parque-hombre'
  });
  escena.registrarPersonaje(hombre, {
    grupo: marcoHombre,
    zSuelo: SUELO_Y,
    actualizar: (tSeg) => hombre.actualizar(tSeg, {
      accion: 'caminar',
      expresion: estado.expresionHombre,
      direccion: -1,
      giroCabeza: estado.giroHombre,
      mirarX: estado.mirarHombre
    })
  });

  return {
    escena,
    grupo: escena.grupo,
    contenedorSvg: escena.contenedorSvg,
    chica,
    perro,
    hombre,
    casas,
    arboles,
    grupoCasas,
    grupoArboles,
    marcoPersonaje,
    marcoPerro,
    marcoHombre,
    banca,
    estado
  };
}

export const pulso01 = componerBeatPapel2D({
  numero: 1,
  id: 'beat_01',
  fondo: '#2d8e65',
  titular: false,
  bomba: false,
  subtitulos: false,
  semilla: 101,
  construir({ capas }) {
    const { mundo } = obtenerMundoEditorial2D(
      window.__VIDEOCODE_CTX__,
      'parque',
      () => construirMundoParque(capas.heroe),
      { padreSvg: capas.heroe }
    );

    const svgMedio = asegurarSvgContenedor(capas.medio);
    const svgFrente = asegurarSvgContenedor(capas.frente);
    const grupoMedio = crearElSvg('g', {}, svgMedio);
    const grupoFrente = crearElSvg('g', {}, svgFrente);
    for (let i = 0; i < 5; i++) {
      crearElSvg('ellipse', { cx: 90 + hash01(i * 17.3 + 3) * 540, cy: SUELO_Y - 30 - hash01(i * 7.9 + 1) * 36, rx: 26 + hash01(i * 11.1) * 34, ry: 10 + hash01(i * 5.3) * 8, fill: '#2e7d55', opacity: 0.55 }, grupoMedio);
    }
    for (let i = 0; i < 10; i++) {
      crearElSvg('circle', { cx: 70 + hash01(i * 23.7 + 8) * 580, cy: 330 + hash01(i * 13.1 + 4) * 580, r: 2 + hash01(i * 3.3) * 2.5, fill: '#ffffff', opacity: 0.32 }, grupoFrente);
    }
    const fxPantalla = crearFXPantalla(capas.frente);

    return {
      mundo,
      escena: mundo.escena,
      personaje: mundo.chica,
      perro: mundo.perro,
      casas: mundo.casas,
      arboles: mundo.arboles,
      grupoCasas: mundo.grupoCasas,
      grupoArboles: mundo.grupoArboles,
      grupoMedio,
      grupoFrente,
      fxPantalla,
      marcoPersonaje: mundo.marcoPersonaje,
      marcoPerro: mundo.marcoPerro,
      marcoHombre: mundo.marcoHombre
    };
  },
  render(elementos, tSeg, { tBomba }) {
    const velocidad = elementos.personaje.velocidadSueloBase;
    const progresoBeat = lim(tSeg / 4, 0, 1);
    const tBombaSeg = Number.isFinite(tBomba) ? (tBomba > 1 ? tBomba : tBomba * 4) : 2;
    const inicioBomba = lim(tBombaSeg / 4, 0, 1);
    elementos.fxPantalla.flash(progresoBeat, { inicio: inicioBomba, duracion: 0.08 });
    elementos.fxPantalla.lineasImpacto(progresoBeat, { inicio: inicioBomba, duracion: 0.22 });

    elementos.marcoHombre.setAttribute('opacity', '0');
    const desplazamientoPersonajeX = 45 - tSeg * 22.5;
    elementos.marcoPersonaje.setAttribute('transform', `translate(${desplazamientoPersonajeX.toFixed(2)}, 0)`);
    elementos.marcoPerro.setAttribute('transform', `translate(${desplazamientoPersonajeX.toFixed(2)}, 0)`);

    const desplazamientoCasas = modPositivo(velocidad * 0.22 * tSeg, TILE_MUNDO);
    elementos.grupoCasas.setAttribute('transform', `translate(${desplazamientoCasas.toFixed(2)}, 0)`);
    const desplazamientoArboles = modPositivo(velocidad * 0.45 * tSeg, TILE_MUNDO);
    elementos.grupoArboles.setAttribute('transform', `translate(${desplazamientoArboles.toFixed(2)}, 0)`);

    const desplazamientoMedio = modPositivo(velocidad * 0.45 * tSeg, 1200);
    elementos.grupoMedio.setAttribute('transform', `translate(${desplazamientoMedio.toFixed(2)}, 0)`);
    const desplazamientoFrente = modPositivo(90 * tSeg, 720);
    elementos.grupoFrente.setAttribute('transform', `translate(${(-desplazamientoFrente).toFixed(2)}, 0)`);

    for (const casa of elementos.casas) casa.actualizar(tSeg);
    for (const arbol of elementos.arboles) arbol.actualizar(tSeg);

    elementos.escena.actualizar(tSeg, { velocidadSuelo: velocidad, direccion: -1 });

    const planoGeneral = calcularPlanoPersonaje(elementos.personaje, 'plano_general', { x: 335, sueloY: SUELO_Y, direccion: -1, aireMirada: 30 });
    const planoMedio = calcularPlanoPersonaje(elementos.personaje, 'plano_medio', { x: 335, sueloY: SUELO_Y, direccion: -1, aireMirada: 42, zoom: 1.45 });
    aplicarCamaraContinua(elementos.escena, interpolarCamaraContinua(planoGeneral, planoMedio, lim((tSeg - 2.2) / 1.8, 0, 1)));
  }
});
