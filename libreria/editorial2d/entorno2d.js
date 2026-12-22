// entorno2d.js — fondo panoramico editorial con parallax determinista desde tSeg.

import { hash01, modPositivo, crearElSvg, asegurarSvgContenedor } from './nucleo.js';

export const AMBIENTES_EDITORIALES = {
  parque_dia: {
    nombre: 'parque_dia', tipo: 'parque',
    cielo: '#8fd0dd', cieloBajo: '#cfe8c8', sol: '#ffd66e',
    colinaLejana: '#2f9e77', colinaMedia: '#27855f',
    suelo: '#57b06f', camino: '#e3c188', caminoBorde: '#c9a35f',
    arbusto: '#2e7d4f', arbustoClaro: '#4da869', cerca: '#9a6a43',
    siluetasFachada: ['#f4d8a0', '#e89a7a', '#a8d3b8', '#f2b8c6', '#bcd7f0'],
    siluetasTecho: ['#b55242', '#7a4a3a', '#5d7a6e'],
    copas: ['#3f915f', '#57aa6b', '#2f7d4f', '#6fb84f'],
    tronco: '#7a5236',
    flores: ['#ef6a6a', '#ffd66e', '#ffffff', '#e88ac0'],
    ventanaSilueta: '#33505e', ventanaLuz: '#ffe1a0'
  },
  calle_tarde: {
    nombre: 'calle_tarde', tipo: 'calle',
    cielo: '#f2a65a', cieloBajo: '#e87a6a', sol: '#ffe3ae',
    colinaLejana: '#8e5a68', colinaMedia: '#6f4f6d',
    suelo: '#5a4a68', camino: '#b0988a', caminoBorde: '#8d7a72',
    arbusto: '#4a6b57', arbustoClaro: '#648a70', cerca: '#3f3a4a',
    siluetasFachada: ['#a66a55', '#8e5a68', '#7a6588', '#b47a5e', '#5f5570'],
    siluetasTecho: ['#4a3f57', '#5d4a68', '#3d3550'],
    copas: ['#4a7a5c', '#5d8a66', '#3d6b52'],
    tronco: '#5a4232',
    flores: ['#ffd66e', '#ef8a6a', '#ffffff'],
    ventanaSilueta: '#2e2a3d', ventanaLuz: '#ffd98a'
  },
  interior_calido: {
    nombre: 'interior_calido', tipo: 'interior',
    cielo: '#e8c39a', cieloBajo: '#dcb082', sol: '#ffd98a',
    colinaLejana: '#c99a68', colinaMedia: '#b97f52',
    suelo: '#a97a4e', camino: '#c99a68', caminoBorde: '#8a5f3d',
    arbusto: '#8a5f3d', arbustoClaro: '#b97f52', cerca: '#8a5f3d',
    siluetasFachada: ['#e8c39a', '#dcb082', '#e2b983', '#d4a870'],
    siluetasTecho: ['#b97f52', '#a97a4e'],
    copas: ['#7a9a68', '#8aa874'],
    tronco: '#7a5236',
    flores: ['#ef6a6a', '#ffd66e', '#ffffff'],
    ventanaSilueta: '#f27a4a', ventanaLuz: '#ffe9bb'
  },
  banco_oficina: {
    nombre: 'banco_oficina', tipo: 'banco',
    cielo: '#e6edf4', cieloBajo: '#d4e0ec', sol: '#ffffff',
    colinaLejana: '#c3d2e0', colinaMedia: '#9fb4c8',
    suelo: '#c8d0d8', camino: '#d7dee6', caminoBorde: '#9aa8b8',
    arbusto: '#4f7a68', arbustoClaro: '#6b9a84', cerca: '#364d63',
    siluetasFachada: ['#dbe4ee', '#cad6e4'],
    siluetasTecho: ['#8ea2b8'],
    copas: ['#4c7a62', '#64947a'],
    tronco: '#6c4f3b',
    flores: ['#2f5d8a', '#c94a4a', '#e2b24e'],
    ventanaSilueta: '#7ba3c4', ventanaLuz: '#f4f9fd'
  },
  interior_noche: {
    nombre: 'interior_noche', tipo: 'interior_noche',
    cielo: '#1b2236', cieloBajo: '#13192b', sol: '#ffd88a',
    colinaLejana: '#252e47', colinaMedia: '#1c2338',
    suelo: '#3a2d28', camino: '#4c3a32', caminoBorde: '#2a201c',
    arbusto: '#2d3b52', arbustoClaro: '#3b4d68', cerca: '#22283a',
    siluetasFachada: ['#1e263d', '#28324e'],
    siluetasTecho: ['#141a2b'],
    copas: ['#2c4a46', '#3c625b'],
    tronco: '#3c2a22',
    flores: ['#ffd88a', '#7aa2d4', '#e07a6a'],
    ventanaSilueta: '#0c1224', ventanaLuz: '#ffd27d'
  },
  clinica_editorial: {
    nombre: 'clinica_editorial', tipo: 'banco',
    cielo: '#d6eceb', cieloBajo: '#bfe0df', sol: '#f4fbfa',
    colinaLejana: '#9fc8c7', colinaMedia: '#7cb0b0',
    suelo: '#c5d9da', camino: '#d8e7e8', caminoBorde: '#89a9ab',
    arbusto: '#3d7d6e', arbustoClaro: '#579c8b', cerca: '#2c5459',
    siluetasFachada: ['#cde4e3', '#b8d7d6'],
    siluetasTecho: ['#7ca6a8'],
    copas: ['#3d7d6e', '#559c8b'],
    tronco: '#634a39',
    flores: ['#d64c4c', '#2b8a82', '#e8b64c'],
    ventanaSilueta: '#6da5ad', ventanaLuz: '#eef9f8'
  },
  comercio_dia: {
    nombre: 'comercio_dia', tipo: 'calle',
    cielo: '#9ad0eb', cieloBajo: '#f3e1c8', sol: '#ffe08a',
    colinaLejana: '#6c8aa6', colinaMedia: '#58748f',
    suelo: '#8d8782', camino: '#c9bfb5', caminoBorde: '#9c9288',
    arbusto: '#3d825a', arbustoClaro: '#56a374', cerca: '#4a4542',
    siluetasFachada: ['#e8a674', '#d97e6a', '#8cb5c9', '#e6c882', '#9ab89c'],
    siluetasTecho: ['#8f4d3b', '#55687a', '#6e5848'],
    copas: ['#3d825a', '#55a16f', '#2f6e49'],
    tronco: '#6b4a33',
    flores: ['#e86a5a', '#ffd266', '#f7f3eb'],
    ventanaSilueta: '#3b4e63', ventanaLuz: '#ffe5a8'
  },
  ciudad_lluvia: {
    nombre: 'ciudad_lluvia', tipo: 'calle',
    cielo: '#5d728a', cieloBajo: '#3d4f66', sol: '#b8cadb',
    colinaLejana: '#334357', colinaMedia: '#263445',
    suelo: '#2d3745', camino: '#475566', caminoBorde: '#2b3542',
    arbusto: '#2d4f49', arbustoClaro: '#3d6960', cerca: '#1e2733',
    siluetasFachada: ['#394a5e', '#46586e', '#2f3e50', '#516378', '#334254'],
    siluetasTecho: ['#222c38', '#2a3645', '#1c242e'],
    copas: ['#294a44', '#365e56', '#213d38'],
    tronco: '#3b2e26',
    flores: ['#f0b254', '#7ea8d6', '#d97762'],
    ventanaSilueta: '#1a232e', ventanaLuz: '#ffd07a'
  }
};

export function crearEntornoEditorial2D(padreSvg, opciones = {}) {
  const colorFondo = opciones.colorFondo || '#2d8e65';
  const sueloY = opciones.sueloY !== undefined ? opciones.sueloY : 975;
  const contenedorSvg = asegurarSvgContenedor(padreSvg);
  if (opciones.ambiente) return crearAmbienteEditorial(contenedorSvg, opciones);

  const grupo = crearElSvg('g', { class: 'entorno-editorial-2d' }, contenedorSvg);

  crearElSvg('rect', { x: -2600, y: -400, width: 6000, height: 2200, fill: colorFondo }, grupo);

  const ANCHO_TILE_NUBES = 1800;
  const capaNubes = crearElSvg('g', { opacity: 0.14 }, grupo);
  const nubesBase = [
    { x: 120, y: 160, rx: 110, ry: 28 },
    { x: 640, y: 230, rx: 140, ry: 32 },
    { x: 1180, y: 145, rx: 120, ry: 26 },
    { x: 1560, y: 270, rx: 95, ry: 24 }
  ];
  for (let t = -2; t <= 2; t++) {
    for (let i = 0; i < nubesBase.length; i++) {
      const n = nubesBase[i];
      crearElSvg('ellipse', {
        cx: n.x + t * ANCHO_TILE_NUBES,
        cy: n.y,
        rx: n.rx,
        ry: n.ry,
        fill: '#e6f5ee'
      }, capaNubes);
    }
  }

  const ANCHO_TILE_COLINA = 1600;
  const yHorizonte = sueloY - 62;
  const capaColinasLejanas = crearElSvg('g', { fill: '#277c58', opacity: 0.72 }, grupo);
  const capaColinasMedias = crearElSvg('g', { fill: '#216b4c', opacity: 0.64 }, grupo);

  const dLejana = `M 0,${yHorizonte} C 240,${yHorizonte - 86} 460,${yHorizonte - 62} 740,${yHorizonte - 24} C 1020,${yHorizonte + 12} 1260,${yHorizonte - 92} ${ANCHO_TILE_COLINA},${yHorizonte} L ${ANCHO_TILE_COLINA},${yHorizonte + 120} L 0,${yHorizonte + 120} Z`;
  const dMedia = `M 0,${yHorizonte + 4} C 280,${yHorizonte - 42} 560,${yHorizonte - 8} 860,${yHorizonte - 50} C 1140,${yHorizonte - 84} 1380,${yHorizonte - 22} ${ANCHO_TILE_COLINA},${yHorizonte + 4} L ${ANCHO_TILE_COLINA},${yHorizonte + 120} L 0,${yHorizonte + 120} Z`;

  for (let t = -2; t <= 2; t++) {
    crearElSvg('path', { d: dLejana, transform: `translate(${t * ANCHO_TILE_COLINA}, 0)` }, capaColinasLejanas);
    crearElSvg('path', { d: dMedia, transform: `translate(${t * ANCHO_TILE_COLINA}, 0)` }, capaColinasMedias);
  }

  crearElSvg('rect', { x: -2600, y: yHorizonte, width: 6000, height: 800, fill: '#257856' }, grupo);
  crearElSvg('line', { x1: -2600, y1: yHorizonte, x2: 3400, y2: yHorizonte, stroke: '#1e6447', 'stroke-width': 2, opacity: 0.55 }, grupo);

  const ANCHO_TILE_SUELO = 1200;
  const capaMarcasSuelo = crearElSvg('g', {}, grupo);
  for (let t = -2; t <= 2; t++) {
    for (let i = 0; i < 14; i++) {
      const cx = hash01(i * 13.7 + 1) * ANCHO_TILE_SUELO + t * ANCHO_TILE_SUELO;
      const cy = yHorizonte + 22 + hash01(i * 29.3 + 5) * 190;
      const rx = i < 9 ? (32 + hash01(i * 7.1) * 44) : (9 + hash01(i * 11.3) * 8);
      const ry = i < 9 ? 3.4 : 2.8;
      const op = 0.24 + hash01(i * 19.9) * 0.14;
      crearElSvg('ellipse', {
        cx: cx.toFixed(1),
        cy: cy.toFixed(1),
        rx: rx.toFixed(1),
        ry: ry.toFixed(1),
        fill: '#1b5d42',
        opacity: op.toFixed(2)
      }, capaMarcasSuelo);
    }
  }

  function actualizar(tSeg, velocidadSueloPxSeg = 0, direccion = -1) {
    // Si camina hacia la izquierda (-1), el suelo se desplaza estrictamente hacia la derecha (+X)
    const signo = direccion < 0 ? 1 : -1;
    const dxSuelo = modPositivo(signo * velocidadSueloPxSeg * tSeg, ANCHO_TILE_SUELO);
    const dxMedia = modPositivo(signo * velocidadSueloPxSeg * 0.20 * tSeg, ANCHO_TILE_COLINA);
    const dxLejana = modPositivo(signo * velocidadSueloPxSeg * 0.08 * tSeg, ANCHO_TILE_COLINA);
    const dxNubes = modPositivo(signo * (12 + velocidadSueloPxSeg * 0.04) * tSeg, ANCHO_TILE_NUBES);

    capaMarcasSuelo.setAttribute('transform', `translate(${dxSuelo.toFixed(2)}, 0)`);
    capaColinasMedias.setAttribute('transform', `translate(${dxMedia.toFixed(2)}, 0)`);
    capaColinasLejanas.setAttribute('transform', `translate(${dxLejana.toFixed(2)}, 0)`);
    capaNubes.setAttribute('transform', `translate(${dxNubes.toFixed(2)}, 0)`);
  }

  return { grupo, actualizar };
}

// Ambiente editorial enriquecido: capas de profundidad en la banda del heroe
// (siluetas, cercas/arbustos, camino y detalles) con paralaje determinista.
function crearAmbienteEditorial(padreSvg, opciones = {}) {
  const nombreAmbiente = typeof opciones.ambiente === 'string' ? opciones.ambiente : 'parque_dia';
  const paletaBase = AMBIENTES_EDITORIALES[nombreAmbiente] || AMBIENTES_EDITORIALES.parque_dia;
  const paleta = { ...paletaBase, ...(opciones.paleta || {}) };
  const sueloY = opciones.sueloY !== undefined ? opciones.sueloY : 975;
  const esInterior =
    paleta.tipo === 'interior' || paleta.tipo === 'banco' || paleta.tipo === 'interior_noche';
  const esBanco = paleta.tipo === 'banco';
  const esNoche = paleta.tipo === 'interior_noche';
  const yHorizonte = sueloY - 245;
  const elegir = (lista, semilla) => lista[Math.floor(hash01(semilla) * lista.length) % lista.length];

  const grupo = crearElSvg('g', { class: `entorno-editorial-2d ambiente-${nombreAmbiente}` }, padreSvg);
  const defsEntorno = crearElSvg('defs', {}, grupo);
  const idGradSuelo = `grad-suelo-${nombreAmbiente}-${Math.round(sueloY)}`;
  const gradSuelo = crearElSvg('linearGradient', { id: idGradSuelo, x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, defsEntorno);
  const sombraProf = esNoche ? '#0d1018' : esBanco ? '#8d9fb0' : paleta.tipo === 'calle' ? '#2c2538' : paleta.tipo === 'parque' ? '#2e7548' : '#6c492c';
  crearElSvg('stop', { offset: '0%', 'stop-color': paleta.suelo, 'stop-opacity': '1' }, gradSuelo);
  crearElSvg('stop', { offset: '55%', 'stop-color': paleta.suelo, 'stop-opacity': '1' }, gradSuelo);
  crearElSvg('stop', { offset: '100%', 'stop-color': sombraProf, 'stop-opacity': '1' }, gradSuelo);
  const capasParallax = [];
  let agujaMinutos = null;
  let agujaHoras = null;
  let haloLamparaNoche = null;
  const lucesVentanaNoche = [];
  const reflejosCristalBanco = [];

  crearElSvg('rect', { x: -2600, y: -400, width: 6000, height: 2200, fill: paleta.cielo }, grupo);
  crearElSvg('rect', { x: -2600, y: 280, width: 6000, height: 480, fill: paleta.cieloBajo, opacity: 0.5 }, grupo);

  if (!esInterior) {
    crearElSvg('circle', { cx: 150, cy: 165, r: 66, fill: paleta.sol, opacity: 0.35 }, grupo);
    crearElSvg('circle', { cx: 150, cy: 165, r: 44, fill: paleta.sol }, grupo);

    const ANCHO_TILE_NUBES = 1800;
    const capaNubes = crearElSvg('g', { opacity: 0.2 }, grupo);
    capasParallax.push({ grupo: capaNubes, factor: 0.05, tile: ANCHO_TILE_NUBES, deriva: 12 });
    const nubesBase = [
      { x: 120, y: 160, rx: 110, ry: 28 }, { x: 640, y: 230, rx: 140, ry: 32 },
      { x: 1180, y: 145, rx: 120, ry: 26 }, { x: 1560, y: 270, rx: 95, ry: 24 }
    ];
    for (let t = -2; t <= 2; t++) {
      for (let i = 0; i < nubesBase.length; i++) {
        const n = nubesBase[i];
        crearElSvg('ellipse', { cx: n.x + t * ANCHO_TILE_NUBES, cy: n.y, rx: n.rx, ry: n.ry, fill: '#ffffff' }, capaNubes);
      }
    }

    const ANCHO_TILE_COLINA = 1600;
    const capaColinasLejanas = crearElSvg('g', { fill: paleta.colinaLejana, opacity: 0.72 }, grupo);
    const capaColinasMedias = crearElSvg('g', { fill: paleta.colinaMedia, opacity: 0.64 }, grupo);
    capasParallax.push({ grupo: capaColinasLejanas, factor: 0.08, tile: ANCHO_TILE_COLINA });
    capasParallax.push({ grupo: capaColinasMedias, factor: 0.2, tile: ANCHO_TILE_COLINA });
    const dLejana = `M 0,${yHorizonte} C 240,${yHorizonte - 86} 460,${yHorizonte - 62} 740,${yHorizonte - 24} C 1020,${yHorizonte + 12} 1260,${yHorizonte - 92} ${ANCHO_TILE_COLINA},${yHorizonte} L ${ANCHO_TILE_COLINA},${yHorizonte + 120} L 0,${yHorizonte + 120} Z`;
    const dMedia = `M 0,${yHorizonte + 4} C 280,${yHorizonte - 42} 560,${yHorizonte - 8} 860,${yHorizonte - 50} C 1140,${yHorizonte - 84} 1380,${yHorizonte - 22} ${ANCHO_TILE_COLINA},${yHorizonte + 4} L ${ANCHO_TILE_COLINA},${yHorizonte + 120} L 0,${yHorizonte + 120} Z`;
    for (let t = -2; t <= 2; t++) {
      crearElSvg('path', { d: dLejana, transform: `translate(${t * ANCHO_TILE_COLINA}, 0)` }, capaColinasLejanas);
      crearElSvg('path', { d: dMedia, transform: `translate(${t * ANCHO_TILE_COLINA}, 0)` }, capaColinasMedias);
    }
  }

  // Capa lejana: siluetas de casas/edificios y arboles (exterior) o pared con ventana (interior).
  const ANCHO_TILE_LEJANO = 1600;
  const capaLejanaAmbiente = crearElSvg('g', {}, grupo);
  capasParallax.push({ grupo: capaLejanaAmbiente, factor: 0.08, tile: ANCHO_TILE_LEJANO });

  if (!esInterior) {
    for (let t = -2; t <= 2; t++) {
      for (let i = 0; i < 3; i++) {
        const indiceCasa = (t + 2) * 3 + i;
        const anchoCasa = 250 + hash01(indiceCasa * 3.7 + 1) * 80;
        const altoCasa = 205 + hash01(indiceCasa * 5.3 + 2) * 95;
        const xCasa = t * ANCHO_TILE_LEJANO + 80 + i * 500 + hash01(indiceCasa * 7.1) * 60;
        const yTopCasa = yHorizonte - altoCasa;
        const techoCasa = 58 + hash01(indiceCasa * 9.7) * 26;
        crearElSvg('rect', { x: xCasa.toFixed(1), y: yTopCasa.toFixed(1), width: anchoCasa.toFixed(1), height: altoCasa.toFixed(1), fill: elegir(paleta.siluetasFachada, indiceCasa * 1.31) }, capaLejanaAmbiente);
        crearElSvg('path', {
          d: `M ${(xCasa - 14).toFixed(1)},${yTopCasa.toFixed(1)} L ${(xCasa + anchoCasa / 2).toFixed(1)},${(yTopCasa - techoCasa).toFixed(1)} L ${(xCasa + anchoCasa + 14).toFixed(1)},${yTopCasa.toFixed(1)} Z`,
          fill: elegir(paleta.siluetasTecho, indiceCasa * 2.17)
        }, capaLejanaAmbiente);
        crearElSvg('rect', { x: (xCasa + anchoCasa * 0.72).toFixed(1), y: yTopCasa.toFixed(1), width: (anchoCasa * 0.28).toFixed(1), height: altoCasa.toFixed(1), fill: '#000000', opacity: 0.13 }, capaLejanaAmbiente);
        for (const fraccion of [0.36, 0.68]) {
          crearElSvg('rect', { x: xCasa.toFixed(1), y: (yTopCasa + altoCasa * fraccion).toFixed(1), width: anchoCasa.toFixed(1), height: 7, fill: '#000000', opacity: 0.18 }, capaLejanaAmbiente);
        }
        if (hash01(indiceCasa * 6.7) > 0.4) {
          crearElSvg('rect', { x: (xCasa + anchoCasa * 0.62).toFixed(1), y: (yTopCasa - techoCasa * 0.72).toFixed(1), width: 24, height: 52, fill: '#6e4a3a' }, capaLejanaAmbiente);
        }
        for (let fila = 0; fila < 2; fila++) {
          for (let columna = 0; columna < 2; columna++) {
            const xVentana = xCasa + 30 + columna * (anchoCasa / 2 - 6);
            const yVentana = yTopCasa + 36 + fila * (altoCasa / 2 - 8);
            const encendida = hash01(indiceCasa * 13.3 + fila * 3 + columna) > 0.55;
            crearElSvg('rect', { x: xVentana.toFixed(1), y: yVentana.toFixed(1), width: 56, height: 74, fill: '#f2e7d0', opacity: 0.9 }, capaLejanaAmbiente);
            crearElSvg('rect', { x: (xVentana + 6).toFixed(1), y: (yVentana + 6).toFixed(1), width: 44, height: 62, fill: encendida ? paleta.ventanaLuz : paleta.ventanaSilueta }, capaLejanaAmbiente);
            crearElSvg('polygon', {
              points: `${(xVentana + 10).toFixed(1)},${(yVentana + 5).toFixed(1)} ${(xVentana + 24).toFixed(1)},${(yVentana + 5).toFixed(1)} ${(xVentana + 14).toFixed(1)},${(yVentana + 40).toFixed(1)} ${(xVentana + 2).toFixed(1)},${(yVentana + 40).toFixed(1)}`,
              fill: '#ffffff', opacity: 0.3
            }, capaLejanaAmbiente);
          }
        }
        crearElSvg('rect', { x: (xCasa + anchoCasa / 2 - 23).toFixed(1), y: (yHorizonte - 78).toFixed(1), width: 46, height: 78, fill: '#6e4a33' }, capaLejanaAmbiente);
      }
      for (let i = 0; i < 3; i++) {
        const indiceArbol = (t + 2) * 3 + i;
        const xArbol = t * ANCHO_TILE_LEJANO + 330 + i * 500 + hash01(indiceArbol * 4.9) * 70;
        crearElSvg('rect', { x: (xArbol - 8).toFixed(1), y: (yHorizonte - 118).toFixed(1), width: 16, height: 118, fill: paleta.tronco }, capaLejanaAmbiente);
        crearElSvg('circle', { cx: xArbol.toFixed(1), cy: (yHorizonte - 152).toFixed(1), r: 52, fill: elegir(paleta.copas, indiceArbol * 1.7) }, capaLejanaAmbiente);
        crearElSvg('circle', { cx: (xArbol - 38).toFixed(1), cy: (yHorizonte - 118).toFixed(1), r: 36, fill: elegir(paleta.copas, indiceArbol * 2.9 + 1) }, capaLejanaAmbiente);
        crearElSvg('circle', { cx: (xArbol + 40).toFixed(1), cy: (yHorizonte - 120).toFixed(1), r: 38, fill: elegir(paleta.copas, indiceArbol * 4.1 + 2) }, capaLejanaAmbiente);
      }
    }
  } else if (esBanco) {
    // Sucursal/oficina luminosa: columnas, ventanilla de vidrio, señalización sobria y reloj de pared.
    crearElSvg('rect', { x: -2600, y: 690, width: 6000, height: 240, fill: '#b8c7d6' }, capaLejanaAmbiente);
    crearElSvg('rect', { x: -2600, y: 682, width: 6000, height: 10, fill: '#8ca2b8' }, capaLejanaAmbiente);
    for (const xCol of [40, 340, 640]) {
      crearElSvg('rect', { x: xCol, y: 260, width: 42, height: 480, fill: '#cfdbe6' }, capaLejanaAmbiente);
      crearElSvg('rect', { x: xCol + 28, y: 260, width: 14, height: 480, fill: '#000000', opacity: 0.08 }, capaLejanaAmbiente);
    }
    crearElSvg('rect', { x: 106, y: 408, width: 214, height: 210, rx: 10, fill: '#9eb6cc' }, capaLejanaAmbiente);
    crearElSvg('rect', { x: 116, y: 418, width: 194, height: 190, rx: 6, fill: paleta.ventanaLuz }, capaLejanaAmbiente);
    reflejosCristalBanco.push(crearElSvg('polygon', { points: '126,418 178,418 132,608 116,608', fill: '#9ec5e3', opacity: 0.35 }, capaLejanaAmbiente));
    reflejosCristalBanco.push(crearElSvg('polygon', { points: '216,418 248,418 204,608 180,608', fill: '#9ec5e3', opacity: 0.25 }, capaLejanaAmbiente));
    crearElSvg('rect', { x: 404, y: 408, width: 214, height: 210, rx: 10, fill: '#9eb6cc' }, capaLejanaAmbiente);
    crearElSvg('rect', { x: 414, y: 418, width: 194, height: 190, rx: 6, fill: paleta.ventanaLuz }, capaLejanaAmbiente);
    reflejosCristalBanco.push(crearElSvg('polygon', { points: '430,418 478,418 434,608 414,608', fill: '#9ec5e3', opacity: 0.30 }, capaLejanaAmbiente));
    crearElSvg('rect', { x: 138, y: 374, width: 138, height: 26, rx: 6, fill: '#1f3550' }, capaLejanaAmbiente);
    const txtVent = crearElSvg('text', { x: 207, y: 392, 'text-anchor': 'middle', fill: '#f4f8fc', 'font-size': 12, 'font-weight': 800, 'font-family': 'Inter, Arial, sans-serif', 'letter-spacing': 1.2 }, capaLejanaAmbiente);
    txtVent.textContent = 'VENTANILLA 1';
    crearElSvg('rect', { x: 422, y: 374, width: 124, height: 26, rx: 6, fill: '#1f3550' }, capaLejanaAmbiente);
    const txtCaja = crearElSvg('text', { x: 484, y: 392, 'text-anchor': 'middle', fill: '#f4f8fc', 'font-size': 12, 'font-weight': 800, 'font-family': 'Inter, Arial, sans-serif', 'letter-spacing': 1.2 }, capaLejanaAmbiente);
    txtCaja.textContent = 'ATENCIÓN';
    crearElSvg('circle', { cx: 348, cy: 396, r: 24, fill: '#1f3550' }, capaLejanaAmbiente);
    crearElSvg('circle', { cx: 348, cy: 396, r: 19, fill: '#f8fafc' }, capaLejanaAmbiente);
    for (let i = 0; i < 12; i += 1) {
      const a = (i * Math.PI) / 6;
      crearElSvg('line', {
        x1: (348 + Math.cos(a) * 14).toFixed(1),
        y1: (396 + Math.sin(a) * 14).toFixed(1),
        x2: (348 + Math.cos(a) * 17).toFixed(1),
        y2: (396 + Math.sin(a) * 17).toFixed(1),
        stroke: '#334155',
        'stroke-width': i % 3 === 0 ? 2.1 : 1.1,
      }, capaLejanaAmbiente);
    }
    agujaHoras = crearElSvg('line', { x1: 348, y1: 396, x2: 348, y2: 385, stroke: '#1e293b', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, capaLejanaAmbiente);
    agujaMinutos = crearElSvg('line', { x1: 348, y1: 396, x2: 348, y2: 380, stroke: '#c94a4a', 'stroke-width': 1.6, 'stroke-linecap': 'round' }, capaLejanaAmbiente);
    crearElSvg('circle', { cx: 348, cy: 396, r: 2.2, fill: '#1e293b' }, capaLejanaAmbiente);
  } else if (esNoche) {
    // Sala/escritorio nocturno: ventanal con cielo estrellado, edificios con luces, lámpara cálida y cuadro.
    crearElSvg('rect', { x: -2600, y: 616, width: 6000, height: 240, fill: '#141a2b' }, capaLejanaAmbiente);
    crearElSvg('rect', { x: -2600, y: 608, width: 6000, height: 10, fill: '#2a3552' }, capaLejanaAmbiente);
    crearElSvg('rect', { x: 82, y: 342, width: 274, height: 254, rx: 10, fill: '#2c3650' }, capaLejanaAmbiente);
    crearElSvg('rect', { x: 94, y: 354, width: 250, height: 230, rx: 6, fill: paleta.ventanaSilueta }, capaLejanaAmbiente);
    for (let i = 0; i < 16; i += 1) {
      const sx = 108 + hash01(i * 11.7 + 3) * 220;
      const sy = 368 + hash01(i * 19.3 + 5) * 105;
      const sr = 1.2 + hash01(i * 7.1) * 1.4;
      crearElSvg('circle', { cx: sx.toFixed(1), cy: sy.toFixed(1), r: sr.toFixed(1), fill: '#f8fafc', opacity: (0.45 + hash01(i * 5.9) * 0.5).toFixed(2) }, capaLejanaAmbiente);
    }
    crearElSvg('circle', { cx: 282, cy: 406, r: 22, fill: '#ffe8a3', opacity: 0.9 }, capaLejanaAmbiente);
    crearElSvg('circle', { cx: 291, cy: 399, r: 19, fill: paleta.ventanaSilueta }, capaLejanaAmbiente);
    for (const ed of [
      { x: 96, w: 62, h: 98 },
      { x: 164, w: 48, h: 126 },
      { x: 218, w: 58, h: 86 },
      { x: 282, w: 60, h: 112 },
    ]) {
      const yt = 584 - ed.h;
      crearElSvg('rect', { x: ed.x, y: yt, width: ed.w, height: ed.h, fill: '#192238' }, capaLejanaAmbiente);
      for (let fy = yt + 14; fy < 568; fy += 22) {
        for (let fx = ed.x + 10; fx < ed.x + ed.w - 14; fx += 18) {
          if (hash01(fx * 0.37 + fy * 0.71) > 0.42) {
            const elLuz = crearElSvg('rect', { x: fx, y: fy, width: 8, height: 10, fill: '#ffd27d', opacity: 0.72 }, capaLejanaAmbiente);
            lucesVentanaNoche.push({ el: elLuz, fase: hash01(fx * 1.13 + fy * 0.57) * Math.PI * 2 });
          }
        }
      }
    }
    crearElSvg('rect', { x: 214, y: 354, width: 10, height: 230, fill: '#2c3650' }, capaLejanaAmbiente);
    crearElSvg('rect', { x: 94, y: 472, width: 250, height: 10, fill: '#2c3650' }, capaLejanaAmbiente);
    crearElSvg('rect', { x: 446, y: 376, width: 138, height: 102, rx: 6, fill: '#111626' }, capaLejanaAmbiente);
    crearElSvg('rect', { x: 456, y: 386, width: 118, height: 82, fill: '#2f4568' }, capaLejanaAmbiente);
    crearElSvg('circle', { cx: 492, cy: 416, r: 12, fill: '#ffd27d', opacity: 0.85 }, capaLejanaAmbiente);
    crearElSvg('path', { d: 'M 456,468 L 502,424 L 542,448 L 574,422 L 574,468 Z', fill: '#1c2842' }, capaLejanaAmbiente);
    crearElSvg('rect', { x: 616, y: 440, width: 8, height: 320, fill: '#101420' }, capaLejanaAmbiente);
    crearElSvg('path', { d: 'M 588,448 L 604,402 L 636,402 L 652,448 Z', fill: '#e08b4a' }, capaLejanaAmbiente);
    haloLamparaNoche = crearElSvg('circle', { cx: 620, cy: 456, r: 128, fill: '#ffd27d', opacity: 0.16 }, capaLejanaAmbiente);
  } else {
    // Pared interior: ventana al atardecer, juntas de panel y zocalo.
    crearElSvg('rect', { x: 86, y: 356, width: 252, height: 292, fill: '#8a5f3d' }, capaLejanaAmbiente);
    crearElSvg('rect', { x: 98, y: 368, width: 228, height: 268, fill: paleta.ventanaSilueta }, capaLejanaAmbiente);
    crearElSvg('circle', { cx: 170, cy: 440, r: 38, fill: paleta.ventanaLuz }, capaLejanaAmbiente);
    crearElSvg('rect', { x: 200, y: 368, width: 12, height: 268, fill: '#8a5f3d' }, capaLejanaAmbiente);
    crearElSvg('rect', { x: 98, y: 496, width: 228, height: 12, fill: '#8a5f3d' }, capaLejanaAmbiente);
    crearElSvg('rect', { x: -2600, y: 606, width: 6000, height: 239, fill: paleta.colinaMedia }, capaLejanaAmbiente);
    crearElSvg('rect', { x: -2600, y: 592, width: 6000, height: 16, fill: paleta.colinaLejana }, capaLejanaAmbiente);
    for (let x = -240; x <= 3400; x += 170) {
      crearElSvg('line', { x1: x, y1: 340, x2: x, y2: 606, stroke: '#b97f52', 'stroke-width': 4, opacity: 0.65 }, capaLejanaAmbiente);
    }
    for (let i = 0; i < 4; i++) {
      crearElSvg('rect', { x: 86 + i * 11, y: 356, width: 11, height: 292, fill: i % 2 ? '#f2d5a0' : '#b55242' }, capaLejanaAmbiente);
      crearElSvg('rect', { x: 294 + i * 11, y: 356, width: 11, height: 292, fill: i % 2 ? '#b55242' : '#f2d5a0' }, capaLejanaAmbiente);
    }
    for (const cuadro of [{ x: 440, y: 372, ancho: 120, alto: 96, color: '#7fb3c8' }, { x: 578, y: 396, ancho: 96, alto: 78, color: '#a8c686' }]) {
      crearElSvg('rect', { x: cuadro.x - 8, y: cuadro.y - 8, width: cuadro.ancho + 16, height: cuadro.alto + 16, fill: '#6e4a33' }, capaLejanaAmbiente);
      crearElSvg('rect', { x: cuadro.x, y: cuadro.y, width: cuadro.ancho, height: cuadro.alto, fill: cuadro.color }, capaLejanaAmbiente);
      crearElSvg('circle', { cx: cuadro.x + cuadro.ancho * 0.32, cy: cuadro.y + cuadro.alto * 0.36, r: 13, fill: '#ffd66e' }, capaLejanaAmbiente);
      crearElSvg('path', { d: `M ${cuadro.x},${cuadro.y + cuadro.alto} L ${cuadro.x + cuadro.ancho * 0.45},${cuadro.y + cuadro.alto * 0.45} L ${cuadro.x + cuadro.ancho * 0.72},${cuadro.y + cuadro.alto * 0.7} L ${cuadro.x + cuadro.ancho},${cuadro.y + cuadro.alto * 0.55} L ${cuadro.x + cuadro.ancho},${cuadro.y + cuadro.alto} Z`, fill: '#3f915f' }, capaLejanaAmbiente);
    }
    crearElSvg('line', { x1: -2600, y1: 474, x2: 3400, y2: 474, stroke: '#b97f52', 'stroke-width': 5, opacity: 0.7 }, capaLejanaAmbiente);
    for (const xLampara of [250, 540]) {
      crearElSvg('line', { x1: xLampara, y1: -20, x2: xLampara, y2: 128, stroke: '#5d4a3a', 'stroke-width': 4 }, capaLejanaAmbiente);
      crearElSvg('path', { d: `M ${xLampara - 44},128 L ${xLampara - 20},84 L ${xLampara + 20},84 L ${xLampara + 44},128 Z`, fill: '#b55242' }, capaLejanaAmbiente);
      crearElSvg('circle', { cx: xLampara, cy: 142, r: 17, fill: paleta.ventanaLuz }, capaLejanaAmbiente);
      crearElSvg('circle', { cx: xLampara, cy: 142, r: 34, fill: paleta.ventanaLuz, opacity: 0.3 }, capaLejanaAmbiente);
    }
  }

  // Capa media: cerca y arbustos (parque), seto y farolas (calle) o estantes (interior).
  const ANCHO_TILE_MEDIO = 1200;
  const capaMediaAmbiente = crearElSvg('g', {}, grupo);
  capasParallax.push({ grupo: capaMediaAmbiente, factor: 0.2, tile: ANCHO_TILE_MEDIO });

  if (paleta.tipo === 'parque') {
    for (let t = -2; t <= 2; t++) {
      const xTile = t * ANCHO_TILE_MEDIO;
      crearElSvg('rect', { x: xTile, y: 742, width: ANCHO_TILE_MEDIO, height: 10, fill: paleta.cerca }, capaMediaAmbiente);
      crearElSvg('rect', { x: xTile, y: 784, width: ANCHO_TILE_MEDIO, height: 10, fill: paleta.cerca }, capaMediaAmbiente);
      for (let x = xTile + 12; x < xTile + ANCHO_TILE_MEDIO; x += 58) {
        crearElSvg('rect', { x, y: 728, width: 12, height: 88, rx: 5, fill: paleta.cerca }, capaMediaAmbiente);
      }
      for (let i = 0; i < 6; i++) {
        const xArbusto = xTile + 60 + i * 200 + hash01(i * 6.1 + t * 3 + 4) * 40;
        crearElSvg('circle', { cx: xArbusto.toFixed(1), cy: 812, r: 30, fill: elegir([paleta.arbusto, paleta.arbustoClaro], i * 2.3 + t) }, capaMediaAmbiente);
        crearElSvg('circle', { cx: (xArbusto + 26).toFixed(1), cy: 820, r: 22, fill: elegir([paleta.arbusto, paleta.arbustoClaro], i * 3.1 + t + 1) }, capaMediaAmbiente);
      }
    }
  } else if (paleta.tipo === 'calle') {
    for (let t = -2; t <= 2; t++) {
      const xTile = t * ANCHO_TILE_MEDIO;
      for (let i = 0; i < 12; i++) {
        crearElSvg('ellipse', {
          cx: xTile + 40 + i * 100, cy: 796, rx: 54, ry: 36,
          fill: i % 2 ? paleta.arbusto : paleta.arbustoClaro
        }, capaMediaAmbiente);
      }
      for (const desfase of [180, 780]) {
        const xFarola = xTile + desfase;
        crearElSvg('rect', { x: xFarola - 4, y: 640, width: 8, height: 164, fill: '#3d3550' }, capaMediaAmbiente);
        crearElSvg('circle', { cx: xFarola, cy: 630, r: 22, fill: paleta.ventanaLuz, opacity: 0.45 }, capaMediaAmbiente);
        crearElSvg('circle', { cx: xFarola, cy: 630, r: 13, fill: paleta.ventanaLuz }, capaMediaAmbiente);
      }
    }
  } else if (esBanco) {
    // Plantas discretas y maceteros geométricos a los costados.
    for (const xMac of [78, 642]) {
      crearElSvg('rect', { x: xMac - 24, y: 690, width: 48, height: 68, rx: 6, fill: '#6c7c8e' }, capaMediaAmbiente);
      crearElSvg('ellipse', { cx: xMac, cy: 656, rx: 28, ry: 34, fill: paleta.arbusto }, capaMediaAmbiente);
      crearElSvg('ellipse', { cx: xMac + 12, cy: 668, rx: 20, ry: 24, fill: paleta.arbustoClaro }, capaMediaAmbiente);
    }
  } else if (esNoche) {
    // Repisa con libros en tonos apagados.
    crearElSvg('rect', { x: 432, y: 544, width: 174, height: 12, rx: 4, fill: '#4a3529' }, capaMediaAmbiente);
    const colNoche = ['#6d4c41', '#455a64', '#8d6e63', '#3949ab', '#b0804c'];
    let xLib = 446;
    for (let i = 0; i < 6; i += 1) {
      const wLib = 16 + (i % 3) * 4;
      const hLib = 42 + ((i * 7) % 18);
      crearElSvg('rect', { x: xLib, y: 544 - hLib, width: wLib, height: hLib, rx: 2, fill: colNoche[i % colNoche.length] }, capaMediaAmbiente);
      xLib += wLib + 5;
    }
  } else {
    const coloresLibros = [...paleta.flores, ...paleta.copas, '#b55242', '#33505e'];
    for (const yEstante of [548, 728]) {
      crearElSvg('rect', { x: 418, y: yEstante, width: 282, height: 14, fill: '#8a5f3d' }, capaMediaAmbiente);
    }
    let xLibro = 432;
    let indiceLibro = 0;
    while (xLibro < 672) {
      const anchoLibro = 16 + hash01(indiceLibro * 4.3) * 14;
      crearElSvg('rect', { x: xLibro.toFixed(1), y: (548 - 62 - hash01(indiceLibro * 7.7) * 16).toFixed(1), width: anchoLibro.toFixed(1), height: 62, fill: elegir(coloresLibros, indiceLibro * 1.9) }, capaMediaAmbiente);
      xLibro += anchoLibro + 5;
      indiceLibro++;
    }
    for (let i = 0; i < 4; i++) {
      const xJarra = 452 + i * 62;
      crearElSvg('ellipse', { cx: xJarra, cy: 700, rx: 19, ry: 26, fill: elegir(coloresLibros, i * 3.3 + 2) }, capaMediaAmbiente);
      crearElSvg('rect', { x: xJarra - 11, y: 668, width: 22, height: 10, fill: '#8a5f3d' }, capaMediaAmbiente);
    }
    crearElSvg('circle', { cx: 648, cy: 500, r: 30, fill: paleta.copas[0] }, capaMediaAmbiente);
    crearElSvg('circle', { cx: 622, cy: 522, r: 22, fill: paleta.copas[1] }, capaMediaAmbiente);
    crearElSvg('rect', { x: 630, y: 528, width: 36, height: 20, fill: '#b55242' }, capaMediaAmbiente);
  }

  // Suelo y camino/acera en mosaico movil (factor 1) extendido full-bleed mas alla de y: 1280.
  const ySueloAmbiente = esInterior ? sueloY - 130 : yHorizonte;
  const altoSueloFull = 1480;
  crearElSvg('rect', { x: -2600, y: ySueloAmbiente, width: 6000, height: altoSueloFull, fill: `url(#${idGradSuelo})` }, grupo);

  const ANCHO_TILE_SUELO = 1200;
  const capaSueloAmbiente = crearElSvg('g', {}, grupo);
  capasParallax.push({ grupo: capaSueloAmbiente, factor: 1, tile: ANCHO_TILE_SUELO });

  if (esInterior) {
    if (esBanco) {
      for (let t = -2; t <= 2; t++) {
        const xTile = t * ANCHO_TILE_SUELO;
        let yLinea = ySueloAmbiente + 24;
        for (let fila = 0; yLinea <= ySueloAmbiente + 920; fila++) {
          crearElSvg('line', { x1: xTile, y1: yLinea, x2: xTile + ANCHO_TILE_SUELO, y2: yLinea, stroke: paleta.caminoBorde, 'stroke-width': fila > 6 ? 3 : 2.5, opacity: Math.max(0.22, 0.44 - fila * 0.014).toFixed(3) }, capaSueloAmbiente);
          yLinea += 38 + fila * 4;
        }
        for (let x = xTile + 80; x < xTile + ANCHO_TILE_SUELO; x += 140) {
          crearElSvg('line', { x1: x, y1: ySueloAmbiente, x2: x, y2: ySueloAmbiente + 960, stroke: paleta.caminoBorde, 'stroke-width': 2.5, opacity: 0.3 }, capaSueloAmbiente);
        }
      }
      crearElSvg('rect', { x: -2600, y: ySueloAmbiente, width: 6000, height: 14, fill: '#8ea2b8', opacity: 0.5 }, grupo);
    } else if (esNoche) {
      for (let t = -2; t <= 2; t++) {
        const xTile = t * ANCHO_TILE_SUELO;
        let yLinea = ySueloAmbiente + 22;
        for (let fila = 0; yLinea <= ySueloAmbiente + 920; fila++) {
          crearElSvg('line', { x1: xTile, y1: yLinea, x2: xTile + ANCHO_TILE_SUELO, y2: yLinea, stroke: paleta.caminoBorde, 'stroke-width': 3.5, opacity: Math.max(0.32, 0.72 - fila * 0.025).toFixed(3) }, capaSueloAmbiente);
          yLinea += 36 + fila * 3;
        }
        for (let x = xTile + 90; x < xTile + ANCHO_TILE_SUELO; x += 180) {
          crearElSvg('line', { x1: x, y1: ySueloAmbiente, x2: x, y2: ySueloAmbiente + 960, stroke: paleta.caminoBorde, 'stroke-width': 2.5, opacity: 0.38 }, capaSueloAmbiente);
        }
      }
      crearElSvg('ellipse', { cx: 360, cy: ySueloAmbiente + 128, rx: 280, ry: 38, fill: '#26324d', opacity: 0.9 }, grupo);
      crearElSvg('ellipse', { cx: 360, cy: ySueloAmbiente + 128, rx: 210, ry: 26, fill: '#3c4c70', opacity: 0.7 }, grupo);
    } else {
      for (let t = -2; t <= 2; t++) {
        const xTile = t * ANCHO_TILE_SUELO;
        let yLinea = ySueloAmbiente + 24;
        for (let fila = 0; yLinea <= ySueloAmbiente + 920; fila++) {
          crearElSvg('line', { x1: xTile, y1: yLinea, x2: xTile + ANCHO_TILE_SUELO, y2: yLinea, stroke: paleta.caminoBorde, 'stroke-width': 4, opacity: Math.max(0.3, 0.76 - fila * 0.03).toFixed(3) }, capaSueloAmbiente);
          yLinea += 38 + fila * 3;
        }
        for (let x = xTile + 90; x < xTile + ANCHO_TILE_SUELO; x += 180) {
          crearElSvg('line', { x1: x, y1: ySueloAmbiente, x2: x, y2: ySueloAmbiente + 960, stroke: paleta.caminoBorde, 'stroke-width': 3, opacity: 0.4 }, capaSueloAmbiente);
        }
      }
      crearElSvg('ellipse', { cx: 360, cy: 884, rx: 300, ry: 44, fill: '#b55242' }, grupo);
      crearElSvg('ellipse', { cx: 360, cy: 884, rx: 232, ry: 31, fill: '#e89a7a' }, grupo);
      crearElSvg('ellipse', { cx: 360, cy: 884, rx: 150, ry: 19, fill: '#f4d8a0' }, grupo);
    }
  } else {
    for (let t = -2; t <= 2; t++) {
      const xTile = t * ANCHO_TILE_SUELO;
      crearElSvg('rect', { x: xTile, y: 752, width: ANCHO_TILE_SUELO, height: 132, fill: paleta.camino }, capaSueloAmbiente);
      crearElSvg('rect', { x: xTile, y: 752, width: ANCHO_TILE_SUELO, height: 8, fill: paleta.caminoBorde }, capaSueloAmbiente);
      crearElSvg('rect', { x: xTile, y: 876, width: ANCHO_TILE_SUELO, height: 8, fill: paleta.caminoBorde }, capaSueloAmbiente);
      crearElSvg('line', { x1: xTile, y1: 818, x2: xTile + ANCHO_TILE_SUELO, y2: 818, stroke: paleta.caminoBorde, 'stroke-width': 3, opacity: 0.55 }, capaSueloAmbiente);
      for (let x = xTile + 150; x < xTile + ANCHO_TILE_SUELO; x += 150) {
        crearElSvg('line', { x1: x, y1: 752, x2: x, y2: 884, stroke: paleta.caminoBorde, 'stroke-width': 4, opacity: 0.85 }, capaSueloAmbiente);
      }
      if (paleta.tipo === 'calle') {
        crearElSvg('rect', { x: xTile, y: 884, width: ANCHO_TILE_SUELO, height: 760, fill: '#463d5a' }, capaSueloAmbiente);
        crearElSvg('rect', { x: xTile, y: 1080, width: ANCHO_TILE_SUELO, height: 564, fill: '#373047', opacity: 0.55 }, capaSueloAmbiente);
        for (let x = xTile + 40; x < xTile + ANCHO_TILE_SUELO; x += 170) {
          crearElSvg('rect', { x, y: 978, width: 68, height: 11, rx: 3, fill: '#f2e7d0', opacity: 0.85 }, capaSueloAmbiente);
          crearElSvg('rect', { x: x + 85, y: 1148, width: 74, height: 12, rx: 3, fill: '#f2e7d0', opacity: 0.45 }, capaSueloAmbiente);
        }
      } else {
        crearElSvg('rect', { x: xTile, y: 884, width: ANCHO_TILE_SUELO, height: 760, fill: '#42965a', opacity: 0.55 }, capaSueloAmbiente);
        crearElSvg('rect', { x: xTile, y: 1080, width: ANCHO_TILE_SUELO, height: 564, fill: '#2f7545', opacity: 0.45 }, capaSueloAmbiente);
        for (let i = 0; i < 14; i++) {
          const cx = xTile + hash01(i * 13.7 + t * 7 + 1) * ANCHO_TILE_SUELO;
          const cy = 768 + hash01(i * 29.3 + t * 5 + 3) * 100;
          crearElSvg('circle', { cx: cx.toFixed(1), cy: cy.toFixed(1), r: (5 + hash01(i * 3.1 + t) * 3).toFixed(1), fill: elegir(paleta.flores, i * 2.7 + t * 4) }, capaSueloAmbiente);
        }
        for (let i = 0; i < 8; i++) {
          const cx = xTile + hash01(i * 19.1 + t * 11 + 6) * ANCHO_TILE_SUELO;
          const cy = 780 + hash01(i * 23.7 + t * 3 + 8) * 84;
          crearElSvg('ellipse', { cx: cx.toFixed(1), cy: cy.toFixed(1), rx: 16 + hash01(i * 5.9) * 20, ry: 6, fill: '#9aa48f', opacity: 0.8 }, capaSueloAmbiente);
        }
        for (let i = 0; i < 20; i++) {
          const cx = xTile + hash01(i * 31.7 + t * 13 + 9) * ANCHO_TILE_SUELO;
          const cy = i < 10
            ? 792 + hash01(i * 17.3 + t * 7 + 11) * 76
            : 912 + hash01(i * 23.1 + t * 11 + 17) * 340;
          crearElSvg('path', {
            d: `M ${cx.toFixed(1)},${cy.toFixed(1)} L ${(cx - 5).toFixed(1)},${(cy - 13).toFixed(1)} M ${cx.toFixed(1)},${cy.toFixed(1)} L ${cx.toFixed(1)},${(cy - 16).toFixed(1)} M ${cx.toFixed(1)},${cy.toFixed(1)} L ${(cx + 6).toFixed(1)},${(cy - 12).toFixed(1)}`,
            fill: 'none', stroke: i < 10 ? '#2f7d4f' : '#26613e', 'stroke-width': i < 10 ? 3 : 3.5, 'stroke-linecap': 'round'
          }, capaSueloAmbiente);
        }
      }
    }
  }

  function actualizar(tSeg, velocidadSueloPxSeg = 0, direccion = -1) {
    const signo = direccion < 0 ? 1 : -1;
    for (const capa of capasParallax) {
      const dx = modPositivo(signo * ((capa.deriva || 0) + velocidadSueloPxSeg * capa.factor) * tSeg, capa.tile);
      capa.grupo.setAttribute('transform', `translate(${dx.toFixed(2)}, 0)`);
    }
    if (agujaMinutos) {
      agujaMinutos.setAttribute('transform', `rotate(${(tSeg * 12).toFixed(1)} 348 396)`);
    }
    if (agujaHoras) {
      agujaHoras.setAttribute('transform', `rotate(${(300 + tSeg * 1.2).toFixed(1)} 348 396)`);
    }
    if (haloLamparaNoche) {
      const op = 0.14 + Math.sin(tSeg * 1.8) * 0.03;
      haloLamparaNoche.setAttribute('opacity', op.toFixed(3));
    }
    if (lucesVentanaNoche.length > 0) {
      for (let i = 0; i < lucesVentanaNoche.length; i += 1) {
        const l = lucesVentanaNoche[i];
        const opL = 0.56 + Math.sin(tSeg * 0.95 + l.fase) * 0.16;
        l.el.setAttribute('opacity', opL.toFixed(3));
      }
    }
    if (reflejosCristalBanco.length > 0) {
      for (let i = 0; i < reflejosCristalBanco.length; i += 1) {
        const base = i === 0 ? 0.33 : i === 1 ? 0.24 : 0.28;
        reflejosCristalBanco[i].setAttribute('opacity', (base + Math.sin(tSeg * 1.1 + i * 1.4) * 0.04).toFixed(3));
      }
    }
  }

  return { grupo, actualizar, ambiente: nombreAmbiente, paleta };
}
