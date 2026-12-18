// Beat 14 — "55 PERSONAS" · Acto 4 Clímax.
// Secuencia multi-fase articulada:
// Fase A: `crearGraficoUsuarios` traza la curva exponencial en vivo de 0M → 450M mientras un cohete/flecha SVG
//         sigue físicamente la punta y tangente de la curva hasta coronar el pico.
// Fase B ("apenas 55 personas"): panel inferior enciende los 55 puntos verdes en oleada rápida (0 → 55)
//         y brota una píldora comparativa pulsante "8.1M USUARIOS / PERSONA".
// Fase C ("imparables"): logo de WhatsApp y cohete rompen con rayos dorados y doble onda expansiva.
import {
  crearBeat, C, crearDecorCollage, crearParticulasEditorial, animarParticulas,
  crearGraficoUsuarios, crearStickerSVG, objeto, ease, tramo, mezcla, lim, FUENTE, FUENTE_MONO,
} from '../utileria/puerta.js';
import { crearAnillo } from '@libreria/papel2d/index.js';

// Evaluación exacta de los 2 segmentos cúbicos de Bézier de `curva-crec` en crearGraficoUsuarios:
// M22 158 C120 154 220 140 300 96 C366 58 416 26 460 14
function puntoCurvaGrafico(u) {
  const q = lim(u);
  const seg = q <= 0.56 ? 0 : 1;
  const s = seg === 0 ? q / 0.56 : (q - 0.56) / 0.44;
  const P = seg === 0
    ? [[22, 158], [120, 154], [220, 140], [300, 96]]
    : [[300, 96], [366, 58], [416, 26], [460, 14]];
  const mt = 1 - s;
  const x = mt * mt * mt * P[0][0] + 3 * mt * mt * s * P[1][0] + 3 * mt * s * s * P[2][0] + s * s * s * P[3][0];
  const y = mt * mt * mt * P[0][1] + 3 * mt * mt * s * P[1][1] + 3 * mt * s * s * P[2][1] + s * s * s * P[3][1];
  const dx = 3 * mt * mt * (P[1][0] - P[0][0]) + 6 * mt * s * (P[2][0] - P[1][0]) + 3 * s * s * (P[3][0] - P[2][0]);
  const dy = 3 * mt * mt * (P[1][1] - P[0][1]) + 6 * mt * s * (P[2][1] - P[1][1]) + 3 * s * s * (P[3][1] - P[2][1]);
  return { x, y, ang: (Math.atan2(dy, dx) * 180) / Math.PI };
}

export const beat14 = crearBeat(14, {
  fxImpacto: true,
  construir(esc) {
    const { capas } = esc;
    crearDecorCollage(capas.fondo, { acento: C.verdeOsc });
    const particulas = crearParticulasEditorial(capas.fondo, { color: C.verde, n: 9 });

    // Rayos dorados radiales que estallan en Fase C ("imparables")
    const rayos = objeto(capas.medio, `<svg width="420" height="420" viewBox="0 0 420 420" style="display:block;overflow:visible">
      ${Array.from({ length: 12 }, (_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        const x1 = (210 + Math.cos(a) * 62).toFixed(1);
        const y1 = (210 + Math.sin(a) * 62).toFixed(1);
        const x2 = (210 + Math.cos(a) * (i % 2 ? 195 : 155)).toFixed(1);
        const y2 = (210 + Math.sin(a) * (i % 2 ? 195 : 155)).toFixed(1);
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${i % 2 ? C.oro : C.verde}" stroke-width="${i % 2 ? 9 : 6}" stroke-linecap="round"/>`;
      }).join('')}
    </svg>`, 420, 420, { sombra: 0 });

    const logo = crearStickerSVG(capas.medio, { archivo: 'logo_whatsapp.svg', w: 112, h: 112 });
    const grafico = crearGraficoUsuarios(capas.heroe);

    // Cohete/flecha SVG que cabalga la punta de la curva exponencial
    const cohete = objeto(capas.frente, `<svg width="78" height="44" viewBox="0 0 78 44" style="display:block;overflow:visible">
      <polygon class="flama" points="2,22 22,13 18,22 22,31" fill="${C.oro}"/>
      <path d="M20 12 L52 12 L74 22 L52 32 L20 32 L26 22 Z" fill="${C.verde}" stroke="${C.tinta}" stroke-width="3.5" stroke-linejoin="round"/>
      <circle cx="46" cy="22" r="5" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="2.5"/>
    </svg>`, 78, 44, { sombra: 6 });
    const flama = cohete.el.querySelector('.flama');
    cohete.pulsoFlama = (t) => {
      if (flama) flama.setAttribute('transform', `scale(${(0.85 + 0.3 * Math.abs(Math.sin(t * 28))).toFixed(2)} 1)`);
    };

    // Píldora comparativa: 8.1M USUARIOS / PERSONA
    const ratio = objeto(capas.frente, `<div style="width:450px;height:52px;box-sizing:border-box;background:${C.tinta};border:4px solid ${C.oro};border-radius:16px;padding:0 18px;display:flex;align-items:center;justify-content:center;gap:10px;font-family:${FUENTE}">
      <span style="font-family:${FUENTE_MONO};font-weight:900;font-size:25px;color:${C.amarillo}">8.1M</span>
      <span style="font-weight:900;font-size:19px;color:${C.blanco};letter-spacing:.05em">USUARIOS / PERSONA</span>
    </div>`, 450, 52, { sombra: 6 });

    const anilloVerde = crearAnillo(capas.frente, { color: C.verde, grosor: 9 });
    const anilloOro = crearAnillo(capas.frente, { color: C.oro, grosor: 7 });
    return { particulas, rayos, logo, grafico, cohete, ratio, anilloVerde, anilloOro };
  },
  render(o, t, { tBomba, palabra }) {
    animarParticulas(o.particulas, t);
    const t450 = palabra('450', 2.38);
    const tEquipo = palabra('equipo', 5.7);
    const t55 = palabra('55', 6.88);

    const qGrafIn = tramo(t, 0.06, 0.46, ease.back);
    const pCurva = tramo(t, 0.42, Math.max(t450 + 1.45, 3.8), ease.inOut);
    const pEquipo = tramo(t, tEquipo - 0.1, t55 + 0.65, ease.out);
    o.grafico.progresar(pCurva, pEquipo);

    const grafX = 360;
    const grafY = mezcla(645, 566, qGrafIn);
    const grafS = 0.92;
    o.grafico.poner({ x: grafX, y: grafY, s: grafS, r: -0.6, op: qGrafIn });

    // Cohete sigue exactamente la punta de la curva dentro del gráfico
    // Offset del SVG de la curva dentro del div de 540x390: izq ~28px, top ~74px
    const pt = puntoCurvaGrafico(pCurva);
    const baseX = grafX + (-270 + 28 + pt.x) * grafS;
    const baseY = grafY + (-195 + 74 + pt.y) * grafS;

    // En Fase C ("imparables"), el cohete despega rompiendo el límite superior del gráfico
    const qImp = tramo(t, tBomba - 0.08, tBomba + 0.55, ease.out);
    const despegaX = baseX + qImp * 54;
    const despegaY = baseY - qImp * 62;
    o.cohete.pulsoFlama(t);
    o.cohete.poner({
      x: despegaX,
      y: despegaY,
      s: mezcla(0.75, 1.05, pCurva) + qImp * 0.14,
      r: pt.ang - qImp * 12,
      op: tramo(t, 0.38, 0.56, ease.out),
    });

    // Fase B: Píldora comparativa 8.1M USUARIOS / PERSONA con pulso
    const qRatio = tramo(t, t55 + 0.15, t55 + 0.55, ease.back);
    const dtR = Math.max(0, t - (t55 + 0.45));
    const pulsoR = 1 + 0.04 * Math.sin(dtR * 7);
    o.ratio.poner({
      x: 360,
      y: mezcla(820, 772, qRatio),
      s: mezcla(0.55, 0.96, qRatio) * pulsoR,
      r: 0,
      op: qRatio,
    });

    // Fase C: Rayos dorados + logo WhatsApp con golpe elástico
    const dtImp = Math.max(0, t - tBomba);
    const reboteImp = dtImp > 0 ? 1 + Math.exp(-5.5 * dtImp) * Math.sin(dtImp * 20) * 0.16 : 1;
    o.rayos.poner({
      x: baseX + 12,
      y: baseY - 8,
      s: mezcla(0.25, 1.05, qImp),
      r: t * 38,
      op: qImp * 0.85,
    });
    o.logo.poner({
      x: 586,
      y: 410 - qImp * 16,
      s: 0.92 * reboteImp,
      r: 8 - qImp * 6,
      op: qGrafIn,
    });

    o.anilloVerde.poner(t, tBomba, { x: baseX, y: baseY, r0: 40, r1: 230, dur: 0.42, col: C.verde });
    o.anilloOro.poner(t, tBomba + 0.12, { x: 586, y: 400, r0: 36, r1: 185, dur: 0.4, col: C.oro });
  },
  camara: (t, { tBomba }) => ({ zoom: [1.0, 1.07], rot: [0.25, -0.25], punch: [{ t: tBomba, amp: 0.095 }], sacudidas: [[tBomba, 0.16, 10]] }),
});
