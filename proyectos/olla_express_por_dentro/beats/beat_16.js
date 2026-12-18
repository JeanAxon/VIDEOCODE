// beat_16 — «CALOR DISPAREJO» (plano secuencia continuo, estilo Stupy Doo sin textos chicos)
// GUION: "Pero el aluminio del fondo es delgado y la flama concentra el calor en un solo aro, quemando el centro mientras las orillas siguen tibias."
import {
  ease,
  tramo,
  mezcla,
  componerBeatPapel2D,
  crearAnillo,
  crearRayas,
} from '@libreria/papel2d/index.js';
import { aplicarEntrada2D, oscilacion } from '@libreria/ritmo.js';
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
import {
  camaraOlla,
  ponerOlla,
  PIEZAS,
} from '../utileria/camaraContinua.js';

export const beat16 = componerBeatPapel2D({
  numero: 16,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('CALOR DISPAREJO', { palabraAcento: 'DISPAREJO', colorAcento: PALETA.cobre }),
  bomba: false,
  subtitulos: false,
  camara: false,
  transicion: false,
  construir({ capas }) {
    const bg = poblarFondoTecnico(capas.fondo, 'pizarra', 160);
    const medio = poblarMedioTecnico(capas.medio, {
      etiqueta: '',
      color: PALETA.cobre,
      alerta: true,
    });

    const olla = crearOllaCorte2D(capas.heroe, { semilla: 16 });
    const odoCentro = crearOdometroTecnico(capas.heroe, {
      valorInicial: 'ALTO',
      colorAcento: PALETA.cobre,
      ancho: 184,
    });
    const odoOrillas = crearOdometroTecnico(capas.heroe, {
      valorInicial: 'TIBIO',
      colorAcento: PALETA.aguaClara,
      ancho: 184,
    });

    const vapor = crearFrenteVapor(capas.frente, {
      color: PALETA.flama,
      cantidad: 11,
      semilla: 16,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.cobre, grosor: 5 });
    const rayas = crearRayas(capas.frente, { cantidad: 8, color: PALETA.flama, grosor: 4 });

    return { bg, medio, olla, odoCentro, odoOrillas, vapor, anillo, rayas };
  },
  render(o, t, { duracion }) {
    const tGolpe = Math.max(1.2, duracion * 0.44);

    // Fase A: viaje continuo hacia el fondo + entrada de los 2 termómetros grandes abajo
    const pOdo1 = tramo(t, 0.25, 0.70, ease.back);
    const pOdo2 = tramo(t, 0.42, 0.88, ease.back);

    // Fase B/C: pulso térmico continuo en el aro central
    const pIntenso = tramo(t, tGolpe, tGolpe + 0.4, ease.out);
    const pulsoRojo = 0.5 + 0.5 * Math.sin(t * 9.5);

    const cam = camaraOlla(16, t, duracion, {
      tBomba: tGolpe,
      punch: 0.05,
      sacudida: pIntenso * 0.22,
    });

    o.bg.actualizar(t, { intensidad: mezcla(0.95, 1.35, pIntenso), cam });
    o.medio.actualizar(t, { op: 1 });

    ponerOlla(o.olla, cam);
    o.olla.actualizar(t, {
      flama: mezcla(1.18, 1.38, pIntenso) + 0.08 * pulsoRojo,
      nivelAgua: 0.62,
      hervor: mezcla(0.7, 1.0, pIntenso),
      empaque: 1,
      pestanas: 1,
      valvulaReg: 1,
      pesoBaila: 0.55,
      valvulaSeg: 1,
      seguroBloqueo: 1,
      pernoArriba: 1,
      difusor: 0,
      calorDisparejo: 1,
      calorParejo: 0,
    });

    // Dos indicadores térmicos grandes abajo (36 px, sin subtítulos pequeños)
    aplicarEntrada2D(o.odoCentro.obj, pOdo1, {
      tipo: 'deslizar',
      direccion: 'abajo',
      distancia: 32,
      x: 205,
      y: 875 + oscilacion(t, { frecuencia: 2.2, amplitud: 2.2 }),
      s: 0.96 + pIntenso * pulsoRojo * 0.03,
      r: 0,
    });
    o.odoCentro.fijar(
      t >= tGolpe ? 'QUEMA' : 'ALTO',
      t >= tGolpe && pulsoRojo > 0.55 ? PALETA.flama : PALETA.cobre
    );

    aplicarEntrada2D(o.odoOrillas.obj, pOdo2, {
      tipo: 'deslizar',
      direccion: 'abajo',
      distancia: 32,
      x: 515,
      y: 875 + oscilacion(t, { frecuencia: 1.6, amplitud: 2.2, fase: 1.5 }),
      s: 0.94,
      r: 0,
    });
    o.odoOrillas.fijar('TIBIO', PALETA.aguaClara);

    // Capa frente viva + impactos proyectados al fondo
    const pFondo = cam.aPantalla(PIEZAS.fondo[0], PIEZAS.fondo[1]);
    o.vapor.actualizar(t, { intensidad: mezcla(0.9, 1.35, pIntenso) });
    o.anillo.poner(t, tGolpe, { x: pFondo.x, y: pFondo.y, r0: 28, r1: 185, dur: 0.36, col: PALETA.cobre });
    o.rayas.poner(t, tGolpe, { x: pFondo.x, y: pFondo.y, r0: 44, r1: 165, largo: 30, dur: 0.28, col: PALETA.flama });
  },
});
