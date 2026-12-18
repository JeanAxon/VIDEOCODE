// Beat 10 — «UNA CASA NORMAL» · Acto 3 (Hábito 2).
// Buffett compra la casa normal con la llave; etiqueta 1958 · $31.500 y contador de años 1958 → 2026.
import {
  ease, tramo, mezcla, componerBeatPapel2D, crearAnillo, objeto,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, transicionBeatRevelado, poblarFondoRevelado,
  crearCasaNormal, crearPlacaCifra, crearPersona, crearLlave,
} from '../utileria/revelado.js';

export const beat10 = componerBeatPapel2D({
  numero: 10,
  anclas: ANCLAS,
  fondo: PALETA.oliva,
  titular: { texto: 'UNA CASA NORMAL', palabraAcento: 'NORMAL', colorAcento: PALETA.verde },
  bomba: { texto: 'CASA', fondo: PALETA.verde, color: '#FFFFFF', fs: 68 },
  transicion: transicionBeatRevelado(10),
  camara: (t, { tBomba }) => ({
    zoom: [0.98, 1.06],
    punch: [{ t: tBomba, amp: 0.07 }],
  }),
  construir({ capas }) {
    const fondoVivo = poblarFondoRevelado(capas, {
      semilla: 101,
      etiquetaEscena: 'ESCENA 2 · OMAHA',
      contadorHabito: '2/3',
    });
    const medio = capas.medio;
    const heroe = capas.heroe;
    const frente = capas.frente;

    const marco = objeto(medio, `
      <svg width="420" height="310" viewBox="0 0 420 310">
        <rect x="8" y="8" width="404" height="294" rx="18" fill="${PALETA.crema}" stroke="${PALETA.tinta}" stroke-width="5"/>
        <rect x="24" y="24" width="372" height="240" rx="10" fill="${PALETA.azulClaro}" stroke="${PALETA.tinta}" stroke-width="3.5"/>
      </svg>
    `, 420, 310, { sombra: 7 });

    const casa = crearCasaNormal(heroe);
    const dueno = crearPersona(heroe, { camisa: PALETA.azulOscuro, gorra: false });
    const llave = crearLlave(frente);

    const placaPrecio = crearPlacaCifra(frente, {
      texto: '1958 · $31.500',
      fondo: PALETA.amarillo,
      color: PALETA.tinta,
      fs: 48,
      relleno: '8px 20px 10px',
    });

    const placaAnos = crearPlacaCifra(frente, {
      texto: '1958 → 2026 · CASI 70 AÑOS',
      fondo: PALETA.azulOscuro,
      color: '#FFFFFF',
      fs: 26,
      relleno: '6px 16px 7px',
    });

    const anillo = crearAnillo(heroe, { color: PALETA.verde, grosor: 7 });

    return { fondoVivo, marco, casa, dueno, llave, placaPrecio, placaAnos, anillo };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondoVivo.actualizar(t);

    const qIn = tramo(t, 0.05, 0.45, ease.back);
    o.marco.poner({ x: 380, y: 545, s: mezcla(0.7, 0.96, qIn), op: qIn });
    o.casa.poner({ x: 395, y: 530 + Math.sin(t * 2.1) * 3, s: mezcla(0.75, 1.04, qIn), op: qIn });

    // Buffett camina hacia su casa con la llave
    const qCamina = tramo(t, 0.3, 1.8, ease.out);
    o.dueno.poner({ x: mezcla(115, 205, qCamina), y: 600 + Math.sin(t * 3) * 2.5, s: 0.78 * qIn, op: qIn });
    o.llave.poner({ x: mezcla(155, 255, qCamina), y: 575, r: Math.sin(t * 4) * 8, s: 0.8 * qIn, op: qIn });

    const qPrecio = tramo(t, duracion * 0.35, duracion * 0.55, ease.back);
    o.placaPrecio.poner({ x: 360, y: 718, s: mezcla(0.6, 1.0, qPrecio), op: qPrecio });

    const qAnos = tramo(t, duracion * 0.62, duracion * 0.85, ease.out);
    const ano = Math.round(1958 + (2026 - 1958) * qAnos);
    o.placaAnos.poner({
      texto: `1958 → ${ano} · CASI 70 AÑOS`,
      x: 360,
      y: 795 + Math.sin(t * 2.5) * 3,
      s: mezcla(0.6, 1.0, tramo(t, duracion * 0.6, duracion * 0.75, ease.back)),
      op: tramo(t, duracion * 0.6, duracion * 0.72),
    });

    o.anillo.poner(t, tBomba, { x: 395, y: 530, r0: 40, r1: 210, dur: 0.35, col: PALETA.verde });
  },
});
