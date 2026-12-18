// mundos.js — mundos persistentes editorial 2D por acto (parque, calle, casa).
// Cada mundo se construye una sola vez vía obtenerMundoEditorial2D (gestor de escena);
// los beats solo fijan poses desde el estado mutable y la cámara desde tSeg.
import {
  crearEscenaEditorial2D,
  crearCasaEditorial2D,
  crearArbolEditorial2D,
  crearPersonajeEditorial2D,
  crearPerroEditorial2D,
  crearMesaEditorial2D,
  crearSillaEditorial2D,
  crearElSvg,
  hash01
} from '@libreria/editorial2d/index.js';

const SUELO_Y = 975;
const TILE_MUNDO = 1440;

function registrarElenco(escena, elenco, estado, sockets = {}) {
  const marcos = {};
  for (const campo of ['chica', 'hombre', 'nino']) {
    const conf = elenco[campo];
    const marco = crearElSvg('g', campo === 'hombre' && sockets.ocultoInicial ? { opacity: 0 } : {}, escena.capas.entidades);
    const personaje = crearPersonajeEditorial2D(marco, {
      preset: conf.preset,
      escala: conf.escala || 1,
      direccion: -1,
      sueloY: conf.sueloY,
      x: conf.x,
      idInstancia: conf.idInstancia
    });
    escena.registrarPersonaje(personaje, {
      grupo: marco,
      zSuelo: conf.sueloY,
      actualizar: (tSeg) => {
        const e = estado[campo];
        personaje.actualizar(tSeg, {
          accion: e.accion,
          expresion: e.expresion,
          x: e.x,
          sueloY: e.sueloY,
          direccion: -1,
          giroCabeza: e.giroCabeza || 0,
          mirarX: e.mirarX || 0,
          mirarY: e.mirarY || 0,
          socketAsiento: e.accion === 'sentado' ? sockets.asiento : undefined,
          socketSuperficie: e.accion === 'sentado' ? sockets.superficie : undefined
        });
      }
    });
    marcos[campo] = marco;
    elenco[campo].objeto = personaje;
  }
  const marcoPerro = crearElSvg('g', {}, escena.capas.entidades);
  const perro = crearPerroEditorial2D(marcoPerro, {
    idInstancia: elenco.perro.idInstancia,
    x: elenco.perro.x,
    ySuelo: elenco.perro.sueloY,
    escala: 0.95,
    colorPelaje: '#c98d5a',
    direccion: -1
  });
  escena.registrarCriatura(perro, {
    grupo: marcoPerro,
    zSuelo: elenco.perro.sueloY,
    actualizar: (tSeg) => perro.actualizar(tSeg, { accion: estado.perro.accion, direccion: -1 })
  });
  return { marcos, marcoPerro, perro };
}

function estadoInicial() {
  return {
    chica: { accion: 'caminar', expresion: 'alegre', giroCabeza: 0, mirarX: 0, mirarY: 0 },
    hombre: { accion: 'caminar', expresion: 'alegre', giroCabeza: 0, mirarX: 0, mirarY: 0 },
    nino: { accion: 'parado', expresion: 'neutral', giroCabeza: 0, mirarX: 0, mirarY: 0 },
    perro: { accion: 'caminar' }
  };
}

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

  const estado = estadoInicial();
  const banca = crearSillaEditorial2D(escena.capas.entidades, {
    tipo: 'banca', x: 150, ySuelo: 935, color: '#8a5f3d', direccion: -1
  });
  escena.registrarProp(banca, { zSuelo: 935 });

  const elenco = {
    chica: { preset: 'chica_editorial', x: 335, sueloY: SUELO_Y, idInstancia: 'quiebra-parque-chica' },
    hombre: { preset: 'hombre_casual', x: 560, sueloY: SUELO_Y, idInstancia: 'quiebra-parque-hombre' },
    nino: { preset: 'nino_casual', x: 165, sueloY: 985, idInstancia: 'quiebra-parque-nino' },
    perro: { x: 578, sueloY: 990, idInstancia: 'quiebra-parque-perro' }
  };
  const { marcos, marcoPerro, perro } = registrarElenco(escena, elenco, estado, { ocultoInicial: true });

  return {
    escena, grupo: escena.grupo, contenedorSvg: escena.contenedorSvg,
    chica: elenco.chica.objeto, hombre: elenco.hombre.objeto, nino: elenco.nino.objeto, perro,
    casas, arboles, grupoCasas, grupoArboles,
    marcoChica: marcos.chica, marcoHombre: marcos.hombre, marcoNino: marcos.nino, marcoPerro,
    banca, estado
  };
}

export function construirMundoCalle(padreSvg) {
  const escena = crearEscenaEditorial2D(padreSvg, { ambiente: 'calle_tarde', sueloY: SUELO_Y });

  // Fachada del Banco Ejemplo: puerta cerrada con tablones, letrero y cajero a la derecha.
  const banco = crearElSvg('g', {}, escena.capas.media);
  crearElSvg('rect', { x: 70, y: 330, width: 580, height: 560, rx: 10, fill: '#e6d3ac' }, banco);
  crearElSvg('rect', { x: 50, y: 300, width: 620, height: 44, rx: 8, fill: '#5d4a32' }, banco);
  crearElSvg('rect', { x: 150, y: 356, width: 420, height: 74, rx: 8, fill: '#f7efdc' }, banco);
  const rotulo = crearElSvg('text', { x: 360, y: 406, 'text-anchor': 'middle', 'font-size': 40, 'font-weight': 800, fill: '#43331f', 'font-family': 'Arial, sans-serif' }, banco);
  rotulo.textContent = 'BANCO EJEMPLO';
  for (const wx of [105, 185, 545]) {
    crearElSvg('rect', { x: wx, y: 470, width: 72, height: 112, rx: 6, fill: '#8fb6c9', stroke: '#5d4a32', 'stroke-width': 6 }, banco);
    crearElSvg('line', { x1: wx + 36, y1: 470, x2: wx + 36, y2: 582, stroke: '#5d4a32', 'stroke-width': 5 }, banco);
    crearElSvg('line', { x1: wx, y1: 526, x2: wx + 72, y2: 526, stroke: '#5d4a32', 'stroke-width': 5 }, banco);
  }
  crearElSvg('line', { x1: 300, y1: 700, x2: 420, y2: 700, stroke: '#4a3620', 'stroke-width': 5 }, banco);
  crearElSvg('line', { x1: 300, y1: 790, x2: 420, y2: 790, stroke: '#4a3620', 'stroke-width': 5 }, banco);
  crearElSvg('rect', { x: 300, y: 600, width: 120, height: 290, rx: 6, fill: '#6b4f30' }, banco);
  crearElSvg('rect', { x: 312, y: 612, width: 96, height: 266, rx: 4, fill: '#7d5f3a' }, banco);
  const tablon1 = crearElSvg('rect', { x: 282, y: 688, width: 156, height: 26, rx: 4, fill: '#9a6a3b', transform: 'rotate(24 360 700)' }, banco);
  const tablon2 = crearElSvg('rect', { x: 282, y: 760, width: 156, height: 26, rx: 4, fill: '#8a5f33', transform: 'rotate(-24 360 774)' }, banco);
  void tablon1; void tablon2;
  const cartel = crearElSvg('g', { transform: 'rotate(-8 360 660)' }, banco);
  crearElSvg('rect', { x: 288, y: 632, width: 144, height: 56, rx: 6, fill: '#f7efdc', stroke: '#b03a2e', 'stroke-width': 5 }, cartel);
  const textoCartel = crearElSvg('text', { x: 360, y: 672, 'text-anchor': 'middle', 'font-size': 34, 'font-weight': 800, fill: '#b03a2e', 'font-family': 'Arial, sans-serif' }, cartel);
  textoCartel.textContent = 'CERRADO';
  crearElSvg('rect', { x: 470, y: 700, width: 120, height: 190, rx: 10, fill: '#3d4a5a' }, banco);
  crearElSvg('rect', { x: 484, y: 716, width: 92, height: 74, rx: 6, fill: '#18242f' }, banco);
  const pantalla = crearElSvg('text', { x: 530, y: 762, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: '#ff5f4d', 'font-family': 'Arial, sans-serif' }, banco);
  pantalla.textContent = 'SIN RED';
  crearElSvg('rect', { x: 500, y: 812, width: 60, height: 16, rx: 4, fill: '#8fa3b8' }, banco);
  crearElSvg('rect', { x: 60, y: 890, width: 600, height: 16, rx: 4, fill: '#c9b896' }, banco);
  // Postes de calle (se separan por ySuelo de los personajes).
  for (const px of [48, 640]) {
    crearElSvg('rect', { x: px, y: 620, width: 14, height: 280, rx: 6, fill: '#3a3f4a' }, banco);
    crearElSvg('circle', { cx: px + 7, cy: 606, r: 22, fill: '#f5d76e', stroke: '#3a3f4a', 'stroke-width': 5 }, banco);
  }

  const grupoBancas = crearElSvg('g', {}, escena.capas.media);
  for (let i = 0; i < 3; i++) {
    crearElSvg('ellipse', { cx: 140 + hash01(i * 13.1 + 2) * 440, cy: 920 + hash01(i * 7.3 + 4) * 30, rx: 30 + hash01(i * 5.9) * 26, ry: 9, fill: '#4a4238', opacity: 0.5 }, grupoBancas);
  }

  const estado = estadoInicial();
  estado.hombre.accion = 'parado';
  estado.hombre.expresion = 'seria';
  estado.nino.expresion = 'sorpresa';

  const elenco = {
    chica: { preset: 'chica_editorial', x: 335, sueloY: SUELO_Y, idInstancia: 'quiebra-calle-chica' },
    hombre: { preset: 'hombre_casual', x: 500, sueloY: SUELO_Y, idInstancia: 'quiebra-calle-hombre' },
    nino: { preset: 'nino_casual', x: 170, sueloY: 985, idInstancia: 'quiebra-calle-nino' },
    perro: { x: 600, sueloY: 990, idInstancia: 'quiebra-calle-perro' }
  };
  const { marcos, marcoPerro, perro } = registrarElenco(escena, elenco, estado);

  return {
    escena, grupo: escena.grupo, contenedorSvg: escena.contenedorSvg,
    chica: elenco.chica.objeto, hombre: elenco.hombre.objeto, nino: elenco.nino.objeto, perro,
    banco, estado,
    marcoChica: marcos.chica, marcoHombre: marcos.hombre, marcoNino: marcos.nino, marcoPerro
  };
}

export function construirMundoCasa(padreSvg) {
  const escena = crearEscenaEditorial2D(padreSvg, { ambiente: 'interior_calido', sueloY: SUELO_Y });

  // Decoración de pared: estantería con libros y cuadro (detalle fijo del mundo).
  const decor = crearElSvg('g', {}, escena.capas.media);
  crearElSvg('rect', { x: 505, y: 498, width: 180, height: 14, rx: 5, fill: '#6e5136' }, decor);
  const coloresLibros = ['#b03a2e', '#1f4e9c', '#2e8b57', '#d9a441', '#7a4a8a', '#d96c47'];
  coloresLibros.forEach((colorLibro, i) => {
    crearElSvg('rect', { x: 515 + i * 27, y: 438 + (i % 2) * 10, width: 20, height: 60 - (i % 2) * 10, rx: 3, fill: colorLibro }, decor);
  });
  crearElSvg('rect', { x: 672, y: 452, width: 18, height: 46, rx: 4, fill: '#8a5f33' }, decor);
  crearElSvg('rect', { x: 52, y: 400, width: 150, height: 110, rx: 6, fill: '#fdfaf2', stroke: '#6e5136', 'stroke-width': 6 }, decor);
  crearElSvg('rect', { x: 64, y: 412, width: 126, height: 86, rx: 4, fill: '#a8d3e8' }, decor);
  crearElSvg('circle', { cx: 92, cy: 436, r: 15, fill: '#f2c14e' }, decor);
  crearElSvg('polygon', { points: '64,498 112,448 150,482 190,458 190,498', fill: '#57aa6b' }, decor);

  const banca = crearSillaEditorial2D(escena.capas.entidades, {
    tipo: 'banca', x: 375, ySuelo: 945, color: '#7a4a2d', direccion: -1
  });
  escena.registrarProp(banca, { zSuelo: 945 });

  const mesa = crearMesaEditorial2D(escena.capas.entidades, {
    ancho: 330, alto: 150, color: '#9a6a3f', jarron: true, x: 375, ySuelo: 962
  });
  escena.registrarProp(mesa, { zSuelo: 962 });

  // Papeles sobre la mesa (grupo de apoyo para beats de checklist).
  const papeles = crearElSvg('g', {}, escena.capas.entidades);
  const sup = mesa.socketSuperficie;
  for (let i = 0; i < 4; i++) {
    crearElSvg('rect', {
      x: sup.x - 90 + i * 46, y: sup.y - 14 - (i % 2) * 8, width: 62, height: 40, rx: 3,
      fill: '#fdfaf2', stroke: '#c9b896', 'stroke-width': 2,
      transform: `rotate(${(-7 + i * 5).toFixed(1)} ${sup.x - 60 + i * 46} ${sup.y})`
    }, papeles);
  }

  const estado = estadoInicial();
  estado.chica.accion = 'sentado';
  estado.chica.expresion = 'neutral';
  estado.hombre.accion = 'parado';
  estado.hombre.expresion = 'seria';
  estado.nino.accion = 'parado';
  estado.nino.expresion = 'alegre';
  estado.perro.accion = 'sentado';

  const elenco = {
    chica: { preset: 'chica_editorial', x: banca.socketAsiento.x, sueloY: SUELO_Y, idInstancia: 'quiebra-casa-chica' },
    hombre: { preset: 'hombre_casual', x: 545, sueloY: SUELO_Y, idInstancia: 'quiebra-casa-hombre' },
    nino: { preset: 'nino_casual', x: 185, sueloY: 985, idInstancia: 'quiebra-casa-nino' },
    perro: { x: 615, sueloY: 990, idInstancia: 'quiebra-casa-perro' }
  };
  const { marcos, marcoPerro, perro } = registrarElenco(escena, elenco, estado, {
    asiento: banca.socketAsiento,
    superficie: mesa.socketSuperficie
  });

  return {
    escena, grupo: escena.grupo, contenedorSvg: escena.contenedorSvg,
    chica: elenco.chica.objeto, hombre: elenco.hombre.objeto, nino: elenco.nino.objeto, perro,
    mesa, banca, papeles, estado,
    marcoChica: marcos.chica, marcoHombre: marcos.hombre, marcoNino: marcos.nino, marcoPerro
  };
}
