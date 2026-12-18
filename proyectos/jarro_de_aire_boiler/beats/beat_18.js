// beat_18 — «EL JARRO DE AIRE» (Tubo abierto más alto que el tinaco liberando el vapor)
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
import { crearDetalleJarroDeAire } from '../utileria/detallesPorBeat.js';

export const beat18 = componerBeatPapel2D({
  numero: 18,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('EL JARRO DE AIRE', {
    palabraAcento: 'JARRO',
    colorAcento: PALETA.tecnico,
  }),
  bomba: {
    texto: '¡JARRO DE AIRE!',
    fondo: PALETA.tecnico,
    color: PALETA.tinta,
    fs: 38,
    y: 258,
    sobrio: true,
    t: (sincro) => Math.min(sincro.duracion * 0.76, sincro.palabra('jarro').t0),
  },
  subtitulos: true,
  camara: false,
  transicion: false,
  semilla: 118,

  construir({ capas }) {
    const fondo = poblarFondoTecnico(capas.fondo, 'pizarra', 118);
    const medio = poblarMedioTecnico(capas.medio, { color: PALETA.tecnico, alerta: false, semilla: 118 });
    const mundo = montarMundoHidraulico(capas.heroe, { semilla: 118 });
    const detalle = crearDetalleJarroDeAire(capas.heroe);
    const frente = montarFrenteHidraulico(capas.frente, {
      tipo: 'vapor',
      color: PALETA.aguaBrillo,
      cantidad: 11,
      semilla: 118,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.tecnico, grosor: 6 });
    return { fondo, medio, mundo, detalle, frente, anillo };
  },

  render(o, t, { duracion }) {
    const tJarro = Math.min(duracion * 0.76, ANCLAS.beat_18?.sfx?.aire_ventilacion?.[0] ?? 5.26);
    const cam = camaraHidraulica(18, t, duracion, { tBomba: tJarro, punch: 0.05 });

    // Fase A: nace el jarro de aire desde el boiler y sube sobre la azotea
    // Fase B (tJarro): remata por encima del tinaco y libera el vapor por la punta
    // Fase C: la regadera deja de escupir aire y fluye pareja
    const qJarro = tramo(t, 0.45, Math.max(2.6, tJarro - 0.8), ease.out);
    const qVapor = tramo(t, Math.max(1.2, tJarro - 0.5), tJarro + 0.4, ease.out);

    o.fondo.actualizar(t, { intensidad: 0.92 + qVapor * 0.25, cam });
    o.medio.actualizar(t, { op: 1 });

    ponerMundo(o.mundo, cam);
    void mezcla;
    o.mundo.actualizar(t, {
      caudalLlave: 0.9,
      presionCalle: 0.75,
      tuboDirectoActivo: 0,
      opDerivCisterna: 1,
      opCisterna: 1,
      nivelCisterna: 0.78,
      opFlotadorMec: 1,
      opFlotadorCis: 1,
      opBomba: 1,
      velImpulsor: 4.5,
      opSuccion: 1,
      sentidoSuccion: 1,
      nivelColumnaSuccion: 1,
      opPichancha: 1,
      opSubida: 1,
      flujoSubida: 1,
      opTinaco: 1,
      nivelTinaco: 0.86,
      opFlotadorTin: 1,
      opBajante: 1,
      flujoBajante: 1,
      opRegaderas: 1,
      fuerzaRegadera2: 0.52,
      fuerzaRegadera1: 0.90,
      escupirAire: 1 - qVapor,
      aireEnCaliente: 1 - qVapor,
      temperaturaRegadera: 0.92,
      opBoiler: 1,
      flamaBoiler: 1.1,
      hervorBoiler: 0.95,
      opJarro: qJarro,
      jarroBajo: 0,
      vaporJarro: qVapor,
    });

    o.detalle.actualizar(t, { tBomba: tJarro, duracion, cam });
    o.frente.actualizar(t, { intensidad: 0.9 + qVapor * 0.25 });

    const pPunta = cam.aPantalla(PIEZAS.jarroPunta[0], PIEZAS.jarroPunta[1]);
    o.anillo.poner(t, tJarro, { x: pPunta.x, y: pPunta.y, r0: 20, r1: 145, dur: 0.36, col: PALETA.tecnico });
  },
});
