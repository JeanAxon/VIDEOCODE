// Beat 08 — «ANA NO PAGA EL TECHO» · Ana tranquila con escudo intacto, casa agrietada, globo LLAMA AL DUEÑO y sello $0 PARA ANA.
import {
  armarBeat, C, objeto, FUENTE, FUENTE_MONO, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim, hash01,
} from '../utileria/casa.js';
import {
  crearPersonajeTarjeta, crearCasaPapel, crearGlobo, crearSello, crearLluviaMonedas,
} from '../utileria/componentesCasa.js';

export const beat08 = armarBeat(8, {
  fxImpacto: true,
  camara: (_t, { palabra, tBomba, duracion }) => {
    const tLlama = palabra('llama', 0, tBomba - 0.9);
    return {
      closeup: {
        tIni: Math.max(0.6, tLlama - 0.14),
        tFin: duracion - 0.30,
        orig: [360, 585],
        zoom: 1.10,
        vuelta: true,
      },
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 82, acento: C.verde });

    // Capa medio: escudo protector de Ana y ondas de llamada hacia el dueño
    const escudo = objeto(
      capas.medio,
      `<svg width="240" height="260" viewBox="0 0 240 260" style="display:block;overflow:visible">
        <path d="M120 14 L214 48 V124 C214 184 166 226 120 246 C74 226 26 184 26 124 V48 Z"
          fill="${C.verde}" fill-opacity="0.18" stroke="${C.verde}" stroke-width="6" stroke-dasharray="14 10" stroke-linejoin="round"/>
      </svg>`,
      240,
      260,
      { sombra: 0 }
    );

    const ondasLlamada = objeto(
      capas.medio,
      `<svg width="260" height="110" viewBox="0 0 260 110" style="display:block;overflow:visible">
        <path d="M18 76 Q130 12 242 64" fill="none" stroke="${C.azul}" stroke-width="6" stroke-linecap="round" stroke-dasharray="14 10"/>
        <circle cx="242" cy="64" r="9" fill="${C.azul}" stroke="${C.tinta}" stroke-width="3.5"/>
      </svg>`,
      260,
      110,
      { sombra: 0 }
    );

    // Capa héroe: Ana, insignia bolsillo intacto y casa con grieta en techo
    const ana = crearPersonajeTarjeta(capas.heroe, {
      nombre: 'ANA',
      rol: 'ARRIENDA',
      color: C.verde,
      esMujer: true,
    });

    const bolsillo = objeto(
      capas.heroe,
      `<svg width="164" height="64" viewBox="0 0 164 64" style="display:block;overflow:visible;font-family:${FUENTE}">
        <rect x="6" y="6" width="152" height="52" rx="16" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="5"/>
        <circle cx="34" cy="32" r="14" fill="${C.verde}" stroke="${C.tinta}" stroke-width="3.5"/>
        <path d="M27 32 L32 37 L42 26" fill="none" stroke="${C.blanco}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="98" y="39" text-anchor="middle" font-weight="900" font-size="20" fill="${C.tinta}">INTACTO</text>
      </svg>`,
      164,
      64,
      { sombra: 5 }
    );

    const casa = crearCasaPapel(capas.heroe, {
      etiqueta: 'TECHO',
      colorTecho: C.rojo,
      colorMuro: C.papel,
      colorPuerta: C.azul,
    });

    // Capa frente: globo LLAMA AL DUEÑO, sello $0 PARA ANA, monedas intactas y anillos
    const globo = crearGlobo(capas.frente, {
      texto: 'LLAMA AL DUEÑO',
      fondo: C.azul,
      color: C.blanco,
      ancho: 264,
    });

    const selloCero = crearSello(capas.frente, {
      texto: '$0 PARA ANA',
      color: C.verde,
      colorTexto: C.blanco,
    });

    const monedas = crearLluviaMonedas(capas.frente, { n: 6, semilla: 88 });
    const anilloTecho = crearAnillo(capas.frente, { color: C.rojo, grosor: 7 });
    const anilloBomba = crearAnillo(capas.frente, { color: C.verde, grosor: 9 });

    return {
      decor,
      escudo,
      ondasLlamada,
      ana,
      bolsillo,
      casa,
      globo,
      selloCero,
      monedas,
      anilloTecho,
      anilloBomba,
    };
  },
  render(o, t, { palabra, tBomba, duracion }) {
    const tTecho = palabra('techo', 0, Math.min(tBomba - 1.3, duracion * 0.44));
    const tLlama = palabra('llama', 0, Math.min(tBomba - 0.65, tTecho + 0.75));

    o.decor.actualizar(t);

    // 1) Ana entra tranquila en el centro y se desliza a la izquierda cuando falla el techo
    const qEnt = tramo(t, 0.08, 0.56, ease.back);
    const qSep = tramo(t, tTecho - 0.14, tTecho + 0.34, ease.out);
    const dtB = Math.max(0, t - tBomba);
    const pulsoAna = t >= tBomba ? 1 + 0.06 * Math.sin(dtB * 11) * Math.exp(-dtB * 3.0) : 1;

    const anaX = mezcla(360, 192, qSep);
    const anaY = mezcla(560, 588, qSep) + Math.sin(t * 2.2) * 4;
    const anaS = mezcla(1.0, 0.86, qSep) * qEnt * pulsoAna;

    o.ana.poner({
      x: anaX,
      y: anaY,
      s: anaS,
      r: mezcla(-3, 0, qEnt) + Math.sin(t * 1.7) * 1.2,
      op: qEnt,
    });

    // Escudo verde respirando detrás de Ana
    o.escudo.poner({
      x: anaX,
      y: anaY,
      s: mezcla(1.12, 0.94, qSep) * qEnt * (1 + 0.04 * Math.sin(t * 3.2)),
      r: Math.sin(t * 1.5) * 2.5,
      op: qEnt * 0.92,
    });

    // Insignia bolsillo intacto junto a Ana
    const qBol = tramo(t, 0.55, 0.95, ease.back);
    o.bolsillo.poner({
      x: anaX,
      y: anaY + mezcla(148, 126, qSep) + Math.sin(t * 2.6 + 1) * 3,
      s: mezcla(0.92, 0.78, qSep) * qBol * (1 - 0.25 * tramo(t, tBomba, tBomba + 0.3, ease.out)),
      r: -2 + Math.sin(t * 2.0) * 1.5,
      op: qBol * (1 - tramo(t, tBomba - 0.08, tBomba + 0.18, ease.out)),
    });

    // 2) Entra la casa con grieta en el techo al decir "techo"
    const qCasa = tramo(t, tTecho - 0.08, tTecho + 0.32, ease.back);
    const dtT = Math.max(0, t - tTecho);
    const vibCasa = t >= tTecho && t < tBomba ? Math.sin(dtT * 28) * Math.exp(-dtT * 3.8) * 6 : 0;
    o.casa.poner({
      x: mezcla(640, 502, qCasa) + vibCasa,
      y: 584 + Math.sin(t * 2.3 + 1.2) * 4,
      s: 0.82 * qCasa,
      r: mezcla(6, 1.5, qCasa) + Math.sin(t * 1.8) * 1.2,
      op: qCasa,
    });
    o.casa.agrietar(tramo(t, tTecho + 0.04, tTecho + 0.32, ease.out));

    // 3) Globo LLAMA AL DUEÑO + ondas en "llama"
    const qGlobo = tramo(t, tLlama - 0.08, tLlama + 0.28, ease.back);
    const dtLl = Math.max(0, t - tLlama);
    const pulsoG = t >= tLlama ? 1 + 0.08 * Math.sin(dtLl * 12) * Math.exp(-dtLl * 3.4) : 1;
    o.globo.poner({
      x: 360,
      y: 432 + Math.sin(t * 2.8) * 4,
      s: 0.94 * qGlobo * pulsoG,
      r: -2 + Math.sin(t * 2.2) * 1.6,
      op: qGlobo,
    });
    o.ondasLlamada.poner({
      x: 350,
      y: 492,
      s: 0.96 + 0.03 * Math.sin(t * 4.5),
      op: qGlobo * 0.85,
    });

    // 4) Sello verde $0 PARA ANA en tBomba ("arregle") + lluvia de monedas intactas
    const qSello = tramo(t, tBomba - 0.06, tBomba + 0.26, ease.back);
    o.selloCero.poner({
      x: 360,
      y: 742 + Math.sin(t * 2.5) * 3,
      s: mezcla(1.42, 0.96, qSello) * (qSello > 0.01 ? 1 : 0),
      r: -3.2 + Math.sin(t * 2.9) * 1.4,
      op: lim(qSello * 1.35),
    });

    const qMon = tramo(t, tBomba - 0.08, tBomba + 0.35, ease.out);
    o.monedas.actualizar(t, {
      xMin: 82,
      xMax: 300,
      yMin: 390,
      alto: 370,
      vel: 95,
      op: qMon * 0.85,
    });

    o.anilloTecho.poner(t, tTecho, { x: 502, y: 548, r0: 36, r1: 170, dur: 0.36, col: C.rojo });
    o.anilloBomba.poner(t, tBomba, { x: 360, y: 742, r0: 44, r1: 215, dur: 0.42, col: C.verde });
  },
});
