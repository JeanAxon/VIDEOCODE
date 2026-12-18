// Beat 23 — Acto 6 · Nostalgia: Frase final palabra por palabra (T5) + mini diagrama 8 cubos azules desconectados vs 4 naranjas unidos en verde.
import {
  C, ease, tramo, mezcla, obtenerPapel, objeto, crearTexto,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { ACTOS, F_SANS, F_MONO, AZUL_3700X, NARANJA_3300X } from '../utileria/estadoEscena.js';
import { tiempoSfx } from '../utileria/estadoEscena.js';

const A = ANCLAS.beat_23;
const SFX = tiempoSfx(ANCLAS, 23);

function svgDiagramaConexion() {
  let az = '';
  for (let i = 0; i < 8; i += 1) {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 28 + col * 52 + (col >= 2 ? 26 : 0);
    const y = 44 + row * 52;
    az += `<rect x="${x}" y="${y}" width="38" height="38" rx="8" fill="${AZUL_3700X}" stroke="${C.tinta}" stroke-width="3.5"/>`;
  }
  let nar = '';
  const pts = [[386, 63], [456, 63], [386, 123], [456, 123]];
  nar += `<line x1="386" y1="63" x2="456" y2="63" stroke="${C.verde}" stroke-width="8"/>
          <line x1="386" y1="123" x2="456" y2="123" stroke="${C.verde}" stroke-width="8"/>
          <line x1="386" y1="63" x2="386" y2="123" stroke="${C.verde}" stroke-width="8"/>
          <line x1="456" y1="63" x2="456" y2="123" stroke="${C.verde}" stroke-width="8"/>
          <line x1="386" y1="63" x2="456" y2="123" stroke="${C.verde}" stroke-width="6"/>
          <line x1="456" y1="63" x2="386" y2="123" stroke="${C.verde}" stroke-width="6"/>`;
  for (const [cx, cy] of pts) {
    nar += `<rect x="${cx - 21}" y="${cy - 21}" width="42" height="42" rx="9" fill="${NARANJA_3300X}" stroke="${C.tinta}" stroke-width="4"/>`;
  }
  return `<svg width="540" height="190" viewBox="0 0 540 190" style="display:block">
    <rect x="6" y="6" width="528" height="178" rx="22" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="5"/>
    <text x="136" y="30" text-anchor="middle" fill="${AZUL_3700X}" font-family="${F_MONO}" font-size="14" font-weight="900">SEPARADOS</text>
    <text x="421" y="30" text-anchor="middle" fill="${C.verde}" font-family="${F_MONO}" font-size="14" font-weight="900">CONECTADOS ✓</text>
    <line x1="295" y1="24" x2="295" y2="166" stroke="${C.tinta}" stroke-width="3" stroke-dasharray="6 6" opacity="0.35"/>
    ${az}
    ${nar}
  </svg>`;
}

function construir(esc) {
  const { medio, heroe } = esc.capas;
  const PALABRAS_FRASE = ['NO', 'GANA', 'EL', 'QUE', 'TIENE', 'MÁS', 'NÚCLEOS.', 'GANA', 'EL', 'QUE', 'MEJOR', 'LOS', 'CONECTA.'];
  const fraseEl = document.createElement('div');
  Object.assign(fraseEl.style, {
    position: 'absolute',
    left: '60px',
    top: '382px',
    width: '590px',
    padding: '18px 22px',
    borderRadius: '20px',
    background: '#FFFFFF',
    border: `5px solid ${C.tinta}`,
    boxShadow: `7px 7px 0 ${C.tinta}`,
    fontFamily: F_SANS,
    fontWeight: '900',
    fontSize: '32px',
    lineHeight: '1.22',
    textAlign: 'center',
    color: C.tinta,
    pointerEvents: 'none',
  });
  const spansFrase = PALABRAS_FRASE.map((p, idx) => {
    const sp = document.createElement('span');
    sp.textContent = idx === 0 ? p : ` ${p}`;
    if (p === 'MEJOR' || p === 'CONECTA.') sp.style.color = NARANJA_3300X;
    if (idx === 7) fraseEl.appendChild(document.createElement('br'));
    sp.style.opacity = '0';
    fraseEl.appendChild(sp);
    return sp;
  });
  heroe.appendChild(fraseEl);
  const diag = objeto(medio, svgDiagramaConexion(), 540, 190, { sombra: 8 });

  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'CONECTA',
    colorAcento: C.verde,
  });
  const bomba = crearBomba(esc.ui.bomba, { texto: 'CONÉCTALOS', fondo: C.verde, color: C.tinta, y: 294 });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A);
  return { spansFrase, diag, titular, bomba, subtitulos };
}

export const beat23 = {
  id: 'beat_23',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(23, ACTOS.nostalgia, construir, progreso);
    const { spansFrase, diag, titular, bomba, subtitulos } = esc.api;

    const durF = Math.max(2.0, A.duracion * 0.65);
    for (let i = 0; i < spansFrase.length; i += 1) {
      const ti = 0.12 + (i / spansFrase.length) * durF;
      spansFrase[i].style.opacity = tramo(tLocal, ti, ti + 0.16, ease.out).toFixed(3);
    }

    const qD = tramo(tLocal, SFX(2, A.duracion * 0.55) - 0.15, SFX(2, A.duracion * 0.55) + 0.3, ease.back);
    diag.poner({ x: 355, y: 718, s: mezcla(0.8, 1, qD), op: qD });

    titular.poner(tLocal);
    bomba.poner(tLocal, SFX(2, A.duracion * 0.65), { durBeat: A.duracion });
    subtitulos.poner(tLocal);

    camaraCapas(esc, progreso, A.duracion, { zoom: [1.0, 1.04] });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X3', color: ACTOS.aviso },
      sale: { tipo: 'X1', color: ACTOS.cta, dir: 'izq' },
    });
  },
};
