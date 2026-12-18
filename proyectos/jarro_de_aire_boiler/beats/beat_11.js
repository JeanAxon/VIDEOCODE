// beat_11 — «FLOTADOR ELÉCTRICO» (Pera eléctrica en tinaco con pulso viajando al motor)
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
import { crearDetalleFlotadorElectrico } from '../utileria/detallesPorBeat.js';

export const beat11 = componerBeatPapel2D({
  numero: 11,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('FLOTADOR ELÉCTRICO', {
    palabraAcento: 'ELÉCTRICO',
    colorAcento: PALETA.cable,
  }),
  bomba: false,
  subtitulos: true,
  camara: false,
  transicion: false,
  semilla: 111,

  construir({ capas }) {
    const fondo = poblarFondoTecnico(capas.fondo, 'pizarra', 111);
    const medio = poblarMedioTecnico(capas.medio, { color: PALETA.cable, alerta: false, semilla: 111 });
    const mundo = montarMundoHidraulico(capas.heroe, { semilla: 111 });
    const detalle = crearDetalleFlotadorElectrico(capas.heroe);
    const frente = montarFrenteHidraulico(capas.frente, {
      tipo: 'chispas',
      color: PALETA.cable,
      cantidad: 10,
      semilla: 111,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.cable, grosor: 6 });
    return { fondo, medio, mundo, detalle, frente, anillo };
  },

  render(o, t, { duracion }) {
    const tFlot = Math.min(duracion * 0.45, ANCLAS.beat_11?.sfx?.ui_activar_01?.[0] ?? 2.12);
    const tPrende = Math.min(duracion * 0.78, ANCLAS.beat_11?.sfx?.interruptor_01?.[0] ?? 4.92);
    const cam = camaraHidraulica(11, t, duracion, { tBomba: tPrende, punch: 0.05 });

    // Fase A: entra flotador eléctrico en tinaco mientras el agua desciende
    // Fase B (tPrende): pulso luminoso viaja por el cable amarillo y arranca la bomba
    // Fase C: cámara panea a la izquierda siguiendo el cable y el agua vuelve a subir
    const qFlot = tramo(t, 0.25, tFlot, ease.back);
    const qBaja = tramo(t, 0.5, tPrende - 0.15, ease.inOut);
    const qSube = tramo(t, tPrende, duracion - 0.2, ease.out);
    const nivelTinaco = mezcla(0.86, 0.34, qBaja) + qSube * 0.32;
    const pulsoCable = tramo(t, tFlot, tPrende + 0.3, ease.out);

    o.fondo.actualizar(t, { intensidad: 0.9 + qSube * 0.3, cam });
    o.medio.actualizar(t, { op: 1 });

    ponerMundo(o.mundo, cam);
    o.mundo.actualizar(t, {
      caudalLlave: 0.75,
      presionCalle: 0.65,
      tuboDirectoActivo: 0,
      opDerivCisterna: 1,
      opCisterna: 1,
      nivelCisterna: 0.68,
      opFlotadorMec: 1,
      opBomba: 1,
      velImpulsor: qSube > 0.05 ? 6.5 : 0,
      opSuccion: 1,
      sentidoSuccion: qSube > 0.05 ? 1 : 0,
      nivelColumnaSuccion: 1,
      opSubida: 1,
      flujoSubida: qSube,
      opTinaco: 1,
      nivelTinaco,
      opFlotadorTin: qFlot,
      pulsoCable,
      opBajante: 1,
      flujoBajante: 0.75,
      opRegaderas: 1,
      fuerzaRegadera2: 0.45,
      fuerzaRegadera1: 0.85,
    });

    o.detalle.actualizar(t, { tBomba: tPrende, duracion, cam });
    o.frente.actualizar(t, { intensidad: 0.9 + pulsoCable * 0.35 });

    const pFlotTin = cam.aPantalla(PIEZAS.flotadorTinaco[0], PIEZAS.flotadorTinaco[1]);
    o.anillo.poner(t, tPrende, { x: pFlotTin.x, y: pFlotTin.y, r0: 18, r1: 125, dur: 0.36, col: PALETA.cable });
  },
});
