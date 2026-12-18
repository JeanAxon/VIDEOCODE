// Beat 17 — «PROTECCIÓN 1: VERIFICA» · Acto 5 Lista verificada, agencia y respuesta por escrito.
import {
  armarBeat, C, poblarFondoPapel, objeto, crearAnillo, SVG_CHECK,
  ease, tramo, mezcla, lim, FUENTE,
} from '../utileria/quiebra.js';
import {
  crearListaProteccion, crearMiniBanco,
} from '../utileria/componentesBanco.js';

const T = C.tinta;

function crearLupa(padre) {
  return objeto(
    padre,
    `<svg width="176" height="176" viewBox="0 0 176 176" style="display:block;overflow:visible">
      <!-- Mango -->
      <path d="M114 114 L158 158" stroke="${T}" stroke-width="24" stroke-linecap="round"/>
      <path d="M114 114 L158 158" stroke="${C.madera}" stroke-width="14" stroke-linecap="round"/>
      <path d="M126 126 L152 152" stroke="${C.oro}" stroke-width="5" stroke-linecap="round"/>
      <!-- Aro y cristal -->
      <circle cx="72" cy="72" r="56" fill="${C.hielo}" fill-opacity="0.52" stroke="${T}" stroke-width="10"/>
      <circle cx="72" cy="72" r="48" fill="none" stroke="${C.azul}" stroke-width="6"/>
      <path d="M44 52 Q56 34 82 36" fill="none" stroke="${C.blanco}" stroke-width="8" stroke-linecap="round"/>
    </svg>`,
    176,
    176,
    { sombra: 6 }
  );
}

function crearGloboAgencia(padre) {
  return objeto(
    padre,
    `<svg width="318" height="128" viewBox="0 0 318 128" style="display:block;overflow:visible;font-family:${FUENTE}">
      <path d="M24 10 H294 A16 16 0 0 1 310 26 V80 A16 16 0 0 1 294 96 H176 L156 120 L144 96 H24 A16 16 0 0 1 8 80 V26 A16 16 0 0 1 24 10 Z"
        fill="${C.azul}" stroke="${T}" stroke-width="6.5" stroke-linejoin="round"/>
      <text x="159" y="62" text-anchor="middle" font-weight="900" font-size="28" fill="${C.blanco}">¿TIENE SEGURO?</text>
    </svg>`,
    318,
    128,
    { sombra: 7 }
  );
}

function crearDocumentoFirmado(padre) {
  const html = `<svg width="390" height="366" viewBox="0 0 390 366" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Hoja con esquina doblada -->
    <path d="M24 12 H302 L374 84 V340 A16 16 0 0 1 358 356 H24 A16 16 0 0 1 8 340 V28 A16 16 0 0 1 24 12 Z"
      fill="${C.papel}" stroke="${T}" stroke-width="7" stroke-linejoin="round"/>
    <polygon points="302,12 374,84 302,84" fill="${C.verdePapel}" stroke="${T}" stroke-width="7" stroke-linejoin="round"/>
    <!-- Encabezado verde -->
    <rect x="26" y="30" width="262" height="52" rx="12" fill="${C.verde}" stroke="${T}" stroke-width="5"/>
    <text x="157" y="65" text-anchor="middle" font-weight="900" font-size="24" fill="${C.blanco}">RESPUESTA OFICIAL</text>
    <!-- Líneas del oficio -->
    <rect x="34" y="108" width="286" height="16" rx="8" fill="${C.azulClaro}"/>
    <rect x="34" y="140" width="240" height="16" rx="8" fill="${C.azulClaro}"/>
    <rect x="34" y="172" width="268" height="16" rx="8" fill="${C.verdePapel}" stroke="${C.verde}" stroke-width="2.5"/>
    <!-- Zona de firma -->
    <line x1="34" y1="256" x2="226" y2="256" stroke="${T}" stroke-width="4" stroke-linecap="round"/>
    <text x="34" y="284" font-weight="900" font-size="22" fill="${C.azul}">FIRMA AGENCIA</text>
    <path class="firma" d="M44 246 C62 210 78 214 82 242 C88 220 112 214 118 242 C132 222 150 226 164 240 C180 232 198 226 218 238"
      fill="none" stroke="${C.azul}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"
      stroke-dasharray="280" stroke-dashoffset="280"/>
    <!-- Medallón de validación -->
    <circle cx="314" cy="238" r="36" fill="${C.oroRealce}" stroke="${T}" stroke-width="5.5"/>
    <path d="M298 238 L309 249 L330 225" fill="none" stroke="${C.verde}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
  const obj = objeto(padre, html, 390, 366, { sombra: 8 });
  const elFirma = obj.el.querySelector('.firma');
  obj.firmar = (q) => {
    if (elFirma) elFirma.setAttribute('stroke-dashoffset', (280 * (1 - lim(q))).toFixed(1));
  };
  return obj;
}

function crearSelloPorEscrito(padre) {
  const html = `<div style="width:326px;height:86px;box-sizing:border-box;background:${C.papel};border:7px solid ${C.verde};border-radius:18px;padding:6px 14px;display:flex;align-items:center;justify-content:center;gap:16px;font-family:${FUENTE}">
    <div style="width:46px;height:46px;border-radius:50%;background:${C.verde};border:4px solid ${T};display:flex;align-items:center;justify-content:center;flex-shrink:0">${SVG_CHECK(C.blanco, 26)}</div>
    <div style="font-weight:900;font-size:30px;color:${C.verde};letter-spacing:.02em;white-space:nowrap">POR ESCRITO</div>
  </div>`;
  return objeto(padre, html, 326, 86, { sombra: 7 });
}

export const beat17 = armarBeat(17, {
  camara(t, { palabra, duracion }) {
    const tSistema = palabra('sistema', 0, 3.54);
    const tPregunta = palabra('pregunta', 0, 4.96);
    const tGuarda = palabra('guarda', 0, 7.12);
    if (t < tPregunta - 0.04) {
      return {
        closeup: { tIni: tSistema - 0.18, tFin: tPregunta - 0.08, orig: [360, 565], zoom: 1.14, vuelta: true },
      };
    }
    return {
      closeup: { tIni: tGuarda - 0.10, tFin: duracion - 0.40, orig: [415, 580], zoom: 1.18, vuelta: true },
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 178, acento: C.verde });
    const panelAgencia = objeto(
      capas.medio,
      `<svg width="320" height="340" viewBox="0 0 320 340" style="display:block;overflow:visible">
        <rect x="8" y="8" width="304" height="324" rx="28" fill="${C.verdePapel}" fill-opacity="0.78" stroke="${C.verde}" stroke-width="6" stroke-dasharray="16 10"/>
      </svg>`,
      320,
      340,
      { sombra: 0 }
    );
    const lista = crearListaProteccion(capas.heroe, {
      titulo: 'SISTEMA CUBIERTO',
      filas: ['BANCO ACTIVO', 'SEGURO OFICIAL', 'COBERTURA'],
    });
    const agencia = crearMiniBanco(capas.heroe, { letrero: 'AGENCIA', colorTecho: C.verde });
    const doc = crearDocumentoFirmado(capas.heroe);
    const lupa = crearLupa(capas.frente);
    const globo = crearGloboAgencia(capas.frente);
    const sello = crearSelloPorEscrito(capas.frente);
    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 7 });
    const anilloEsc = crearAnillo(capas.frente, { color: C.verde, grosor: 8 });
    return {
      decor, panelAgencia, lista, agencia, doc, lupa, globo, sello, anillo, anilloEsc,
    };
  },
  render(o, t, { palabra, tBomba }) {
    const tVerifica = palabra('verifica', 0, 1.20);
    const tBanco = palabra('banco', 0, 2.58);
    const tCubierto = palabra('cubierto', 0, 3.78);
    const tSeguro = palabra('seguro', 0, 4.62);
    const tPregunta = palabra('pregunta', 0, 4.96);
    const tAgencia = palabra('agencia', 0, 6.48);
    const tGuarda = palabra('guarda', 0, 7.12);
    const tRespuesta = palabra('respuesta', 0, 7.54);
    const tEscrito = palabra('escrito', 0, 8.18);
    o.decor.actualizar(t);

    const qEnt = tramo(t, 0.10, 0.62, ease.out);
    const qLupa = tramo(t, tVerifica - 0.16, tVerifica + 0.30, ease.back);
    const qFaseB = tramo(t, tPregunta - 0.16, tPregunta + 0.30, ease.inOut);
    const qFaseC = tramo(t, tGuarda - 0.16, tGuarda + 0.28, ease.inOut);
    const qFirma = tramo(t, tRespuesta - 0.10, tEscrito + 0.10, ease.out);
    const qSello = tramo(t, tEscrito - 0.18, tEscrito + 0.22, ease.back);

    // Lista SISTEMA CUBIERTO: centro -> se aparta a la izquierda en Fase B y Fase C
    const listX = mezcla(mezcla(360, 168, qFaseB), 152, qFaseC);
    const listY = mezcla(558, 522, qFaseB) + Math.sin(t * 2.3) * 4;
    const listS = mezcla(mezcla(0.88, 0.45, qFaseB), 0.38, qFaseC) * qEnt;
    o.lista.poner({
      x: listX,
      y: listY,
      s: listS,
      r: mezcla(-1, -3, qFaseB),
      op: qEnt * mezcla(1, 0.72, qFaseC),
    });
    o.lista.marcar(0, tramo(t, tBanco - 0.15, tBanco + 0.18, ease.out));
    o.lista.marcar(1, tramo(t, tCubierto - 0.15, tCubierto + 0.18, ease.out));
    o.lista.marcar(2, tramo(t, tSeguro - 0.25, tSeguro + 0.12, ease.out));

    // Lupa grande recorriendo las 3 filas de la lista en "verifica"
    const qScan = tramo(t, tVerifica, tSeguro + 0.10, ease.inOut);
    const lupaX = mezcla(235, 445, (Math.sin(qScan * Math.PI * 2.5) + 1) * 0.5);
    const lupaY = mezcla(518, 668, qScan);
    o.lupa.poner({
      x: lupaX,
      y: lupaY,
      s: 0.94 * qLupa * (1 - qFaseB),
      r: -10 + Math.sin(t * 4) * 6,
      op: qLupa * (1 - qFaseB),
    });

    // Fase B: mini-agencia + globo de diálogo en "pregunta en la agencia"
    const visAg = qFaseB * (1 - qFaseC);
    const pulsoAg = 1 + 0.06 * tramo(t, tAgencia - 0.15, tAgencia + 0.20, ease.out) * (1 - qFaseC);
    const agX = mezcla(580, 476, qFaseB) + qFaseC * 120;
    o.panelAgencia.poner({ x: agX, y: 562, s: 0.96 * visAg, op: visAg * 0.85 });
    o.agencia.poner({
      x: agX,
      y: 626 + Math.sin(t * 2.6) * 4,
      s: 0.84 * visAg * pulsoAg,
      r: 1.5,
      op: visAg,
    });
    o.globo.poner({
      x: agX - 10,
      y: 444 + Math.sin(t * 3.8) * 5,
      s: 0.94 * visAg * pulsoAg,
      r: -2 + Math.sin(t * 3) * 2,
      op: visAg,
    });

    // Fase C: documento grande firmado + sello verde POR ESCRITO
    o.doc.poner({
      x: mezcla(580, 418, qFaseC),
      y: 576 + Math.sin(t * 2.2) * 3,
      s: 0.98 * qFaseC,
      r: -1.5,
      op: qFaseC,
    });
    o.doc.firmar(qFirma);

    o.sello.poner({
      x: 418,
      y: mezcla(768, 706, qSello),
      s: mezcla(1.26, 0.96, qSello) * qSello,
      r: -4,
      op: qSello,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 555, r0: 54, r1: 225, dur: 0.36, col: C.verde });
    o.anilloEsc.poner(t, tEscrito, { x: 418, y: 706, r0: 44, r1: 205, dur: 0.36, col: C.verde });
  },
});
