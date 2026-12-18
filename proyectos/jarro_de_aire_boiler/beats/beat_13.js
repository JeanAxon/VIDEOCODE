// beat_13 — «SEGUNDO SEGURO» (Flotador eléctrico inferior corta bomba por nivel bajo)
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
import { crearDetalleSeguroCisterna } from '../utileria/detallesPorBeat.js';

export const beat13 = componerBeatPapel2D({
  numero: 13,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('SEGUNDO SEGURO', {
    palabraAcento: 'SEGURO',
    colorAcento: PALETA.cable,
  }),
  bomba: false,
  subtitulos: true,
  camara: false,
  transicion: false,
  semilla: 113,

  construir({ capas }) {
    const fondo = poblarFondoTecnico(capas.fondo, 'pizarra', 113);
    const medio = poblarMedioTecnico(capas.medio, { color: PALETA.cable, alerta: false, semilla: 113 });
    const mundo = montarMundoHidraulico(capas.heroe, { semilla: 113 });
    const detalle = crearDetalleSeguroCisterna(capas.heroe);
    const frente = montarFrenteHidraulico(capas.frente, {
      tipo: 'chispas',
      color: PALETA.cable,
      cantidad: 9,
      semilla: 113,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.cable, grosor: 6 });
    return { fondo, medio, mundo, detalle, frente, anillo };
  },

  render(o, t, { duracion }) {
    const tFlot = Math.min(duracion * 0.42, ANCLAS.beat_13?.sfx?.click_suave_01?.[0] ?? 1.40);
    const tCorte = Math.min(duracion * 0.72, ANCLAS.beat_13?.sfx?.ui_confirmar_01?.[0] ?? 4.02);
    const cam = camaraHidraulica(13, t, duracion, { tBomba: tCorte, punch: 0.05 });

    // Fase A: entra el segundo flotador eléctrico en la cisterna casi vacía
    // Fase B (tCorte): bloquea el circuito eléctrico y la bomba se enfría y se detiene
    // Fase C: la bomba descansa fría con seguro activo
    const qFlot = tramo(t, 0.25, tFlot + 0.3, ease.back);
    const qCorte = tramo(t, Math.max(0.5, tCorte - 0.35), tCorte + 0.3, ease.out);
    const velImpulsor = mezcla(7.0, 0, qCorte);

    o.fondo.actualizar(t, { intensidad: 0.88, cam });
    o.medio.actualizar(t, { op: 1 });

    ponerMundo(o.mundo, cam);
    o.mundo.actualizar(t, {
      caudalLlave: 0,
      presionCalle: 0,
      tuboDirectoActivo: 0,
      opDerivCisterna: 1,
      opCisterna: 1,
      nivelCisterna: 0.04 + Math.sin(t * 2.0) * 0.008,
      opFlotadorMec: 1,
      opBomba: 1,
      velImpulsor,
      bombaSobrecalentada: 1 - qCorte,
      opSuccion: 1,
      sentidoSuccion: 0,
      nivelColumnaSuccion: 0,
      opFlotadorCis: qFlot,
      opSubida: 1,
      flujoSubida: 0,
      opTinaco: 1,
      nivelTinaco: 0.16,
      opFlotadorTin: 1,
      pulsoCable: 1 - qCorte,
    });

    o.detalle.actualizar(t, { tBomba: tCorte, duracion, cam });
    o.frente.actualizar(t, { intensidad: 0.85 });

    const pFlotCis = cam.aPantalla(PIEZAS.flotadorCisterna[0], PIEZAS.flotadorCisterna[1]);
    o.anillo.poner(t, tCorte, { x: pFlotCis.x, y: pFlotCis.y, r0: 20, r1: 145, dur: 0.36, col: PALETA.cable });
  },
});
