// Beat 01 — Gancho: despertar real (ojos, mirada al reloj, cabeza arriba, brazo al celular) → vuelo del celular en arco con barrido de luz.
import {
  componerEscenaCine,
  tramo,
  ease,
  mezcla,
  evaluarArcoOrganico,
  evaluarAccionConPeso,
  aplicarLookEstudio2D,
  crearDestelloEstrella,
  crearOndaChoque2D,
  crearSiluetaPrimerPlano,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearHabitacionNocturna, crearCelularLuzAzulCine } from '../utileria/escenarioSuenoCine.js';

export const beat01 = componerEscenaCine({
  numero: 1,
  anclas: ANCLAS,
  subtitulos: true,
  titular: false,
  bomba: false,
  velos: false,
  transicion: { entra: null, sale: { tipo: 'X7', color: '#3B6BA8', foco: [360, 520] } },
  planos: [
    // PLANO 1 (PG): Habitación nocturna 3 AM — portada limpia frame 0 + despertar físico completo.
    {
      id: 'b1_pg_habitacion',
      tipo: 'PG',
      desde: 0,
      hasta: ({ duracion }) => duracion * 0.56,
      atmosfera: { emocion: 'nocturno_cine', dof: 'heroe', rayosLuz: true, particulasLuz: 8 },
      camara: { modo: 'dolly', zoom: [1.04, 1.16], x: [0, -28], y: [0, -18], orig: [315, 625] },
      construir({ capas }) {
        const hab = crearHabitacionNocturna(capas, {
          id: 'b1-p1', hora: 'noche', relojTexto: '03:00', relojColor: '#FF8C5A',
          conCelularBuro: true, celularEncendido: false, conSiluetaMarco: true,
        });
        const ondaReloj = crearOndaChoque2D(capas.heroe, { color: '#FF8C5A', radioMax: 155, grosorBase: 7, id: 'b1-or' });
        const estrella = crearDestelloEstrella(capas.heroe, { color: '#FFE4A3', tamano: 36, id: 'b1-st' });
        aplicarLookEstudio2D(capas, 'noir_vibrante', { intensidad: 0.62, id: 'b1-p1-lk' });
        return { hab, ondaReloj, estrella };
      },
      render(o, t, p) {
        const despierta = ease.out(tramo(p, 0.08, 0.34));
        const levanta = ease.inOut(tramo(p, 0.25, 0.62));
        const alcanza = ease.back(tramo(p, 0.52, 0.88));
        const prendeCel = tramo(p, 0.7, 0.96, ease.out);
        const cambioHora = p >= 0.58;

        o.hab.actualizar(t, {
          relojTexto: cambioHora ? '03:01' : '03:00',
          relojColor: cambioHora ? '#FF6B5B' : '#FF8C5A',
          celularEncendido: prendeCel,
          luzAzul: prendeCel * 0.65,
        });
        o.hab.cama.actualizar({
          despierto: Math.max(0.7, despierta),
          levantarCabeza: levanta,
          alcanceBrazo: alcanza,
          mirarX: mezcla(0, -1, tramo(p, 0.22, 0.5)),
          mirarY: mezcla(-6, -2, tramo(p, 0.22, 0.5)),
          inquietud: tramo(p, 0.48, 1.0, ease.out) * 0.7,
          luzAzul: prendeCel * 0.6,
          t,
        });
        o.ondaReloj.actualizar(t, 1.5, { x: 170, y: 642, duracion: 0.75 });
        o.estrella.actualizar(t, { x: 170, y: 642, tInicio: 0.25, duracion: 0.95, escala: 0.95 });
      },
    },
    // PLANO 2 (PD): El smartphone vuela en arco, despliega notificaciones y barre luz azul.
    {
      id: 'b1_pd_celular',
      tipo: 'PD',
      desde: ({ duracion }) => duracion * 0.56,
      hasta: ({ duracion }) => duracion,
      atmosfera: { emocion: 'alerta_critica', dof: 'heroe', particulasLuz: 7 },
      camara: { modo: 'pushIn', zoom: [1.0, 1.16], orig: [380, 505], sacudidas: [{ t: 0.28, amp: 12, dur: 0.26 }] },
      construir({ capas, ctx }) {
        const hab = crearHabitacionNocturna(capas, { id: 'b1-p2', hora: 'noche', conCama: false, conSiluetaMarco: false });
        crearSiluetaPrimerPlano(capas.frente, { tipo: 'hombro', lado: 'izq', color: '#0A0F1B', blurPx: 5 });
        const cel = crearCelularLuzAzulCine(capas.heroe, { id: 'b1-cel', hora: '03:01', restante: 'SE FUE EL SUEÑO', modo: 'azul' });
        const onda = crearOndaChoque2D(capas.heroe, { color: '#72DDF7', radioMax: 270, grosorBase: 11, id: 'b1-onda' });
        const destello = crearDestelloEstrella(capas.heroe, { color: '#B8F2FF', tamano: 44, id: 'b1-ds' });
        const fx = crearFXPantalla(null, { ctx });
        aplicarLookEstudio2D(capas, 'noir_vibrante', { intensidad: 0.72, id: 'b1-p2-lk' });
        return { hab, cel, onda, destello, fx };
      },
      render(o, t, p) {
        const arco = evaluarArcoOrganico(tramo(p, 0, 0.42, ease.out), { x: 255, y: 740 }, { x: 382, y: 500 }, { alturaArco: 90, inclinacionMax: 14, squash: 0.14 });
        const peso = evaluarAccionConPeso(tramo(p, 0.28, 0.7));
        o.hab.actualizar(t, { luzAzul: tramo(p, 0.1, 0.65) * 0.9 });
        o.cel.poner({
          x: arco.x,
          y: arco.y - (1 - peso.q) * 0,
          s: mezcla(0.76, 1.14, tramo(p, 0, 0.44, ease.back)),
          r: mezcla(-16, -2, tramo(p, 0, 0.48, ease.out)),
          brillo: 0.4 + 0.6 * tramo(p, 0.2, 0.7),
          notifP: tramo(p, 0.36, 0.85),
          sweepX: tramo(p, 0.18, 0.92, ease.inOut),
        });
        o.onda.actualizar(t, 0.4, { x: 382, y: 500, duracion: 0.75 });
        o.destello.actualizar(t, { x: 445, y: 385, tInicio: 0.55, duracion: 0.8, escala: 1.05 });
        o.fx.flash(tramo(p, 0.18, 0.32, ease.out), { inicio: 0.1, duracion: 0.8, opacidadMax: 0.14 });
      },
    },
  ],
});
