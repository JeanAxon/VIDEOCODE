// Componentes SVG articulados propios de `transferencia_equivocada_v2`.
// Cero emojis Unicode, textos >= 20 px, trazos firmes #1A1A1A, animables como función pura de t.
import { objeto, lim, FUENTE, FUENTE_MONO } from '@libreria/papel2d/index.js';

export const PAL = {
  papel: '#FDF6E8',
  tinta: '#1A1A1A',
  oro: '#E8A92C',
  oroRealce: '#F6C95A',
  azul: '#1D4E89',
  azulClaro: '#D6E4F5',
  rojo: '#C43B2E',
  verde: '#2E8B57',
  menta: '#BCECD1',
  hielo: '#BFE3F2',
  violeta: '#6B4E9B',
  ambar: '#E07B2E',
  acero: '#334155',
  gris: '#64748B',
  blanco: '#FFFFFF',
  fbAzul: '#1877F2',
  fbAzulClaro: '#E7F3FF',
  fbRojo: '#E41E3F',
};

export function dibujarCelularApp(
  padre,
  { titulo = 'APP BANCO', linea1 = 'ENVIAR $500', linea2 = 'CTA ****492', boton = 'ENVIAR', colorBoton = PAL.verde } = {}
) {
  const tr = PAL.tinta;
  const html = `<svg viewBox="0 0 320 430" width="320" height="430" style="display:block;overflow:visible">
    <rect x="18" y="12" width="284" height="406" rx="34" fill="${tr}" stroke="${tr}" stroke-width="6"/>
    <rect x="34" y="32" width="252" height="366" rx="22" fill="${PAL.papel}"/>
    <rect x="116" y="42" width="88" height="10" rx="5" fill="${tr}"/>
    <rect x="52" y="68" width="216" height="44" rx="10" fill="${PAL.azulClaro}" stroke="${tr}" stroke-width="4"/>
    <text x="160" y="98" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="${tr}">${titulo}</text>
    <text x="160" y="172" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="28" fill="${tr}">${linea1}</text>
    <text x="160" y="220" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="800" font-size="22" fill="${PAL.acero}">${linea2}</text>
    <g class="cel-btn">
      <rect x="58" y="276" width="204" height="72" rx="18" fill="${colorBoton}" stroke="${tr}" stroke-width="5"/>
      <text x="160" y="322" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="28" fill="${PAL.blanco}">${boton}</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 320, 430, { sombra: 9, colorSombra: tr });
  const btn = obj.el.querySelector('.cel-btn');
  return {
    obj,
    actualizar({ x = 360, y = 580, s = 1, r = 0, op = 1, escalaBoton = 1 } = {}) {
      obj.poner({ x, y, s, r, op });
      if (btn) btn.setAttribute('transform', `translate(160 312) scale(${escalaBoton.toFixed(3)}) translate(-160 -312)`);
    },
  };
}

export function dibujarBuzonMetalico(
  padre,
  { colorCuerpo = PAL.acero, colorPuerta = '#475569', etiqueta = 'OTRA CTA', fantasma = false } = {}
) {
  const tr = PAL.tinta;
  const dash = fantasma ? 'stroke-dasharray="12 9"' : '';
  const opFill = fantasma ? '0.28' : '1';
  const html = `<svg viewBox="0 0 320 340" width="320" height="340" style="display:block;overflow:visible">
    <rect x="136" y="255" width="48" height="80" rx="8" fill="${PAL.gris}" fill-opacity="${opFill}" stroke="${tr}" stroke-width="5" ${dash}/>
    <path d="M46 130 C46 58, 274 58, 274 130 L274 260 C274 270, 266 278, 256 278 L64 278 C54 278, 46 270, 46 260 Z"
          fill="${colorCuerpo}" fill-opacity="${opFill}" stroke="${tr}" stroke-width="6" ${dash}/>
    <g class="buzon-puerta">
      <rect x="68" y="138" width="184" height="118" rx="14" fill="${colorPuerta}" fill-opacity="${opFill}" stroke="${tr}" stroke-width="5" ${dash}/>
      <rect x="92" y="156" width="136" height="18" rx="9" fill="${tr}"/>
      <rect x="92" y="192" width="136" height="40" rx="8" fill="${PAL.papel}" stroke="${tr}" stroke-width="4"/>
      <text x="160" y="219" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="800" font-size="22" fill="${tr}">${etiqueta}</text>
    </g>
    <g class="buzon-bandera">
      <rect x="274" y="148" width="14" height="72" rx="6" fill="${PAL.rojo}" stroke="${tr}" stroke-width="4"/>
      <rect x="274" y="136" width="36" height="24" rx="5" fill="${PAL.rojo}" stroke="${tr}" stroke-width="4"/>
    </g>
    <g class="buzon-cerrojos" opacity="0">
      <rect x="52" y="168" width="216" height="16" rx="6" fill="${PAL.rojo}" stroke="${tr}" stroke-width="4"/>
      <rect x="52" y="216" width="216" height="16" rx="6" fill="${PAL.rojo}" stroke="${tr}" stroke-width="4"/>
    </g>
    <g class="buzon-candado" opacity="0">
      <path d="M138 228 L138 206 C138 190, 182 190, 182 206 L182 228" fill="none" stroke="${PAL.oro}" stroke-width="10" stroke-linecap="round"/>
      <path d="M138 228 L138 206 C138 190, 182 190, 182 206 L182 228" fill="none" stroke="${tr}" stroke-width="3.5" stroke-linecap="round"/>
      <rect x="122" y="224" width="76" height="62" rx="12" fill="${PAL.oroRealce}" stroke="${tr}" stroke-width="5"/>
      <circle cx="160" cy="250" r="8" fill="${tr}"/>
      <rect x="156" y="254" width="8" height="18" rx="3" fill="${tr}"/>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 320, 340, { sombra: fantasma ? 0 : 9, colorSombra: tr });
  const elCerrojos = obj.el.querySelector('.buzon-cerrojos');
  const elCandado = obj.el.querySelector('.buzon-candado');
  const elBandera = obj.el.querySelector('.buzon-bandera');
  return {
    obj,
    actualizar({ x = 360, y = 580, s = 1, r = 0, op = 1, cerrojos = 0, candado = 0, bandera = 0 } = {}) {
      obj.poner({ x, y, s, r, op });
      if (elCerrojos) elCerrojos.setAttribute('opacity', String(lim(cerrojos, 0, 1)));
      if (elCandado) elCandado.setAttribute('opacity', String(lim(candado, 0, 1)));
      if (elBandera) elBandera.setAttribute('transform', `rotate(${(-bandera * 65).toFixed(1)} 281 214)`);
    },
  };
}

export function dibujarSobreEfectivo(padre, { monto = '$500', colorSobre = PAL.papel, colorSello = PAL.rojo } = {}) {
  const tr = PAL.tinta;
  const html = `<svg viewBox="0 0 240 180" width="240" height="180" style="display:block;overflow:visible">
    <g class="sobre-billete">
      <rect x="44" y="18" width="152" height="84" rx="10" fill="${PAL.verde}" stroke="${tr}" stroke-width="5"/>
      <rect x="56" y="28" width="128" height="64" rx="6" fill="none" stroke="${PAL.menta}" stroke-width="3" stroke-dasharray="8 6"/>
      <text x="120" y="70" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="800" font-size="34" fill="${PAL.blanco}">${monto}</text>
    </g>
    <rect x="20" y="56" width="200" height="110" rx="14" fill="${colorSobre}" stroke="${tr}" stroke-width="6"/>
    <path d="M24 62 L120 122 L216 62" fill="none" stroke="${tr}" stroke-width="5.5" stroke-linejoin="round"/>
    <circle cx="120" cy="118" r="18" fill="${colorSello}" stroke="${tr}" stroke-width="4"/>
  </svg>`;
  const obj = objeto(padre, html, 240, 180, { sombra: 8, colorSombra: tr });
  const elBillete = obj.el.querySelector('.sobre-billete');
  return {
    obj,
    actualizar({ x = 360, y = 560, s = 1, r = 0, op = 1, billeteSal = 0 } = {}) {
      obj.poner({ x, y, s, r, op });
      if (elBillete) elBillete.setAttribute('transform', `translate(0, ${(-billeteSal * 26).toFixed(1)})`);
    },
  };
}

export function dibujarLlaveDorada(padre, { color = PAL.oroRealce } = {}) {
  const tr = PAL.tinta;
  const html = `<svg viewBox="0 0 220 110" width="220" height="110" style="display:block;overflow:visible">
    <circle cx="52" cy="55" r="34" fill="${color}" stroke="${tr}" stroke-width="6"/>
    <circle cx="52" cy="55" r="13" fill="${PAL.papel}" stroke="${tr}" stroke-width="5"/>
    <rect x="82" y="44" width="118" height="22" rx="8" fill="${color}" stroke="${tr}" stroke-width="6"/>
    <rect x="148" y="62" width="16" height="28" rx="4" fill="${color}" stroke="${tr}" stroke-width="5"/>
    <rect x="176" y="62" width="16" height="36" rx="4" fill="${color}" stroke="${tr}" stroke-width="5"/>
  </svg>`;
  return objeto(padre, html, 220, 110, { sombra: 7, colorSombra: tr });
}

export function dibujarComprobante(
  padre,
  { folio = 'FOLIO #8492', monto = '$500.00', hora = '10:42 AM', colorAcento = PAL.azul } = {}
) {
  const tr = PAL.tinta;
  const html = `<svg viewBox="0 0 280 340" width="280" height="340" style="display:block;overflow:visible">
    <path d="M24 20 L256 20 L256 308 L236 324 L216 308 L196 324 L176 308 L156 324 L136 308 L116 324 L96 308 L76 324 L56 308 L36 324 L24 308 Z"
          fill="${PAL.papel}" stroke="${tr}" stroke-width="6" stroke-linejoin="round"/>
    <rect x="44" y="42" width="192" height="44" rx="8" fill="${colorAcento}" stroke="${tr}" stroke-width="4"/>
    <text x="140" y="72" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="${PAL.blanco}">COMPROBANTE</text>
    <text x="140" y="138" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="800" font-size="24" fill="${tr}">${folio}</text>
    <line x1="48" y1="162" x2="232" y2="162" stroke="${tr}" stroke-width="3" stroke-dasharray="8 6"/>
    <text x="140" y="218" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="40" fill="${PAL.verde}">${monto}</text>
    <text x="140" y="266" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="800" font-size="22" fill="${PAL.acero}">${hora}</text>
  </svg>`;
  return objeto(padre, html, 280, 340, { sombra: 8, colorSombra: tr });
}

export function dibujarSelloImpacto(padre, { texto = 'SELLADO', color = PAL.rojo, ancho = 360 } = {}) {
  const tr = PAL.tinta;
  const html = `<svg viewBox="0 0 ${ancho} 112" width="${ancho}" height="112" style="display:block;overflow:visible">
    <rect x="8" y="8" width="${ancho - 16}" height="96" rx="18" fill="${PAL.papel}" fill-opacity="0.96" stroke="${color}" stroke-width="8"/>
    <rect x="18" y="18" width="${ancho - 36}" height="76" rx="12" fill="none" stroke="${color}" stroke-width="3.5" stroke-dasharray="10 6"/>
    <text x="${ancho / 2}" y="70" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="38" fill="${color}">${texto}</text>
  </svg>`;
  return objeto(padre, html, ancho, 112, { sombra: 7, colorSombra: tr });
}

export function dibujarMedallonPaso(padre, { numero = '1', etiqueta = 'PASO', color = PAL.azul } = {}) {
  const tr = PAL.tinta;
  const html = `<svg viewBox="0 0 180 180" width="180" height="180" style="display:block;overflow:visible">
    <circle cx="90" cy="90" r="76" fill="${color}" stroke="${tr}" stroke-width="7"/>
    <circle cx="90" cy="90" r="60" fill="${PAL.papel}" stroke="${tr}" stroke-width="4"/>
    <text x="90" y="102" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="68" fill="${color}">${numero}</text>
    <rect x="30" y="126" width="120" height="36" rx="10" fill="${PAL.oroRealce}" stroke="${tr}" stroke-width="4"/>
    <text x="90" y="151" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="20" fill="${tr}">${etiqueta}</text>
  </svg>`;
  return objeto(padre, html, 180, 180, { sombra: 8, colorSombra: tr });
}

export function dibujarEscudo(padre, { texto = '10 SEG', color = PAL.verde } = {}) {
  const tr = PAL.tinta;
  const html = `<svg viewBox="0 0 260 300" width="260" height="300" style="display:block;overflow:visible">
    <path d="M130 18 L236 58 L224 174 C216 232, 172 268, 130 286 C88 268, 44 232, 36 174 L24 58 Z"
          fill="${color}" stroke="${tr}" stroke-width="7" stroke-linejoin="round"/>
    <path d="M130 40 L212 72 L202 168 C196 212, 162 242, 130 258 C98 242, 64 212, 58 168 L48 72 Z"
          fill="${PAL.menta}" stroke="${tr}" stroke-width="4"/>
    <path d="M84 148 L116 182 L180 110" fill="none" stroke="${color}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="58" y="198" width="144" height="40" rx="10" fill="${tr}"/>
    <text x="130" y="226" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="800" font-size="22" fill="${PAL.oroRealce}">${texto}</text>
  </svg>`;
  return objeto(padre, html, 260, 300, { sombra: 9, colorSombra: tr });
}

export function dibujarBalanza(padre, { color = PAL.oro } = {}) {
  const tr = PAL.tinta;
  const html = `<svg viewBox="0 0 320 280" width="320" height="280" style="display:block;overflow:visible">
    <rect x="148" y="48" width="24" height="190" rx="8" fill="${color}" stroke="${tr}" stroke-width="5"/>
    <rect x="86" y="232" width="148" height="28" rx="10" fill="${PAL.acero}" stroke="${tr}" stroke-width="5"/>
    <g class="balanza-brazo">
      <rect x="44" y="64" width="232" height="16" rx="8" fill="${color}" stroke="${tr}" stroke-width="5"/>
      <circle cx="160" cy="72" r="14" fill="${PAL.oroRealce}" stroke="${tr}" stroke-width="5"/>
      <line x1="66" y1="80" x2="66" y2="156" stroke="${tr}" stroke-width="4"/>
      <path d="M26 156 L106 156 C100 184, 32 184, 26 156 Z" fill="${PAL.oroRealce}" stroke="${tr}" stroke-width="5"/>
      <line x1="254" y1="80" x2="254" y2="156" stroke="${tr}" stroke-width="4"/>
      <path d="M214 156 L294 156 C288 184, 220 184, 214 156 Z" fill="${PAL.azul}" stroke="${tr}" stroke-width="5"/>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 320, 280, { sombra: 8, colorSombra: tr });
  const brazo = obj.el.querySelector('.balanza-brazo');
  return {
    obj,
    actualizar({ x = 360, y = 580, s = 1, r = 0, op = 1, angulo = 0 } = {}) {
      obj.poner({ x, y, s, r, op });
      if (brazo) brazo.setAttribute('transform', `rotate(${angulo.toFixed(2)} 160 72)`);
    },
  };
}

export function dibujarEscanerQR(padre, { colorMarco = PAL.verde } = {}) {
  const tr = PAL.tinta;
  const html = `<svg viewBox="0 0 280 280" width="280" height="280" style="display:block;overflow:visible">
    <rect x="26" y="26" width="228" height="228" rx="22" fill="${PAL.papel}" stroke="${tr}" stroke-width="6"/>
    <path d="M16 74 L16 16 L74 16 M206 16 L264 16 L264 74 M16 206 L16 264 L74 264 M206 264 L264 264 L264 206"
          fill="none" stroke="${colorMarco}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="54" y="54" width="52" height="52" rx="6" fill="none" stroke="${tr}" stroke-width="9"/>
    <rect x="70" y="70" width="20" height="20" fill="${tr}"/>
    <rect x="174" y="54" width="52" height="52" rx="6" fill="none" stroke="${tr}" stroke-width="9"/>
    <rect x="190" y="70" width="20" height="20" fill="${tr}"/>
    <rect x="54" y="174" width="52" height="52" rx="6" fill="none" stroke="${tr}" stroke-width="9"/>
    <rect x="70" y="190" width="20" height="20" fill="${tr}"/>
    <rect x="128" y="128" width="24" height="24" rx="4" fill="${tr}"/>
    <rect x="166" y="140" width="22" height="22" rx="4" fill="${tr}"/>
    <rect x="196" y="176" width="26" height="26" rx="4" fill="${tr}"/>
    <rect x="136" y="180" width="24" height="40" rx="4" fill="${tr}"/>
    <line class="qr-laser" x1="36" y1="60" x2="244" y2="60" stroke="${PAL.verde}" stroke-width="7" stroke-linecap="round"/>
  </svg>`;
  const obj = objeto(padre, html, 280, 280, { sombra: 9, colorSombra: tr });
  const laser = obj.el.querySelector('.qr-laser');
  return {
    obj,
    actualizar({ x = 360, y = 580, s = 1, r = 0, op = 1, faseLaser = 0 } = {}) {
      obj.poner({ x, y, s, r, op });
      if (laser) {
        const yL = 50 + (0.5 + 0.5 * Math.sin(faseLaser)) * 180;
        laser.setAttribute('y1', yL.toFixed(1));
        laser.setAttribute('y2', yL.toFixed(1));
      }
    },
  };
}

export function dibujarCronometro(padre, { texto = '24:00', color = PAL.rojo } = {}) {
  const tr = PAL.tinta;
  const html = `<svg viewBox="0 0 240 260" width="240" height="260" style="display:block;overflow:visible">
    <rect x="96" y="12" width="48" height="22" rx="8" fill="${color}" stroke="${tr}" stroke-width="5"/>
    <circle cx="120" cy="144" r="96" fill="${PAL.papel}" stroke="${tr}" stroke-width="7"/>
    <circle cx="120" cy="144" r="78" fill="none" stroke="${color}" stroke-width="5" stroke-dasharray="10 10"/>
    <g class="crono-aguja">
      <line x1="120" y1="144" x2="120" y2="78" stroke="${color}" stroke-width="8" stroke-linecap="round"/>
    </g>
    <circle cx="120" cy="144" r="10" fill="${tr}"/>
    <rect x="54" y="168" width="132" height="40" rx="10" fill="${tr}"/>
    <text x="120" y="196" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="800" font-size="22" fill="${PAL.oroRealce}">${texto}</text>
  </svg>`;
  const obj = objeto(padre, html, 240, 260, { sombra: 8, colorSombra: tr });
  const aguja = obj.el.querySelector('.crono-aguja');
  return {
    obj,
    actualizar({ x = 360, y = 580, s = 1, r = 0, op = 1, anguloAguja = 0 } = {}) {
      obj.poner({ x, y, s, r, op });
      if (aguja) aguja.setAttribute('transform', `rotate(${anguloAguja.toFixed(1)} 120 144)`);
    },
  };
}

export function dibujarBurbujaSocial(padre, { tipo = 'like', tam = 46 } = {}) {
  const esLike = tipo === 'like';
  const col = esLike ? PAL.fbAzul : PAL.fbRojo;
  const icono = esLike
    ? `<path d="M18 28 V19 H22 L25 12 C25.5 10.6 27.5 10.8 27.6 12.6 L27 17 H32.2 C33.8 17 34.8 18.4 34.4 20 L33 27 C32.6 28.4 31.4 29 30 29 H21 C19.4 29 18 28.6 18 28 Z M13 19 H16.8 V29 H13 Z" fill="${PAL.blanco}"/>`
    : `<path d="M23 32 C23 32 13 25.4 13 18.4 C13 14.8 15.8 12.5 19 12.5 C21 12.5 22.3 13.6 23 15 C23.7 13.6 25 12.5 27 12.5 C30.2 12.5 33 14.8 33 18.4 C33 25.4 23 32 23 32 Z" fill="${PAL.blanco}"/>`;
  const html = `<svg width="${tam}" height="${tam}" viewBox="0 0 46 46" style="display:block;overflow:visible">
    <circle cx="23" cy="23" r="20" fill="${PAL.blanco}" stroke="${PAL.tinta}" stroke-width="3.6"/>
    <circle cx="23" cy="23" r="15.5" fill="${col}"/>
    ${icono}
  </svg>`;
  return objeto(padre, html, tam, tam, { sombra: 3 });
}

export function dibujarTarjetaPais(padre, { codigo = 'MX', titulo = 'MÉXICO', subtitulo = 'CONDUSEF', color = PAL.verde } = {}) {
  const tr = PAL.tinta;
  const insignia =
    codigo === 'MX'
      ? `<rect x="20" y="24" width="18" height="44" fill="#16A34A"/><rect x="38" y="24" width="18" height="44" fill="#FFFFFF"/><rect x="56" y="24" width="18" height="44" fill="#C43B2E"/>`
      : codigo === 'US'
        ? `<rect x="20" y="24" width="54" height="44" fill="#1D4E89"/><rect x="20" y="36" width="54" height="8" fill="#C43B2E"/><rect x="20" y="52" width="54" height="8" fill="#C43B2E"/><rect x="20" y="24" width="24" height="22" fill="#102A4C"/>`
        : `<circle cx="47" cy="46" r="21" fill="${PAL.oroRealce}"/><path d="M36 46 L45 55 L58 37" fill="none" stroke="${tr}" stroke-width="5" stroke-linecap="round"/>`;
  const html = `<svg viewBox="0 0 384 94" width="384" height="94" style="display:block;overflow:visible">
    <rect x="6" y="6" width="372" height="82" rx="18" fill="${PAL.papel}" stroke="${tr}" stroke-width="5.5"/>
    <rect x="18" y="22" width="58" height="48" rx="8" fill="none" stroke="${tr}" stroke-width="3.5"/>
    ${insignia}
    <text x="92" y="42" text-anchor="start" font-family="${FUENTE}" font-weight="900" font-size="23" fill="${color}">${titulo}</text>
    <text x="92" y="71" text-anchor="start" font-family="${FUENTE_MONO}" font-weight="800" font-size="19" fill="${tr}">${subtitulo}</text>
  </svg>`;
  return objeto(padre, html, 384, 94, { sombra: 6, colorSombra: tr });
}
