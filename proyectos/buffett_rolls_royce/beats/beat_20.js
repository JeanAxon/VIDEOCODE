// Beat 20 — «RECUERDA EL ROLLS-ROYCE» · Acto 5 (Bucle con el inicio).
// El coche clásico se encoge a una esquina; la hoja de cuentas ocupa el centro en color.
import {
  ease, tramo, mezcla, componerBeatPapel2D, crearAnillo,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, transicionBeatRevelado, poblarFondoRevelado,
  crearCocheClasico, crearLibretaCuentas, crearPlacaCifra,
} from '../utileria/revelado.js';

export const beat20 = componerBeatPapel2D({
  numero: 20,
  anclas: ANCLAS,
  fondo: PALETA.turquesa,
  titular: { texto: 'RECUERDA EL ROLLS-ROYCE', palabraAcento: 'ROLLS-ROYCE', colorAcento: PALETA.azulOscuro },
  bomba: { texto: 'PORTADA', fondo: PALETA.amarillo, color: PALETA.tinta, fs: 60 },
  transicion: transicionBeatRevelado(20),
  camara: (t, { tBomba }) => ({
    zoom: [1.08, 1.0],
    punch: [{ t: tBomba, amp: 0.08 }],
  }),
  construir({ capas, ctx }) {
    const fondoVivo = poblarFondoRevelado(capas, {
      semilla: 200,
      etiquetaEscena: 'LO SERIO ESTABA AQUÍ',
    });
    const medio = capas.medio, heroe = capas.heroe, frente = capas.frente;

    const coche = crearCocheClasico(medio, { gris: true, polvo: false });
    const libreta = crearLibretaCuentas(heroe, { conLapiz: true });
    const etq = crearPlacaCifra(frente, {
      texto: 'LO SERIO ESTABA EN LAS CUENTAS',
      fondo: PALETA.azulOscuro,
      color: '#FFFFFF',
      fs: 26,
      relleno: '6px 16px 8px',
    });

    const anillo = crearAnillo(heroe, { color: PALETA.oro, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });

    return { fondoVivo, coche, libreta, etq, anillo, fx };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondoVivo.actualizar(t);

    const qEncoge = tramo(t, 0.25, duracion * 0.55, ease.inOut);
    o.coche.poner({
      x: mezcla(360, 148, qEncoge),
      y: mezcla(580, 730, qEncoge),
      s: mezcla(1.0, 0.48, qEncoge),
      op: mezcla(0.95, 0.62, qEncoge),
    });

    const qLib = tramo(t, duracion * 0.38, duracion * 0.68, ease.back);
    o.libreta.poner({
      x: 410,
      y: 565 + Math.sin(t * 2.4) * 4,
      s: mezcla(0.5, 1.25, qLib),
      r: Math.sin(t * 1.6) * 2,
      op: qLib,
    });

    const qEtq = tramo(t, duracion * 0.55, duracion * 0.78, ease.back);
    o.etq.poner({ x: 360, y: 795, s: mezcla(0.6, 1.0, qEtq), op: qEtq });

    o.anillo.poner(t, tBomba, { x: 410, y: 565, r0: 40, r1: 220, dur: 0.35, col: PALETA.oro });
    if (t >= tBomba - 0.04 && t <= tBomba + 0.2) {
      o.fx.flash(tramo(t, tBomba - 0.02, tBomba + 0.16), { intensidad: 0.4, color: PALETA.oro });
    }
  },
});
