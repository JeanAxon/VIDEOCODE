// Beat 15 — Cierre compartible (4 micro-planos bien diferenciados < 2.4 s con tiempoPalabra, 0 See-Say):
// P1 (PG revealVertical): Comedor solar (conMesa: false) + arco solar subiendo en luz matutina.
// P2 (PM dolly en "dia"): Mesa soleada (conMesa: true); protagonista feliz comiendo con hambre real.
// P3 (PR tracking en "mandaselo"): Cambio a cocina nocturna (conMesa: true); familiar cansado en cena tardía + celular enviando aviso.
// P4 (PP pushIn en "seguro"): Vuelta al comedor luminoso (conMesa: false); protagonista en primer plano sereno con destello dorado en "diferencia".
import {
  componerEscenaCine,
  tiempoPalabra,
  tramo,
  ease,
  mezcla,
  evaluarArcoOrganico,
  aplicarLookEstudio2D,
  crearDestelloEstrella,
  crearOndaChoque2D,
  crearPersonajeCine,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearComedorSolCine, crearCocinaComidaCine, PROTA_COMIDA } from '../utileria/escenariosComidaCine.js';
import {
  crearPlatoComidaCine,
  crearArcoSolarCine,
  crearCelularCompartirCine,
} from '../utileria/propsComidaCine.js';

const tCorteDia = Math.max(0.8, tiempoPalabra(ANCLAS, 15, 'dia').t0 - 0.12);
const tCorteManda = Math.max(tCorteDia + 0.9, tiempoPalabra(ANCLAS, 15, 'mandaselo').t0 - 0.14);
const tCorteSeguro = Math.max(tCorteManda + 1.0, tiempoPalabra(ANCLAS, 15, 'seguro').t0 - 0.14);
const tCenaLocal = Math.max(0.3, tiempoPalabra(ANCLAS, 15, 'cena').t0 - tCorteManda - 0.12);
const tDifLocal = Math.max(0.25, tiempoPalabra(ANCLAS, 15, 'diferencia').t0 - tCorteSeguro - 0.12);

export const beat15 = componerEscenaCine({
  numero: 15,
  anclas: ANCLAS,
  subtitulos: true,
  titular: false,
  bomba: false,
  velos: false,
  transicion: {
    entra: { tipo: 'X8', color: '#48A07A', colorSecundario: '#FFE2A6', dir: 'izq' },
    sale: null,
  },
  planos: [
    // PLANO 1 (0.00 -> tCorteDia) — PG ventanal solar luminoso abriendo la semana
    {
      id: 'b15_p1_sol',
      tipo: 'PG',
      desde: 0,
      hasta: tCorteDia,
      atmosfera: { emocion: 'alivio_solucion', dof: 'heroe', rayosLuz: true, particulasLuz: 8 },
      camara: { modo: 'revealVertical', y: [-20, 12], zoom: [0.96, 1.04], orig: [360, 505] },
      construir({ capas }) {
        const coc = crearComedorSolCine(capas, { id: 'b15-p1', conMesa: false });
        const arco = crearArcoSolarCine(capas.heroe, { id: 'b15-arco1' });
        aplicarLookEstudio2D(capas, 'cine_dorado', { intensidad: 0.56, id: 'b15-p1-lk' });
        return { coc, arco };
      },
      render(o, t, p) {
        o.coc.actualizar(t);
        o.arco.poner({ x: 360, y: 505, s: 1.0, progresoSol: mezcla(0.18, 0.72, ease.out(p)) });
      },
    },
    // PLANO 2 (tCorteDia -> tCorteManda) — PM mesa soleada: protagonista comiendo feliz de día
    {
      id: 'b15_p2_comida_dia',
      tipo: 'PM',
      desde: tCorteDia,
      hasta: tCorteManda,
      atmosfera: { emocion: 'cotidiano_calido', dof: 'heroe', rayosLuz: true, particulasLuz: 7 },
      camara: { modo: 'dolly', zoom: [1.15, 1.24], orig: [360, 585] },
      construir({ capas }) {
        const coc = crearComedorSolCine(capas, { id: 'b15-p2', conMesa: true, estiloMesa: 'madera' });
        const pj = crearPersonajeCine(coc.detrasMesa, {
          id: 'b15-pj2',
          ...PROTA_COMIDA,
          x: 262,
          y: coc.sueloY,
          escala: 1.2,
          mirar: 1,
          expresionInicial: 'feliz',
        });
        const pl = crearPlatoComidaCine(capas.heroe, { id: 'b15-pl2', tipo: 'banquete', etiqueta: '13:00' });
        aplicarLookEstudio2D(capas, 'cine_dorado', { intensidad: 0.56, id: 'b15-p2-lk' });
        return { coc, pj, pl };
      },
      render(o, t, p) {
        o.coc.actualizar(t);
        o.pj.comer(t, {
          socketAsiento: { x: 262, y: o.coc.socketAsiento?.y ?? 747 },
          socketSuperficie: o.coc.socketSuperficie,
          sueloY: o.coc.sueloY,
          expresion: 'feliz',
          semilla: 15,
        });
        const ySurf = o.coc.socketSuperficie?.y ?? 725;
        o.pl.poner({ x: 438, y: ySurf + 16, s: mezcla(0.95, 1.1, ease.back(tramo(p, 0, 0.45))), t, vapor: 0.85 });
      },
    },
    // PLANO 3 (tCorteManda -> tCorteSeguro) — PR cocina nocturna: familiar cenando dormido + celular enviando aviso
    {
      id: 'b15_p3_familiar',
      tipo: 'PR',
      desde: tCorteManda,
      hasta: tCorteSeguro,
      atmosfera: { emocion: 'nocturno_cine', dof: 'heroe', particulasLuz: 6 },
      camara: {
        modo: 'tracking',
        desde: [330, 575],
        hasta: [392, 568],
        zoom: [1.32, 1.4],
        orig: [360, 575],
      },
      construir({ capas }) {
        const coc = crearCocinaComidaCine(capas, {
          id: 'b15-p3',
          hora: 'noche',
          emocion: 'nocturno_cine',
          conMesa: true,
          estiloMesa: 'madera',
          conVentana: true,
          conRelojPared: true,
        });
        const fam = crearPersonajeCine(coc.detrasMesa, {
          id: 'b15-fam',
          rol: 'abuelo',
          x: 256,
          y: coc.sueloY,
          escala: 1.2,
          mirar: 1,
          expresionInicial: 'cansado',
        });
        const pn = crearPlatoComidaCine(capas.heroe, { id: 'b15-pn', tipo: 'noche', etiqueta: '23:00' });
        const cel = crearCelularCompartirCine(capas.heroe, { id: 'b15-cel' });
        const onda = crearOndaChoque2D(capas.heroe, { color: '#FFE28A', radioMax: 165, grosorBase: 8, id: 'b15-o3' });
        aplicarLookEstudio2D(capas, 'noir_vibrante', { intensidad: 0.58, id: 'b15-p3-lk' });
        return { coc, fam, pn, cel, onda };
      },
      render(o, t, p) {
        o.coc.actualizar(t, { horaGrados: 330, minGrados: 0 });
        o.fam.descansar(t, {
          socketAsiento: { x: 256, y: o.coc.socketAsiento?.y ?? 742 },
          socketSuperficie: o.coc.socketSuperficie,
          sueloY: o.coc.sueloY,
          expresion: 'cansado',
          semilla: 16,
        });
        const ySurf = o.coc.socketSuperficie?.y ?? 720;
        o.pn.poner({ x: 422, y: ySurf + 16, s: 1.04, t, vapor: 0.55 });
        const ar = evaluarArcoOrganico(
          tramo(p, 0.04, 0.42, ease.out),
          { x: 580, y: 510 },
          { x: 472, y: 480 },
          { alturaArco: 40, inclinacionMax: 8 }
        );
        o.cel.poner({ x: ar.x, y: ar.y, s: 0.78, r: ar.rot - 4, op: tramo(p, 0.02, 0.16), envio: ease.out(tramo(p, 0.28, 0.92)) });
        o.onda.actualizar(t, tCenaLocal, { x: 472, y: 480, duracion: 0.55 });
      },
    },
    // PLANO 4 (tCorteSeguro -> duracion) — PP cierre luminoso sereno: protagonista feliz bajo el sol + destello
    {
      id: 'b15_p4_cierre',
      tipo: 'PP',
      desde: tCorteSeguro,
      hasta: ({ duracion }) => duracion,
      atmosfera: { emocion: 'alivio_solucion', dof: 'heroe', rayosLuz: true, particulasLuz: 9 },
      camara: { modo: 'pushIn', zoom: [1.44, 1.54], orig: [360, 625] },
      construir({ capas }) {
        const coc = crearComedorSolCine(capas, { id: 'b15-p4', conMesa: false });
        const pj = crearPersonajeCine(capas.heroe, {
          id: 'b15-pj4',
          ...PROTA_COMIDA,
          x: 360,
          y: coc.sueloY,
          escala: 1.28,
          mirar: 1,
          expresionInicial: 'feliz',
        });
        const star = crearDestelloEstrella(capas.heroe, { color: '#FFE69C', tamano: 48, id: 'b15-st4' });
        aplicarLookEstudio2D(capas, 'cine_dorado', { intensidad: 0.6, id: 'b15-p4-lk' });
        return { coc, pj, star };
      },
      render(o, t) {
        o.coc.actualizar(t);
        o.pj.descansar(t, { expresion: 'feliz', modo: 'respirar', semilla: 17 });
        o.star.actualizar(t, { x: 458, y: 505, tInicio: tDifLocal, duracion: 0.9, escala: 1.1 });
      },
    },
  ],
});
