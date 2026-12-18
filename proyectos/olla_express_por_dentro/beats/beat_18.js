// beat_18 — «VAPOR POR LOS LADOS» (plano secuencia continuo, estilo Stupy Doo limpio)
// GUION: "Por eso, si tu olla saca vapor por los lados en vez de por arriba, no está rota: el empaque de goma ya se resecó y toca cambiarlo."
import {
  ease,
  tramo,
  mezcla,
  lim,
  componerBeatPapel2D,
  crearAnillo,
} from '@libreria/papel2d/index.js';
import { aplicarEntrada2D, oscilacion } from '@libreria/ritmo.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA,
  titularStupy,
  poblarFondoTecnico,
  poblarMedioTecnico,
  crearOllaCorte2D,
  crearTarjetaDiagnostico,
  crearFrenteVapor,
} from '../utileria/ollaExpress.js';
import {
  camaraOlla,
  ponerOlla,
  PIEZAS,
} from '../utileria/camaraContinua.js';

export const beat18 = componerBeatPapel2D({
  numero: 18,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('VAPOR POR LOS LADOS', { palabraAcento: 'LADOS', colorAcento: PALETA.cobre }),
  bomba: false,
  subtitulos: false,
  camara: false,
  transicion: false,
  construir({ capas }) {
    const bg = poblarFondoTecnico(capas.fondo, 'pizarra', 180);
    const medio = poblarMedioTecnico(capas.medio, {
      etiqueta: '',
      color: PALETA.cobre,
      alerta: true,
    });

    const olla = crearOllaCorte2D(capas.heroe, { semilla: 18 });
    const tarjeta = crearTarjetaDiagnostico(capas.heroe, {
      linea1: 'No está rota.',
      linea2: 'Cambia el empaque de goma.',
      colorAcento: PALETA.cobre,
    });

    const vapor = crearFrenteVapor(capas.frente, {
      color: PALETA.petroleo,
      cantidad: 9,
      semilla: 18,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.aguaClara, grosor: 5 });

    return { bg, medio, olla, tarjeta, vapor, anillo };
  },
  render(o, t, { duracion }) {
    const tCambio = Math.max(2.0, duracion * 0.56);

    // Fase A: fuga lateral por empaque reseco (cobre) + diagnóstico limpio abajo
    const pEntTarj = tramo(t, 0.25, 0.72, ease.out);

    // Fase B: el empaque cambia visualmente de cobre a petróleo y cesa la fuga lateral
    const pNuevo = tramo(t, tCambio, tCambio + 0.36, ease.out);
    const yaCambiado = t >= tCambio;

    // Fase C: vapor limpio por arriba y respiración continua
    const respTarj = oscilacion(t, { frecuencia: 1.5, amplitud: 2.2, fase: 1.4 });
    const cam = camaraOlla(18, t, duracion, { tBomba: tCambio, punch: 0.05 });

    o.bg.actualizar(t, { intensidad: mezcla(1.15, 0.85, pNuevo), cam });
    o.medio.actualizar(t, { op: 1 });

    ponerOlla(o.olla, cam);
    o.olla.actualizar(t, {
      flama: 1.05,
      nivelAgua: 0.62,
      hervor: 0.75,
      empaque: 1,
      empaqueReseco: !yaCambiado,
      pestanas: 1,
      fugaLateral: lim(1 - pNuevo),
      vibrarTapa: mezcla(0.32, 0.04, pNuevo),
      valvulaReg: 1,
      pesoBaila: mezcla(0.15, 0.78, pNuevo),
      valvulaSeg: 1,
      seguroBloqueo: 1,
      pernoArriba: 1,
      difusor: 1,
      calorParejo: 0.7,
    });

    // Diagnóstico limpio en 2 líneas grandes (28 px y 24 px) abajo en y: 845
    aplicarEntrada2D(o.tarjeta, pEntTarj, {
      tipo: 'deslizar',
      direccion: 'abajo',
      distancia: 42,
      x: 360,
      y: 845 + respTarj,
      s: 0.98,
      r: 0,
    });

    // Capa frente + anillo proyectado a la tapa al cambiar el empaque
    const pTapa = cam.aPantalla(PIEZAS.tapa[0], PIEZAS.tapa[1]);
    o.vapor.actualizar(t, { intensidad: mezcla(1.25, 0.9, pNuevo) });
    o.anillo.poner(t, tCambio, { x: pTapa.x, y: pTapa.y, r0: 26, r1: 180, dur: 0.38, col: PALETA.aguaClara });
  },
});
