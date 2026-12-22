// Beat 08 — El error de dos segundos: OTS con vuelo del smartphone + cronómetro golpeando → golpe de luz azul al rostro.
import {
  componerEscenaCine,
  tramo,
  ease,
  mezcla,
  evaluarArcoOrganico,
  evaluarAccionConPeso,
  aplicarLookEstudio2D,
  crearSiluetaPrimerPlano,
  crearOndaChoque2D,
  crearDestelloEstrella,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearHabitacionNocturna, crearCelularLuzAzulCine, crearPlacaDiegetica } from '../utileria/escenarioSuenoCine.js';

export const beat08 = componerEscenaCine({
  numero: 8,
  anclas: ANCLAS,
  subtitulos: true,
  titular: false,
  bomba: false,
  velos: false,
  transicion: {
    entra: { tipo: 'X8', color: '#0E2440', colorSecundario: '#56CCF2', dir: 'der' },
    sale: { tipo: 'X7', color: '#56CCF2', foco: [400, 500] },
  },
  planos: [
    {
      id: 'b8_ots_pantalla',
      tipo: 'OTS',
      desde: 0,
      hasta: ({ duracion }) => duracion * 0.52,
      atmosfera: { emocion: 'alerta_critica', dof: 'heroe', particulasLuz: 6 },
      camara: { modo: 'ots', zoom: [1.0, 1.15], orig: [390, 520] },
      construir({ capas }) {
        const hab = crearHabitacionNocturna(capas, { id: 'b8-h1', hora: 'noche', conCama: false, conSiluetaMarco: false });
        crearSiluetaPrimerPlano(capas.frente, { tipo: 'hombro', lado: 'izq', color: '#090D18', blurPx: 5.5 });
        const cel = crearCelularLuzAzulCine(capas.heroe, { id: 'b8-cel', hora: '03:02', restante: 'QUEDAN 3 H 58 M', modo: 'azul' });
        const timer = crearPlacaDiegetica(capas.heroe, '00:02 SEG', { id: 'b8-tm', fondo: '#8F1D2C', color: '#FFFDF8', borde: '#FF8A8A', ancho: 210, alto: 58, fs: 28 });
        aplicarLookEstudio2D(capas, 'noir_vibrante', { intensidad: 0.72, id: 'b8-p1-lk' });
        return { hab, cel, timer };
      },
      render(o, t, p) {
        const enciende = tramo(p, 0.08, 0.42, ease.out);
        const arco = evaluarArcoOrganico(tramo(p, 0, 0.38, ease.out), { x: 520, y: 760 }, { x: 425, y: 515 }, { alturaArco: 70, inclinacionMax: 12 });
        o.hab.actualizar(t, { luzAzul: enciende * 0.9 });
        o.cel.fijarTexto(p > 0.62 ? '03:03' : '03:02', p > 0.62 ? 'QUEDAN 3 H 57 M' : 'QUEDAN 3 H 58 M');
        o.cel.poner({
          x: arco.x, y: arco.y,
          s: mezcla(0.8, 1.08, enciende), r: mezcla(14, -3, enciende),
          brillo: 0.35 + 0.65 * enciende,
          notifP: tramo(p, 0.3, 0.78),
          sweepX: tramo(p, 0.25, 0.95, ease.inOut),
        });
        const pwT = evaluarAccionConPeso(tramo(p, 0.2, 0.56));
        o.timer.poner({ x: 205, y: mezcla(230, 315, pwT.q), s: mezcla(1.3, 1.0, pwT.q), r: mezcla(-16, -6, pwT.q), op: tramo(p, 0.16, 0.28) });
      },
    },
    {
      id: 'b8_dolly_rostro',
      tipo: 'PP',
      desde: ({ duracion }) => duracion * 0.52,
      hasta: ({ duracion }) => duracion,
      atmosfera: { emocion: 'alerta_critica', dof: 'heroe', rayosLuz: true },
      camara: { modo: 'dollyZoom', zoom: [1.0, 1.2], orig: [320, 680], sacudidas: [{ t: 0.1, amp: 16, dur: 0.28 }] },
      construir({ capas, ctx }) {
        const hab = crearHabitacionNocturna(capas, { id: 'b8-h2', hora: 'noche', relojTexto: '03:02', relojColor: '#FF6B5B', conCelularBuro: true, celularEncendido: true });
        const celMini = crearCelularLuzAzulCine(capas.heroe, { id: 'b8-mini', hora: '03:02', restante: 'LUZ AZUL', modo: 'azul' });
        const onda = crearOndaChoque2D(capas.heroe, { color: '#72DDF7', radioMax: 270, grosorBase: 12, id: 'b8-on' });
        const est = crearDestelloEstrella(capas.heroe, { color: '#B8F2FF', tamano: 46, id: 'b8-es' });
        const fx = crearFXPantalla(null, { ctx });
        aplicarLookEstudio2D(capas, 'noir_vibrante', { intensidad: 0.78, id: 'b8-p2-lk' });
        return { hab, celMini, onda, est, fx };
      },
      render(o, t, p) {
        const golpe = tramo(p, 0.06, 0.42, ease.back);
        o.hab.actualizar(t, { luzAzul: 1.0, celularEncendido: 1 });
        o.hab.cama.actualizar({
          despierto: 1, levantarCabeza: ease.out(tramo(p, 0, 0.36)),
          alcanceBrazo: ease.back(tramo(p, 0, 0.28)),
          inquietud: 0.95, luzAzul: 1.0, mirarX: 0.8, mirarY: -2, t,
        });
        o.celMini.poner({ x: mezcla(420, 352, golpe), y: mezcla(680, 610, golpe), s: mezcla(0.24, 0.36, golpe), r: -14, brillo: 1.0, sweepX: tramo(p, 0.1, 0.85) });
        o.onda.actualizar(t, 0.08, { x: 295, y: 705, duracion: 0.72 });
        o.est.actualizar(t, { x: 300, y: 685, tInicio: 0.12, duracion: 0.9, escala: 1.15 });
        o.fx.flash(tramo(p, 0.02, 0.15, ease.out), { inicio: 0.05, duracion: 0.8, opacidadMax: 0.15 });
      },
    },
  ],
});
