// beat_03 — «CALOR DESPERDICIADO» · Acto 1 (Plano secuencia continuo · Evaporación lenta)
// GUION: "Todo ese calor extra solo sirve para evaporar el caldo mientras tus frijoles siguen duros, esperando horas enteras para ablandarse."
import { ease, tramo, mezcla, crearAnillo, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { aplicarEntrada2D } from '@libreria/ritmo.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA,
  titularStupy,
  poblarFondoTecnico,
  poblarMedioTecnico,
  crearOllaCorte2D,
  crearOdometroTecnico,
  crearFrenteVapor,
} from '../utileria/ollaExpress.js';
import { camaraOlla, ponerOlla, PIEZAS } from '../utileria/camaraContinua.js';

function formatearHoras(minutosTotales) {
  const m = Math.max(0, Math.round(minutosTotales));
  const h = Math.floor(m / 60);
  const rem = String(m % 60).padStart(2, '0');
  return `${h}:${rem} h`;
}

export const beat03 = componerBeatPapel2D({
  numero: 3,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('CALOR DESPERDICIADO', { palabraAcento: 'DESPERDICIADO', colorAcento: PALETA.cobre }),
  bomba: false,
  subtitulos: false,
  camara: false,
  transicion: false,
  semilla: 33,
  construir({ capas }) {
    const fondo = poblarFondoTecnico(capas.fondo, 'pizarra', 33);
    const medio = poblarMedioTecnico(capas.medio, {
      etiqueta: 'EVAPORACIÓN SIN PRESIÓN',
      color: PALETA.cobre,
      alerta: true,
    });
    const olla = crearOllaCorte2D(capas.heroe, { semilla: 3 });
    const reloj = crearOdometroTecnico(capas.heroe, {
      etiqueta: 'TIEMPO COCCIÓN',
      valorInicial: '0:30 h',
      colorAcento: PALETA.cobre,
      ancho: 196,
    });
    const vaporFrente = crearFrenteVapor(capas.frente, {
      color: PALETA.crema,
      cantidad: 12,
      semilla: 33,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.cobre, grosor: 6 });
    return { fondo, medio, olla, reloj, vaporFrente, anillo };
  },
  render(o, t, { tBomba, duracion }) {
    const tGolpe = Math.max(1.0, Math.min(tBomba, duracion * 0.62));
    const cam = camaraOlla(3, t, duracion, {
      tBomba: tGolpe,
      punch: 0.04,
      sacudida: 0.16,
    });

    // Fase A -> C: el nivel de agua baja progresivamente de 0.65 a 0.28 y el tiempo sube de 0:30 h a 2:45 h
    const qAvance = tramo(t, 0.08, duracion * 0.96, ease.lineal);
    const nivelAgua = mezcla(0.65, 0.28, qAvance);
    const minutos = mezcla(30, 165, qAvance);

    // Fase B & C: movimiento continuo fuerte (vapor, flama alta, agua bajando y reloj avanzando)
    o.fondo.actualizar(t, { intensidad: 1.15 + qAvance * 0.25, cam });
    o.medio.actualizar(t, { op: 1, alerta: true });

    ponerOlla(o.olla, cam);
    o.olla.actualizar(t, {
      flama: 1.2 + Math.sin(t * 12) * 0.1,
      nivelAgua,
      hervor: 0.95,
      fugaLateral: 0.9,
      vibrarTapa: 0.65,
    });

    // Indicador de tiempo limpio en esquina superior derecha
    o.reloj.fijar(formatearHoras(minutos), qAvance > 0.65 ? PALETA.flama : PALETA.cobre);
    aplicarEntrada2D(o.reloj.obj, tramo(t, 0.06, 0.44, ease.back), {
      tipo: 'deslizar',
      direccion: 'der',
      distancia: 90,
      x: 555,
      y: 390 + Math.sin(t * 3.6) * 4,
      s: 0.96 + Math.sin(t * 6.2) * 0.025,
      r: 1.5 + Math.sin(t * 4.5) * 1.8,
    });

    const pAgua = cam.aPantalla(PIEZAS.agua[0], PIEZAS.agua[1]);
    o.vaporFrente.actualizar(t, { intensidad: 1.35 });
    o.anillo.poner(t, tGolpe, { x: pAgua.x, y: pAgua.y, r0: 36, r1: 175, dur: 0.34, col: PALETA.cobre });
  },
});
