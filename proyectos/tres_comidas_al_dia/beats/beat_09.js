// Beat 09 — La hora escondida (4 micro-planos sincronizados con tiempoPalabra, 0 See-Say, 0 manchas frente):
// P1 (PG revealVertical): Cocina soleada (conMesa: false) + curva de glucosa de día fluyendo estable.
// P2 (PD holandes(rot) en "pero"): Corte seco a noche con curva roja disparando pico en "noche" + onda y flash.
// P3 (PM tracking en "nota"): Cocina nocturna con mesa (conMesa: true); protagonista pensativo frente a cena nocturna.
// P4 (PR pushIn en "sienta"): Encuadre cercano al protagonista cenando de noche sin notar el pico bajo la luna.
import {
  componerEscenaCine,
  tiempoPalabra,
  tramo,
  ease,
  aplicarLookEstudio2D,
  crearOndaChoque2D,
  crearDestelloEstrella,
  crearPersonajeCine,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearCocinaComidaCine, PROTA_COMIDA } from '../utileria/escenariosComidaCine.js';
import { crearCurvaGlucosaCine, crearPlatoComidaCine } from '../utileria/propsComidaCine.js';

const tCorteNoche = Math.max(1.2, tiempoPalabra(ANCLAS, 9, 'pero').t0 - 0.25);
const tCorteNota = Math.max(tCorteNoche + 0.9, tiempoPalabra(ANCLAS, 9, 'nota').t0 - 0.18);
const tCorteSienta = Math.max(tCorteNota + 0.9, tiempoPalabra(ANCLAS, 9, 'sienta').t0 - 0.12);
const tGolpeNocheLocal = Math.max(0.25, tiempoPalabra(ANCLAS, 9, 'noche').t0 - tCorteNoche - 0.12);
const tDiaBrillo = Math.max(0.4, tiempoPalabra(ANCLAS, 9, 'dia').t0 - 0.12);

export const beat09 = componerEscenaCine({
  numero: 9,
  anclas: ANCLAS,
  subtitulos: true,
  titular: false,
  bomba: false,
  velos: false,
  transicion: {
    entra: { tipo: 'X8', color: '#1A2742', colorSecundario: '#72DDF7', dir: 'der' },
    sale: { tipo: 'X7', color: '#8F1D2C', foco: [360, 480] },
  },
  planos: [
    // PLANO 1 (0.00 -> tCorteNoche) — PG cocina soleada + curva verde estable de día
    {
      id: 'b9_p1_dia',
      tipo: 'PG',
      desde: 0,
      hasta: tCorteNoche,
      atmosfera: { emocion: 'alivio_solucion', dof: 'heroe', rayosLuz: true, particulasLuz: 7 },
      camara: { modo: 'revealVertical', y: [-18, 10], zoom: [0.96, 1.04], orig: [360, 520] },
      construir({ capas }) {
        const coc = crearCocinaComidaCine(capas, {
          id: 'b9-p1',
          hora: 'manana',
          emocion: 'alivio_solucion',
          conMesa: false,
          conVentana: true,
        });
        const cg = crearCurvaGlucosaCine(capas.heroe, { id: 'b9-c1', titulo: 'AZÚCAR DE DÍA', modo: 'bajada' });
        const star = crearDestelloEstrella(capas.heroe, { color: '#FFE69C', tamano: 34, id: 'b9-st1' });
        aplicarLookEstudio2D(capas, 'cine_dorado', { intensidad: 0.54, id: 'b9-p1-lk' });
        return { coc, cg, star };
      },
      render(o, t, p) {
        o.coc.actualizar(t);
        o.cg.poner({ x: 360, y: 525, s: 0.98, avanceDia: ease.out(tramo(p, 0.05, 0.82)), avanceNoche: 0 });
        o.star.actualizar(t, { x: 486, y: 530, tInicio: tDiaBrillo, duracion: 0.65, escala: 0.9 });
      },
    },
    // PLANO 2 (tCorteNoche -> tCorteNota) — PD holandés(rot) con pico rojo nocturno
    {
      id: 'b9_p2_noche',
      tipo: 'PD',
      desde: tCorteNoche,
      hasta: tCorteNota,
      atmosfera: { emocion: 'alerta_critica', dof: 'heroe', particulasLuz: 7 },
      camara: {
        modo: 'holandes',
        rot: [0.8, -2.4],
        zoom: [1.48, 1.58],
        orig: [360, 510],
        sacudidas: [{ t: tGolpeNocheLocal, amp: 13, dur: 0.24 }],
      },
      construir({ capas, ctx }) {
        const coc = crearCocinaComidaCine(capas, {
          id: 'b9-p2',
          hora: 'noche',
          emocion: 'alerta_critica',
          conMesa: false,
          conVentana: true,
        });
        const cg = crearCurvaGlucosaCine(capas.heroe, { id: 'b9-c2', titulo: 'AZÚCAR DE NOCHE', modo: 'comparar' });
        const onda = crearOndaChoque2D(capas.heroe, { color: '#FF6B5C', radioMax: 230, grosorBase: 10, id: 'b9-o2' });
        const fx = crearFXPantalla(null, { ctx });
        aplicarLookEstudio2D(capas, 'noir_vibrante', { intensidad: 0.62, id: 'b9-p2-lk' });
        return { coc, cg, onda, fx };
      },
      render(o, t, p) {
        o.coc.actualizar(t);
        o.cg.poner({ x: 360, y: 515, s: 0.82, avanceDia: 1, avanceNoche: ease.inOut(tramo(p, 0.06, 0.72)) });
        o.onda.actualizar(t, tGolpeNocheLocal, { x: 385, y: 452, duracion: 0.56 });
        o.fx.flash(tramo(t, tGolpeNocheLocal, tGolpeNocheLocal + 0.14), { inicio: 0, duracion: 1, opacidadMax: 0.18 });
      },
    },
    // PLANO 3 (tCorteNota -> tCorteSienta) — PM cocina nocturna con mesa (0 silueta frente, 0 píldora See-Say)
    {
      id: 'b9_p3_cena',
      tipo: 'PM',
      desde: tCorteNota,
      hasta: tCorteSienta,
      atmosfera: { emocion: 'nocturno_cine', dof: 'heroe', particulasLuz: 6 },
      camara: {
        modo: 'tracking',
        desde: [332, 575],
        hasta: [388, 565],
        zoom: [1.15, 1.24],
        orig: [360, 575],
      },
      construir({ capas }) {
        const coc = crearCocinaComidaCine(capas, {
          id: 'b9-p3',
          hora: 'noche',
          emocion: 'nocturno_cine',
          conMesa: true,
          estiloMesa: 'madera',
          conVentana: true,
          conRelojPared: true,
        });
        const pj = crearPersonajeCine(coc.detrasMesa, {
          id: 'b9-pj3',
          ...PROTA_COMIDA,
          x: 262,
          y: coc.sueloY,
          escala: 1.2,
          mirar: 1,
          expresionInicial: 'pensativo',
        });
        const pn = crearPlatoComidaCine(capas.heroe, { id: 'b9-pn3', tipo: 'noche', etiqueta: 'CENA' });
        aplicarLookEstudio2D(capas, 'noir_vibrante', { intensidad: 0.58, id: 'b9-p3-lk' });
        return { coc, pj, pn };
      },
      render(o, t) {
        o.coc.actualizar(t, { horaGrados: 300, minGrados: 0 });
        o.pj.pensar(t, {
          socketAsiento: { x: 262, y: o.coc.socketAsiento?.y ?? 742 },
          socketSuperficie: o.coc.socketSuperficie,
          sueloY: o.coc.sueloY,
          expresion: 'pensativo',
          semilla: 9,
        });
        const ySurf = o.coc.socketSuperficie?.y ?? 720;
        o.pn.poner({ x: 432, y: ySurf + 16, s: 1.08, t, vapor: 0.72 });
      },
    },
    // PLANO 4 (tCorteSienta -> duracion) — PR cercano: protagonista cenando sin sospechar bajo la luna
    {
      id: 'b9_p4_cenar',
      tipo: 'PR',
      desde: tCorteSienta,
      hasta: ({ duracion }) => duracion,
      atmosfera: { emocion: 'nocturno_cine', dof: 'heroe', particulasLuz: 6 },
      camara: { modo: 'pushIn', zoom: [1.34, 1.44], orig: [360, 610] },
      construir({ capas }) {
        const coc = crearCocinaComidaCine(capas, {
          id: 'b9-p4',
          hora: 'noche',
          emocion: 'nocturno_cine',
          conMesa: true,
          estiloMesa: 'madera',
          conVentana: true,
        });
        const pj = crearPersonajeCine(coc.detrasMesa, {
          id: 'b9-pj4',
          ...PROTA_COMIDA,
          x: 278,
          y: coc.sueloY,
          escala: 1.22,
          mirar: 1,
          expresionInicial: 'neutral',
        });
        const pn = crearPlatoComidaCine(capas.heroe, { id: 'b9-pn4', tipo: 'noche', etiqueta: 'CENA' });
        aplicarLookEstudio2D(capas, 'noir_vibrante', { intensidad: 0.6, id: 'b9-p4-lk' });
        return { coc, pj, pn };
      },
      render(o, t) {
        o.coc.actualizar(t);
        o.pj.comer(t, {
          socketAsiento: { x: 278, y: o.coc.socketAsiento?.y ?? 742 },
          socketSuperficie: o.coc.socketSuperficie,
          sueloY: o.coc.sueloY,
          expresion: 'neutral',
          semilla: 10,
        });
        const ySurf = o.coc.socketSuperficie?.y ?? 720;
        o.pn.poner({ x: 430, y: ySurf + 16, s: 1.1, t, vapor: 0.76 });
      },
    },
  ],
});
