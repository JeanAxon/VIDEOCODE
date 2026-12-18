// beat_09 — «EL TINACO ARRIBA» (Tilt-up a la azotea, torre metálica y tinaco azul)
import {
  componerBeatPapel2D,
  crearAnillo,
  ease,
  tramo,
  mezcla,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA,
  titularStupy,
  poblarFondoTecnico,
  poblarMedioTecnico,
  montarMundoHidraulico,
  montarFrenteHidraulico,
} from '../utileria/casaHidraulica.js';
import { camaraHidraulica, ponerMundo, PIEZAS } from '../utileria/camaraContinua.js';
import { crearDetalleTinacoAzotea } from '../utileria/detallesPorBeat.js';

export const beat09 = componerBeatPapel2D({
  numero: 9,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('EL TINACO ARRIBA', {
    palabraAcento: 'TINACO',
    colorAcento: PALETA.agua,
  }),
  bomba: false,
  subtitulos: true,
  camara: false,
  transicion: false,
  semilla: 109,

  construir({ capas }) {
    const fondo = poblarFondoTecnico(capas.fondo, 'pizarra', 109);
    const medio = poblarMedioTecnico(capas.medio, { color: PALETA.agua, alerta: false, semilla: 109 });
    const mundo = montarMundoHidraulico(capas.heroe, { semilla: 109 });
    const detalle = crearDetalleTinacoAzotea(capas.heroe);
    const frente = montarFrenteHidraulico(capas.frente, {
      tipo: 'gotas',
      color: PALETA.agua,
      cantidad: 11,
      semilla: 109,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.agua, grosor: 6 });
    return { fondo, medio, mundo, detalle, frente, anillo };
  },

  render(o, t, { duracion }) {
    const tEnsambla = Math.min(duracion * 0.45, ANCLAS.beat_09?.sfx?.encaje_pvc?.[0] ?? 2.22);
    const tLleno = Math.min(duracion * 0.80, ANCLAS.beat_09?.sfx?.sello_llenado?.[0] ?? 5.42);
    const cam = camaraHidraulica(9, t, duracion, { tBomba: tLleno, punch: 0.05 });

    // Fase A: sube a la azotea y monta la torre y el tinaco
    // Fase B: el agua sube y llena el tinaco hasta el 86 %
    // Fase C: baja por gravedad alimentando la tubería vertical
    const qTin = tramo(t, 0.35, tEnsambla, ease.back);
    const qLlena = tramo(t, tEnsambla - 0.2, tLleno, ease.inOut);
    const qBajada = tramo(t, tEnsambla + 0.5, duracion - 0.3, ease.out);

    o.fondo.actualizar(t, { intensidad: 0.9 + qLlena * 0.25, cam });
    o.medio.actualizar(t, { op: 1 });

    ponerMundo(o.mundo, cam);
    o.mundo.actualizar(t, {
      caudalLlave: qBajada * 0.88,
      presionCalle: 0.65,
      tuboDirectoActivo: 0,
      opDerivCisterna: 1,
      opCisterna: 1,
      nivelCisterna: 0.72,
      opFlotadorMec: 1,
      opBomba: 1,
      velImpulsor: 5.5,
      opSuccion: 1,
      sentidoSuccion: 1,
      nivelColumnaSuccion: 1,
      opDirectoCasa: 0,
      flujoDirectoCasa: 0,
      opSubida: 1,
      flujoSubida: 1,
      opTinaco: qTin,
      nivelTinaco: mezcla(0.12, 0.86, qLlena),
      opBajante: Math.max(0.6, qBajada),
      flujoBajante: qBajada,
      opRegaderas: 1,
      fuerzaRegadera2: qBajada * 0.48,
      fuerzaRegadera1: qBajada * 0.78,
    });

    o.detalle.actualizar(t, { tBomba: tLleno, duracion, cam });
    o.frente.actualizar(t, { intensidad: 0.9 + qBajada * 0.25 });

    const pTin = cam.aPantalla(PIEZAS.tinaco[0], PIEZAS.tinaco[1]);
    o.anillo.poner(t, tLleno, { x: pTin.x, y: pTin.y, r0: 36, r1: 175, dur: 0.38, col: PALETA.agua });
  },
});
