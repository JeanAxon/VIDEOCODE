// Beat 02 — Roma antigua (4 micro-planos sincronizados con tiempoPalabra, vajilla romana diferenciada, 0 See-Say):
// P1 (PG revealVertical): Atrio romano sin mesa; ciudadano romano niega las 3 comidas modernas que se desvanecen.
// P2 (PM dolly en "romanos"): Mesa de piedra romana (conMesa: true); ciudadano sentado comiendo frente al gran banquete romano (terracota + pan + uvas + ánfora).
// P3 (PD pushIn en "fuerte"): Detalle del banquete único romano "1× DÍA" humeando bajo el sol mediterráneo.
// P4 (PR holandés en "seguido"): Dos cuencos extra de terracota se tachan con onda y flash ante la reacción de incomodidad del ciudadano.
import {
  componerEscenaCine,
  tiempoPalabra,
  tramo,
  ease,
  mezcla,
  aplicarLookEstudio2D,
  crearOndaChoque2D,
  crearPersonajeCine,
  crearPedestalCine,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearEscenarioRomaCine } from '../utileria/escenariosComidaCine.js';
import {
  crearBanqueteRomanoCine,
  crearCuencoTerracotaCine,
} from '../utileria/propsComidaCine.js';

const tCorteRomanos = Math.max(0.4, tiempoPalabra(ANCLAS, 2, 'romanos').t0 - 0.14);
const tCorteFuerte = Math.max(tCorteRomanos + 0.6, tiempoPalabra(ANCLAS, 2, 'fuerte').t0 - 0.12);
const tCorteSeguido = Math.max(tCorteFuerte + 0.6, tiempoPalabra(ANCLAS, 2, 'seguido').t0 - 0.12);
const tGolpeGula = Math.max(0.2, tiempoPalabra(ANCLAS, 2, 'gula').t0 - tCorteSeguido - 0.12);

const ROMANO_VEST = {
  camisa: '#F2E7D0',
  pantalon: '#A84B3C',
  piel: '#E8B28E',
  pelo: '#2A1D16',
  cabello: 'corto',
  vestimenta: 'tunica',
  calzado: '#8A5A34',
};

export const beat02 = componerEscenaCine({
  numero: 2,
  anclas: ANCLAS,
  subtitulos: true,
  titular: false,
  bomba: false,
  velos: false,
  transicion: {
    entra: { tipo: 'X7', color: '#E8BE78', foco: [360, 420] },
    sale: { tipo: 'X8', color: '#8A5D3B', colorSecundario: '#E3C394', dir: 'izq' },
  },
  planos: [
    // PLANO 1 (0.00 -> tCorteRomanos) — PG atrio romano sin mesa: 3 cuencos pequeños desaparecen
    {
      id: 'b2_p1_antes',
      tipo: 'PG',
      desde: 0,
      hasta: tCorteRomanos,
      atmosfera: { emocion: 'pasado_memoria', dof: 'heroe', rayosLuz: true, particulasLuz: 8 },
      camara: { modo: 'revealVertical', y: [-24, 12], zoom: [0.96, 1.04], orig: [360, 520] },
      construir({ capas }) {
        const esc = crearEscenarioRomaCine(capas, { id: 'b2-p1', conMesa: true, mesaOpciones: { x: 478, ancho: 372 } });
        const pj = crearPersonajeCine(capas.heroe, {
          id: 'b2-pj1',
          ...ROMANO_VEST,
          x: 178,
          y: esc.sueloY + 26,
          escala: 1.24,
          mirar: 1,
          expresionInicial: 'pensativo',
        });
        const c1 = crearCuencoTerracotaCine(capas.heroe, { id: 'b2-c1' });
        const c2 = crearCuencoTerracotaCine(capas.heroe, { id: 'b2-c2' });
        const c3 = crearCuencoTerracotaCine(capas.heroe, { id: 'b2-c3' });
        aplicarLookEstudio2D(capas, 'cine_dorado', { intensidad: 0.56, id: 'b2-p1-lk' });
        return { esc, pj, c1, c2, c3 };
      },
      render(o, t, p) {
        o.esc.actualizar(t);
        o.pj.hablar(t, { intensidad: 0.65, expresion: 'pensativo', semilla: 2 });
        const tach = tramo(p, 0.35, 0.72, ease.out);
        o.c1.poner({ x: 378, y: 742, s: 1.1, op: 1 - tach * 0.45, tachado: tach });
        o.c2.poner({ x: 478, y: 752, s: 1.1, op: 1 - tach * 0.45, tachado: tach });
        o.c3.poner({ x: 578, y: 742, s: 1.1, op: 1 - tach * 0.45, tachado: tach });
      },
    },
    // PLANO 2 (tCorteRomanos -> tCorteFuerte) — PM mesa de piedra con ciudadano comiendo gran banquete
    {
      id: 'b2_p2_mesa',
      tipo: 'PM',
      desde: tCorteRomanos,
      hasta: tCorteFuerte,
      atmosfera: { emocion: 'pasado_memoria', dof: 'heroe', rayosLuz: true, particulasLuz: 7 },
      camara: { modo: 'dolly', zoom: [1.15, 1.24], orig: [360, 580] },
      construir({ capas }) {
        const esc = crearEscenarioRomaCine(capas, { id: 'b2-p2', conMesa: true });
        const pj = crearPersonajeCine(esc.detrasMesa, {
          id: 'b2-pj2',
          ...ROMANO_VEST,
          x: 242,
          y: esc.sueloY,
          escala: 1.2,
          mirar: 1,
          expresionInicial: 'feliz',
        });
        const banquete = crearBanqueteRomanoCine(capas.heroe, { id: 'b2-bq', etiqueta: 'CENA' });
        aplicarLookEstudio2D(capas, 'cine_dorado', { intensidad: 0.56, id: 'b2-p2-lk' });
        return { esc, pj, banquete };
      },
      render(o, t, p) {
        o.esc.actualizar(t);
        o.pj.comer(t, {
          socketAsiento: { x: 242, y: o.esc.socketAsiento?.y ?? 742 },
          socketSuperficie: o.esc.socketSuperficie,
          sueloY: o.esc.sueloY,
          expresion: 'feliz',
          semilla: 2,
        });
        const ySurf = o.esc.socketSuperficie?.y ?? 720;
        o.banquete.poner({
          x: 425,
          y: ySurf + 2,
          s: mezcla(0.84, 1.0, ease.back(tramo(p, 0, 0.55))),
          t,
          vapor: 0.85,
        });
      },
    },
    // PLANO 3 (tCorteFuerte -> tCorteSeguido) — PD banquete romano único 1× DÍA
    {
      id: 'b2_p3_detalle',
      tipo: 'PD',
      desde: tCorteFuerte,
      hasta: tCorteSeguido,
      atmosfera: { emocion: 'revelacion_editorial', dof: 'heroe', rayosLuz: true, particulasLuz: 6 },
      camara: { modo: 'pushIn', zoom: [1.55, 1.66], orig: [360, 800] },
      construir({ capas }) {
        const esc = crearEscenarioRomaCine(capas, { id: 'b2-p3', conMesa: true, mesaOpciones: { ancho: 620 } });
        const big = crearBanqueteRomanoCine(capas.heroe, { id: 'b2-big', etiqueta: '1× DÍA' });
        aplicarLookEstudio2D(capas, 'editorial_revista', { intensidad: 0.58, id: 'b2-p3-lk' });
        return { esc, big };
      },
      render(o, t, p) {
        o.esc.actualizar(t);
        o.big.poner({ x: 360, y: 742, s: mezcla(1.2, 1.32, ease.out(p)), t, vapor: 0.92 });
      },
    },
    // PLANO 4 (tCorteSeguido -> duracion) — PR holandés con rot canónico: 2 cuencos extra tachados
    {
      id: 'b2_p4_gula',
      tipo: 'PR',
      desde: tCorteSeguido,
      hasta: ({ duracion }) => duracion,
      atmosfera: { emocion: 'alerta_critica', dof: 'heroe', particulasLuz: 6 },
      camara: {
        modo: 'holandes',
        rot: [1.6, -2.2],
        zoom: [1.32, 1.42],
        orig: [360, 560],
        sacudidas: [{ t: tGolpeGula, amp: 12, dur: 0.22 }],
      },
      construir({ capas, ctx }) {
        const esc = crearEscenarioRomaCine(capas, { id: 'b2-p4', conMesa: false });
        const pj = crearPersonajeCine(capas.heroe, {
          id: 'b2-pj4',
          ...ROMANO_VEST,
          x: 360,
          y: esc.sueloY,
          escala: 1.16,
          mirar: 1,
          expresionInicial: 'incomodo',
        });
        crearPedestalCine(capas.medio, { id: 'b2-pd1', x: 172, yTope: 640, yBase: 890, ancho: 118, estilo: 'piedra' });
        crearPedestalCine(capas.medio, { id: 'b2-pd2', x: 548, yTope: 640, yBase: 890, ancho: 118, estilo: 'piedra' });
        const ex1 = crearCuencoTerracotaCine(capas.heroe, { id: 'b2-ex1' });
        const ex2 = crearCuencoTerracotaCine(capas.heroe, { id: 'b2-ex2' });
        const onda = crearOndaChoque2D(capas.heroe, { color: '#FF9A8B', radioMax: 220, grosorBase: 10, id: 'b2-onda' });
        const fx = crearFXPantalla(null, { ctx });
        aplicarLookEstudio2D(capas, 'editorial_revista', { intensidad: 0.58, id: 'b2-p4-lk' });
        return { esc, pj, ex1, ex2, onda, fx };
      },
      render(o, t, p) {
        o.esc.actualizar(t);
        o.pj.reaccionar(t, { expresion: 'incomodo', tInicio: 0.12 });
        const tach = tramo(p, 0.2, 0.56, ease.out);
        o.ex1.poner({ x: 172, y: 634, s: 1.12, op: 1, tachado: tach });
        o.ex2.poner({ x: 548, y: 634, s: 1.12, op: 1, tachado: tach });
        o.onda.actualizar(t, tGolpeGula, { x: 360, y: 525, duracion: 0.65 });
        o.fx.flash(tramo(t, tGolpeGula, tGolpeGula + 0.14), { inicio: 0, duracion: 1, opacidadMax: 0.18 });
      },
    },
  ],
});
