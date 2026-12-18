// beat_15 — «CUIDADO CON LA PRESIÓN» · Estándar v4 Papel 2D Cinético.
// Guion: "Otro factor es la presión familiar: cualquier decisión que tomes debe ser analizando datos, con la cabeza fría. Nunca decidas por lo que dice tu familia; solo tú conoces tu economía."
import {
  armarBeat, C, objeto, FUENTE, FUENTE_MONO, poblarFondoPapel, crearAnillo, ease, tramo, mezcla, lim,
} from '../utileria/casa.js';
import {
  crearCasaFachada, crearGlobo, crearInsigniaCinta,
} from '../utileria/componentesCasa.js';

export const beat15 = armarBeat(15, {
  fxImpacto: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tDatos = palabra('datos', 0, duracion * 0.44);
    const tFria = palabra('fria', 0, duracion * 0.56);
    return {
      punch: [
        { t: tBomba, amp: 0.075 },
        { t: tDatos, amp: 0.065 },
      ],
      closeup: {
        tIni: Math.max(0.4, tDatos - 0.08),
        tFin: Math.min(duracion - 0.25, tFria + 1.2),
        orig: [360, 560],
        zoom: 1.16,
        vuelta: true,
      },
    };
  },
  construir({ capas }) {
    const decorado = poblarFondoPapel(capas, { semilla: 15, acento: C.ambar });

    // Capa medio: casa de fondo sometida a la presión familiar
    const casaFondo = crearCasaFachada(capas.medio, {
      etiqueta: 'TU DECISIÓN',
      colorTecho: C.ambar,
      colorMuro: C.papel,
      colorPuerta: C.azul,
    });

    // Capa héroe: tarjeta editorial limpia DATOS + CABEZA FRÍA con barras internas animables
    const tarjetaDatos = objeto(
      capas.heroe,
      `<svg width="490" height="295" viewBox="0 0 490 295" style="display:block;overflow:visible;font-family:${FUENTE}">
        <rect x="8" y="8" width="474" height="279" rx="26" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
        <rect x="8" y="8" width="474" height="66" rx="22" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6.5"/>
        <rect x="8" y="52" width="474" height="22" fill="${C.azul}"/>
        <line x1="8" y1="74" x2="482" y2="74" stroke="${C.tinta}" stroke-width="5"/>
        <text x="245" y="50" text-anchor="middle" font-weight="900" font-size="27" fill="${C.blanco}">DATOS + CABEZA FRÍA</text>
        <!-- Bloque izquierdo: mini barras de análisis -->
        <rect x="34" y="96" width="186" height="160" rx="16" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="4.5"/>
        <rect class="bar-d1" x="56" y="180" width="32" height="58" rx="6" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4"/>
        <rect class="bar-d2" x="108" y="148" width="32" height="90" rx="6" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4"/>
        <rect class="bar-d3" x="160" y="122" width="32" height="116" rx="6" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4"/>
        <line x1="46" y1="238" x2="206" y2="238" stroke="${C.tinta}" stroke-width="4.5" stroke-linecap="round"/>
        <!-- Bloque derecho: 3 verificaciones limpias -->
        <g transform="translate(242 104)">
          <rect x="0" y="0" width="214" height="42" rx="12" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="4"/>
          <circle cx="22" cy="21" r="11" fill="${C.verde}" stroke="${C.tinta}" stroke-width="3"/>
          <path d="M17 21 L21 25 L28 16" fill="none" stroke="${C.blanco}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
          <text x="44" y="28" font-weight="900" font-size="20" fill="${C.tinta}">NÚMEROS REALES</text>
        </g>
        <g transform="translate(242 158)">
          <rect x="0" y="0" width="214" height="42" rx="12" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="4"/>
          <circle cx="22" cy="21" r="11" fill="${C.azul}" stroke="${C.tinta}" stroke-width="3"/>
          <path d="M17 21 L21 25 L28 16" fill="none" stroke="${C.blanco}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
          <text x="44" y="28" font-weight="900" font-size="20" fill="${C.tinta}">SIN PRISA</text>
        </g>
        <g transform="translate(242 212)">
          <rect x="0" y="0" width="214" height="42" rx="12" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="4"/>
          <circle cx="22" cy="21" r="11" fill="${C.verde}" stroke="${C.tinta}" stroke-width="3"/>
          <path d="M17 21 L21 25 L28 16" fill="none" stroke="${C.blanco}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
          <text x="44" y="28" font-family="${FUENTE_MONO}" font-weight="900" font-size="19" fill="${C.tinta}">TU ECONOMÍA</text>
        </g>
      </svg>`,
      490,
      295,
      { sombra: 8 }
    );
    const b1 = tarjetaDatos.el.querySelector('.bar-d1');
    const b2 = tarjetaDatos.el.querySelector('.bar-d2');
    const b3 = tarjetaDatos.el.querySelector('.bar-d3');
    tarjetaDatos.animarBarras = (tSeg) => {
      const h1 = 54 + Math.sin(tSeg * 3.1) * 14;
      const h2 = 86 + Math.sin(tSeg * 2.6 + 1.1) * 16;
      const h3 = 110 + Math.sin(tSeg * 2.9 + 2.2) * 14;
      if (b1) { b1.setAttribute('y', (238 - h1).toFixed(1)); b1.setAttribute('height', h1.toFixed(1)); }
      if (b2) { b2.setAttribute('y', (238 - h2).toFixed(1)); b2.setAttribute('height', h2.toFixed(1)); }
      if (b3) { b3.setAttribute('y', (238 - h3).toFixed(1)); b3.setAttribute('height', h3.toFixed(1)); }
    };

    // Capa frente: 4 globos de presión familiar rodeando el centro + sello final + anillos
    const globo1 = crearGlobo(capas.frente, { texto: '¿Y LA CASA?', fondo: C.rojo, color: C.blanco, ancho: 214 });
    const globo2 = crearGlobo(capas.frente, { texto: 'ESTÁS ATRASADO', fondo: C.violeta, color: C.blanco, ancho: 252 });
    const globo3 = crearGlobo(capas.frente, { texto: 'COMPRA YA', fondo: C.ambar, color: C.tinta, ancho: 196 });
    const globo4 = crearGlobo(capas.frente, { texto: '¿RENTANDO?', fondo: C.rojo, color: C.blanco, ancho: 210 });
    const selloTu = crearInsigniaCinta(capas.frente, {
      texto: 'TU DECISIÓN',
      color: C.verde,
      colorTexto: C.blanco,
    });
    const anilloPres = crearAnillo(capas.frente, { color: C.ambar, grosor: 8 });
    const anilloDatos = crearAnillo(capas.frente, { color: C.verde, grosor: 8 });

    return {
      decorado, casaFondo, tarjetaDatos, globo1, globo2, globo3, globo4, selloTu, anilloPres, anilloDatos,
    };
  },
  render(o, t, { palabra, tBomba, duracion }) {
    o.decorado.actualizar(t);

    const tDatos = palabra('datos', 0, duracion * 0.44);
    const tFria = palabra('fria', 0, duracion * 0.56);
    const tEconomia = palabra('economia', 0, duracion * 0.82);

    const qEnt = tramo(t, 0.05, 0.42, ease.back);
    const qPres = tramo(t, tBomba - 0.14, tBomba + 0.24, ease.back);
    const qAparta = tramo(t, tDatos - 0.10, tDatos + 0.36, ease.inOut);
    const qTarjeta = tramo(t, tDatos - 0.04, tFria + 0.14, ease.back);
    const qSello = tramo(t, tEconomia - 0.16, tEconomia + 0.22, ease.back);

    // Casa de fondo presionada al inicio; se atenúa cuando entra la tarjeta limpia
    const temblor = qPres * (1 - qAparta) * Math.sin(t * 26) * 4;
    o.casaFondo.poner({
      x: 360 + temblor,
      y: 575 + Math.sin(t * 1.8) * 3,
      s: mezcla(0.86, 0.72, qAparta) * mezcla(0.84, 1, qEnt),
      r: temblor * 0.35,
      op: lim(qEnt * (1 - 0.72 * qAparta)),
    });

    // Sub-momento 1: globos de presión familiar rodeando el centro en tBomba y luego apartándose
    const globos = [
      { obj: o.globo1, x0: 205, y0: 455, xOut: -160, yOut: 390, r0: -6, ret: 0.00 },
      { obj: o.globo2, x0: 495, y0: 472, xOut: 890,  yOut: 400, r0: 5,  ret: 0.08 },
      { obj: o.globo3, x0: 196, y0: 684, xOut: -160, yOut: 740, r0: 4,  ret: 0.15 },
      { obj: o.globo4, x0: 492, y0: 698, xOut: 890,  yOut: 760, r0: -4, ret: 0.22 },
    ];
    globos.forEach((g, idx) => {
      const qG = tramo(t, Math.max(0.10, tBomba - 0.28 + g.ret), tBomba + 0.14 + g.ret, ease.back);
      const vibX = Math.sin(t * (7 + idx * 1.3)) * 5 * (1 - qAparta);
      const vibY = Math.cos(t * (6 + idx * 1.1)) * 4 * (1 - qAparta);
      g.obj.poner({
        x: mezcla(g.x0, g.xOut, qAparta) + vibX,
        y: mezcla(g.y0, g.yOut, qAparta) + vibY,
        s: mezcla(0.55, 0.94, qG) * (1 - 0.2 * qAparta),
        r: g.r0 + Math.sin(t * 3.2 + idx) * 2.5,
        op: lim(qG * (1 - qAparta)),
      });
    });

    // Sub-momento 2 y 3: tarjeta DATOS + CABEZA FRÍA al centro con barras vivas
    o.tarjetaDatos.animarBarras(t);
    o.tarjetaDatos.poner({
      x: 360 + Math.sin(t * 1.7) * 3,
      y: mezcla(640, 545, qTarjeta) + Math.cos(t * 2.1) * 4,
      s: mezcla(0.76, 1.0, qTarjeta),
      r: mezcla(3, 0, qTarjeta) + Math.sin(t * 1.4) * 0.9,
      op: qTarjeta,
    });

    // Sub-momento 4: sello SOLO TÚ DECIDES abajo con pulso vivo
    const pulsoSello = 1 + 0.04 * Math.sin((t - tEconomia) * 5.2);
    o.selloTu.poner({
      x: 360,
      y: 736 + Math.sin(t * 2.4) * 3,
      s: mezcla(1.60, 1.12, qSello) * (qSello > 0.9 ? pulsoSello : 1),
      r: -3 + Math.sin(t * 2.0) * 1.5,
      op: qSello,
    });

    o.anilloPres.poner(t, tBomba - 0.03, { x: 360, y: 575, r0: 44, r1: 240, dur: 0.40, col: C.ambar });
    o.anilloDatos.poner(t, tDatos - 0.03, { x: 360, y: 545, r0: 40, r1: 235, dur: 0.40, col: C.verde });
  },
});
