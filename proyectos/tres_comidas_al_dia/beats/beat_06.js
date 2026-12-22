// Beat 06 — El mito de las seis comidas (4 micro-planos sincronizados con tiempoPalabra, 0 See-Say, ritmo < 3 s):
// P1 (PG pushIn): Laboratorio (conMesa: false) + bandeja de 6 porciones ilustradas entrando con líneas de velocidad.
// P2 (PM dolly en "metabolismo"): Protagonista pensativo frente al calorímetro metabólico en llama alta (el mito).
// P3 (PD holandés con rot en "pruebas"): Balanza calórica 6× vs 3× oscilando hasta nivelarse exactamente a 0°.
// P4 (PR pushIn en "quemó"): Calorímetro dual 6× vs 3× igualados al mismo nivel con onda, destello y flash (0 medallón).
import {
  componerEscenaCine,
  tiempoPalabra,
  tramo,
  ease,
  mezcla,
  aplicarLookEstudio2D,
  crearLineasVelocidad2D,
  crearOndaChoque2D,
  crearDestelloEstrella,
  crearPersonajeCine,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearLaboratorioComidaCine, PROTA_COMIDA } from '../utileria/escenariosComidaCine.js';
import {
  crearBandejaMultiCine,
  crearBalanzaCaloriasCine,
  crearCalorimetroCine,
} from '../utileria/propsComidaCine.js';

const tCorteMetab = Math.max(0.4, tiempoPalabra(ANCLAS, 6, 'metabolismo').t0 - 0.12);
const tCortePruebas = Math.max(tCorteMetab + 0.6, tiempoPalabra(ANCLAS, 6, 'pruebas').t0 - 0.12);
const tCorteQuemo = Math.max(tCortePruebas + 0.6, tiempoPalabra(ANCLAS, 6, 'quemo').t0 - 0.12);
const tMismoLocal = Math.max(0.2, tiempoPalabra(ANCLAS, 6, 'mismo').t0 - tCorteQuemo - 0.1);

export const beat06 = componerEscenaCine({
  numero: 6,
  anclas: ANCLAS,
  subtitulos: true,
  titular: false,
  bomba: false,
  velos: false,
  transicion: {
    entra: { tipo: 'X7', color: '#4BA4C4', foco: [360, 480] },
    sale: { tipo: 'X8', color: '#1F3A56', colorSecundario: '#E3725B', dir: 'izq' },
  },
  planos: [
    // PLANO 1 (0.00 -> tCorteMetab) — PG 6 porciones ilustradas con velocidad (0 medallón)
    {
      id: 'b6_p1_seis',
      tipo: 'PG',
      desde: 0,
      hasta: tCorteMetab,
      atmosfera: { emocion: 'tecnico_preciso', dof: 'heroe', particulasLuz: 7 },
      camara: { modo: 'pushIn', zoom: [0.96, 1.05], orig: [360, 540] },
      construir({ capas }) {
        const lab = crearLaboratorioComidaCine(capas, { id: 'b6-p1', tituloMonitor: 'MITO: 6 COMIDAS', conMesa: false });
        const vel = crearLineasVelocidad2D(capas.medio, { color: '#FFE69C', cantidad: 14, id: 'b6-vel' });
        const seis = crearBandejaMultiCine(capas.heroe, { id: 'b6-s6', cantidad: 6, etiqueta: '6× CHICAS', color: '#F0B44C' });
        aplicarLookEstudio2D(capas, 'kurzgesagt_vivo', { intensidad: 0.56, id: 'b6-p1-lk' });
        return { lab, vel, seis };
      },
      render(o, t, p) {
        o.lab.actualizar(t);
        o.vel.actualizar(t, { intensidad: 0.45 });
        o.seis.poner({ x: 360, y: 540, s: mezcla(0.76, 1.24, ease.back(tramo(p, 0.0, 0.5))), op: 1 });
      },
    },
    // PLANO 2 (tCorteMetab -> tCortePruebas) — PM protagonista pensando + calorímetro mito
    {
      id: 'b6_p2_mito',
      tipo: 'PM',
      desde: tCorteMetab,
      hasta: tCortePruebas,
      atmosfera: { emocion: 'tecnico_preciso', dof: 'heroe', particulasLuz: 6 },
      camara: { modo: 'dolly', zoom: [1.15, 1.24], orig: [360, 550] },
      construir({ capas }) {
        const lab = crearLaboratorioComidaCine(capas, { id: 'b6-p2', tituloMonitor: 'METABOLISMO', conMesa: false });
        const pj = crearPersonajeCine(capas.heroe, {
          id: 'b6-pj2',
          ...PROTA_COMIDA,
          x: 232,
          y: lab.sueloY,
          escala: 1.14,
          mirar: 1,
          expresionInicial: 'pensativo',
        });
        const cal = crearCalorimetroCine(capas.heroe, { id: 'b6-cal1', modo: 'mito' });
        aplicarLookEstudio2D(capas, 'kurzgesagt_vivo', { intensidad: 0.56, id: 'b6-p2-lk' });
        return { lab, pj, cal };
      },
      render(o, t, p) {
        o.lab.actualizar(t);
        o.pj.pensar(t, { tInicio: 0.06, expresion: 'pensativo', semilla: 6 });
        o.cal.poner({ x: 438, y: 515, s: 0.64, t, nivelIzq: mezcla(0.7, 1.25, ease.out(p)) });
      },
    },
    // PLANO 3 (tCortePruebas -> tCorteQuemo) — PD holandés(rot) con balanza nivelándose a 0°
    {
      id: 'b6_p3_balanza',
      tipo: 'PD',
      desde: tCortePruebas,
      hasta: tCorteQuemo,
      atmosfera: { emocion: 'revelacion_editorial', dof: 'heroe', particulasLuz: 6 },
      camara: { modo: 'holandes', rot: [-1.8, 0.0], zoom: [1.55, 1.64], orig: [360, 535] },
      construir({ capas }) {
        const lab = crearLaboratorioComidaCine(capas, { id: 'b6-p3', tituloMonitor: 'PRUEBA CIENTÍFICA', conMesa: false });
        const bal = crearBalanzaCaloriasCine(capas.heroe, { id: 'b6-bal' });
        aplicarLookEstudio2D(capas, 'kurzgesagt_vivo', { intensidad: 0.56, id: 'b6-p3-lk' });
        return { lab, bal };
      },
      render(o, t, p) {
        o.lab.actualizar(t);
        const damp = Math.exp(-p * 4.5) * Math.sin(p * 16) * 9;
        o.bal.poner({ x: 360, y: 540, s: mezcla(0.7, 0.78, ease.out(p)), anguloDeg: damp });
      },
    },
    // PLANO 4 (tCorteQuemo -> duracion) — PR calorímetro dual empatado con onda, destello y flash (0 medallón)
    {
      id: 'b6_p4_empate',
      tipo: 'PR',
      desde: tCorteQuemo,
      hasta: ({ duracion }) => duracion,
      atmosfera: { emocion: 'tecnico_preciso', dof: 'heroe', particulasLuz: 7 },
      camara: {
        modo: 'pushIn',
        zoom: [1.32, 1.42],
        orig: [360, 520],
        sacudidas: [{ t: tMismoLocal, amp: 11, dur: 0.22 }],
      },
      construir({ capas, ctx }) {
        const lab = crearLaboratorioComidaCine(capas, { id: 'b6-p4', tituloMonitor: 'MISMO GASTO', conMesa: false });
        const cal = crearCalorimetroCine(capas.heroe, { id: 'b6-cal2', modo: 'dual' });
        const onda = crearOndaChoque2D(capas.heroe, { color: '#48C4A0', radioMax: 240, grosorBase: 10, id: 'b6-onda' });
        const star = crearDestelloEstrella(capas.heroe, { color: '#FFE69C', tamano: 38, id: 'b6-st' });
        const fx = crearFXPantalla(null, { ctx });
        aplicarLookEstudio2D(capas, 'kurzgesagt_vivo', { intensidad: 0.58, id: 'b6-p4-lk' });
        return { lab, cal, onda, star, fx };
      },
      render(o, t, p) {
        o.lab.actualizar(t);
        o.cal.poner({
          x: 360,
          y: 525,
          s: 0.86,
          t,
          nivelIzq: 0.96,
          nivelDer: 0.96,
          mostrarNivel: tramo(p, 0.18, 0.45),
        });
        o.onda.actualizar(t, tMismoLocal, { x: 360, y: 525, duracion: 0.65 });
        o.star.actualizar(t, { x: 495, y: 455, tInicio: tMismoLocal + 0.04, duracion: 0.78, escala: 0.95 });
        o.fx.flash(tramo(t, tMismoLocal, tMismoLocal + 0.14), { inicio: 0, duracion: 1, opacidadMax: 0.16 });
      },
    },
  ],
});
