// Beat 08 — El total manda (3 micro-planos sincronizados con tiempoPalabra, 0 See-Say, holandes(rot)):
// P1 (PD holandes): Reloj industrial 3× tachado en cocina matutina al negar el horario fijo.
// P2 (PM pushIn en "solo"): Protagonista sentado en mesa con plato abundante "TOTAL" bajo luz cálida.
// P3 (PR dolly en "sea"): Cocina nocturna con mesa; protagonista incómodo mirando plato nocturno tachado.
import {
  componerEscenaCine,
  tiempoPalabra,
  tramo,
  ease,
  mezcla,
  aplicarLookEstudio2D,
  crearOndaChoque2D,
  crearTrazoAnimado,
  crearPersonajeCine,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearCocinaComidaCine, PROTA_COMIDA } from '../utileria/escenariosComidaCine.js';
import { crearRelojFabricaCine, crearPlatoComidaCine } from '../utileria/propsComidaCine.js';

const tTachonFijo = Math.max(0.5, tiempoPalabra(ANCLAS, 8, 'fijo').t0 - 0.12);
const tCorteTotal = Math.max(1.6, tiempoPalabra(ANCLAS, 8, 'solo').t0 - 0.14);
const tCorteNoche = Math.max(tCorteTotal + 0.9, tiempoPalabra(ANCLAS, 8, 'sea').t0 - 0.14);

export const beat08 = componerEscenaCine({
  numero: 8,
  anclas: ANCLAS,
  subtitulos: true,
  titular: false,
  bomba: false,
  velos: false,
  transicion: {
    entra: { tipo: 'X7', color: '#F0B44C', foco: [360, 480] },
    sale: { tipo: 'X8', color: '#1A2742', colorSecundario: '#72DDF7', dir: 'der' },
  },
  planos: [
    // PLANO 1 (0.00 -> tCorteTotal) — PD holandés(rot): reloj 3× tachado sin píldora See-Say
    {
      id: 'b8_p1_no_fijo',
      tipo: 'PD',
      desde: 0,
      hasta: tCorteTotal,
      atmosfera: { emocion: 'revelacion_editorial', dof: 'heroe', particulasLuz: 7 },
      camara: {
        modo: 'holandes',
        rot: [-2.2, 0.8],
        zoom: [1.52, 1.64],
        orig: [360, 480],
        sacudidas: [{ t: tTachonFijo, amp: 12, dur: 0.22 }],
      },
      construir({ capas, ctx }) {
        const coc = crearCocinaComidaCine(capas, {
          id: 'b8-p1',
          hora: 'manana',
          emocion: 'revelacion_editorial',
          conMesa: false,
          conVentana: true,
        });
        const reloj = crearRelojFabricaCine(capas.heroe, { id: 'b8-r1', etiqueta: '3×' });
        const tachon = crearTrazoAnimado(capas.heroe, {
          tipo: 'tachon',
          x: 360,
          y: 475,
          ancho: 220,
          alto: 200,
          color: '#D94338',
          grosor: 14,
          id: 'b8-tach',
        });
        const onda = crearOndaChoque2D(capas.heroe, { color: '#FF9A8B', radioMax: 240, grosorBase: 10, id: 'b8-o1' });
        const fx = crearFXPantalla(null, { ctx });
        aplicarLookEstudio2D(capas, 'editorial_revista', { intensidad: 0.56, id: 'b8-p1-lk' });
        return { coc, reloj, tachon, onda, fx };
      },
      render(o, t, p) {
        o.coc.actualizar(t);
        const pTach = tramo(t, tTachonFijo, tTachonFijo + 0.34);
        o.reloj.poner({
          x: 360,
          y: 475,
          s: mezcla(1.02, 0.94, ease.out(pTach)),
          r: mezcla(-3, 4, p),
          op: mezcla(1, 0.52, pTach),
          horaDeg: t * 80,
          minDeg: t * 200,
          engDeg: t * 18,
        });
        o.tachon.actualizar(t, { tInicio: tTachonFijo, duracion: 0.32 });
        o.onda.actualizar(t, tTachonFijo, { x: 360, y: 475, duracion: 0.58 });
        o.fx.flash(tramo(t, tTachonFijo, tTachonFijo + 0.14), { inicio: 0, duracion: 1, opacidadMax: 0.16 });
      },
    },
    // PLANO 2 (tCorteTotal -> tCorteNoche) — PM cocina soleada con mesa + protagonista y plato total
    {
      id: 'b8_p2_total',
      tipo: 'PM',
      desde: tCorteTotal,
      hasta: tCorteNoche,
      atmosfera: { emocion: 'alivio_solucion', dof: 'heroe', rayosLuz: true, particulasLuz: 7 },
      camara: { modo: 'pushIn', zoom: [1.15, 1.24], orig: [360, 580] },
      construir({ capas }) {
        const coc = crearCocinaComidaCine(capas, {
          id: 'b8-p2',
          hora: 'manana',
          emocion: 'alivio_solucion',
          conMesa: true,
          estiloMesa: 'cocina',
          conVentana: true,
        });
        const pj = crearPersonajeCine(coc.detrasMesa, {
          id: 'b8-pj2',
          ...PROTA_COMIDA,
          x: 256,
          y: coc.sueloY,
          escala: 1.2,
          mirar: 1,
          expresionInicial: 'feliz',
        });
        const plato = crearPlatoComidaCine(capas.heroe, { id: 'b8-pl2', tipo: 'banquete', etiqueta: 'TOTAL' });
        aplicarLookEstudio2D(capas, 'cine_dorado', { intensidad: 0.56, id: 'b8-p2-lk' });
        return { coc, pj, plato };
      },
      render(o, t, p) {
        o.coc.actualizar(t);
        o.pj.hablar(t, {
          socketAsiento: { x: 256, y: o.coc.socketAsiento?.y ?? 742 },
          socketSuperficie: o.coc.socketSuperficie,
          sueloY: o.coc.sueloY,
          expresion: 'feliz',
          semilla: 8,
        });
        const ySurf = o.coc.socketSuperficie?.y ?? 720;
        o.plato.poner({ x: 438, y: ySurf + 16, s: mezcla(0.92, 1.12, ease.back(tramo(p, 0, 0.45))), t, vapor: 0.86 });
      },
    },
    // PLANO 3 (tCorteNoche -> duracion) — PR cocina nocturna con mesa + plato nocturno tachado
    {
      id: 'b8_p3_no_noche',
      tipo: 'PR',
      desde: tCorteNoche,
      hasta: ({ duracion }) => duracion,
      atmosfera: { emocion: 'nocturno_cine', dof: 'heroe', particulasLuz: 7 },
      camara: { modo: 'dolly', zoom: [1.32, 1.42], orig: [360, 600] },
      construir({ capas }) {
        const coc = crearCocinaComidaCine(capas, {
          id: 'b8-p3',
          hora: 'noche',
          emocion: 'nocturno_cine',
          conMesa: true,
          estiloMesa: 'madera',
          conVentana: true,
        });
        const pj = crearPersonajeCine(coc.detrasMesa, {
          id: 'b8-pj3',
          ...PROTA_COMIDA,
          x: 454,
          y: coc.sueloY,
          escala: 1.2,
          mirar: -1,
          expresionInicial: 'incomodo',
        });
        const pn = crearPlatoComidaCine(capas.heroe, { id: 'b8-pn', tipo: 'noche', etiqueta: 'NOCHE' });
        aplicarLookEstudio2D(capas, 'noir_vibrante', { intensidad: 0.6, id: 'b8-p3-lk' });
        return { coc, pj, pn };
      },
      render(o, t, p) {
        o.coc.actualizar(t);
        o.pj.reaccionar(t, {
          socketAsiento: { x: 454, y: o.coc.socketAsiento?.y ?? 742 },
          socketSuperficie: o.coc.socketSuperficie,
          sueloY: o.coc.sueloY,
          expresion: 'incomodo',
          tInicio: 0.08,
        });
        const ySurf = o.coc.socketSuperficie?.y ?? 720;
        o.pn.poner({ x: 292, y: ySurf + 16, s: 1.08, tachado: tramo(p, 0.16, 0.62), t, vapor: 0.45 });
      },
    },
  ],
});
