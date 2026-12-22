// Beat 16 — Cierre circular al amanecer: misma habitación del Beat 01 con sol subiendo + avión de envío saliendo del celular.
import {
  componerEscenaCine,
  tramo,
  ease,
  mezcla,
  asegurarSVG,
  svgEl,
  evaluarArcoOrganico,
  evaluarAccionConPeso,
  aplicarLookEstudio2D,
  crearPersonajeCine,
  crearDestelloEstrella,
  crearOndaChoque2D,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearHabitacionNocturna, crearCelularLuzAzulCine, crearPlacaDiegetica, PROTA_CONFIG } from '../utileria/escenarioSuenoCine.js';

export const beat16 = componerEscenaCine({
  numero: 16,
  anclas: ANCLAS,
  subtitulos: true,
  titular: false,
  bomba: false,
  velos: false,
  transicion: {
    entra: { tipo: 'X7', color: '#FFD27D', foco: [520, 420] },
    sale: null,
  },
  planos: [
    {
      id: 'b16_pg_amanecer',
      tipo: 'PG',
      desde: 0,
      hasta: ({ duracion }) => duracion * 0.48,
      atmosfera: { emocion: 'alivio_solucion', dof: 'heroe', rayosLuz: true, particulasLuz: 8 },
      camara: { modo: 'dolly', zoom: [1.0, 1.12], y: [0, -14], orig: [360, 560] },
      construir({ capas }) {
        const hab = crearHabitacionNocturna(capas, {
          id: 'b16-h1', hora: 'amanecer', emocion: 'alivio_solucion',
          relojTexto: '06:45', relojColor: '#1B9E62',
        });
        const est = crearDestelloEstrella(capas.heroe, { color: '#FFF3B0', tamano: 44, id: 'b16-es' });
        aplicarLookEstudio2D(capas, 'cine_dorado', { intensidad: 0.62, id: 'b16-p1-lk' });
        return { hab, est };
      },
      render(o, t, p) {
        o.hab.actualizar(t, { relojTexto: '06:45', relojColor: '#1B9E62', subidaSol: 0.35 + p * 0.65 });
        o.hab.cama.actualizar({
          despierto: ease.out(tramo(p, 0.08, 0.45)),
          levantarCabeza: ease.out(tramo(p, 0.2, 0.65)) * 0.65,
          alcanceBrazo: ease.inOut(tramo(p, 0.38, 0.78)) * 0.55,
          sonreir: 1.0, t,
        });
        o.est.actualizar(t, { x: 535, y: 425, tInicio: 0.45, duracion: 1.2, escala: 1.2 });
      },
    },
    {
      id: 'b16_pm_compartir',
      tipo: 'PM',
      desde: ({ duracion }) => duracion * 0.48,
      hasta: ({ duracion }) => duracion,
      atmosfera: { emocion: 'alivio_solucion', dof: 'heroe', rayosLuz: true },
      camara: { modo: 'pushIn', zoom: [1.0, 1.12], orig: [360, 580] },
      construir({ capas }) {
        const hab = crearHabitacionNocturna(capas, {
          id: 'b16-h2', hora: 'amanecer', emocion: 'alivio_solucion', relojTexto: '06:45', relojColor: '#1B9E62', conCama: false, conSiluetaMarco: false,
        });
        const prota = crearPersonajeCine(capas.heroe, {
          id: 'b16-pr', x: 135, y: 805, escala: 1.12, mirar: 1, ...PROTA_CONFIG, expresionInicial: 'sorpresa',
        });
        const cel = crearCelularLuzAzulCine(capas.heroe, {
          id: 'b16-cel', hora: '22:00', restante: 'ENVÍALO HOY', modo: 'calma',
        });
        const onda = crearOndaChoque2D(capas.heroe, { color: '#4ADE80', radioMax: 240, grosorBase: 10, id: 'b16-on' });
        const svgAv = asegurarSVG(capas.heroe, 'b16-av');
        const avion = svgEl('path', {
          d: 'M -24 14 L 28 -12 L -4 26 L -8 6 Z', fill: '#FFE4A3', stroke: '#14533D', 'stroke-width': 3.5, opacity: 0,
        }, svgAv);
        const badge = crearPlacaDiegetica(capas.heroe, 'COMPÁRTELO EN FAMILIA', { id: 'b16-bd', fondo: '#14533D', color: '#F2FFE9', borde: '#FFD27D', ancho: 380, alto: 60, fs: 24 });
        aplicarLookEstudio2D(capas, 'cine_dorado', { intensidad: 0.58, id: 'b16-p2-lk' });
        return { hab, prota, cel, onda, avion, badge };
      },
      render(o, t, p) {
        o.hab.actualizar(t, { subidaSol: 0.95 });
        const cam = tramo(p, 0, 0.34, ease.out);
        o.prota.poner({ x: mezcla(115, 240, cam), y: 805 });
        if (p < 0.34) o.prota.caminar(t, { velocidad: 8.5, amplitud: 22 });
        else o.prota.celebrar(t, { tInicio: 0.95 });

        const arC = evaluarArcoOrganico(tramo(p, 0, 0.38, ease.out), { x: 580, y: 690 }, { x: 485, y: 540 }, { alturaArco: 70 });
        o.cel.poner({
          x: arC.x, y: arC.y, s: mezcla(0.7, 0.92, ease.back(tramo(p, 0, 0.4))),
          r: 3, brillo: 0.9, notifP: tramo(p, 0.25, 0.72), sweepX: tramo(p, 0.3, 0.92),
        });
        o.onda.actualizar(t, 1.35, { x: 485, y: 540, duracion: 0.78 });

        // Avión de papel saliendo del teléfono hacia arriba-derecha
        const qa = tramo(p, 0.48, 0.96, ease.inOut);
        const avPos = evaluarArcoOrganico(qa, { x: 500, y: 515 }, { x: 675, y: 215 }, { alturaArco: 75 });
        o.avion.setAttribute('transform', `translate(${avPos.x.toFixed(1)}, ${avPos.y.toFixed(1)}) rotate(${mezcla(-12, -28, qa).toFixed(1)})`);
        o.avion.setAttribute('opacity', qa > 0.02 ? (1 - tramo(qa, 0.85, 1.0)).toFixed(2) : '0');

        const pw = evaluarAccionConPeso(tramo(p, 0.08, 0.4));
        o.badge.poner({ x: 360, y: mezcla(195, 245, pw.q), s: mezcla(0.86, 1.0, pw.q), op: 1 });
      },
    },
  ],
});
