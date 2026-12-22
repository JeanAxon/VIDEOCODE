// Beat 03 — Edad Media (4 micro-planos sincronizados con tiempoPalabra, vajilla de madera/barro, 0 See-Say):
// P1 (PG dolly): Salón medieval con mesa robusta de madera (conMesa: true) y 2 cuencos tallados con guiso y pan.
// P2 (PD pushIn en "dos"): Detalle cercano de los 2 cuencos medievales humeantes (sin píldora "2× AL DÍA").
// P3 (PM tracking en "desayuno"): Anciano sentado en la mesa medieval recibe tabla con pan y jarra de barro en arco.
// P4 (PR dolly en "viajeros"): Viajero cansado de pie junto al arco con su pequeña ración matutina (sin píldora See-Say).
import {
  componerEscenaCine,
  tiempoPalabra,
  tramo,
  ease,
  mezcla,
  evaluarArcoOrganico,
  aplicarLookEstudio2D,
  crearPersonajeCine,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearEscenarioMedievalCine } from '../utileria/escenariosComidaCine.js';
import { crearCuencoMedievalCine, crearBandejaViajeroCine } from '../utileria/propsComidaCine.js';

const tCorteDos = Math.max(0.4, tiempoPalabra(ANCLAS, 3, 'dos').t0 - 0.12);
const tCorteDesayuno = Math.max(tCorteDos + 0.6, tiempoPalabra(ANCLAS, 3, 'desayuno').t0 - 0.14);
const tCorteViajeros = Math.max(tCorteDesayuno + 0.8, tiempoPalabra(ANCLAS, 3, 'viajeros').t0 - 0.14);

export const beat03 = componerEscenaCine({
  numero: 3,
  anclas: ANCLAS,
  subtitulos: true,
  titular: false,
  bomba: false,
  velos: false,
  transicion: {
    entra: { tipo: 'X8', color: '#8A5D3B', colorSecundario: '#E3C394', dir: 'izq' },
    sale: { tipo: 'X7', color: '#4A4E5E', foco: [360, 480] },
  },
  planos: [
    // PLANO 1 (0.00 -> tCorteDos) — PG salón medieval con mesa de madera + 2 cuencos rústicos
    {
      id: 'b3_p1_salon',
      tipo: 'PG',
      desde: 0,
      hasta: tCorteDos,
      atmosfera: { emocion: 'pasado_memoria', dof: 'heroe', rayosLuz: true, particulasLuz: 8 },
      camara: { modo: 'dolly', zoom: [0.96, 1.04], orig: [360, 560] },
      construir({ capas }) {
        const esc = crearEscenarioMedievalCine(capas, { id: 'b3-p1', conMesa: true });
        const c1 = crearCuencoMedievalCine(capas.heroe, { id: 'b3-c1', conPan: true });
        const c2 = crearCuencoMedievalCine(capas.heroe, { id: 'b3-c2', conPan: false });
        aplicarLookEstudio2D(capas, 'cine_dorado', { intensidad: 0.54, id: 'b3-p1-lk' });
        return { esc, c1, c2 };
      },
      render(o, t, p) {
        o.esc.actualizar(t);
        const ySurf = o.esc.socketSuperficie?.y ?? 720;
        o.c1.poner({ x: 252, y: ySurf + 24, s: mezcla(0.84, 1.06, ease.back(tramo(p, 0.0, 0.5))), t, vapor: 0.82 });
        o.c2.poner({ x: 468, y: ySurf + 24, s: mezcla(0.84, 1.06, ease.back(tramo(p, 0.16, 0.66))), t: t + 0.35, vapor: 0.82 });
      },
    },
    // PLANO 2 (tCorteDos -> tCorteDesayuno) — PD detalle 2 cuencos de madera apoyados sobre la mesa medieval
    {
      id: 'b3_p2_cuencos',
      tipo: 'PD',
      desde: tCorteDos,
      hasta: tCorteDesayuno,
      atmosfera: { emocion: 'pasado_memoria', dof: 'heroe', rayosLuz: true, particulasLuz: 6 },
      camara: { modo: 'pushIn', zoom: [1.55, 1.66], orig: [360, 720] },
      construir({ capas }) {
        const esc = crearEscenarioMedievalCine(capas, { id: 'b3-p2', conMesa: true });
        const c1 = crearCuencoMedievalCine(capas.heroe, { id: 'b3-p2-c1', conPan: true });
        const c2 = crearCuencoMedievalCine(capas.heroe, { id: 'b3-p2-c2', conPan: true });
        aplicarLookEstudio2D(capas, 'editorial_revista', { intensidad: 0.54, id: 'b3-p2-lk' });
        return { esc, c1, c2 };
      },
      render(o, t, p) {
        o.esc.actualizar(t);
        const ySurf = o.esc.socketSuperficie?.y ?? 720;
        o.c1.poner({ x: 274, y: ySurf + 24, s: mezcla(0.84, 0.94, ease.out(p)), t, vapor: 0.88 });
        o.c2.poner({ x: 452, y: ySurf + 24, s: mezcla(0.84, 0.94, ease.out(p)), t: t + 0.3, vapor: 0.88 });
      },
    },
    // PLANO 3 (tCorteDesayuno -> tCorteViajeros) — PM anciano sentado recibiendo desayuno en arco
    {
      id: 'b3_p3_anciano',
      tipo: 'PM',
      desde: tCorteDesayuno,
      hasta: tCorteViajeros,
      atmosfera: { emocion: 'cotidiano_calido', dof: 'heroe', particulasLuz: 6 },
      camara: {
        modo: 'tracking',
        desde: [330, 580],
        hasta: [396, 575],
        zoom: [1.15, 1.24],
        orig: [360, 580],
      },
      construir({ capas }) {
        const esc = crearEscenarioMedievalCine(capas, { id: 'b3-p3', conMesa: true });
        const abuelo = crearPersonajeCine(esc.detrasMesa, {
          id: 'b3-ab',
          rol: 'abuelo',
          x: 468,
          y: esc.sueloY,
          escala: 1.22,
          mirar: -1,
          expresionInicial: 'alivio',
        });
        const tabla = crearBandejaViajeroCine(capas.heroe, { id: 'b3-pan' });
        aplicarLookEstudio2D(capas, 'cine_dorado', { intensidad: 0.52, id: 'b3-p3-lk' });
        return { esc, abuelo, tabla };
      },
      render(o, t, p) {
        o.esc.actualizar(t);
        o.abuelo.descansar(t, {
          socketAsiento: { x: 468, y: o.esc.socketAsiento?.y ?? 742 },
          socketSuperficie: o.esc.socketSuperficie,
          sueloY: o.esc.sueloY,
          expresion: 'alivio',
          semilla: 3,
        });
        const ySurf = o.esc.socketSuperficie?.y ?? 720;
        const ar = evaluarArcoOrganico(
          tramo(p, 0.05, 0.6, ease.out),
          { x: 168, y: 545 },
          { x: 344, y: ySurf + 8 },
          { alturaArco: 56, inclinacionMax: 8 }
        );
        o.tabla.poner({ x: ar.x, y: ar.y, s: 1.08, r: ar.rot });
      },
    },
    // PLANO 4 (tCorteViajeros -> duracion) — PR viajero cansado junto a mesa auxiliar con ración matutina
    {
      id: 'b3_p4_viajero',
      tipo: 'PR',
      desde: tCorteViajeros,
      hasta: ({ duracion }) => duracion,
      atmosfera: { emocion: 'pasado_memoria', dof: 'heroe', rayosLuz: true, particulasLuz: 6 },
      camara: { modo: 'dolly', zoom: [1.32, 1.42], orig: [360, 620] },
      construir({ capas }) {
        const esc = crearEscenarioMedievalCine(capas, {
          id: 'b3-p4',
          conMesa: true,
          mesaOpciones: { x: 472, ancho: 264, ySuperficie: 716, profundidad: 74, altoPatas: 164 },
        });
        const viajero = crearPersonajeCine(capas.heroe, {
          id: 'b3-vj',
          camisa: '#6E5A46',
          pantalon: '#3A2E25',
          piel: '#DFB08C',
          pelo: '#3B2C22',
          cabello: 'corto',
          x: 268,
          y: esc.sueloY,
          escala: 1.18,
          mirar: 1,
          expresionInicial: 'cansado',
        });
        const tabla = crearBandejaViajeroCine(capas.heroe, { id: 'b3-p4pan' });
        aplicarLookEstudio2D(capas, 'editorial_revista', { intensidad: 0.54, id: 'b3-p4-lk' });
        return { esc, viajero, tabla };
      },
      render(o, t, p) {
        o.esc.actualizar(t);
        o.viajero.descansar(t, { expresion: 'cansado', modo: 'respirar', semilla: 3 });
        const ySurf = o.esc.socketSuperficie?.y ?? 716;
        o.tabla.poner({ x: 472, y: ySurf + 20, s: mezcla(0.94, 1.02, ease.out(p)), r: 0 });
      },
    },
  ],
});
