// Beat 11 — «EL DESAYUNO» · Acto 3 (Hábito 2).
// Izquierda: plato de restaurante caro con gorro de chef tachado con una X roja;
// Derecha: Buffett recogiendo su bolsa de papel genérica + hamburguesa por ≈ $3.
import {
  ease, tramo, mezcla, componerBeatPapel2D, crearAnillo, objeto,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, transicionBeatRevelado, poblarFondoRevelado,
  crearBolsaPapel, crearPlacaCifra, crearPersona,
} from '../utileria/revelado.js';

export const beat11 = componerBeatPapel2D({
  numero: 11,
  anclas: ANCLAS,
  fondo: PALETA.oliva,
  titular: { texto: 'EL DESAYUNO', palabraAcento: 'DESAYUNO', colorAcento: PALETA.rojo },
  bomba: { texto: 'DESAYUNO', fondo: PALETA.amarillo, color: PALETA.tinta, fs: 60 },
  transicion: transicionBeatRevelado(11),
  camara: (t, { tBomba }) => ({
    zoom: [1.0, 1.05],
    punch: [{ t: tBomba, amp: 0.07 }],
  }),
  construir({ capas }) {
    const fondoVivo = poblarFondoRevelado(capas, {
      semilla: 111,
      etiquetaEscena: 'ESCENA 2 · SIN LUJOS',
      contadorHabito: '2/3',
    });
    const medio = capas.medio;
    const heroe = capas.heroe;
    const frente = capas.frente;

    // Restaurante caro / chef (izquierda, tachado con X roja)
    const restaurante = objeto(medio, `
      <svg width="210" height="210" viewBox="0 0 210 210" style="overflow:visible">
        <rect x="10" y="10" width="190" height="190" rx="18" fill="${PALETA.crema}" stroke="${PALETA.tinta}" stroke-width="4.5" opacity="0.88"/>
        <path d="M68 90 C54 78 60 54 80 56 C86 42 124 42 130 56 C150 54 156 78 142 90 Z" fill="#FFFFFF" stroke="${PALETA.tinta}" stroke-width="4"/>
        <rect x="70" y="90" width="70" height="20" rx="4" fill="#FFFFFF" stroke="${PALETA.tinta}" stroke-width="4"/>
        <ellipse cx="105" cy="148" rx="64" ry="18" fill="#E6ECF5" stroke="${PALETA.tinta}" stroke-width="4"/>
        <text x="105" y="186" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="20" fill="${PALETA.tinta}">CHEF CARO</text>
      </svg>
    `, 210, 210, { sombra: 5 });

    const cruzRoja = objeto(frente, `
      <svg width="160" height="160" viewBox="0 0 160 160">
        <line x1="20" y1="20" x2="140" y2="140" stroke="${PALETA.rojo}" stroke-width="16" stroke-linecap="round"/>
        <line x1="140" y1="20" x2="20" y2="140" stroke="${PALETA.rojo}" stroke-width="16" stroke-linecap="round"/>
      </svg>
    `, 160, 160, { sombra: 3 });

    const buffett = crearPersona(medio, { camisa: PALETA.azulOscuro, gorra: false });
    const bolsa = crearBolsaPapel(heroe);

    const burger = objeto(heroe, `
      <svg width="170" height="140" viewBox="0 0 210 170" style="overflow:visible">
        <ellipse cx="105" cy="154" rx="84" ry="12" fill="rgba(27,26,23,0.16)"/>
        <rect x="30" y="114" width="150" height="32" rx="14" fill="#E2A45B" stroke="${PALETA.tinta}" stroke-width="4.5"/>
        <rect x="24" y="88" width="162" height="28" rx="12" fill="${PALETA.marron}" stroke="${PALETA.tinta}" stroke-width="4.5"/>
        <polygon points="28,88 182,88 164,106 116,92 66,106" fill="${PALETA.amarillo}" stroke="${PALETA.tinta}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M28 86 C28 34 182 34 182 86 Z" fill="#E2A45B" stroke="${PALETA.tinta}" stroke-width="4.5"/>
      </svg>
    `, 170, 140, { sombra: 6 });

    const vapores = [0, 1, 2].map(() => objeto(frente, `
      <svg width="30" height="64" viewBox="0 0 34 72">
        <path d="M17 66 Q4 48 17 34 Q30 20 17 6" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" opacity="0.75"/>
      </svg>
    `, 30, 64, { sombra: 0 }));

    const ticket3 = crearPlacaCifra(frente, {
      texto: '≈ $3',
      fondo: PALETA.verde,
      color: '#FFFFFF',
      fs: 58,
      relleno: '8px 26px 10px',
    });

    const anillo = crearAnillo(heroe, { color: PALETA.oro, grosor: 7 });

    return { fondoVivo, restaurante, cruzRoja, buffett, bolsa, burger, vapores, ticket3, anillo };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondoVivo.actualizar(t);

    const qIn = tramo(t, 0.05, 0.45, ease.back);
    o.restaurante.poner({ x: 175, y: 565, s: mezcla(0.6, 0.96, qIn), op: qIn });

    const qX = tramo(t, duracion * 0.25, duracion * 0.45, ease.back);
    o.cruzRoja.poner({ x: 175, y: 565, s: mezcla(1.4, 1.0, qX), op: qX });

    const qDer = tramo(t, duracion * 0.35, duracion * 0.65, ease.out);
    o.buffett.poner({ x: 565, y: 605 + Math.sin(t * 2.5) * 3, s: 0.88 * qIn, op: qIn });
    o.bolsa.poner({ x: mezcla(430, 465, qDer), y: 615, s: 0.92 * qIn, r: -3, op: qIn });
    o.burger.poner({ x: 395, y: 650 + Math.sin(t * 2.3) * 4, s: 0.9 * qIn, op: qIn });

    o.vapores.forEach((v, i) => {
      const c = ((t * 0.7 + i * 0.33) % 1);
      v.poner({
        x: 365 + i * 28 + Math.sin(c * 6 + i) * 5,
        y: 555 - c * 55,
        s: 0.7 + c * 0.4,
        op: Math.sin(c * Math.PI) * 0.85 * qIn,
      });
    });

    const qT = tramo(t, duracion * 0.62, duracion * 0.8, ease.back);
    o.ticket3.poner({ x: 465, y: 780 + Math.sin(t * 2.8) * 3, s: mezcla(0.5, 1.0, qT), r: -3, op: qT });

    o.anillo.poner(t, tBomba, { x: 465, y: 615, r0: 40, r1: 190, dur: 0.35, col: PALETA.oro });
  },
});
