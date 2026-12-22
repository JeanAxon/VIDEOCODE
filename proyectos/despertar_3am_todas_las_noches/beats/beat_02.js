// Beat 02 — No es culpa tuya: personaje camina, descarta dos hipótesis con tachón y deriva al reloj biológico activo.
import {
  componerEscenaCine,
  tramo,
  ease,
  mezcla,
  evaluarAccionConPeso,
  aplicarLookEstudio2D,
  crearEscenarioCine,
  crearPersonajeCine,
  crearTrazoAnimado,
  crearRelojPared,
  crearOndaChoque2D,
  crearGloboDialogo2D,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { PROTA_CONFIG } from '../utileria/escenarioSuenoCine.js';
import { crearFondoLaboratorioSueno } from '../utileria/infografiaSueno.js';

export const beat02 = componerEscenaCine({
  numero: 2,
  anclas: ANCLAS,
  subtitulos: true,
  titular: false,
  bomba: false,
  velos: false,
  transicion: {
    entra: { tipo: 'X7', color: '#3B6BA8', foco: [360, 520] },
    sale: { tipo: 'X8', color: '#142238', colorSecundario: '#56CCF2', dir: 'izq' },
  },
  planos: [
    {
      id: 'b2_pm_descarte',
      tipo: 'PM',
      desde: 0,
      hasta: ({ duracion }) => duracion * 0.52,
      atmosfera: { emocion: 'tension_urbana', dof: 'heroe', rayosLuz: false },
      camara: { modo: 'tracking', x: [-28, 16], zoom: [1.0, 1.09], orig: [360, 560] },
      construir({ capas }) {
        const sala = crearEscenarioCine(capas, 'sala_casa', { hora: 'noche', emocion: 'tension_urbana', semilla: 2 });
        const prota = crearPersonajeCine(capas.heroe, {
          id: 'b2-prota', x: 140, y: 800, escala: 1.02, mirar: 1, ...PROTA_CONFIG, expresionInicial: 'incomodo',
        });
        const g1 = crearGloboDialogo2D(capas.heroe, {
          texto: '¿ESTRÉS?', ladoCola: 'izq', tipo: 'pensamiento',
          fondo: '#1B2840', colorTexto: '#F4F7FB', borde: '#7AA2D6', ancho: 210, alto: 74, fs: 25, id: 'b2-g1',
        });
        const g2 = crearGloboDialogo2D(capas.heroe, {
          texto: '¿COLCHÓN?', ladoCola: 'izq', tipo: 'pensamiento',
          fondo: '#1B2840', colorTexto: '#F4F7FB', borde: '#7AA2D6', ancho: 220, alto: 74, fs: 25, id: 'b2-g2',
        });
        const tach1 = crearTrazoAnimado(capas.heroe, { tipo: 'tachon', x: 485, y: 365, ancho: 205, alto: 46, color: '#FF6B5B', grosor: 7, id: 'b2-x1' });
        const tach2 = crearTrazoAnimado(capas.heroe, { tipo: 'tachon', x: 500, y: 492, ancho: 215, alto: 46, color: '#FF6B5B', grosor: 7, id: 'b2-x2' });
        aplicarLookEstudio2D(capas, 'editorial_revista', { intensidad: 0.52, id: 'b2-p1-lk' });
        return { sala, prota, g1, g2, tach1, tach2 };
      },
      render(o, t, p) {
        if (o.sala?.actualizar) o.sala.actualizar(t, p);
        const camina = tramo(p, 0, 0.32, ease.out);
        o.prota.poner({ x: mezcla(125, 250, camina), y: 800 });
        if (p < 0.32) o.prota.caminar(t, { velocidad: 8.5, amplitud: 24 });
        else if (p < 0.65) o.prota.senalar(t, { tInicio: 0.9, expresion: 'incomodo' });
        else o.prota.frustrarse(t, { tInicio: 1.9, semilla: 2 });

        const desc1 = tramo(p, 0.72, 1.0, ease.in);
        o.g1.actualizar(tramo(p, 0.14, 0.32, ease.back), { x: 485, y: 365 + desc1 * 36, escala: 1 - desc1 * 0.14 });
        o.g2.actualizar(tramo(p, 0.28, 0.46, ease.back), { x: 500, y: 492 + desc1 * 28, escala: 1 - desc1 * 0.14 });
        o.tach1.actualizar(tramo(p, 0.42, 0.62, ease.out));
        o.tach2.actualizar(tramo(p, 0.56, 0.78, ease.out));
      },
    },
    {
      id: 'b2_dolly_interno',
      tipo: 'PP',
      desde: ({ duracion }) => duracion * 0.52,
      hasta: ({ duracion }) => duracion,
      atmosfera: { emocion: 'nocturno_cine', dof: 'heroe', rayosLuz: true },
      camara: { modo: 'dollyZoom', zoom: [1.0, 1.22], orig: [360, 500] },
      construir({ capas, paleta }) {
        const lab = crearFondoLaboratorioSueno(capas, { id: 'b2-lab', emocion: 'nocturno_cine', acento: '#F2A93B', paleta });
        const relojInt = crearRelojPared(capas.heroe, { color: '#F2A93B', paleta, id: 'b2-relint' });
        const ondaA = crearOndaChoque2D(capas.heroe, { color: '#F2A93B', radioMax: 270, grosorBase: 10, id: 'b2-onA' });
        const ondaB = crearOndaChoque2D(capas.heroe, { color: '#FFE4A3', radioMax: 340, grosorBase: 7, id: 'b2-onB' });
        aplicarLookEstudio2D(capas, 'noir_vibrante', { intensidad: 0.62, id: 'b2-p2-lk' });
        return { lab, relojInt, ondaA, ondaB };
      },
      render(o, t, p) {
        o.lab.actualizar(t);
        const pw = evaluarAccionConPeso(tramo(p, 0, 0.55));
        const s = mezcla(0.45, 1.32, pw.q);
        o.relojInt.poner({ x: 360, y: 500, s, r: pw.rotExtra * 1.4, op: 1 });
        o.relojInt.fijarMinutos(15 + ease.inOut(p) * 180);
        o.ondaA.actualizar(t, 0.45, { x: 360, y: 500, duracion: 0.85 });
        o.ondaB.actualizar(t, 1.25, { x: 360, y: 500, duracion: 0.95 });
      },
    },
  ],
});
