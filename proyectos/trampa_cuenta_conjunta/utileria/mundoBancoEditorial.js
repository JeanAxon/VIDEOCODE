// Mundos persistentes Editorial 2D (@libreria/editorial2d) para trampa_cuenta_conjunta
// Personajes articulados reales (caminata FK, sockets asiento/mesa, giro de cabeza y expresiones)
// interactuando con props físicos del banco, cajero y oficina.

import {
  crearEscenaEditorial2D,
  crearCasaEditorial2D,
  crearArbolEditorial2D,
  crearMesaEditorial2D,
  crearSillaEditorial2D,
  crearPersonajeEditorial2D,
  crearElSvg,
  hash01,
} from '@libreria/editorial2d/index.js';

export const SUELO_Y = 975;

function textoEditorial(padre, txt, { x = 0, y = 0, fs = 22, color = '#182026', ancla = 'middle', peso = '800' } = {}) {
  const el = crearElSvg('text', {
    x, y,
    'text-anchor': ancla,
    'font-family': 'DejaVu Sans, system-ui, sans-serif',
    'font-size': fs,
    'font-weight': peso,
    fill: color,
  }, padre);
  el.textContent = txt;
  return el;
}

/**
 * Cajero automático editorial 2D (sin contornos negros rígidos, integrado a la fachada del banco).
 */
export function crearCajeroEditorial(padre, { x = 540, ySuelo = SUELO_Y } = {}) {
  const g = crearElSvg('g', { transform: `translate(${x}, ${ySuelo})` }, padre);
  // Sombra en suelo
  crearElSvg('ellipse', { cx: 0, cy: 2, rx: 112, ry: 14, fill: '#2c3540', opacity: 0.25 }, g);
  // Cuerpo del cajero apoyado en suelo (alto 430 px para que la pantalla quede a la altura de los ojos, arriba de subtítulos!)
  crearElSvg('rect', { x: -96, y: -430, width: 192, height: 430, rx: 18, fill: '#475569' }, g);
  crearElSvg('rect', { x: -96, y: -430, width: 32, height: 430, rx: 14, fill: '#334155', opacity: 0.6 }, g);
  // Franja superior BANCO
  crearElSvg('rect', { x: -82, y: -414, width: 164, height: 36, rx: 8, fill: '#1E3A5F' }, g);
  textoEditorial(g, 'CAJERO 24H', { x: 0, y: -390, fs: 18, color: '#F8FAFC' });
  // Pantalla reactiva a altura de los ojos (y: -364..-240)
  const pantalla = crearElSvg('rect', { x: -78, y: -364, width: 156, height: 124, rx: 10, fill: '#1B4332' }, g);
  const txtSaldo = textoEditorial(g, '$20,000', { x: 0, y: -292, fs: 32, color: '#FFFFFF' });
  const txtSub = textoEditorial(g, 'SALDO', { x: 0, y: -258, fs: 15, color: '#D1FAE5' });
  // Ranura tarjeta + teclado
  crearElSvg('rect', { x: -72, y: -218, width: 88, height: 56, rx: 8, fill: '#1E293B' }, g);
  crearElSvg('rect', { x: 26, y: -212, width: 48, height: 12, rx: 4, fill: '#0F172A' }, g);
  const tarjeta = crearElSvg('rect', { x: 34, y: -206, width: 32, height: 42, rx: 4, fill: '#38BDF8', opacity: 0 }, g);

  return {
    grupo: g,
    x,
    sueloY: ySuelo,
    zSuelo: ySuelo - 16,
    pantalla,
    txtSaldo,
    txtSub,
    tarjeta,
    actualizar() {},
  };
}

/**
 * MUNDO 1: Calle del Banco (compartido continuamente por Beat 01 y Beat 02).
 */
export function construirMundoCalleBanco(padreSvg) {
  const escena = crearEscenaEditorial2D(padreSvg, { ambiente: 'calle_tarde', sueloY: SUELO_Y });

  // Edificios de fondo + Fachada del banco
  const gEdif = crearElSvg('g', {}, escena.capas.lejana);
  const casas = [
    crearCasaEditorial2D(gEdif, { x: 110, ySuelo: 865, ancho: 280, alto: 250, pisos: 2, colorFachada: '#e8d5b7', colorTecho: '#8c533e', semilla: 11 }),
    crearCasaEditorial2D(gEdif, { x: 520, ySuelo: 865, ancho: 360, alto: 310, pisos: 2, colorFachada: '#cbd5e1', colorTecho: '#1e3a5f', columnas: true, semilla: 22 }),
    crearCasaEditorial2D(gEdif, { x: 960, ySuelo: 865, ancho: 300, alto: 240, pisos: 2, colorFachada: '#d8c3a5', colorTecho: '#6d4c41', semilla: 33 }),
  ];

  const gArb = crearElSvg('g', {}, escena.capas.media);
  const arboles = [
    crearArbolEditorial2D(gArb, { tipo: 'frondoso', x: 260, ySuelo: 892, escala: 1.05, colorCopa: '#3d8b5b', semilla: 7 }),
    crearArbolEditorial2D(gArb, { tipo: 'pino', x: 820, ySuelo: 892, escala: 1.15, colorCopa: '#2d6e4e', semilla: 19 }),
  ];

  // Cajero automático en la fachada del banco (detrás de la línea de caminata en zSuelo)
  const cajero = crearCajeroEditorial(escena.capas.entidades, { x: 560, ySuelo: 952 });
  escena.registrarProp(cajero, { zSuelo: 952 });

  // Estado compartido controlable por cada beat (determinista, sin acumular)
  const estado = {
    protaAccion: 'caminar', protaExpr: 'alegre', protaDir: 1, protaX: 220, protaGiro: 0, protaMirar: 0,
    parejaAccion: 'caminar', parejaExpr: 'alegre', parejaDir: 1, parejaX: 350, parejaOp: 1, parejaGiro: 0,
  };

  const marcoPareja = crearElSvg('g', {}, escena.capas.entidades);
  const pareja = crearPersonajeEditorial2D(marcoPareja, {
    preset: 'chica_editorial', escala: 0.96, direccion: 1, sueloY: 966, x: 350, idInstancia: 'b-pareja',
  });
  escena.registrarPersonaje(pareja, {
    grupo: marcoPareja,
    zSuelo: 966,
    actualizar: (tSeg) => {
      marcoPareja.setAttribute('opacity', String(estado.parejaOp));
      pareja.actualizar(tSeg, {
        accion: estado.parejaAccion,
        expresion: estado.parejaExpr,
        direccion: estado.parejaDir,
        x: estado.parejaX,
        giroCabeza: estado.parejaGiro,
      });
    },
  });

  const marcoProta = crearElSvg('g', {}, escena.capas.entidades);
  const prota = crearPersonajeEditorial2D(marcoProta, {
    preset: 'hombre_casual', escala: 1.0, direccion: 1, sueloY: SUELO_Y, x: 220, idInstancia: 'b-prota',
  });
  escena.registrarPersonaje(prota, {
    grupo: marcoProta,
    zSuelo: SUELO_Y,
    actualizar: (tSeg) => prota.actualizar(tSeg, {
      accion: estado.protaAccion,
      expresion: estado.protaExpr,
      direccion: estado.protaDir,
      x: estado.protaX,
      giroCabeza: estado.protaGiro,
      mirarX: estado.protaMirar,
    }),
  });

  return { escena, grupo: escena.grupo, contenedorSvg: escena.contenedorSvg, casas, arboles, cajero, prota, pareja, marcoProta, marcoPareja, estado };
}

/**
 * MUNDO 2: Interior de la Oficina Bancaria (Beat 04 — gerente sentado con IK sobre mesa + protagonista entrando).
 */
export function construirMundoOficinaBanco(padreSvg) {
  const escena = crearEscenaEditorial2D(padreSvg, { ambiente: 'interior_calido', sueloY: SUELO_Y });

  // Silla trasera del gerente (derecha)
  const sillaGerente = crearSillaEditorial2D(escena.capas.entidades, {
    tipo: 'silla', x: 525, ySuelo: 962, color: '#1e3a5f', escala: 1.15, direccion: 1,
  });
  escena.registrarProp(sillaGerente, { zSuelo: 962 });

  // Escritorio bancario
  const mesa = crearMesaEditorial2D(escena.capas.entidades, {
    x: 410, ySuelo: 988, ancho: 310, alto: 155, color: '#7c5234', jarron: false,
  });
  escena.registrarProp(mesa, { zSuelo: 988 });

  // Monitor giratorio apoyado sobre la mesa
  const gMon = crearElSvg('g', { transform: `translate(${mesa.socketSuperficie.x - 10}, ${mesa.socketSuperficie.y - 46})` }, escena.capas.entidades);
  const gMonPantalla = crearElSvg('g', {}, gMon);
  crearElSvg('rect', { x: -58, y: -42, width: 116, height: 76, rx: 8, fill: '#1e293b' }, gMonPantalla);
  crearElSvg('rect', { x: -50, y: -34, width: 100, height: 60, rx: 4, fill: '#fef2f2' }, gMonPantalla);
  crearElSvg('rect', { x: -40, y: -8, width: 80, height: 22, rx: 4, fill: '#dc2626' }, gMonPantalla);
  textoEditorial(gMonPantalla, 'CODUEÑO', { x: 0, y: 8, fs: 12, color: '#ffffff' });
  crearElSvg('rect', { x: -10, y: 34, width: 20, height: 14, fill: '#475569' }, gMon);
  escena.registrarProp({ grupo: gMon, actualizar() {} }, { zSuelo: 992 });

  const estado = {
    protaAccion: 'caminar', protaExpr: 'seria', protaX: 120, protaGiro: 0,
    gerenteExpr: 'seria', gerenteGiro: -0.2,
  };

  // Gerente sentado en silla con antebrazos apoyados en mesa.socketSuperficie (IK real!)
  const marcoGerente = crearElSvg('g', {}, escena.capas.entidades);
  const gerente = crearPersonajeEditorial2D(marcoGerente, {
    preset: 'hombre_casual', escala: 0.96, direccion: -1, sueloY: SUELO_Y, x: 525, idInstancia: 'ofi-gerente',
  });
  escena.registrarPersonaje(gerente, {
    grupo: marcoGerente,
    zSuelo: 968,
    actualizar: (tSeg) => gerente.actualizar(tSeg, {
      accion: 'sentado',
      socketAsiento: { x: sillaGerente.socketAsiento.x + 12, y: sillaGerente.socketAsiento.y, ancho: sillaGerente.socketAsiento.ancho },
      socketSuperficie: mesa.socketSuperficie,
      expresion: estado.gerenteExpr,
      direccion: -1,
      giroCabeza: estado.gerenteGiro,
    }),
  });

  // Protagonista entrando furioso desde la izquierda
  const marcoProta = crearElSvg('g', {}, escena.capas.entidades);
  const prota = crearPersonajeEditorial2D(marcoProta, {
    preset: 'hombre_casual', escala: 1.0, direccion: 1, sueloY: 998, x: 120, idInstancia: 'ofi-prota',
  });
  escena.registrarPersonaje(prota, {
    grupo: marcoProta,
    zSuelo: 998,
    actualizar: (tSeg) => prota.actualizar(tSeg, {
      accion: estado.protaAccion,
      expresion: estado.protaExpr,
      direccion: 1,
      x: estado.protaX,
      giroCabeza: estado.protaGiro,
    }),
  });

  return { escena, grupo: escena.grupo, contenedorSvg: escena.contenedorSvg, mesa, sillaGerente, gMonPantalla, gerente, prota, estado };
}

export function particulasSutiles(capas, semilla = 1) {
  const gF = crearElSvg('g', {}, capas.frente.querySelector('svg') || (() => {
    const s = crearElSvg('svg', { viewBox: '0 0 720 1280', width: 720, height: 1280, style: 'position:absolute;inset:0;pointer-events:none;' }, capas.frente);
    return s;
  })());
  for (let i = 0; i < 8; i += 1) {
    crearElSvg('circle', {
      cx: (60 + hash01(i * 19.3 + semilla) * 600).toFixed(1),
      cy: (340 + hash01(i * 11.7 + semilla) * 480).toFixed(1),
      r: (2.2 + hash01(i * 5.1 + semilla) * 2.5).toFixed(1),
      fill: '#ffffff',
      opacity: 0.25,
    }, gF);
  }
  return gF;
}
