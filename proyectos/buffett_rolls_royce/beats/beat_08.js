// Beat 08 — «MANIVELA, MANIVELA…» · Acto 2 (Hábito 1).
// Danly da manivela x3 al coche mientras el motor tose con humo y Buffett dirige con su bastón;
// SIEMBRA DEL GIRO: libreta pequeña con lápiz sobre el capó.
import {
  ease, tramo, mezcla, componerBeatPapel2D, crearAnillo, objeto,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, transicionBeatRevelado, poblarFondoRevelado,
  crearCocheClasico, crearSiluetaPersonaje, crearLibretaCuentas, crearPlacaCifra,
} from '../utileria/revelado.js';

export const beat08 = componerBeatPapel2D({
  numero: 8,
  anclas: ANCLAS,
  fondo: PALETA.rosa,
  titular: { texto: 'MANIVELA, MANIVELA…', palabraAcento: 'MANIVELA', colorAcento: PALETA.rojo },
  bomba: { texto: 'MANIVELA', fondo: PALETA.rojo, color: '#FFFFFF', fs: 60 },
  transicion: transicionBeatRevelado(8),
  camara: (t, { tBomba, duracion }) => ({
    zoom: [1.02, 1.07],
    punch: [{ t: tBomba, amp: 0.08 }],
    sacudidas: [
      [duracion * 0.3, 0.12, 9],
      [duracion * 0.48, 0.12, 9],
      [duracion * 0.64, 0.12, 10],
    ],
  }),
  construir({ capas, ctx }) {
    const fondoVivo = poblarFondoRevelado(capas, {
      semilla: 88,
      etiquetaEscena: 'ACCIÓN DE CINE',
      contadorHabito: '1/3',
    });
    const medio = capas.medio;
    const heroe = capas.heroe;
    const frente = capas.frente;

    const coche = crearCocheClasico(medio, { gris: false, polvo: true });
    const danly = crearSiluetaPersonaje(heroe, { tipo: 'danly' });
    const buffett = crearSiluetaPersonaje(heroe, { tipo: 'buffett' });

    const bastonDir = objeto(frente, `
      <svg width="36" height="140" viewBox="0 0 36 140">
        <path d="M18 125 V14" fill="none" stroke="${PALETA.tinta}" stroke-width="8" stroke-linecap="round"/>
        <circle cx="18" cy="14" r="9" fill="${PALETA.oro}" stroke="${PALETA.tinta}" stroke-width="3.5"/>
      </svg>
    `, 36, 140, { sombra: 3 });

    const libretaSiembra = crearLibretaCuentas(frente, { conLapiz: true });

    const manivela = objeto(frente, `
      <svg width="100" height="100" viewBox="0 0 110 110" style="overflow:visible">
        <circle cx="55" cy="55" r="14" fill="${PALETA.oro}" stroke="${PALETA.tinta}" stroke-width="4.5"/>
        <path d="M55 55 L55 18 L92 18" fill="none" stroke="${PALETA.tinta}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M55 55 L55 18 L92 18" fill="none" stroke="${PALETA.oro}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    `, 100, 100, { sombra: 4 });

    const humos = [0, 1, 2].map(() => objeto(frente, `
      <svg width="52" height="52" viewBox="0 0 52 52">
        <circle cx="26" cy="26" r="20" fill="#FFFFFF" fill-opacity="0.78" stroke="${PALETA.tinta}" stroke-width="3"/>
      </svg>
    `, 52, 52, { sombra: 0 }));

    const placaX3 = crearPlacaCifra(frente, {
      texto: 'MANIVELA ×3',
      fondo: PALETA.amarillo,
      color: PALETA.tinta,
      fs: 40,
      relleno: '6px 18px 8px',
    });

    const anillo = crearAnillo(heroe, { color: PALETA.rojo, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });

    return { fondoVivo, coche, danly, buffett, bastonDir, libretaSiembra, manivela, humos, placaX3, anillo, fx };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondoVivo.actualizar(t);

    const qIn = tramo(t, 0.05, 0.4, ease.out);
    o.coche.poner({ x: 235, y: 665 + Math.sin(t * 7) * 2.5, s: 0.88, op: qIn });
    o.libretaSiembra.poner({ x: 320, y: 602, s: 0.28, r: -8, op: 0.95 * qIn });

    // Danly delante del coche girando la manivela
    const qGiro = tramo(t, duracion * 0.25, duracion * 0.72, ease.inOut);
    o.danly.poner({
      x: 425,
      y: 660 + Math.sin(qGiro * Math.PI * 6) * 10,
      s: 0.78 * qIn,
      r: Math.sin(qGiro * Math.PI * 6) * 6,
      op: qIn,
    });
    o.manivela.poner({ x: 392, y: 698, r: qGiro * 1080, op: qIn });

    // Buffett dirigiendo como director de cine con el bastón
    o.buffett.poner({
      x: 565,
      y: 635 + Math.sin(t * 3.5) * 4,
      s: 0.86 * qIn,
      r: Math.sin(t * 4.2) * 3,
      op: qIn,
    });
    o.bastonDir.poner({
      x: 500,
      y: 590 + Math.sin(t * 6) * 8,
      r: -28 + Math.sin(t * 6) * 24,
      op: qIn,
    });

    o.humos.forEach((h, i) => {
      const c = ((t * 0.9 + i * 0.33) % 1);
      h.poner({
        x: 345 + Math.sin(c * 5 + i) * 14,
        y: 565 - c * 100,
        s: 0.45 + c * 0.75,
        op: (1 - c) * 0.8 * qIn,
      });
    });

    const qP = tramo(t, tBomba - 0.05, tBomba + 0.25, ease.back);
    o.placaX3.poner({ x: 360, y: 430, s: mezcla(0.5, 1.0, qP), op: qP });

    o.anillo.poner(t, tBomba, { x: 392, y: 698, r0: 30, r1: 190, dur: 0.35, col: PALETA.rojo });
    if (t >= tBomba - 0.04 && t <= tBomba + 0.2) {
      o.fx.lineasImpacto(tramo(t, tBomba - 0.02, tBomba + 0.18), { intensidad: 0.7 });
    }
  },
});
