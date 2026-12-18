// Beat 04 — «17 AÑOS Y PINBALL» · Acto 1 (Contexto inicial).
// Buffett joven empuja e instala la máquina de pinball dentro de la barbería;
// al quedar colocada, la bola empieza a rebotar y saltan monedas.
import {
  ease, tramo, mezcla, componerBeatPapel2D, crearAnillo, objeto,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA, transicionBeatRevelado, poblarFondoRevelado,
  crearPlacaCifra, crearPersona, crearMonedaSimple,
} from '../utileria/revelado.js';

export const beat04 = componerBeatPapel2D({
  numero: 4,
  anclas: ANCLAS,
  fondo: PALETA.sepia,
  titular: { texto: '17 AÑOS Y PINBALL', palabraAcento: 'PINBALL', colorAcento: PALETA.rojo },
  bomba: { texto: 'PINBALL', fondo: PALETA.verde, color: '#FFFFFF', fs: 62 },
  transicion: transicionBeatRevelado(4),
  camara: (t, { tBomba }) => ({
    zoom: [1.0, 1.07],
    rot: [-0.4, 0.4],
    punch: [{ t: tBomba, amp: 0.08 }],
    sacudidas: [[tBomba, 0.14, 7]],
  }),
  construir({ capas }) {
    const fondoVivo = poblarFondoRevelado(capas, { semilla: 44, etiquetaEscena: 'BARBERÍAS' });
    const medio = capas.medio;
    const heroe = capas.heroe;
    const frente = capas.frente;

    // Silla y poste de barbero a la derecha (la barbería)
    const silla = objeto(medio, `
      <svg width="170" height="260" viewBox="0 0 170 260" style="overflow:visible">
        <rect x="45" y="220" width="80" height="16" rx="6" fill="${PALETA.gris}" stroke="${PALETA.tinta}" stroke-width="4"/>
        <rect x="75" y="160" width="20" height="62" fill="${PALETA.gris}" stroke="${PALETA.tinta}" stroke-width="4"/>
        <rect x="34" y="128" width="102" height="36" rx="8" fill="${PALETA.rojo}" stroke="${PALETA.tinta}" stroke-width="4.5"/>
        <rect x="40" y="54" width="90" height="76" rx="12" fill="${PALETA.rojo}" stroke="${PALETA.tinta}" stroke-width="4.5"/>
        <rect x="58" y="24" width="54" height="28" rx="8" fill="${PALETA.rojo}" stroke="${PALETA.tinta}" stroke-width="4"/>
        <rect x="136" y="70" width="18" height="110" rx="9" fill="#FFFFFF" stroke="${PALETA.tinta}" stroke-width="3.5"/>
        <line x1="136" y1="95" x2="154" y2="112" stroke="${PALETA.rojo}" stroke-width="6"/>
        <line x1="136" y1="130" x2="154" y2="147" stroke="${PALETA.azulOscuro}" stroke-width="6"/>
      </svg>
    `, 170, 260, { sombra: 6 });

    // Buffett joven empujando/colocando la máquina
    const joven = crearPersona(medio, { camisa: PALETA.azulOscuro, gorra: false });

    const pinball = objeto(heroe, `
      <svg width="240" height="330" viewBox="0 0 260 350" style="overflow:visible">
        <line x1="56" y1="220" x2="46" y2="334" stroke="${PALETA.tinta}" stroke-width="10" stroke-linecap="round"/>
        <line x1="204" y1="220" x2="214" y2="334" stroke="${PALETA.tinta}" stroke-width="10" stroke-linecap="round"/>
        <rect x="42" y="16" width="176" height="110" rx="12" fill="${PALETA.azulOscuro}" stroke="${PALETA.tinta}" stroke-width="5"/>
        <rect x="58" y="32" width="144" height="62" rx="6" fill="${PALETA.amarillo}" stroke="${PALETA.tinta}" stroke-width="4"/>
        <text x="130" y="72" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="28" fill="${PALETA.tinta}">1700</text>
        <polygon points="44,126 216,126 238,242 22,242" fill="${PALETA.crema}" stroke="${PALETA.tinta}" stroke-width="5" stroke-linejoin="round"/>
        <circle cx="100" cy="170" r="14" fill="${PALETA.rojo}" stroke="${PALETA.tinta}" stroke-width="3.5"/>
        <circle cx="158" cy="166" r="14" fill="${PALETA.oro}" stroke="${PALETA.tinta}" stroke-width="3.5"/>
        <circle cx="130" cy="204" r="14" fill="${PALETA.verde}" stroke="${PALETA.tinta}" stroke-width="3.5"/>
      </svg>
    `, 240, 330, { sombra: 7 });

    const bola = objeto(frente, `
      <svg width="24" height="24" viewBox="0 0 26 26">
        <circle cx="13" cy="13" r="10" fill="#E6ECF5" stroke="${PALETA.tinta}" stroke-width="3.5"/>
      </svg>
    `, 24, 24, { sombra: 2 });

    const moneda = crearMonedaSimple(frente);

    const chapita = crearPlacaCifra(frente, {
      texto: '17 AÑOS',
      fondo: PALETA.amarillo,
      color: PALETA.tinta,
      fs: 36,
      relleno: '6px 18px 8px',
    });

    const anillo = crearAnillo(heroe, { color: PALETA.verde, grosor: 7 });

    return { fondoVivo, silla, joven, pinball, bola, moneda, chapita, anillo };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondoVivo.actualizar(t);

    const qIn = tramo(t, 0.05, 0.4, ease.out);
    o.silla.poner({ x: 565, y: 635, s: mezcla(0.6, 0.96, qIn), op: qIn });

    // Joven empuja la máquina desde la izquierda hasta el centro
    const qEmpuja = tramo(t, 0.15, Math.max(1.2, tBomba - 0.1), ease.out);
    const xPin = mezcla(235, 365, qEmpuja);
    o.joven.poner({
      x: mezcla(95, 165, qEmpuja),
      y: 660 + Math.sin(t * 6) * (qEmpuja < 0.98 ? 4 : 1.5),
      s: 0.96 * qIn,
      r: qEmpuja < 0.98 ? 6 : 0,
      op: qIn,
    });

    const dt = t - tBomba;
    const rebote = dt > 0 ? 1 + 0.08 * Math.sin(dt * 11) * Math.exp(-dt * 2.8) : 1;
    o.pinball.poner({
      x: xPin,
      y: 625,
      s: 0.96 * rebote * qIn,
      op: qIn,
    });

    // Bola y moneda saltan al quedar instalada
    const qAct = tramo(t, tBomba - 0.1, tBomba + 0.2);
    o.bola.poner({
      x: xPin + Math.sin(t * 7.5) * 46,
      y: 630 + Math.cos(t * 9.5) * 28,
      op: qAct,
    });
    const cMon = ((t * 1.1) % 1);
    o.moneda.poner({
      x: xPin + 45,
      y: 495 - cMon * 60,
      s: 0.8,
      op: t > tBomba ? Math.sin(cMon * Math.PI) : 0,
    });

    o.anillo.poner(t, tBomba, { x: xPin, y: 625, r0: 40, r1: 200, dur: 0.35, col: PALETA.verde });

    const qCh = tramo(t, 0.25, Math.min(duracion * 0.4, 0.8), ease.back);
    o.chapita.poner({ x: 165, y: 455 + Math.sin(t * 2.5) * 4, s: mezcla(0.5, 1.0, qCh), r: -4, op: qCh });
  },
});
