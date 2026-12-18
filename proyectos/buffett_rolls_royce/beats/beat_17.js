// Beat 17 — «EJEMPLO, NO PROMESA» · Acto 5 (Aclaración de variabilidad).
// La curva se agita (sube y baja); cartel EJEMPLO, NO PROMESA; etiqueta ILUSTRATIVO · NO GARANTIZADO.
import {
  ease, tramo, mezcla, componerBeatPapel2D, crearAnillo, objeto,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, transicionBeatRevelado, poblarFondoRevelado, crearPlacaCifra,
} from '../utileria/revelado.js';

export const beat17 = componerBeatPapel2D({
  numero: 17,
  anclas: ANCLAS,
  fondo: PALETA.turquesa,
  titular: { texto: 'EJEMPLO, NO PROMESA', palabraAcento: 'PROMESA', colorAcento: PALETA.rojo },
  bomba: { texto: 'PROMESA', fondo: PALETA.rojo, color: '#FFFFFF', fs: 60 },
  transicion: transicionBeatRevelado(17),
  camara: (t, { tBomba }) => ({
    zoom: [1.0, 1.05],
    punch: [{ t: tBomba, amp: 0.08 }],
  }),
  construir({ capas }) {
    const fondoVivo = poblarFondoRevelado(capas, {
      semilla: 177,
      etiquetaEscena: 'LOS RENDIMIENTOS VARÍAN',
    });
    const medio = capas.medio, heroe = capas.heroe, frente = capas.frente;

    const grafica = objeto(heroe, `
      <svg width="540" height="270" viewBox="0 0 540 270" style="overflow:visible">
        <rect x="10" y="10" width="520" height="250" rx="18" fill="${PALETA.crema}" stroke="${PALETA.tinta}" stroke-width="5"/>
        <line x1="48" y1="220" x2="492" y2="220" stroke="${PALETA.tinta}" stroke-width="4" stroke-linecap="round"/>
        <path class="curva-var" d="M48 200 L125 140 L195 175 L270 105 L345 148 L420 78 L492 92"
          fill="none" stroke="${PALETA.azulOscuro}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    `, 540, 270, { sombra: 7 });

    const cartel = crearPlacaCifra(frente, {
      texto: 'EJEMPLO, NO PROMESA',
      fondo: PALETA.oro,
      color: PALETA.tinta,
      fs: 36,
      relleno: '8px 20px 10px',
    });

    const aviso = crearPlacaCifra(frente, {
      texto: 'ILUSTRATIVO · NO GARANTIZADO',
      fondo: PALETA.tinta,
      color: PALETA.crema,
      fs: 22,
      relleno: '5px 14px 6px',
    });

    const anillo = crearAnillo(heroe, { color: PALETA.rojo, grosor: 7 });

    return { fondoVivo, grafica, cartel, aviso, anillo };
  },
  render(o, t, { tBomba }) {
    o.fondoVivo.actualizar(t);

    const qIn = tramo(t, 0.05, 0.4, ease.out);
    o.grafica.poner({
      x: 360,
      y: 555 + Math.sin(t * 4.5) * 6,
      s: mezcla(0.75, 1.0, qIn),
      r: Math.sin(t * 3.0) * 1.5,
      op: qIn,
    });

    const qC = tramo(t, tBomba - 0.05, tBomba + 0.25, ease.back);
    o.cartel.poner({
      x: 360,
      y: 720,
      s: mezcla(0.5, 1.0, qC),
      r: -2,
      op: qC,
    });

    o.aviso.poner({ x: 360, y: 795, op: qIn });
    o.anillo.poner(t, tBomba, { x: 360, y: 555, r0: 40, r1: 210, dur: 0.35, col: PALETA.rojo });
  },
});
