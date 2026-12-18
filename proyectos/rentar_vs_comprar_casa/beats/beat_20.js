// Beat 20 — «FILTRO 4: REGLA DEL 30%» · Acto 5 (estándar v4 Papel 2D Cinético).
// Barra apilada REGLA DEL 30% (MÁX. $30 VIVIENDA vs $70 TU VIDA) + placa $100 INGRESO -> MÁX $30.
import {
  armarBeat, C, objeto, FUENTE, FUENTE_MONO, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim, hash01,
} from '../utileria/casa.js';
import { crearBarraApilada, crearInsigniaCinta } from '../utileria/componentesCasa.js';

function crearMarcadorTope(padre) {
  const html = `<svg width="520" height="210" viewBox="0 0 520 210" style="display:block;overflow:visible;font-family:${FUENTE}">
    <line x1="168" y1="22" x2="168" y2="198" stroke="${C.oroBorde}" stroke-width="5" stroke-dasharray="10 8" stroke-linecap="round"/>
    <rect x="98" y="4" width="140" height="34" rx="10" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4.5"/>
    <text x="168" y="28" text-anchor="middle" font-weight="900" font-size="19" fill="${C.tinta}">TOPE 30%</text>
  </svg>`;
  return objeto(padre, html, 520, 210, { sombra: 4 });
}

function crearPlacaEjemplo(padre) {
  const html = `<svg width="540" height="142" viewBox="0 0 540 142" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="8" y="8" width="524" height="126" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <!-- Bloque izquierdo: $100 INGRESO -->
    <rect x="24" y="24" width="212" height="94" rx="16" fill="${C.azul}" stroke="${C.tinta}" stroke-width="5"/>
    <text x="130" y="68" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="38" fill="${C.blanco}">$100</text>
    <text x="130" y="102" text-anchor="middle" font-weight="900" font-size="20" fill="${C.azulClaro}">INGRESO MES</text>
    <!-- Flecha central -->
    <path d="M248 71 H292 M278 57 L294 71 L278 85" fill="none" stroke="${C.tinta}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- Bloque derecho: MÁX $30 -->
    <rect x="306" y="24" width="210" height="94" rx="16" fill="${C.verde}" stroke="${C.tinta}" stroke-width="5"/>
    <text x="411" y="68" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="38" fill="${C.blanco}">$30</text>
    <text x="411" y="102" text-anchor="middle" font-weight="900" font-size="20" fill="${C.oroRealce}">MÁX. VIVIENDA</text>
  </svg>`;
  return objeto(padre, html, 540, 142, { sombra: 7 });
}

export const beat20 = armarBeat(20, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara(t, { tBomba, duracion }) {
    return {
      closeup: {
        tIni: Math.max(0.4, tBomba - 0.1),
        tFin: Math.min(duracion - 0.18, tBomba + 1.5),
        orig: [360, 560],
        zoom: 1.14,
        vuelta: true,
      },
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 20, acento: C.oro });
    const marcador = crearMarcadorTope(capas.medio);
    const barra = crearBarraApilada(capas.heroe, {
      titulo: 'REGLA DEL 30%',
      izqLabel: 'MÁX. $30 VIVIENDA',
      derLabel: '$70 TU VIDA',
      colorIzq: C.verde,
      colorDer: C.azul,
    });
    const placa = crearPlacaEjemplo(capas.heroe);
    const sello = crearInsigniaCinta(capas.frente, { texto: 'REGLA DE ORO', color: C.oro, colorTexto: C.tinta });
    const anillo = crearAnillo(capas.frente, { color: C.oro, grosor: 9 });
    return { fondo, marcador, barra, placa, sello, anillo };
  },
  render(o, t, { palabra, tBomba, duracion }) {
    o.fondo.actualizar(t);

    const tCosto = palabra('costo', 0, duracion * 0.20);
    const tCien = palabra('cien', 0, Math.min(duracion - 1.4, tBomba + 0.72));
    const tNunca = palabra('nunca', 0, Math.min(duracion - 0.75, tBomba + 1.42));

    // Sub-momento 1 y 2: Barra apilada ajusta desde zona alta hasta clavarse en 30% en tBomba
    const qCosto = tramo(t, tCosto - 0.08, tCosto + 0.35, ease.out);
    const qBomba = tramo(t, tBomba - 0.08, tBomba + 0.28, ease.back);
    const fracBase = mezcla(0.56, 0.44, qCosto);
    const fracFinal = mezcla(fracBase, 0.30, qBomba) + Math.sin(t * 2.8 + hash01(20)) * (t > tBomba ? 0.012 : 0.025);
    o.barra.proporcion(fracFinal);

    const pulsoBarra = t > tBomba ? 1 + 0.024 * Math.sin((t - tBomba) * 3.8) : 1;
    o.barra.poner({
      x: 360 + Math.sin(t * 1.5) * 4,
      y: 505 + Math.cos(t * 1.9) * 4,
      s: 0.98 * pulsoBarra,
      r: Math.sin(t * 1.6) * 0.9,
      op: 1,
    });

    // Marcador de tope 30% en capas.medio
    const qMarc = tramo(t, tCosto - 0.04, tCosto + 0.32, ease.back);
    o.marcador.poner({
      x: 360 + Math.sin(t * 1.5) * 4,
      y: 492 + Math.cos(t * 1.9) * 4,
      s: mezcla(0.72, 0.98, qMarc),
      r: 0,
      op: lim(qMarc * 0.96),
    });

    // Sub-momento 3: Anillo dorado en tBomba ("treinta")
    o.anillo.poner(t, tBomba, { x: 240, y: 505, r0: 40, r1: 225, dur: 0.45, col: C.oro });

    // Sub-momento 4: Placa $100 INGRESO -> MÁX $30 en "cien" + sello REGLA DE ORO en "nunca"
    const qPlaca = tramo(t, tCien - 0.05, tCien + 0.34, ease.back);
    o.placa.poner({
      x: 360,
      y: mezcla(835, 700, qPlaca) + Math.sin(t * 2.3) * 4,
      s: mezcla(0.68, 0.96, qPlaca) * (1 + 0.018 * Math.sin(t * 3.2)),
      r: mezcla(4, -1.0, qPlaca) + Math.sin(t * 1.9) * 0.9,
      op: lim(qPlaca * 1.25),
    });

    const qSello = tramo(t, tNunca - 0.05, tNunca + 0.28, ease.back);
    o.sello.poner({
      x: 525 + Math.sin(t * 2.4) * 4,
      y: 616 + Math.cos(t * 2.6) * 4,
      s: mezcla(1.35, 0.80, qSello) * (1 + 0.028 * Math.sin(t * 4.0)),
      r: 7 + Math.sin(t * 2.7) * 2.0,
      op: lim(qSello * 1.2),
    });
  },
});
