// Beat 13 — Otros grupos con alta demanda energética: embarazo (~1.80 s), niñez (~2.66 s) y atletas (~3.52 s).
// 4 micro-planos sincronizados exactamente con tiempoPalabra (-0.12..-0.14 s), 0 tarjetas pastel, 0 See-Say.
import {
  crearPedestalCine,
  componerEscenaCine,
  tiempoPalabra,
  tramo,
  ease,
  mezcla,
  aplicarLookEstudio2D,
  crearDestelloEstrella,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearFondoEditorialCine } from '../utileria/escenariosComidaCine.js';
import { crearPlatoComidaCine, crearVinetaGrupoCine, crearEnergiaRepartidaCine } from '../utileria/propsComidaCine.js';

const tEmbarazo = Math.max(0.4, tiempoPalabra(ANCLAS, 13, 'embarazo').t0 - 0.14);
const tNinez = Math.max(tEmbarazo + 0.45, tiempoPalabra(ANCLAS, 13, 'ninez').t0 - 0.14);
const tAtletas = Math.max(tNinez + 0.45, tiempoPalabra(ANCLAS, 13, 'atletas').t0 - 0.14);
const tRepartir = Math.max(tAtletas + 0.6, tiempoPalabra(ANCLAS, 13, 'repartir').t0 - 0.12);

export const beat13 = componerEscenaCine({
  numero: 13,
  anclas: ANCLAS,
  subtitulos: true,
  titular: false,
  bomba: false,
  velos: false,
  transicion: {
    entra: { tipo: 'X8', color: '#3E5F73', colorSecundario: '#F7C96B', dir: 'der' },
    sale: { tipo: 'X7', color: '#F7C96B', foco: [360, 480] },
  },
  planos: [
    // PLANO 1 (0.00 -> tNinez): Contexto "no saltarse platos" -> revelación de Embarazo exactamente en tEmbarazo (~1.66 s)
    {
      id: 'b13_p1_embarazo',
      tipo: 'PG',
      desde: 0,
      hasta: tNinez,
      atmosfera: { emocion: 'cotidiano_calido', dof: 'heroe', rayosLuz: true, particulasLuz: 7 },
      camara: { modo: 'dolly', zoom: [0.96, 1.05], orig: [360, 505] },
      construir({ capas }) {
        const esc = crearFondoEditorialCine(capas, {
          id: 'b13-p1',
          c1: '#2D1E2E',
          c2: '#543548',
          acento: '#E8956B',
          sueloColor1: '#2E212B',
          sueloColor2: '#181118',
          conMesa: false,
        });
        const ped = crearPedestalCine(capas.medio, { id: 'b13-pd', x: 360, yTope: 600, yBase: 880, ancho: 250, estilo: 'madera' });
        const plato = crearPlatoComidaCine(capas.heroe, { id: 'b13-pl', tipo: 'normal' });
        const vineta = crearVinetaGrupoCine(capas.heroe, { id: 'b13-emb', tipo: 'embarazo', color: '#E8956B' });
        aplicarLookEstudio2D(capas, 'cine_dorado', { intensidad: 0.56, id: 'b13-p1-lk' });
        return { esc, ped, plato, vineta };
      },
      render(o, t) {
        o.esc.actualizar(t);
        const qCambio = ease.inOut(tramo(t, tEmbarazo - 0.12, tEmbarazo + 0.22));
        o.ped.el.setAttribute('opacity', (1 - qCambio).toFixed(3));
        o.plato.poner({
          x: 360,
          y: 600,
          s: mezcla(1.5, 1.3, qCambio),
          op: 1 - qCambio,
          tachado: tramo(t, 0.55, 1.15),
          t,
          vapor: 0.7,
        });
        o.vineta.poner({
          x: 360,
          y: 505,
          s: mezcla(0.76, 1.02, ease.back(tramo(t, tEmbarazo, tEmbarazo + 0.36))),
          r: -1.5,
          op: qCambio,
          t,
          energia: tramo(t, tEmbarazo + 0.08, tNinez),
        });
      },
    },
    // PLANO 2 (tNinez -> tAtletas): PM tracking para Niñez en crecimiento
    {
      id: 'b13_p2_ninez',
      tipo: 'PM',
      desde: tNinez,
      hasta: tAtletas,
      atmosfera: { emocion: 'alivio_solucion', dof: 'heroe', rayosLuz: true, particulasLuz: 7 },
      camara: {
        modo: 'tracking',
        desde: [332, 505],
        hasta: [388, 500],
        zoom: [1.15, 1.24],
        orig: [360, 505],
      },
      construir({ capas }) {
        const esc = crearFondoEditorialCine(capas, {
          id: 'b13-p2',
          c1: '#153430',
          c2: '#25594E',
          acento: '#5ED6AA',
          sueloColor1: '#18302C',
          sueloColor2: '#0E1D1B',
          conMesa: false,
        });
        const vineta = crearVinetaGrupoCine(capas.heroe, { id: 'b13-nin', tipo: 'ninez', color: '#5ED6AA' });
        aplicarLookEstudio2D(capas, 'cine_dorado', { intensidad: 0.54, id: 'b13-p2-lk' });
        return { esc, vineta };
      },
      render(o, t, p) {
        o.esc.actualizar(t);
        o.vineta.poner({
          x: 360,
          y: 505,
          s: mezcla(0.74, 0.88, ease.back(tramo(p, 0, 0.48))),
          r: 1.5,
          t,
          energia: ease.out(tramo(p, 0.05, 0.85)),
        });
      },
    },
    // PLANO 3 (tAtletas -> tRepartir): PR atletas de alto desgaste en sprint
    {
      id: 'b13_p3_atleta',
      tipo: 'PR',
      desde: tAtletas,
      hasta: tRepartir,
      atmosfera: { emocion: 'tecnico_preciso', dof: 'heroe', particulasLuz: 7 },
      camara: { modo: 'pushIn', zoom: [1.32, 1.42], orig: [360, 505] },
      construir({ capas }) {
        const esc = crearFondoEditorialCine(capas, {
          id: 'b13-p3',
          c1: '#152540',
          c2: '#26446E',
          acento: '#69CCF0',
          sueloColor1: '#1A283D',
          sueloColor2: '#0F1826',
          conMesa: false,
        });
        const vineta = crearVinetaGrupoCine(capas.heroe, { id: 'b13-atl', tipo: 'atleta', color: '#69CCF0' });
        aplicarLookEstudio2D(capas, 'kurzgesagt_vivo', { intensidad: 0.56, id: 'b13-p3-lk' });
        return { esc, vineta };
      },
      render(o, t, p) {
        o.esc.actualizar(t);
        o.vineta.poner({
          x: 360,
          y: 505,
          s: mezcla(0.68, 0.78, ease.back(tramo(p, 0, 0.42))),
          r: -1.5,
          t,
          energia: mezcla(0.25, 0.75, ease.out(p)),
        });
      },
    },
    // PLANO 4 (tRepartir -> duracion): PD composición diferenciada de energía repartida (4 platos -> batería 100 %)
    {
      id: 'b13_p4_energia',
      tipo: 'PD',
      desde: tRepartir,
      hasta: ({ duracion }) => duracion,
      atmosfera: { emocion: 'alivio_solucion', dof: 'heroe', rayosLuz: true, particulasLuz: 8 },
      camara: { modo: 'pushIn', zoom: [1.55, 1.66], orig: [360, 510] },
      construir({ capas }) {
        const esc = crearFondoEditorialCine(capas, {
          id: 'b13-p4',
          c1: '#1E5258',
          c2: '#3B7F78',
          acento: '#FFE29A',
          sueloColor1: '#1D4449',
          sueloColor2: '#10292D',
          conMesa: false,
        });
        const energia = crearEnergiaRepartidaCine(capas.heroe, { id: 'b13-en4' });
        const star = crearDestelloEstrella(capas.heroe, { color: '#FFE69C', tamano: 36, id: 'b13-st4' });
        aplicarLookEstudio2D(capas, 'cine_dorado', { intensidad: 0.56, id: 'b13-p4-lk' });
        return { esc, energia, star };
      },
      render(o, t, p) {
        o.esc.actualizar(t);
        o.energia.poner({
          x: 360,
          y: 510,
          s: mezcla(0.74, 0.82, ease.out(p)),
          progreso: ease.out(tramo(p, 0.04, 0.72)),
          t,
        });
        o.star.actualizar(t, { x: 472, y: 468, tInicio: 0.35, duracion: 0.9, escala: 0.95 });
      },
    },
  ],
});
