// beat_03.js — chica sentada en silla junto a la mesa, nino saludando de pie y perro sentado en interior_calido.
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import {
  crearEscenaEditorial2D,
  crearMesaEditorial2D,
  crearSillaEditorial2D,
  crearPersonajeEditorial2D,
  crearPerroEditorial2D,
  crearElSvg,
  asegurarSvgContenedor,
  hash01,
  lim,
  modPositivo,
  calcularPlanoPersonaje,
  interpolarCamaraContinua,
  aplicarCamaraContinua,
  aplicarAtmosferaEditorial
} from '@libreria/editorial2d/index.js';

const SUELO_Y = 975;

export const pulso03 = componerBeatPapel2D({
  numero: 3,
  id: 'beat_03',
  fondo: '#2d8e65',
  titular: false,
  bomba: false,
  subtitulos: false,
  semilla: 103,
  construir({ capas }) {
    const escena = crearEscenaEditorial2D(capas.heroe, { ambiente: 'interior_calido', sueloY: SUELO_Y });
    aplicarAtmosferaEditorial(escena, { preset: 'calido', intensidad: 0.85 });

    const svgMedio = asegurarSvgContenedor(capas.medio);
    const svgFrente = asegurarSvgContenedor(capas.frente);
    const grupoMedio = crearElSvg('g', {}, svgMedio);
    const grupoFrente = crearElSvg('g', {}, svgFrente);
    for (let i = 0; i < 5; i++) {
      crearElSvg('ellipse', { cx: 90 + hash01(i * 17.3 + 3) * 540, cy: SUELO_Y - 30 - hash01(i * 7.9 + 1) * 36, rx: 26 + hash01(i * 11.1) * 34, ry: 10 + hash01(i * 5.3) * 8, fill: '#b97f52', opacity: 0.45 }, grupoMedio);
    }
    for (let i = 0; i < 16; i++) {
      crearElSvg('circle', { cx: 70 + hash01(i * 23.7 + 8) * 580, cy: 330 + hash01(i * 13.1 + 4) * 580, r: 3 + hash01(i * 3.3) * 3.5, fill: '#ffffff', opacity: 0.5 }, grupoFrente);
    }

    const silla = crearSillaEditorial2D(escena.capas.entidades, {
      tipo: 'silla', x: 258, ySuelo: 968, color: '#2f6b6e', escala: 1.15, direccion: -1
    });
    escena.registrarProp(silla, { zSuelo: 968 });

    const mesa = crearMesaEditorial2D(escena.capas.entidades, {
      x: 272, ySuelo: 992, ancho: 320, alto: 160, color: '#9a6a43'
    });
    escena.registrarProp(mesa, { zSuelo: 992 });

    const marcoChica = crearElSvg('g', {}, escena.capas.entidades);
    const chica = crearPersonajeEditorial2D(marcoChica, {
      preset: 'chica_editorial',
      escala: 0.95,
      direccion: -1,
      sueloY: SUELO_Y,
      x: 258,
      idInstancia: 'beat03-chica'
    });
    escena.registrarPersonaje(chica, {
      grupo: marcoChica,
      zSuelo: 972,
      actualizar: (tSeg) => chica.actualizar(tSeg, {
        accion: 'sentado',
        socketAsiento: { x: silla.socketAsiento.x - 18, y: silla.socketAsiento.y, ancho: silla.socketAsiento.ancho },
        socketSuperficie: mesa.socketSuperficie,
        expresion: 'alegre',
        direccion: -1
      })
    });

    const marcoNino = crearElSvg('g', {}, escena.capas.entidades);
    const nino = crearPersonajeEditorial2D(marcoNino, {
      preset: 'nino_casual',
      escala: 1.0,
      direccion: -1,
      sueloY: 982,
      x: 454,
      idInstancia: 'beat03-nino'
    });
    escena.registrarPersonaje(nino, {
      grupo: marcoNino,
      zSuelo: 982,
      actualizar: (tSeg) => nino.actualizar(tSeg, {
        accion: 'saludar',
        expresion: 'alegre',
        direccion: -1,
        giroCabeza: -0.15 + Math.sin(tSeg * 2.1) * 0.3,
        mirarX: Math.sin(tSeg * 1.7) * 0.5
      })
    });

    const marcoPerro = crearElSvg('g', {}, escena.capas.entidades);
    const perro = crearPerroEditorial2D(marcoPerro, {
      idInstancia: 'beat03-perro',
      x: 580,
      ySuelo: 1032,
      escala: 0.82,
      colorPelaje: '#8a6248',
      direccion: -1
    });
    escena.registrarCriatura(perro, {
      grupo: marcoPerro,
      zSuelo: 1032,
      actualizar: (tSeg) => perro.actualizar(tSeg, { accion: 'sentado', direccion: -1 })
    });

    return { escena, chica, nino, perro, grupoMedio, grupoFrente, marcoChica, marcoNino, marcoPerro };
  },
  render(elementos, tSeg) {
    const desplazamientoMedio = modPositivo(45 * tSeg, 720);
    elementos.grupoMedio.setAttribute('transform', `translate(${desplazamientoMedio.toFixed(2)}, 0)`);
    const desplazamientoFrente = modPositivo(210 * tSeg, 720);
    elementos.grupoFrente.setAttribute('transform', `translate(${(-desplazamientoFrente).toFixed(2)}, 0)`);
    elementos.marcoChica.setAttribute('transform', `translate(${(Math.sin(tSeg * 0.9) * 5).toFixed(2)}, 0)`);
    elementos.marcoNino.setAttribute('transform', `translate(${(Math.sin(tSeg * 1.3) * 14).toFixed(2)}, 0)`);
    elementos.marcoPerro.setAttribute('transform', `translate(0, ${(Math.sin(tSeg * 2.2) * 3).toFixed(2)})`);

    elementos.escena.actualizar(tSeg, { velocidadSuelo: 0, direccion: -1 });

    const planoAmericano = calcularPlanoPersonaje(elementos.chica, 'plano_americano', { x: 410, sueloY: SUELO_Y, altoTotal: 435, direccion: -1, aireMirada: 26, zoom: 1.25 });
    const planoMedio = calcularPlanoPersonaje(elementos.chica, 'plano_medio', { x: 410, sueloY: SUELO_Y, altoTotal: 435, direccion: -1, aireMirada: 26, zoom: 1.26 });
    aplicarCamaraContinua(elementos.escena, interpolarCamaraContinua(planoAmericano, planoMedio, lim((tSeg - 0.6) / 2.8, 0, 1)));
  }
});
