// Beat 07 — Paradoja del picoteo + 2 bandos en casa (4 micro-planos sincronizados con tiempoPalabra, 0 See-Say):
// P1 (PG dolly): Laboratorio (conMesa: false) + bandeja 6× entrando.
// P2 (PD pushIn en "seis"): Medidor de hambre vertical disparando 6× al rojo ("+ HAMBRE") vs 3× verde estable.
// P3 (PM tracking en "casa"): Cocina matutina con mesa (conMesa: true); familiar A come feliz su desayuno con comer().
// P4 (PR dolly en "otros"): Cocina con mesa (conMesa: true, 0 manchas en frente); protagonista cansado sin apetito mirando su plato.
import {
  componerEscenaCine,
  tiempoPalabra,
  tramo,
  ease,
  mezcla,
  aplicarLookEstudio2D,
  crearPersonajeCine,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearLaboratorioComidaCine, crearCocinaComidaCine, PROTA_COMIDA } from '../utileria/escenariosComidaCine.js';
import {
  crearMedidorHambreCine,
  crearBandejaMultiCine,
  crearPlatoComidaCine,
} from '../utileria/propsComidaCine.js';

const tCorteSeis = Math.max(0.4, tiempoPalabra(ANCLAS, 7, 'seis').t0 - 0.12);
const tCorteCasa = Math.max(tCorteSeis + 0.8, tiempoPalabra(ANCLAS, 7, 'casa').t0 - 0.14);
const tCorteOtros = Math.max(tCorteCasa + 0.8, tiempoPalabra(ANCLAS, 7, 'otros').t0 - 0.12);

export const beat07 = componerEscenaCine({
  numero: 7,
  anclas: ANCLAS,
  subtitulos: true,
  titular: false,
  bomba: false,
  velos: false,
  transicion: {
    entra: { tipo: 'X8', color: '#1F3A56', colorSecundario: '#E3725B', dir: 'izq' },
    sale: { tipo: 'X7', color: '#F0B44C', foco: [360, 480] },
  },
  planos: [
    // PLANO 1 (0.00 -> tCorteSeis) — PG laboratorio + 6 porciones
    {
      id: 'b7_p1_estudio',
      tipo: 'PG',
      desde: 0,
      hasta: tCorteSeis,
      atmosfera: { emocion: 'tecnico_preciso', dof: 'heroe', particulasLuz: 6 },
      camara: { modo: 'dolly', zoom: [0.96, 1.04], orig: [360, 520] },
      construir({ capas }) {
        const lab = crearLaboratorioComidaCine(capas, { id: 'b7-p1', tituloMonitor: 'MISMO ESTUDIO', conMesa: true });
        const doc = crearPersonajeCine(lab.detrasMesa, { id: 'b7-doc', rol: 'medico', x: 520, y: lab.sueloY, escala: 1.36, mirar: -1, expresionInicial: 'sorpresa' });
        const seis = crearBandejaMultiCine(capas.heroe, { id: 'b7-s6', cantidad: 6, etiqueta: '6× DÍA', color: '#E35B4B' });
        aplicarLookEstudio2D(capas, 'kurzgesagt_vivo', { intensidad: 0.54, id: 'b7-p1-lk' });
        return { lab, doc, seis };
      },
      render(o, t, p) {
        o.lab.actualizar(t);
        o.doc.hablar(t, {
          socketAsiento: { x: 520, y: o.lab.socketAsiento?.y ?? 747 },
          sueloY: o.lab.sueloY,
          socketSuperficie: o.lab.socketSuperficie,
          expresion: 'pensativo',
          semilla: 7,
        });
        o.seis.poner({ x: 268, y: 728, s: mezcla(0.84, 1.18, ease.back(tramo(p, 0, 0.55))), op: 1 });
      },
    },
    // PLANO 2 (tCorteSeis -> tCorteCasa) — PD medidor de hambre vertical
    {
      id: 'b7_p2_medidor',
      tipo: 'PD',
      desde: tCorteSeis,
      hasta: tCorteCasa,
      atmosfera: { emocion: 'alerta_critica', dof: 'heroe', particulasLuz: 6 },
      camara: { modo: 'pushIn', zoom: [1.5, 1.58], orig: [360, 465] },
      construir({ capas }) {
        const lab = crearLaboratorioComidaCine(capas, {
          id: 'b7-p2',
          tituloMonitor: '',
          conMesa: false,
          monitorY: 262,
        });
        const mh = crearMedidorHambreCine(capas.heroe, { id: 'b7-mh' });
        aplicarLookEstudio2D(capas, 'kurzgesagt_vivo', { intensidad: 0.56, id: 'b7-p2-lk' });
        return { lab, mh };
      },
      render(o, t, p) {
        o.lab.actualizar(t);
        o.mh.poner({ x: 360, y: 538, s: 0.72, p: ease.out(tramo(p, 0.05, 0.76)) });
      },
    },
    // PLANO 3 (tCorteCasa -> tCorteOtros) — PM cocina matutina: familiar A comiendo feliz con comer()
    {
      id: 'b7_p3_bandoA',
      tipo: 'PM',
      desde: tCorteCasa,
      hasta: tCorteOtros,
      atmosfera: { emocion: 'cotidiano_calido', dof: 'heroe', rayosLuz: true, particulasLuz: 7 },
      camara: {
        modo: 'tracking',
        desde: [330, 565],
        hasta: [390, 560],
        zoom: [1.15, 1.24],
        orig: [360, 565],
      },
      construir({ capas }) {
        const coc = crearCocinaComidaCine(capas, {
          id: 'b7-p3',
          hora: 'manana',
          emocion: 'cotidiano_calido',
          conMesa: true,
          estiloMesa: 'cocina',
          conVentana: true,
          conRelojPared: true,
        });
        const pj = crearPersonajeCine(coc.detrasMesa, {
          id: 'b7-a',
          ...PROTA_COMIDA,
          camisa: '#48A07A',
          cabello: 'rizado',
          x: 264,
          y: coc.sueloY,
          escala: 1.2,
          mirar: 1,
          expresionInicial: 'feliz',
        });
        const pl = crearPlatoComidaCine(capas.heroe, { id: 'b7-pa', tipo: 'normal', etiqueta: '07:30' });
        aplicarLookEstudio2D(capas, 'cine_dorado', { intensidad: 0.54, id: 'b7-p3-lk' });
        return { coc, pj, pl };
      },
      render(o, t) {
        o.coc.actualizar(t, { horaGrados: 225, minGrados: 180 });
        o.pj.comer(t, {
          socketAsiento: { x: 264, y: o.coc.socketAsiento?.y ?? 742 },
          socketSuperficie: o.coc.socketSuperficie,
          sueloY: o.coc.sueloY,
          expresion: 'feliz',
          semilla: 7,
        });
        const ySurf = o.coc.socketSuperficie?.y ?? 720;
        o.pl.poner({ x: 432, y: ySurf + 8, s: 1.08, t, vapor: 0.88 });
      },
    },
    // PLANO 4 (tCorteOtros -> duracion) — PR cocina: protagonista sin apetito mirando el plato por costumbre
    {
      id: 'b7_p4_bandoB',
      tipo: 'PR',
      desde: tCorteOtros,
      hasta: ({ duracion }) => duracion,
      atmosfera: { emocion: 'tension_urbana', dof: 'heroe', particulasLuz: 6 },
      camara: { modo: 'dolly', zoom: [1.32, 1.42], orig: [360, 590] },
      construir({ capas }) {
        const coc = crearCocinaComidaCine(capas, {
          id: 'b7-p4',
          hora: 'tarde',
          emocion: 'tension_urbana',
          conMesa: true,
          estiloMesa: 'cocina',
          conVentana: true,
          conRelojPared: true,
        });
        const pj = crearPersonajeCine(coc.detrasMesa, {
          id: 'b7-b',
          ...PROTA_COMIDA,
          x: 452,
          y: coc.sueloY,
          escala: 1.2,
          mirar: -1,
          expresionInicial: 'cansado',
        });
        const pl = crearPlatoComidaCine(capas.heroe, { id: 'b7-pb', tipo: 'normal' });
        aplicarLookEstudio2D(capas, 'editorial_revista', { intensidad: 0.56, id: 'b7-p4-lk' });
        return { coc, pj, pl };
      },
      render(o, t, p) {
        o.coc.actualizar(t, { horaGrados: 240, minGrados: 0 });
        o.pj.sentado(t, {
          socketAsiento: { x: 452, y: o.coc.socketAsiento?.y ?? 742 },
          socketSuperficie: o.coc.socketSuperficie,
          sueloY: o.coc.sueloY,
          expresion: 'cansado',
          semilla: 8,
        });
        const ySurf = o.coc.socketSuperficie?.y ?? 720;
        o.pl.poner({ x: 300, y: ySurf + 8, s: 1.06, tachado: tramo(p, 0.35, 0.72), t, vapor: 0.4 });
      },
    },
  ],
});
