// Beat 09 — «EL COCHE ERA LO DE MENOS» · Acto 3 (GIRO + Hábito 2).
// En tBomba la cámara retrocede: el coche se apaga a gris y tres círculos rojos
// marcan la casa (beat 5), la bolsa (beat 7) y la libreta (beat 8).
import {
  ease, tramo, mezcla, componerBeatPapel2D, crearAnillo,
} from '@libreria/papel2d/index.js';
import { escalonar } from '@libreria/ritmo.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, transicionBeatRevelado, poblarFondoRevelado,
  crearCocheClasico, crearCasaNormal, crearBolsaPapel, crearLibretaCuentas,
  crearCirculoRojo, crearIconoHabito,
} from '../utileria/revelado.js';

export const beat09 = componerBeatPapel2D({
  numero: 9,
  anclas: ANCLAS,
  fondo: PALETA.oliva,
  titular: { texto: 'EL COCHE ERA LO DE MENOS', palabraAcento: 'MENOS', colorAcento: PALETA.rojo },
  bomba: { texto: 'ESCAPÓ', fondo: PALETA.rojo, color: '#FFFFFF', fs: 64 },
  transicion: transicionBeatRevelado(9),
  camara: (t, { tBomba }) => ({
    zoom: [1.18, 0.98],
    punch: [{ t: tBomba, amp: 0.09 }],
    sacudidas: [[tBomba, 0.14, 8]],
  }),
  construir({ capas, ctx }) {
    const fondoVivo = poblarFondoRevelado(capas, {
      semilla: 99,
      etiquetaEscena: 'HÁBITO 2 · AHORRA',
      contadorHabito: '2/3',
    });
    const medio = capas.medio, heroe = capas.heroe, frente = capas.frente;

    const cocheGris = crearCocheClasico(medio, { gris: true, polvo: false });
    const casa = crearCasaNormal(heroe);
    const bolsa = crearBolsaPapel(heroe);
    const libreta = crearLibretaCuentas(heroe, { conLapiz: true });

    const circ1 = crearCirculoRojo(frente, 74);
    const circ2 = crearCirculoRojo(frente, 66);
    const circ3 = crearCirculoRojo(frente, 72);

    const iconoAhorra = crearIconoHabito(frente, 'ahorra', { tam: 112 });
    const anillo = crearAnillo(heroe, { color: PALETA.rojo, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });

    return {
      fondoVivo, cocheGris, casa, bolsa, libreta,
      circ1, circ2, circ3, iconoAhorra, anillo, fx,
    };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondoVivo.actualizar(t);

    // El coche se encoge y se apaga tras tBomba
    const qGiro = tramo(t, Math.max(0.4, tBomba - 0.1), tBomba + 0.45, ease.out);
    o.cocheGris.poner({
      x: mezcla(360, 175, qGiro),
      y: mezcla(580, 740, qGiro),
      s: mezcla(1.05, 0.56, qGiro),
      op: mezcla(0.95, 0.52, qGiro),
    });

    // Los 3 objetos sembrados aparecen claros y destacados
    const items = [
      { el: o.casa, circ: o.circ1, x: 185, y: 475, s: 0.62 },
      { el: o.bolsa, circ: o.circ2, x: 375, y: 505, s: 0.64 },
      { el: o.libreta, circ: o.circ3, x: 545, y: 485, s: 0.62 },
    ];
    items.forEach((it, i) => {
      const q = escalonar(i, 3, tramo(t, tBomba, Math.min(duracion - 0.8, tBomba + 1.4)), { solape: 0.4 });
      it.el.poner({
        x: it.x,
        y: it.y + Math.sin(t * 2.2 + i) * 4,
        s: it.s * mezcla(0.75, 1.0, q),
        op: 0.35 + 0.65 * q,
      });
      it.circ.poner({
        x: it.x,
        y: it.y,
        s: mezcla(1.3, 1.0, q),
        r: t * (i % 2 === 0 ? 18 : -18),
        op: q,
      });
    });

    const qIc = tramo(t, tBomba + 0.4, tBomba + 0.9, ease.back);
    o.iconoAhorra.poner({
      x: 525,
      y: 740 + Math.sin(t * 2.5) * 4,
      s: mezcla(0.4, 1.0, qIc),
      op: qIc,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 520, r0: 50, r1: 240, dur: 0.35, col: PALETA.rojo });
    if (t >= tBomba - 0.04 && t <= tBomba + 0.22) {
      o.fx.flash(tramo(t, tBomba - 0.02, tBomba + 0.18), { intensidad: 0.45, color: PALETA.amarillo });
    }
  },
});
