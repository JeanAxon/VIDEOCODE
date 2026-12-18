// beat_01 — «YA TIENES OLLA» · Acto 1 (Plano secuencia continuo · Portada/Gancho)
// GUION: "Si pones agua y frijoles en una cacerola con tapa sobre el fuego, ya tienes una olla."
import { ease, tramo, mezcla, crearAnillo, crearRayas, componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA,
  titularStupy,
  poblarFondoTecnico,
  poblarMedioTecnico,
  crearOllaCorte2D,
  crearFrenteVapor,
} from '../utileria/ollaExpress.js';
import {
  camaraOlla,
  ponerOlla,
  PIEZAS,
} from '../utileria/camaraContinua.js';

export const beat01 = componerBeatPapel2D({
  numero: 1,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('YA TIENES OLLA', { palabraAcento: 'OLLA', colorAcento: PALETA.laton }),
  bomba: false,
  subtitulos: false,
  camara: false,
  transicion: false,
  semilla: 11,
  construir({ capas }) {
    const fondo = poblarFondoTecnico(capas.fondo, 'pizarra', 11);
    const medio = poblarMedioTecnico(capas.medio, {
      etiqueta: 'CORTE 2D · OLLA BÁSICA',
      color: PALETA.laton,
      alerta: false,
    });
    const olla = crearOllaCorte2D(capas.heroe, { semilla: 1 });
    const vaporFrente = crearFrenteVapor(capas.frente, {
      color: PALETA.crema,
      cantidad: 10,
      semilla: 11,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.laton, grosor: 7 });
    const rayas = crearRayas(capas.frente, { cantidad: 8, color: PALETA.laton, grosor: 5 });
    return { fondo, medio, olla, vaporFrente, anillo, rayas };
  },
  render(o, t, { tBomba, duracion }) {
    const tCierre = Math.max(1.2, Math.min(tBomba, duracion * 0.68));
    const cam = camaraOlla(1, t, duracion, { tBomba: tCierre, punch: 0.05 });

    // Fase A: llenado de agua (0.15 -> 0.62) y descenso suave de la tapa
    const qAgua = tramo(t, 0.08, Math.max(0.85, tCierre - 0.15), ease.out);
    const qTapa = tramo(t, Math.max(0.25, tCierre - 0.9), tCierre, ease.inOut);
    const nivelAgua = mezcla(0.15, 0.62, qAgua);
    const desfaseTapaY = mezcla(-90, 0, qTapa);

    // Fase B & C: golpe al cerrar la tapa + flama viva y hervor constante hasta duracion
    const faseC = tramo(t, tCierre, duracion * 0.95, ease.lineal);
    const hervor = mezcla(0.22, 0.84, tramo(t, 0.2, tCierre + 0.4, ease.out)) + Math.sin(t * 4.2) * 0.08;
    const flama = mezcla(0.55, 1.05, tramo(t, 0.15, tCierre, ease.out)) + Math.sin(t * 9.5) * 0.08;

    o.fondo.actualizar(t, { intensidad: 0.9 + faseC * 0.25, cam });
    o.medio.actualizar(t, { op: 1, alerta: false });

    const qChorro = tramo(t, 0.45, 0.72, ease.out) * (1 - tramo(t, 1.55, 2.05, ease.inOut));
    ponerOlla(o.olla, cam);
    o.olla.actualizar(t, {
      flama,
      nivelAgua,
      hervor,
      desfaseTapaY,
      chorroAgua: qChorro,
      vibrarTapa: t >= tCierre ? 0.12 + 0.06 * Math.sin(t * 5) : 0,
    });

    const pTapa = cam.aPantalla(PIEZAS.tapa[0], PIEZAS.tapa[1]);
    o.vaporFrente.actualizar(t, { intensidad: 0.75 + faseC * 0.45 });
    o.anillo.poner(t, tCierre, { x: pTapa.x, y: pTapa.y, r0: 36, r1: 185, dur: 0.34, col: PALETA.laton });
    o.rayas.poner(t, tCierre, { x: pTapa.x, y: pTapa.y, r0: 66, r1: 196, largo: 30, dur: 0.28, col: PALETA.laton });
  },
});
