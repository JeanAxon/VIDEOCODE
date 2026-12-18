// Beat 15 — «TRABAJA · AHORRA · MIDE» · Acto 4 (Resumen de los 3 hábitos).
// Los tres iconos juntos con sus nombres; se iluminan en cadena; mini-cartel NO EXIGE SER RICO.
import {
  ease, tramo, mezcla, componerBeatPapel2D, crearAnillo,
} from '@libreria/papel2d/index.js';
import { escalonar } from '@libreria/ritmo.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, transicionBeatRevelado, poblarFondoRevelado,
  crearIconoHabito, crearPlacaCifra,
} from '../utileria/revelado.js';

export const beat15 = componerBeatPapel2D({
  numero: 15,
  anclas: ANCLAS,
  fondo: PALETA.azulClaro,
  titular: { texto: 'TRABAJA · AHORRA · MIDE', palabraAcento: 'AHORRA', colorAcento: PALETA.verde },
  bomba: { texto: 'EMPEZAR', fondo: PALETA.verde, color: '#FFFFFF', fs: 62 },
  transicion: transicionBeatRevelado(15),
  camara: (t, { tBomba }) => ({
    zoom: [1.0, 1.06],
    punch: [{ t: tBomba, amp: 0.08 }],
  }),
  construir({ capas }) {
    const fondoVivo = poblarFondoRevelado(capas, {
      semilla: 155,
      etiquetaEscena: 'RESUMEN',
      contadorHabito: '3/3',
    });
    const medio = capas.medio, heroe = capas.heroe, frente = capas.frente;

    const ic1 = crearIconoHabito(heroe, 'trabaja', { tam: 150 });
    const ic2 = crearIconoHabito(heroe, 'ahorra', { tam: 150 });
    const ic3 = crearIconoHabito(heroe, 'mide', { tam: 150 });

    const lb1 = crearPlacaCifra(frente, { texto: '1. TRABAJA', fondo: PALETA.oro, color: PALETA.tinta, fs: 24, relleno: '5px 12px 6px' });
    const lb2 = crearPlacaCifra(frente, { texto: '2. AHORRA', fondo: PALETA.verde, color: '#FFFFFF', fs: 24, relleno: '5px 12px 6px' });
    const lb3 = crearPlacaCifra(frente, { texto: '3. MIDE', fondo: PALETA.azulOscuro, color: '#FFFFFF', fs: 24, relleno: '5px 12px 6px' });

    const cartel = crearPlacaCifra(frente, {
      texto: 'NO EXIGE SER RICO',
      fondo: PALETA.tinta,
      color: PALETA.amarillo,
      fs: 36,
      relleno: '8px 20px 10px',
    });

    const anillo = crearAnillo(heroe, { color: PALETA.verde, grosor: 7 });

    return { fondoVivo, ic1, ic2, ic3, lb1, lb2, lb3, cartel, anillo };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondoVivo.actualizar(t);

    const items = [
      { ic: o.ic1, lb: o.lb1, x: 165, tFoco: duracion * 0.25 },
      { ic: o.ic2, lb: o.lb2, x: 360, tFoco: duracion * 0.38 },
      { ic: o.ic3, lb: o.lb3, x: 555, tFoco: duracion * 0.5 },
    ];
    items.forEach((it, i) => {
      const qIn = escalonar(i, 3, tramo(t, 0.1, 1.2), { solape: 0.4 });
      const foco = Math.exp(-Math.pow((t - it.tFoco) * 3.5, 2)) * 0.16;
      it.ic.poner({
        x: it.x,
        y: 535 + Math.sin(t * 2.4 + i) * 5,
        s: mezcla(0.5, 1.0, qIn) + foco,
        r: Math.sin(t * 1.8 + i) * 3,
        op: qIn,
      });
      it.lb.poner({ x: it.x, y: 650, s: mezcla(0.5, 1.0, qIn), op: qIn });
    });

    const qC = tramo(t, duracion * 0.65, duracion * 0.85, ease.back);
    o.cartel.poner({
      x: 360,
      y: 765 + Math.sin(t * 2.5) * 4,
      s: mezcla(0.5, 1.0, qC),
      op: qC,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 550, r0: 50, r1: 240, dur: 0.35, col: PALETA.verde });
  },
});
