import { PALETA } from '@motor/materiales.js';

/**
 * Cintillo desactivado por indicación del usuario (pantalla limpia sin letrero fijo).
 */
export function crearCintilloModelo() {
  return {
    mostrar() {},
  };
}

/**
 * Restablece de forma explícita y 100% determinista el estado visual completo de la escena
 * al inicio de cada beat. Elimina cualquier necesidad de hooks frágiles por sufijo de `beat.id`
 * y garantiza que `window.irAFrame()` funcione en cualquier frame arbitrario.
 *
 * @param {object} ctx Contexto del timeline
 * @param {object} opciones
 * @param {'parque'|'estudio_claro'|'estudio_oscuro'|'parroquias'} opciones.fondo
 * @param {boolean} [opciones.cintillo=true]
 */
export function configurarEstadoEscena(ctx, { fondo = 'estudio_claro', cintillo = true } = {}) {
  const { objetos } = ctx;

  // 1. Entorno de iluminación y color de fondo (CERO fondos negros en ninguna escena)
  if (fondo === 'parque') {
    ctx.configurarEntorno({
      fondoHex: PALETA.cielo,
      luzSolIntensidad: 1.32,
      luzHemiIntensidad: 0.78,
      mostrarCesped: false,
    });
  } else if (fondo === 'estudio_oscuro') {
    // Tono celeste/azulado suave para contraste dramático sin usar fondo negro
    ctx.configurarEntorno({
      fondoHex: 0xc5d8ea,
      luzSolIntensidad: 1.32,
      luzHemiIntensidad: 0.82,
      mostrarCesped: false,
    });
  } else if (fondo === 'parroquias') {
    ctx.configurarEntorno({
      fondoHex: PALETA.cielo,
      luzSolIntensidad: 1.35,
      luzHemiIntensidad: 0.76,
      mostrarCesped: false,
    });
  } else {
    ctx.configurarEntorno({
      fondoHex: 0xdce5ee,
      luzSolIntensidad: 1.30,
      luzHemiIntensidad: 0.82,
      mostrarCesped: false,
    });
  }

  // 2. Visibilidad exclusiva de los 3 escenarios
  if (objetos.parque) objetos.parque.grupo.visible = fondo === 'parque';
  if (objetos.estudio) {
    objetos.estudio.grupo.visible = fondo === 'estudio_claro' || fondo === 'estudio_oscuro';
    objetos.estudio.fijarModoOscuro(false); // Siempre piso claro limpio, nunca negro
    objetos.estudio.barrera50.visible = false;
  }
  if (objetos.parroquias) {
    objetos.parroquias.grupo.visible = fondo === 'parroquias';
    objetos.parroquias.actualizarFlujos(ctx.tGlobal, false);
  }

  // 3. Ocultar todos los actores y props por defecto (cada beat enciende los suyos)
  if (objetos.candidatos) {
    for (const c of Object.values(objetos.candidatos)) {
      c.grupo.visible = false;
      c.grupo.rotation.set(0, 0, 0);
      c.grupo.scale.setScalar(1.0);
    }
  }
  if (objetos.barrasTop3) {
    for (const b of Object.values(objetos.barrasTop3)) {
      b.grupo.visible = false;
      if (b.fijarLider) b.fijarLider(false, 0);
    }
  }
  if (objetos.barrasOtros4) {
    for (const b of Object.values(objetos.barrasOtros4)) {
      b.grupo.visible = false;
    }
  }
  if (objetos.barra2023) objetos.barra2023.grupo.visible = false;
  if (objetos.bloque21) objetos.bloque21.grupo.visible = false;
  if (objetos.urna) {
    objetos.urna.visible = false;
    objetos.urna.scale.setScalar(1.0);
  }

  // 4. Apagar guías, gráficos electorales y FX temporales por defecto
  if (objetos.flechaA) objetos.flechaA.grupo.visible = false;
  if (objetos.flechaB) objetos.flechaB.grupo.visible = false;
  if (objetos.lluviaPapeletas) objetos.lluviaPapeletas.malla.visible = false;
  if (objetos.polvoCentro) objetos.polvoCentro.grupo.visible = false;
  if (objetos.polvoIzq) objetos.polvoIzq.grupo.visible = false;
  if (objetos.polvoDer) objetos.polvoDer.grupo.visible = false;
  if (objetos.papeletaDemo) {
    objetos.papeletaDemo.grupo.visible = false;
    objetos.papeletaDemo.marcaX.visible = false;
  }
  if (objetos.graficoDona) objetos.graficoDona.grupo.visible = false;
  if (objetos.grafico2023) objetos.grafico2023.grupo.visible = false;
  if (objetos.tablaModelo) objetos.tablaModelo.fijarVisibilidad(0);
  if (objetos.coronaLider) objetos.coronaLider.visible = false;
  if (objetos.selloEmpate) objetos.selloEmpate.visible = false;
  if (objetos.balanzaEscenarios) objetos.balanzaEscenarios.grupo.visible = false;
  if (objetos.flujoConversion) objetos.flujoConversion.malla.visible = false;

  // 5. Cintillo obligatorio en beats con datos/porcentajes
  if (objetos.cintillo) objetos.cintillo.mostrar(cintillo);

  // 6. Limpiar etiquetas 3D del frame anterior
  ctx.hud.limpiarEtiquetas3D();
}

/**
 * Conversión lineal estricta de puntaje acumulado (/10) a altura 3D del pilar:
 * garantiza que cada subida de pilar refleje exactamente los números que representa.
 */
export function alturaPorPuntaje(puntaje) {
  return 0.25 + puntaje * 0.33;
}

/**
 * Posiciona las 3 barras punteras y monta encima a Figueroa (izq), Durán (centro)
 * y Altamirano (der) apoyados exactamente sobre la tapa superior de cada columna.
 * Además hace brillar de dorado el pilar del líder #1 sin tapar jamás su rostro.
 */
export function montarTop3EnBarras(
  ctx,
  {
    altFig = 1.4,
    altDur = 1.4,
    altAlt = 1.4,
    placaFig = '??%',
    placaDur = '??%',
    placaAlt = '??%',
    etiquetaFig = '',
    etiquetaDur = '',
    etiquetaAlt = '',
    puestoFig = '',
    puestoDur = '',
    puestoAlt = '',
    estiloFig = {},
    estiloDur = {},
    estiloAlt = {},
    estadoFig = 'neutral',
    estadoDur = 'neutral',
    estadoAlt = 'neutral',
    emocionFig = 'neutral',
    emocionDur = 'neutral',
    emocionAlt = 'neutral',
    liderBrillo = null,
    tLocal = 0,
    escalaPersonaje = 0.96,
    zBase = 0,
    yBase = 0,
    posX = [-1.65, 0.0, 1.65],
  } = {}
) {
  const { barrasTop3, candidatos } = ctx.objetos;

  // Calcular puesto automático (#1, #2, #3) solo cuando hay competencia visible
  let pFig = puestoFig;
  let pDur = puestoDur;
  let pAlt = puestoAlt;
  const hayCompetencia = Math.abs(altFig - altDur) > 0.05 || Math.abs(altDur - altAlt) > 0.05;

  if (!pFig && !pDur && !pAlt && hayCompetencia) {
    const ordenados = [
      { k: 'fig', v: altFig },
      { k: 'dur', v: altDur },
      { k: 'alt', v: altAlt },
    ].sort((a, b) => b.v - a.v);
    const mapa = {};
    ordenados.forEach((it, idx) => {
      mapa[it.k] = `#${idx + 1}`;
    });
    pFig = mapa.fig;
    pDur = mapa.dur;
    pAlt = mapa.alt;
  }

  // Las expresiones (risa/llanto) SOLO se activan cuando el beat las pide explícitamente
  // (jamás de forma indiscriminada al inicio o en planos neutros).
  function resolverEmocion(emocionExplicita) {
    if (emocionExplicita === 'risa' || emocionExplicita === 'llanto') return emocionExplicita;
    return 'neutral';
  }

  const carriles = [
    {
      clave: 'fig',
      barra: barrasTop3.armando_figueroa,
      cand: candidatos.armando_figueroa,
      x: posX[0],
      alt: altFig,
      placa: placaFig,
      etiquetaPrueba: etiquetaFig,
      nombre: 'FIGUEROA',
      puesto: pFig,
      estilo: estiloFig,
      estado: estadoFig,
      emocion: resolverEmocion(emocionFig),
    },
    {
      clave: 'dur',
      barra: barrasTop3.rommel_duran,
      cand: candidatos.rommel_duran,
      x: posX[1],
      alt: altDur,
      placa: placaDur,
      etiquetaPrueba: etiquetaDur,
      nombre: 'DURÁN',
      puesto: pDur,
      estilo: estiloDur,
      estado: estadoDur,
      emocion: resolverEmocion(emocionDur),
    },
    {
      clave: 'alt',
      barra: barrasTop3.juan_altamirano,
      cand: candidatos.juan_altamirano,
      x: posX[2],
      alt: altAlt,
      placa: placaAlt,
      etiquetaPrueba: etiquetaAlt,
      nombre: 'ALTAMIRANO',
      puesto: pAlt,
      estilo: estiloAlt,
      estado: estadoAlt,
      emocion: resolverEmocion(emocionAlt),
    },
  ];

  for (const c of carriles) {
    c.barra.grupo.visible = true;
    c.barra.grupo.position.set(c.x, yBase, zBase);
    c.barra.fijarAltura(c.alt);
    if (c.barra.fijarLider) {
      // El brillo dorado SOLO se enciende cuando el beat indica explícitamente liderBrillo
      const esLider = liderBrillo === c.clave;
      c.barra.fijarLider(esLider, tLocal);
    }
    c.barra.fijarPlaca(c.placa, {
      ...c.estilo,
      nombre: c.nombre,
      puesto: c.puesto,
      etiquetaPrueba: c.etiquetaPrueba,
    });

    c.cand.grupo.visible = true;
    c.cand.grupo.position.set(c.x, yBase + c.barra.obtenerCimaY(), zBase);
    c.cand.grupo.scale.setScalar(escalaPersonaje);
    c.cand.actualizar(tLocal, c.estado, c.emocion);
  }
}

