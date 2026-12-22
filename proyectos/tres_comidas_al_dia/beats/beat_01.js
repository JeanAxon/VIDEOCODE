// Beat 01 — GANCHO RETENE-DEDO (3 micro-planos sincronizados con tiempoPalabra, 0 See-Say, 0 manchas en frente):
// P1 (PM impacto frame 0): Cocina cálida con mesa calibrada, 3 platos ilustrados (08:00 · 13:00 · 20:00), reloj industrial gigante y protagonista reaccionando.
// P2 (PD holandés en "industria"): Exterior fábrica contrastado + reloj de bronce 3× estampando en arco con onda de choque y flash.
// P3 (PR tracking en "comer"): Cocina nocturna de alto contraste; protagonista usando empujar() rechaza el plato lleno sin hambre.
import {
  componerEscenaCine,
  tiempoPalabra,
  tramo,
  ease,
  mezcla,
  evaluarArcoOrganico,
  evaluarAccionConPeso,
  aplicarLookEstudio2D,
  crearDestelloEstrella,
  crearOndaChoque2D,
  crearLineasVelocidad2D,
  crearPersonajeCine,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearCocinaComidaCine, crearExteriorFabricaCine, PROTA_COMIDA } from '../utileria/escenariosComidaCine.js';
import { crearRelojFabricaCine, crearPlatoComidaCine } from '../utileria/propsComidaCine.js';

const tCorteIndustria = Math.max(0.4, tiempoPalabra(ANCLAS, 1, 'industria').t0 - 0.12);
const tCorteComer = Math.max(tCorteIndustria + 0.6, tiempoPalabra(ANCLAS, 1, 'comer').t0 - 0.14);
const tGolpeRegla = Math.max(0.25, tiempoPalabra(ANCLAS, 1, 'regla').t0 - tCorteIndustria - 0.12);

export const beat01 = componerEscenaCine({
  numero: 1,
  anclas: ANCLAS,
  subtitulos: true,
  titular: false,
  bomba: false,
  velos: false,
  transicion: { entra: null, sale: { tipo: 'X7', color: '#E6B36B', foco: [360, 480] } },
  planos: [
    // PLANO 1 (0.00 -> tCorteIndustria) — PM impacto frame 0
    {
      id: 'b1_p1_hook',
      tipo: 'PM',
      desde: 0,
      hasta: tCorteIndustria,
      atmosfera: { emocion: 'calle_atardecer', dof: 'heroe', rayosLuz: true, particulasLuz: 9 },
      camara: { modo: 'pushIn', zoom: [1.15, 1.24], orig: [360, 560], sacudidas: [{ t: 0.08, amp: 8, dur: 0.2 }] },
      construir({ capas, ctx }) {
        const coc = crearCocinaComidaCine(capas, {
          id: 'b1-p1',
          hora: 'tarde',
          emocion: 'calle_atardecer',
          conMesa: true,
          estiloMesa: 'cocina',
          conVentana: true,
        });
        const vel = crearLineasVelocidad2D(capas.medio, { color: '#FFE8B0', cantidad: 14, id: 'b1-vel' });
        const relojBig = crearRelojFabricaCine(capas.heroe, { id: 'b1-r1', etiqueta: '3×' });
        const yAsiento = coc.socketAsiento?.y ?? 742;
        const pj = crearPersonajeCine(coc.detrasMesa, {
          id: 'b1-pj1',
          ...PROTA_COMIDA,
          x: 472,
          y: yAsiento + 122,
          escala: 1.26,
          mirar: -1,
          expresionInicial: 'shock',
        });
        const p1 = crearPlatoComidaCine(capas.heroe, { id: 'b1-pl1', tipo: 'normal', etiqueta: '08:00' });
        const p2 = crearPlatoComidaCine(capas.heroe, { id: 'b1-pl2', tipo: 'normal', etiqueta: '13:00' });
        const p3 = crearPlatoComidaCine(capas.heroe, { id: 'b1-pl3', tipo: 'noche', etiqueta: '20:00' });
        const fx = crearFXPantalla(null, { ctx });
        aplicarLookEstudio2D(capas, 'cine_dorado', { intensidad: 0.62, id: 'b1-p1-lk' });
        return { coc, vel, relojBig, pj, p1, p2, p3, fx };
      },
      render(o, t, p) {
        o.coc.actualizar(t);
        o.vel.actualizar(t, { intensidad: mezcla(0.52, 0.14, ease.out(p)) });
        o.relojBig.poner({
          x: 245,
          y: 388 + Math.sin(t * 2.1) * 5,
          s: mezcla(1.24, 1.34, ease.out(p)),
          r: Math.sin(t * 3.0) * 2.4,
          horaDeg: t * 90,
          minDeg: t * 280,
          engDeg: t * 44,
        });
        const expP1 = p < 0.45 ? 'shock' : 'sorpresa';
        o.pj.reaccionar(t, {
          expresion: expP1,
          tInicio: 0.1,
          socketAsiento: { x: 472, y: o.coc.socketAsiento?.y ?? 742 },
          socketSuperficie: o.coc.socketSuperficie,
          sueloY: o.coc.sueloY,
        });
        const ySurf = o.coc.socketSuperficie?.y ?? 720;
        o.p1.poner({ x: 168, y: ySurf + 8, s: 0.96, t, vapor: 0.85 });
        o.p2.poner({ x: 356, y: ySurf + 16, s: 1.02, t: t + 0.25, vapor: 0.8 });
        o.p3.poner({ x: 544, y: ySurf + 8, s: 0.96, t: t + 0.5, vapor: 0.75 });
        o.fx.vigneta(0.28);
      },
    },
    // PLANO 2 (tCorteIndustria -> tCorteComer) — PD holandés con rot canónico
    {
      id: 'b1_p2_fabrica',
      tipo: 'PD',
      desde: tCorteIndustria,
      hasta: tCorteComer,
      atmosfera: { emocion: 'tension_urbana', dof: 'heroe', particulasLuz: 7 },
      camara: {
        modo: 'holandes',
        rot: [-2.4, 2.6],
        zoom: [1.55, 1.72],
        orig: [360, 448],
        sacudidas: [{ t: tGolpeRegla, amp: 14, dur: 0.24 }],
      },
      construir({ capas, ctx }) {
        const fab = crearExteriorFabricaCine(capas, { id: 'b1-fab', conMesa: false });
        const reloj = crearRelojFabricaCine(capas.heroe, { id: 'b1-r2', etiqueta: '3×' });
        const plato = crearPlatoComidaCine(capas.heroe, { id: 'b1-p2-pl', tipo: 'normal', flota: true });
        const onda = crearOndaChoque2D(capas.heroe, { color: '#F7D48C', radioMax: 240, grosorBase: 10, id: 'b1-onda' });
        const star = crearDestelloEstrella(capas.heroe, { color: '#FFE8A6', tamano: 44, id: 'b1-st' });
        const fx = crearFXPantalla(null, { ctx });
        aplicarLookEstudio2D(capas, 'editorial_revista', { intensidad: 0.64, id: 'b1-p2-lk' });
        return { fab, reloj, plato, onda, star, fx };
      },
      render(o, t, p) {
        o.fab.actualizar(t);
        const ar = evaluarArcoOrganico(
          tramo(p, 0, 0.36, ease.out),
          { x: 210, y: 245 },
          { x: 360, y: 422 },
          { alturaArco: 56, inclinacionMax: 10 }
        );
        const pw = evaluarAccionConPeso(tramo(p, 0.28, 0.68));
        o.plato.poner({ x: 360, y: 536, s: 1.02, t, vapor: 0.6 });
        o.reloj.poner({
          x: ar.x,
          y: ar.y,
          s: mezcla(0.84, 1.08, pw.q),
          r: ar.rot,
          horaDeg: t * 140,
          minDeg: t * 420,
          engDeg: t * 68,
        });
        o.onda.actualizar(t, tGolpeRegla, { x: 360, y: 422, duracion: 0.68 });
        o.star.actualizar(t, { x: 445, y: 362, tInicio: tGolpeRegla + 0.04, duracion: 0.8, escala: 1.0 });
        o.fx.flash(tramo(t, tGolpeRegla, tGolpeRegla + 0.16), { inicio: 0.0, duracion: 1.0, opacidadMax: 0.22 });
      },
    },
    // PLANO 3 (tCorteComer -> duracion) — PR tracking con desde/hasta canónicos y empujar()
    {
      id: 'b1_p3_reaccion',
      tipo: 'PR',
      desde: tCorteComer,
      hasta: ({ duracion }) => duracion,
      atmosfera: { emocion: 'alerta_critica', dof: 'heroe', particulasLuz: 6 },
      camara: {
        modo: 'tracking',
        desde: [330, 560],
        hasta: [392, 552],
        zoom: [1.32, 1.44],
        orig: [360, 620],
      },
      construir({ capas }) {
        const coc = crearCocinaComidaCine(capas, {
          id: 'b1-p3',
          hora: 'noche',
          emocion: 'alerta_critica',
          conMesa: true,
          estiloMesa: 'madera',
          mesaOpciones: { x: 468, ancho: 360, ySuperficie: 722 },
          conVentana: true,
        });
        const pj = crearPersonajeCine(capas.heroe, {
          id: 'b1-pj3',
          ...PROTA_COMIDA,
          x: 256,
          y: coc.sueloY,
          escala: 1.24,
          mirar: 1,
          expresionInicial: 'incomodo',
        });
        const pPush = crearPlatoComidaCine(capas.heroe, { id: 'b1-ppush', tipo: 'noche' });
        aplicarLookEstudio2D(capas, 'noir_vibrante', { intensidad: 0.62, id: 'b1-p3-lk' });
        return { coc, pj, pPush };
      },
      render(o, t, p) {
        o.coc.actualizar(t);
        o.pj.empujar(t, { intensidad: 0.85, expresion: 'incomodo', semilla: 1 });
        const emp = ease.inOut(tramo(p, 0.1, 0.82));
        const ySurf = o.coc.socketSuperficie?.y ?? 722;
        o.pPush.poner({
          x: mezcla(382, 512, emp),
          y: ySurf + 8,
          s: 1.06,
          r: mezcla(0, 7, emp),
          tachado: tramo(p, 0.45, 0.82),
          t,
          vapor: 0.55,
        });
      },
    },
  ],
});
