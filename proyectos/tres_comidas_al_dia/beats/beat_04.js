// Beat 04 — Revolución Industrial (4 micro-planos sincronizados con tiempoPalabra, fiambreras metálicas, 0 See-Say):
// P1 (PG holandés con rot): Exterior fábrica humeante; obreros caminan en sueloY hacia el arco "TURNO" bajo el reloj.
// P2 (PD pushIn en "horario"): Reloj de bronce industrial acelerando con líneas de velocidad, onda de choque y flash.
// P3 (PM tracking en "turno"): Fiambreras metálicas de obrero ("06:00" y "12:00") caen con peso físico.
// P4 (PR dolly en "almuerzo"): Cierre nocturno con la 3ª fiambrera ("21:00") frente al obrero cansado (0 sello See-Say).
import {
  componerEscenaCine,
  tiempoPalabra,
  tramo,
  ease,
  mezcla,
  evaluarAccionConPeso,
  aplicarLookEstudio2D,
  crearOndaChoque2D,
  crearLineasVelocidad2D,
  crearPersonajeCine,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearExteriorFabricaCine, crearCocinaComidaCine } from '../utileria/escenariosComidaCine.js';
import { crearRelojFabricaCine, crearFiambreraIndustrialCine } from '../utileria/propsComidaCine.js';

const tCorteHorario = Math.max(0.4, tiempoPalabra(ANCLAS, 4, 'horario').t0 - 0.12);
const tCorteTurno = Math.max(tCorteHorario + 0.6, tiempoPalabra(ANCLAS, 4, 'turno').t0 - 0.14);
const tCorteAlmuerzo = Math.max(tCorteTurno + 0.6, tiempoPalabra(ANCLAS, 4, 'almuerzo').t0 - 0.12);
const tImpactoReloj = Math.max(0.18, tiempoPalabra(ANCLAS, 4, 'gente').t0 - tCorteHorario - 0.12);

export const beat04 = componerEscenaCine({
  numero: 4,
  anclas: ANCLAS,
  subtitulos: true,
  titular: false,
  bomba: false,
  velos: false,
  transicion: {
    entra: { tipo: 'X7', color: '#4A4E5E', foco: [360, 480] },
    sale: { tipo: 'X8', color: '#244666', colorSecundario: '#7FE3F4', dir: 'der' },
  },
  planos: [
    // PLANO 1 (0.00 -> tCorteHorario) — PG fábrica con holandes(rot) y obreros caminando en sueloY
    {
      id: 'b4_p1_fabrica',
      tipo: 'PG',
      desde: 0,
      hasta: tCorteHorario,
      atmosfera: { emocion: 'tension_urbana', dof: 'heroe', particulasLuz: 7 },
      camara: { modo: 'holandes', rot: [-1.8, 1.8], zoom: [0.96, 1.04], orig: [360, 520] },
      construir({ capas }) {
        const fab = crearExteriorFabricaCine(capas, { id: 'b4-p1', conMesa: false });
        const reloj = crearRelojFabricaCine(capas.heroe, { id: 'b4-reloj', etiqueta: '3×' });
        const ob1 = crearPersonajeCine(capas.heroe, { id: 'b4-ob1', rol: 'tecnico', x: 180, y: fab.sueloY, escala: 0.94, mirar: 1 });
        const ob2 = crearPersonajeCine(capas.heroe, { id: 'b4-ob2', rol: 'casual', x: 540, y: fab.sueloY, escala: 0.92, mirar: -1 });
        aplicarLookEstudio2D(capas, 'editorial_revista', { intensidad: 0.58, id: 'b4-p1-lk' });
        return { fab, reloj, ob1, ob2 };
      },
      render(o, t, p) {
        o.fab.actualizar(t);
        o.reloj.poner({ x: 360, y: 315, s: mezcla(0.92, 1.08, ease.out(p)), horaDeg: t * 140, minDeg: t * 380, engDeg: t * 48 });
        o.ob1.poner({ x: mezcla(170, 265, p) });
        o.ob1.caminar(t, { velocidad: 8.2, amplitud: 26 });
        o.ob2.poner({ x: mezcla(550, 455, p) });
        o.ob2.caminar(t + 0.35, { velocidad: 7.8, amplitud: 26 });
      },
    },
    // PLANO 2 (tCorteHorario -> tCorteTurno) — PD reloj mecánico acelerando con onda y flash
    {
      id: 'b4_p2_engranaje',
      tipo: 'PD',
      desde: tCorteHorario,
      hasta: tCorteTurno,
      atmosfera: { emocion: 'alerta_critica', dof: 'heroe', particulasLuz: 6 },
      camara: {
        modo: 'pushIn',
        zoom: [1.55, 1.66],
        orig: [360, 470],
        sacudidas: [{ t: tImpactoReloj, amp: 12, dur: 0.24 }],
      },
      construir({ capas, ctx }) {
        const fab = crearExteriorFabricaCine(capas, { id: 'b4-p2', conMesa: false });
        const vel = crearLineasVelocidad2D(capas.medio, { color: '#F7D48C', cantidad: 16, id: 'b4-vel' });
        const reloj = crearRelojFabricaCine(capas.heroe, { id: 'b4-r2', etiqueta: '3×' });
        const onda = crearOndaChoque2D(capas.heroe, { color: '#F7D48C', radioMax: 240, grosorBase: 10, id: 'b4-o2' });
        const fx = crearFXPantalla(null, { ctx });
        aplicarLookEstudio2D(capas, 'editorial_revista', { intensidad: 0.62, id: 'b4-p2-lk' });
        return { fab, vel, reloj, onda, fx };
      },
      render(o, t, p) {
        o.fab.actualizar(t);
        o.vel.actualizar(t, { intensidad: 0.55 });
        o.reloj.poner({ x: 360, y: 470, s: mezcla(1.02, 1.18, ease.out(p)), horaDeg: t * 220, minDeg: t * 580, engDeg: t * 92 });
        o.onda.actualizar(t, tImpactoReloj, { x: 360, y: 470, duracion: 0.68 });
        o.fx.flash(tramo(t, tImpactoReloj, tImpactoReloj + 0.14), { inicio: 0, duracion: 1, opacidadMax: 0.18 });
      },
    },
    // PLANO 3 (tCorteTurno -> tCorteAlmuerzo) — PM tracking(desde/hasta) con fiambreras metálicas 06:00 y 12:00
    {
      id: 'b4_p3_fiambreras',
      tipo: 'PM',
      desde: tCorteTurno,
      hasta: tCorteAlmuerzo,
      atmosfera: { emocion: 'tension_urbana', dof: 'heroe', particulasLuz: 5 },
      camara: {
        modo: 'tracking',
        desde: [330, 560],
        hasta: [390, 555],
        zoom: [1.15, 1.24],
        orig: [360, 560],
      },
      construir({ capas }) {
        const fab = crearExteriorFabricaCine(capas, { id: 'b4-p3', conCartel: false, conMesa: true, mesaOpciones: { estilo: 'madera', ySuperficie: 725, ancho: 600, profundidad: 84 } });
        const ob = crearPersonajeCine(fab.detrasMesa, { id: 'b4-ob3', rol: 'tecnico', x: 360, y: fab.sueloY, escala: 1.24, mirar: 1, expresionInicial: 'cansado' });
        const f1 = crearFiambreraIndustrialCine(capas.heroe, { id: 'b4-f1', hora: '06:00', color: '#F0B44C' });
        const f2 = crearFiambreraIndustrialCine(capas.heroe, { id: 'b4-f2', hora: '12:00', color: '#48C4A0' });
        aplicarLookEstudio2D(capas, 'editorial_revista', { intensidad: 0.58, id: 'b4-p3-lk' });
        return { fab, ob, f1, f2 };
      },
      render(o, t, p) {
        o.fab.actualizar(t);
        o.ob.sentado(t, {
          socketAsiento: { x: 360, y: o.fab.socketAsiento?.y ?? 747 },
          sueloY: o.fab.sueloY,
          socketSuperficie: o.fab.socketSuperficie,
          expresion: 'cansado',
          semilla: 3,
        });
        const e1 = evaluarAccionConPeso(tramo(p, 0.0, 0.42));
        const e2 = evaluarAccionConPeso(tramo(p, 0.34, 0.78));
        o.f1.poner({ x: 190, y: mezcla(560, 706, e1.q), s: mezcla(1.0, 1.22, e1.q), op: tramo(p, 0, 0.12) });
        o.f2.poner({ x: 530, y: mezcla(560, 706, e2.q), s: mezcla(1.0, 1.22, e2.q), op: tramo(p, 0.3, 0.44) });
      },
    },
    // PLANO 4 (tCorteAlmuerzo -> duracion) — PR noche: 3ª fiambrera 21:00 + obrero cansado
    {
      id: 'b4_p4_cena',
      tipo: 'PR',
      desde: tCorteAlmuerzo,
      hasta: ({ duracion }) => duracion,
      atmosfera: { emocion: 'nocturno_cine', dof: 'heroe', particulasLuz: 6 },
      camara: { modo: 'dolly', zoom: [1.32, 1.42], orig: [360, 595] },
      construir({ capas }) {
        const coc = crearCocinaComidaCine(capas, {
          id: 'b4-p4',
          hora: 'noche',
          emocion: 'nocturno_cine',
          conMesa: true,
          estiloMesa: 'madera',
          conVentana: true,
        });
        const ob = crearPersonajeCine(coc.detrasMesa, {
          id: 'b4-ob4',
          rol: 'tecnico',
          x: 256,
          y: coc.sueloY,
          escala: 1.16,
          mirar: 1,
          expresionInicial: 'cansado',
        });
        const f3 = crearFiambreraIndustrialCine(capas.heroe, { id: 'b4-f3', hora: '21:00', color: '#E35B4B' });
        aplicarLookEstudio2D(capas, 'noir_vibrante', { intensidad: 0.6, id: 'b4-p4-lk' });
        return { coc, ob, f3 };
      },
      render(o, t, p) {
        o.coc.actualizar(t);
        o.ob.sentado(t, {
          socketAsiento: { x: 256, y: o.coc.socketAsiento?.y ?? 742 },
          socketSuperficie: o.coc.socketSuperficie,
          sueloY: o.coc.sueloY,
          expresion: 'cansado',
          semilla: 4,
        });
        const e3 = evaluarAccionConPeso(tramo(p, 0.08, 0.56));
        const ySurf = o.coc.socketSuperficie?.y ?? 720;
        o.f3.poner({ x: 432, y: mezcla(620, ySurf - 18, e3.q), s: mezcla(0.82, 1.02, e3.q), op: 1 });
      },
    },
  ],
});
