// compositor.js — escena editorial con capas de paralaje y orden por profundidad (Y-sorting).
// Las entidades registradas se repintan cada fotograma en orden ascendente de suelo
// (zSuelo/ySuelo): lo que tiene el suelo mas abajo se dibuja encima.

import { crearElSvg, asegurarSvgContenedor } from './nucleo.js';
import { crearEntornoEditorial2D } from './entorno2d.js';

export function crearEscenaEditorial2D(padreSvg, opciones = {}) {
  const sueloYDefecto = opciones.sueloY !== undefined
    ? opciones.sueloY
    : (opciones.zSuelo !== undefined ? opciones.zSuelo : 975);
  const contenedorSvg = asegurarSvgContenedor(padreSvg, { ancho: opciones.ancho, alto: opciones.alto });

  const grupo = crearElSvg('g', { class: 'escena-editorial-2d' }, contenedorSvg);
  const capaFondo = crearElSvg('g', { class: 'escena-capa-fondo' }, grupo);
  const capaLejana = crearElSvg('g', { class: 'escena-capa-lejana' }, grupo);
  const capaMedia = crearElSvg('g', { class: 'escena-capa-media' }, grupo);
  const capaSuelo = crearElSvg('g', { class: 'escena-capa-suelo' }, grupo);
  const capaEntidades = crearElSvg('g', { class: 'escena-capa-entidades' }, grupo);

  let entorno = null;
  if (opciones.ambiente) {
    entorno = crearEntornoEditorial2D(capaFondo, {
      ambiente: opciones.ambiente,
      sueloY: sueloYDefecto,
      paleta: opciones.paleta
    });
  } else if (opciones.conEntorno !== false) {
    entorno = crearEntornoEditorial2D(capaFondo, {
      colorFondo: opciones.colorFondo,
      sueloY: sueloYDefecto
    });
  }

  const entidades = [];

  function valorSueloDe(entidad, opcionesEntidad) {
    if (opcionesEntidad.zSuelo !== undefined) return opcionesEntidad.zSuelo;
    if (opcionesEntidad.ySuelo !== undefined) return opcionesEntidad.ySuelo;
    if (entidad && entidad.zSuelo !== undefined) return entidad.zSuelo;
    if (entidad && entidad.ySuelo !== undefined) return entidad.ySuelo;
    if (entidad && entidad.sueloY !== undefined) return entidad.sueloY;
    return sueloYDefecto;
  }

  function ordenarEntidades() {
    const ordenadas = [...entidades].sort((a, b) => a.zSuelo - b.zSuelo);
    for (const registro of ordenadas) {
      if (registro.grupo) capaEntidades.appendChild(registro.grupo);
    }
  }

  function registrar(entidad, opcionesEntidad = {}) {
    const registro = {
      entidad,
      grupo: opcionesEntidad.grupo || (entidad && entidad.grupo) || null,
      zSuelo: valorSueloDe(entidad, opcionesEntidad),
      actualizar: opcionesEntidad.actualizar || null
    };
    registro.ySuelo = registro.zSuelo;
    entidades.push(registro);
    ordenarEntidades();
    return registro;
  }

  function camaraCapas(tSeg, opcionesCamara = {}) {
    const amplitudX = opcionesCamara.amplitudX !== undefined ? opcionesCamara.amplitudX : 14;
    const amplitudY = opcionesCamara.amplitudY !== undefined ? opcionesCamara.amplitudY : 5;
    const periodo = opcionesCamara.periodo !== undefined ? opcionesCamara.periodo : 9;
    const angulo = (tSeg / periodo) * Math.PI * 2;
    return {
      x: Math.sin(angulo) * amplitudX,
      y: Math.sin(angulo * 0.7 + 1.1) * amplitudY
    };
  }

  function actualizar(tSeg, contexto = {}) {
    const camaraX = contexto.camaraX || 0;
    const camaraY = contexto.camaraY || 0;
    const desplazamiento = contexto.desplazamiento !== undefined ? contexto.desplazamiento : 0;
    const direccion = contexto.direccion !== undefined ? contexto.direccion : -1;
    const signo = direccion < 0 ? 1 : -1;

    capaFondo.setAttribute('transform', `translate(${(camaraX * 0.12).toFixed(2)}, ${(camaraY * 0.12).toFixed(2)})`);
    capaLejana.setAttribute('transform', `translate(${(signo * desplazamiento * 0.18 + camaraX * 0.35).toFixed(2)}, ${(camaraY * 0.35).toFixed(2)})`);
    capaMedia.setAttribute('transform', `translate(${(signo * desplazamiento * 0.45 + camaraX * 0.6).toFixed(2)}, ${(camaraY * 0.6).toFixed(2)})`);
    capaSuelo.setAttribute('transform', `translate(${(signo * desplazamiento * 0.8 + camaraX * 0.8).toFixed(2)}, ${(camaraY * 0.8).toFixed(2)})`);
    capaEntidades.setAttribute('transform', `translate(${camaraX.toFixed(2)}, ${camaraY.toFixed(2)})`);

    ordenarEntidades();

    if (entorno) {
      entorno.actualizar(
        tSeg,
        contexto.velocidadSuelo !== undefined ? contexto.velocidadSuelo : 0,
        direccion
      );
    }

    if (contexto.actualizarEntidades !== false) {
      for (const registro of entidades) {
        if (registro.actualizar) {
          registro.actualizar(tSeg, contexto);
        } else if (registro.entidad && typeof registro.entidad.actualizar === 'function') {
          registro.entidad.actualizar(tSeg, contexto);
        }
      }
    }
  }

  return {
    grupo,
    contenedorSvg,
    capas: {
      fondo: capaFondo,
      lejana: capaLejana,
      media: capaMedia,
      suelo: capaSuelo,
      entidades: capaEntidades
    },
    entorno,
    entidades,
    registrar,
    registrarPersonaje: registrar,
    registrarCriatura: registrar,
    registrarProp: registrar,
    ordenarEntidades,
    camaraCapas,
    actualizar
  };
}
