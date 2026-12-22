// Beat 10 — El páncreas de noche (4 micro-planos sincronizados con tiempoPalabra, 0 See-Say, ritmo < 3 s):
// P1 (PM tracking): Cocina nocturna; plato ilustrado real del almuerzo vuela hacia reloj 10 PM limpio (sin puntos rozando texto) frente al protagonista cansado.
// P2 (PD holandés en "golpea"): Curva de glucosa corregida (cero colisión en lblDia) disparando el pico rojo de las 10:00 PM con onda y flash.
// P3a (PR dolly en "páncreas"): Protagonista reposando + metáfora de páncreas durmiendo centrada con margen cómodo (x: 400).
// P3b (PP pushIn en "cuerpo"): Plano cercano nocturno al páncreas en reposo profundo y gota mínima de insulina (cierre rítmico < 3 s).
import {
  componerEscenaCine,
  tiempoPalabra,
  tramo,
  ease,
  mezcla,
  evaluarArcoOrganico,
  aplicarLookEstudio2D,
  crearOndaChoque2D,
  crearDestelloEstrella,
  crearPersonajeCine,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearCocinaComidaCine, PROTA_COMIDA } from '../utileria/escenariosComidaCine.js';
import {
  crearPlatoComidaCine,
  crearRelojFabricaCine,
  crearCurvaGlucosaCine,
  crearPancreasReposoCine,
} from '../utileria/propsComidaCine.js';

const tCorteGolpea = Math.max(0.4, tiempoPalabra(ANCLAS, 10, 'golpea').t0 - 0.14);
const tCortePancreas = Math.max(tCorteGolpea + 0.6, tiempoPalabra(ANCLAS, 10, 'pancreas').t0 - 0.12);
const tCorteReposo = Math.max(tCortePancreas + 1.2, tiempoPalabra(ANCLAS, 10, 'cuerpo').t0 - 0.12);
const tImpactoFuerte = Math.max(0.18, tiempoPalabra(ANCLAS, 10, 'fuerte').t0 - tCorteGolpea - 0.12);

export const beat10 = componerEscenaCine({
  numero: 10,
  anclas: ANCLAS,
  subtitulos: true,
  titular: false,
  bomba: false,
  velos: false,
  transicion: {
    entra: { tipo: 'X7', color: '#8F1D2C', foco: [360, 480] },
    sale: { tipo: 'X8', color: '#2E5B78', colorSecundario: '#FFE29A', dir: 'izq' },
  },
  planos: [
    // PLANO 1 (0.00 -> tCorteGolpea) — PM tracking con plato ilustrado real + protagonista sentado
    {
      id: 'b10_p1_vuelo',
      tipo: 'PM',
      desde: 0,
      hasta: tCorteGolpea,
      atmosfera: { emocion: 'nocturno_cine', dof: 'heroe', particulasLuz: 7 },
      camara: {
        modo: 'tracking',
        desde: [322, 555],
        hasta: [398, 545],
        zoom: [1.15, 1.24],
        orig: [360, 560],
      },
      construir({ capas }) {
        const coc = crearCocinaComidaCine(capas, {
          id: 'b10-p1',
          hora: 'noche',
          emocion: 'nocturno_cine',
          conMesa: true,
          estiloMesa: 'madera',
          conVentana: true,
        });
        const pj = crearPersonajeCine(coc.detrasMesa, {
          id: 'b10-pj1',
          ...PROTA_COMIDA,
          x: 248,
          y: coc.sueloY,
          escala: 1.18,
          mirar: 1,
          expresionInicial: 'cansado',
        });
        const reloj = crearRelojFabricaCine(capas.heroe, { id: 'b10-r1', etiqueta: '10 PM', conEngranajes: false });
        const pl = crearPlatoComidaCine(capas.heroe, { id: 'b10-pl', tipo: 'noche', flota: true });
        aplicarLookEstudio2D(capas, 'noir_vibrante', { intensidad: 0.64, id: 'b10-p1-lk' });
        return { coc, pj, reloj, pl };
      },
      render(o, t, p) {
        o.coc.actualizar(t);
        o.pj.sentado(t, {
          socketAsiento: { x: 248, y: o.coc.socketAsiento?.y ?? 742 },
          socketSuperficie: o.coc.socketSuperficie,
          sueloY: o.coc.sueloY,
          expresion: 'cansado',
          semilla: 10,
        });
        const ySurf = o.coc.socketSuperficie?.y ?? 720;
        const ar = evaluarArcoOrganico(
          tramo(p, 0.05, 0.82, ease.inOut),
          { x: 215, y: ySurf + 6 },
          { x: 472, y: ySurf + 8 },
          { alturaArco: 86, inclinacionMax: 9 }
        );
        o.reloj.poner({ x: 478, y: 404, s: 1.05, horaDeg: 300, minDeg: 0, engDeg: t * 12 });
        o.pl.poner({ x: ar.x, y: ar.y, s: 1.14, r: ar.rot, t, vapor: 0.8 });
      },
    },
    // PLANO 2 (tCorteGolpea -> tCortePancreas) — PD holandés con curva corregida sin colisión en lblDia
    {
      id: 'b10_p2_golpe',
      tipo: 'PD',
      desde: tCorteGolpea,
      hasta: tCortePancreas,
      atmosfera: { emocion: 'alerta_critica', dof: 'heroe', particulasLuz: 8 },
      camara: {
        modo: 'holandes',
        rot: [-2.0, 2.2],
        zoom: [1.55, 1.66],
        orig: [360, 505],
        sacudidas: [{ t: tImpactoFuerte, amp: 14, dur: 0.24 }],
      },
      construir({ capas, ctx }) {
        const coc = crearCocinaComidaCine(capas, {
          id: 'b10-p2',
          hora: 'noche',
          emocion: 'alerta_critica',
          conMesa: false,
          conVentana: true,
        });
        const cg = crearCurvaGlucosaCine(capas.heroe, { id: 'b10-cg', titulo: '10:00 PM · GLUCOSA' });
        const onda = crearOndaChoque2D(capas.heroe, { color: '#F05B4B', radioMax: 220, grosorBase: 10, id: 'b10-onda' });
        const star = crearDestelloEstrella(capas.heroe, { color: '#FFE2A6', tamano: 40, id: 'b10-st' });
        const fx = crearFXPantalla(null, { ctx });
        aplicarLookEstudio2D(capas, 'noir_vibrante', { intensidad: 0.68, id: 'b10-p2-lk' });
        return { coc, cg, onda, star, fx };
      },
      render(o, t, p) {
        o.coc.actualizar(t);
        o.cg.poner({ x: 360, y: 505, s: 0.72, avanceDia: 1, avanceNoche: ease.out(tramo(p, 0.04, 0.66)) });
        o.onda.actualizar(t, tImpactoFuerte, { x: 311, y: 449, duracion: 0.68 });
        o.star.actualizar(t, { x: 311, y: 449, tInicio: tImpactoFuerte + 0.04, duracion: 0.8, escala: 0.95 });
        o.fx.flash(tramo(t, tImpactoFuerte, tImpactoFuerte + 0.16), { inicio: 0, duracion: 1, opacidadMax: 0.22 });
      },
    },
    // PLANO 3a (tCortePancreas -> tCorteReposo) — PR metáfora visual de páncreas en reposo + personaje descansando
    {
      id: 'b10_p3_pancreas',
      tipo: 'PR',
      desde: tCortePancreas,
      hasta: tCorteReposo,
      atmosfera: { emocion: 'nocturno_cine', dof: 'heroe', particulasLuz: 6 },
      camara: { modo: 'dolly', zoom: [1.32, 1.4], orig: [360, 585] },
      construir({ capas }) {
        const coc = crearCocinaComidaCine(capas, {
          id: 'b10-p3',
          hora: 'noche',
          emocion: 'nocturno_cine',
          conMesa: false,
          conVentana: true,
        });
        const pancreas = crearPancreasReposoCine(capas.heroe, { id: 'b10-pan' });
        const pj = crearPersonajeCine(capas.heroe, {
          id: 'b10-pj3',
          ...PROTA_COMIDA,
          x: 246,
          y: coc.sueloY,
          escala: 1.06,
          mirar: 1,
          expresionInicial: 'cansado',
        });
        aplicarLookEstudio2D(capas, 'noir_vibrante', { intensidad: 0.62, id: 'b10-p3-lk' });
        return { coc, pancreas, pj };
      },
      render(o, t, p) {
        o.coc.actualizar(t);
        o.pj.descansar(t, { expresion: 'cansado', modo: 'respirar', semilla: 10 });
        const entrada = ease.back(tramo(p, 0.04, 0.36));
        o.pancreas.poner({
          x: 400,
          y: 486 + Math.sin(t * 1.8) * 5,
          s: mezcla(0.64, 0.78, entrada),
          op: tramo(p, 0, 0.18),
          t,
          nivelInsulina: mezcla(0.75, 0.25, ease.out(tramo(p, 0.15, 0.78))),
        });
      },
    },
    // PLANO 3b (tCorteReposo -> duracion) — PP cierre nocturno en reposo profundo (resuelve ritmo > 3 s)
    {
      id: 'b10_p4_reposo',
      tipo: 'PP',
      desde: tCorteReposo,
      hasta: ({ duracion }) => duracion,
      atmosfera: { emocion: 'nocturno_cine', dof: 'heroe', particulasLuz: 8 },
      camara: { modo: 'pushIn', zoom: [1.46, 1.56], orig: [360, 495] },
      construir({ capas }) {
        const coc = crearCocinaComidaCine(capas, {
          id: 'b10-p4',
          hora: 'noche',
          emocion: 'nocturno_cine',
          conMesa: false,
          conVentana: false,
        });
        const pancreas = crearPancreasReposoCine(capas.heroe, { id: 'b10-pan4' });
        const star = crearDestelloEstrella(capas.heroe, { color: '#9BD4F7', tamano: 32, id: 'b10-st4' });
        aplicarLookEstudio2D(capas, 'noir_vibrante', { intensidad: 0.66, id: 'b10-p4-lk' });
        return { coc, pancreas, star };
      },
      render(o, t, p) {
        o.coc.actualizar(t);
        o.pancreas.poner({
          x: 360,
          y: 495 + Math.sin(t * 1.6) * 4,
          s: mezcla(1.16, 1.28, ease.out(p)),
          op: 1,
          t,
          nivelInsulina: 0.25,
        });
        o.star.actualizar(t, { x: 474, y: 596, tInicio: 0.2, duracion: 0.9, escala: 0.9 });
      },
    },
  ],
});
