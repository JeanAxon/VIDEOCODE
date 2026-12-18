// Beat 21 — «¿CUÁL EMPIEZAS HOY?» · Acto 5 (Cierre ritual y llamado a comentar/compartir).
// El coche y la hoja de cuentas lado a lado; tres botones TRABAJA / AHORRA / MIDE;
// icono de enviar en SVG; franja fija Informativo · No es asesoría financiera.
import {
  ease, tramo, mezcla, componerBeatPapel2D, crearAnillo, objeto,
} from '@libreria/papel2d/index.js';
import { escalonar } from '@libreria/ritmo.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, transicionBeatRevelado, poblarFondoRevelado,
  crearCocheClasico, crearLibretaCuentas, crearPlacaCifra,
} from '../utileria/revelado.js';

export const beat21 = componerBeatPapel2D({
  numero: 21,
  anclas: ANCLAS,
  fondo: PALETA.sepia,
  titular: { texto: '¿CUÁL EMPIEZAS HOY?', palabraAcento: 'HOY?', colorAcento: PALETA.verde },
  bomba: { texto: 'HÁBITO', fondo: PALETA.verde, color: '#FFFFFF', fs: 62 },
  transicion: transicionBeatRevelado(21),
  camara: (t, { tBomba }) => ({
    zoom: [1.05, 1.0],
    punch: [{ t: tBomba, amp: 0.08 }],
  }),
  construir({ capas, ctx }) {
    const fondoVivo = poblarFondoRevelado(capas, {
      semilla: 211,
      etiquetaEscena: 'ELIGE TU HÁBITO',
    });
    const medio = capas.medio, heroe = capas.heroe, frente = capas.frente;

    const coche = crearCocheClasico(medio, { gris: false, polvo: false });
    const libreta = crearLibretaCuentas(heroe, { conLapiz: true });

    const b1 = crearPlacaCifra(frente, { texto: 'TRABAJA', fondo: PALETA.oro, color: PALETA.tinta, fs: 30, relleno: '8px 16px 10px' });
    const b2 = crearPlacaCifra(frente, { texto: 'AHORRA', fondo: PALETA.verde, color: '#FFFFFF', fs: 30, relleno: '8px 16px 10px' });
    const b3 = crearPlacaCifra(frente, { texto: 'MIDE', fondo: PALETA.azulOscuro, color: '#FFFFFF', fs: 30, relleno: '8px 16px 10px' });

    // Icono SVG de compartir/enviar (avión de papel)
    const enviar = objeto(frente, `
      <svg width="64" height="64" viewBox="0 0 64 64">
        <circle cx="32" cy="32" r="28" fill="${PALETA.crema}" stroke="${PALETA.tinta}" stroke-width="4"/>
        <polygon points="16,32 48,18 36,48 30,36" fill="${PALETA.rojo}" stroke="${PALETA.tinta}" stroke-width="3" stroke-linejoin="round"/>
      </svg>
    `, 64, 64, { sombra: 4 });

    const avisoLegal = crearPlacaCifra(frente, {
      texto: 'Informativo · No es asesoría financiera',
      fondo: PALETA.tinta,
      color: PALETA.crema,
      fs: 22,
      relleno: '5px 14px 6px',
    });

    const anillo = crearAnillo(heroe, { color: PALETA.verde, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });

    return { fondoVivo, coche, libreta, b1, b2, b3, enviar, avisoLegal, anillo, fx };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondoVivo.actualizar(t);

    const qIn = tramo(t, 0.05, 0.45, ease.out);
    o.coche.poner({ x: 225, y: 495 + Math.sin(t * 2.0) * 3, s: 0.72 * qIn, op: qIn });
    o.libreta.poner({ x: 505, y: 490 + Math.sin(t * 2.0 + 1) * 3, s: 0.78 * qIn, op: qIn });

    const botones = [
      { b: o.b1, x: 155 },
      { b: o.b2, x: 355 },
      { b: o.b3, x: 525 },
    ];
    botones.forEach((it, i) => {
      const qB = escalonar(i, 3, tramo(t, tBomba - 0.1, Math.min(duracion - 1.5, tBomba + 1.8)), { solape: 0.4 });
      it.b.poner({
        x: it.x,
        y: 665 + Math.sin(t * 2.6 + i) * 4,
        s: mezcla(0.5, 1.0, qB),
        op: qB,
      });
    });

    const qEnv = tramo(t, duracion * 0.62, duracion * 0.78, ease.back);
    o.enviar.poner({
      x: 615,
      y: 665 + Math.sin(t * 3.5) * 5,
      s: mezcla(0.4, 1.0, qEnv),
      op: qEnv,
    });

    o.avisoLegal.poner({ x: 360, y: 785, op: qIn });

    o.anillo.poner(t, tBomba, { x: 360, y: 665, r0: 40, r1: 230, dur: 0.35, col: PALETA.verde });
    if (t >= duracion * 0.90) {
      o.fx.flash(tramo(t, duracion * 0.90, duracion * 0.96), { intensidad: 0.35, color: PALETA.oro });
    }
  },
});
