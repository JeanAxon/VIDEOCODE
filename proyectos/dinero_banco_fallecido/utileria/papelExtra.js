// Biblioteca de componentes ilustrados SVG/DOM de estudio para papel2d (v4).
// Concepto TURNO v2.1: contorno tinta 5–6 px, sombra dura 8 px, esquinas redondeadas, siluetas sin rostro.
// 100% determinista: cada componente se construye una vez y se anima con .poner(...) y setters puros.
import { C, FUENTE, FUENTE_MONO, objeto, urlLogo } from './papel2d.js';
import { lim, mezcla, hash01 } from './fx2d.js';

/** Silueta de persona en papel recortado SIN rostro (respetuosa y cálida, §8.2). */
export function crearSilueta(padre, { color = C.naranja, tam = 1 } = {}) {
  const html = `<svg width="136" height="240" viewBox="0 0 136 240" style="display:block;overflow:visible">
    <path d="M18 232 V146 Q18 96 68 96 Q118 96 118 146 V232 Q118 236 112 236 H24 Q18 236 18 232 Z" fill="${color}" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
    <circle cx="68" cy="52" r="36" fill="${color}" stroke="${C.tinta}" stroke-width="6"/>
    <path d="M36 138 Q68 152 100 138" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="6" stroke-linecap="round"/>
  </svg>`;
  const obj = objeto(padre, html, 136, 240, { sombra: 6 });
  obj.tam = tam;
  return obj;
}

/** Dispensador de turnos del banco ("TU TURNO") — Beat 01. */
export function crearDispensadorTurnos(padre) {
  const html = `<svg width="310" height="320" viewBox="0 0 310 320" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="18" y="14" width="274" height="292" rx="34" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="7"/>
    <rect x="40" y="36" width="230" height="92" rx="18" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="6"/>
    <text x="155" y="76" text-anchor="middle" font-size="24" font-weight="900" letter-spacing="2" fill="${C.tinta}">TOMA</text>
    <text x="155" y="114" text-anchor="middle" font-size="38" font-weight="900" fill="${C.rojo}">TU TURNO</text>
    <circle cx="244" cy="166" r="14" fill="${C.verde}" stroke="${C.tinta}" stroke-width="5"/>
    <rect x="44" y="156" width="166" height="20" rx="10" fill="rgba(255,255,255,0.35)"/>
    <rect x="38" y="212" width="234" height="44" rx="14" fill="${C.tinta}"/>
    <rect x="56" y="226" width="198" height="16" rx="8" fill="#2E2A42"/>
  </svg>`;
  return objeto(padre, html, 310, 320);
}

/** Fachada del banco con columnas, rótulo BANCO, brazos opcionales y gota de sudor opcional (Beats 02, 12, 13). */
export function crearBancoFachada(padre, { conManos = false, conSudor = false } = {}) {
  const manosSvg = conManos
    ? `<g class="mano-izq" style="transform-origin:42px 240px">
         <path d="M42 240 Q-16 196 -8 118" fill="none" stroke="${C.tinta}" stroke-width="18" stroke-linecap="round"/>
         <path d="M42 240 Q-16 196 -8 118" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round"/>
         <circle cx="-8" cy="108" r="24" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="6"/>
       </g>
       <g class="mano-der" style="transform-origin:378px 240px">
         <path d="M378 240 Q436 196 428 118" fill="none" stroke="${C.tinta}" stroke-width="18" stroke-linecap="round"/>
         <path d="M378 240 Q436 196 428 118" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round"/>
         <circle cx="428" cy="108" r="24" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="6"/>
       </g>`
    : '';
  const sudorSvg = conSudor
    ? `<g class="gota-sudor" opacity="0">
         <path d="M372 78 C372 78 396 112 396 128 A24 24 0 1 1 348 128 C348 112 372 78 372 78 Z" fill="#66CFFF" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
         <circle cx="364" cy="124" r="5" fill="#FFFFFF"/>
       </g>`
    : '';
  const html = `<svg width="420" height="390" viewBox="0 0 420 390" style="display:block;overflow:visible;font-family:${FUENTE}">
    ${manosSvg}
    <polygon points="210,16 396,110 24,110" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="7" stroke-linejoin="round"/>
    <rect x="116" y="64" width="188" height="36" rx="10" fill="${C.tinta}"/>
    <text x="210" y="91" text-anchor="middle" font-size="26" font-weight="900" letter-spacing="3" fill="#FFFFFF">BANCO</text>
    <rect x="34" y="110" width="352" height="24" rx="6" fill="#E8ECF4" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="52" y="134" width="316" height="196" fill="#F8FAFC" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="70" y="142" width="40" height="180" rx="8" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="140" y="142" width="40" height="180" rx="8" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="240" y="142" width="40" height="180" rx="8" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="310" y="142" width="40" height="180" rx="8" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="186" y="218" width="48" height="112" rx="10" fill="${C.tinta}"/>
    <rect x="20" y="330" width="380" height="24" rx="8" fill="#E8ECF4" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="8" y="354" width="404" height="26" rx="8" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="6"/>
    ${sudorSvg}
  </svg>`;
  const obj = objeto(padre, html, 420, 390);
  const mI = obj.el.querySelector('.mano-izq');
  const mD = obj.el.querySelector('.mano-der');
  const gota = obj.el.querySelector('.gota-sudor');
  obj.manosArriba = (q) => {
    const a = mezcla(38, -14, lim(q));
    if (mI) mI.style.transform = `rotate(${a.toFixed(2)}deg)`;
    if (mD) mD.style.transform = `rotate(${(-a).toFixed(2)}deg)`;
  };
  obj.ponerSudor = (op, dy = 0, sc = 1) => {
    if (!gota) return;
    gota.setAttribute('opacity', String(lim(op)));
    gota.setAttribute('transform', `translate(0 ${dy.toFixed(1)}) scale(${sc.toFixed(3)})`);
  };
  return obj;
}

/** Sombra misteriosa de la bóveda violeta con "?" (Beat 02). */
export function crearSombraBoveda(padre) {
  const html = `<svg width="420" height="460" viewBox="0 0 420 460" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="14" y="20" width="392" height="420" rx="40" fill="${C.violeta}" stroke="${C.tinta}" stroke-width="8"/>
    <circle cx="210" cy="230" r="126" fill="#4620D6" stroke="${C.tinta}" stroke-width="7"/>
    <text x="210" y="278" text-anchor="middle" font-size="168" font-weight="900" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="8" paint-order="stroke fill">?</text>
  </svg>`;
  return objeto(padre, html, 420, 460);
}

/** Retrato enmarcado respetuoso de Don Carlos con moño negro de duelo (Beats 03, 04). */
export function crearRetratoCarlos(padre) {
  const html = `<svg width="200" height="236" viewBox="0 0 200 236" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="8" y="8" width="184" height="220" rx="22" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="7"/>
    <rect x="24" y="24" width="152" height="150" rx="14" fill="#FFF3E0" stroke="${C.tinta}" stroke-width="5"/>
    <path d="M46 172 V142 Q46 110 100 110 Q154 110 154 142 V172 Z" fill="${C.pAzul}" stroke="${C.tinta}" stroke-width="5"/>
    <circle cx="100" cy="74" r="30" fill="#F2C6A0" stroke="${C.tinta}" stroke-width="5"/>
    <path d="M72 68 Q100 42 128 68" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round"/>
    <text x="100" y="208" text-anchor="middle" font-size="22" font-weight="900" fill="${C.tinta}">DON CARLOS</text>
    <!-- Moño negro de duelo en la esquina superior derecha -->
    <path d="M144 10 L190 56 L190 30 L170 10 Z" fill="${C.tinta}"/>
  </svg>`;
  return objeto(padre, html, 200, 236, { sombra: 7 });
}

/** Cajero automático de papel con pantalla animable, ranura y teclado (Beats 04, 06). */
export function crearCajero(padre) {
  const html = `<div style="width:430px;height:490px;box-sizing:border-box;background:#ECEFF6;border:7px solid ${C.tinta};border-radius:32px;position:relative;padding:24px;font-family:${FUENTE}">
    <div style="height:40px;background:${C.pAzul};border:5px solid ${C.tinta};border-radius:14px;display:flex;align-items:center;justify-content:center;color:${C.pAmarillo};font-weight:900;font-size:22px;letter-spacing:.12em;margin-bottom:16px">CAJERO ATM</div>
    <div class="pantalla" style="height:176px;background:#1A2438;border:6px solid ${C.tinta};border-radius:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;overflow:hidden;color:#FFFFFF">
      <div class="pant-sub" style="font-size:18px;font-weight:800;letter-spacing:.1em;opacity:.85">INGRESE SU CLAVE</div>
      <div class="pant-txt" style="font-family:${FUENTE_MONO};font-size:48px;font-weight:800;letter-spacing:.16em;margin-top:8px">••••</div>
      <div class="glitch-r" style="position:absolute;inset:0;display:none;align-items:center;justify-content:center;font-size:56px;font-weight:900;color:#FF3B30;mix-blend-mode:screen">ERROR</div>
      <div class="glitch-c" style="position:absolute;inset:0;display:none;align-items:center;justify-content:center;font-size:56px;font-weight:900;color:#00E5FF;mix-blend-mode:screen">ERROR</div>
    </div>
    <div style="display:flex;gap:16px;margin-top:20px;align-items:center">
      <div style="flex:1;background:#FFFFFF;border:5px solid ${C.tinta};border-radius:16px;padding:12px;display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
        ${[1,2,3,4,5,6,7,8,9].map((n) => `<div style="height:30px;background:#E2E8F0;border:3px solid ${C.tinta};border-radius:6px;display:flex;align-items:center;justify-content:center;font-family:${FUENTE_MONO};font-weight:800;font-size:16px;color:${C.tinta}">${n}</div>`).join('')}
      </div>
      <div style="width:140px;display:flex;flex-direction:column;gap:14px">
        <div style="background:#FFFFFF;border:5px solid ${C.tinta};border-radius:14px;padding:10px;text-align:center">
          <div style="font-size:13px;font-weight:900;color:${C.tinta};margin-bottom:6px">TARJETA</div>
          <div style="height:14px;background:${C.tinta};border-radius:7px"></div>
        </div>
        <div style="background:#FFFFFF;border:5px solid ${C.tinta};border-radius:14px;padding:10px;text-align:center">
          <div style="font-size:13px;font-weight:900;color:${C.tinta};margin-bottom:6px">EFECTIVO</div>
          <div style="height:18px;background:${C.tinta};border-radius:7px"></div>
        </div>
      </div>
    </div>
  </div>`;
  const obj = objeto(padre, html, 430, 490);
  const pant = obj.el.querySelector('.pantalla');
  const sub = obj.el.querySelector('.pant-sub');
  const txt = obj.el.querySelector('.pant-txt');
  const gR = obj.el.querySelector('.glitch-r');
  const gC = obj.el.querySelector('.glitch-c');

  obj.ponerPantalla = ({ fondo = '#1A2438', titulo = 'INGRESE SU CLAVE', texto = '••••', glitchFrame = -1 } = {}) => {
    pant.style.background = fondo;
    sub.textContent = titulo;
    txt.textContent = texto;
    // T12 local RGB glitch (máx 8 fotogramas, 0..7)
    if (glitchFrame >= 0 && glitchFrame < 8) {
      const amp = mezcla(6, 0, glitchFrame / 7);
      const dx = (hash01(glitchFrame * 19 + 3) > 0.5 ? 1 : -1) * amp;
      gR.style.display = 'flex';
      gC.style.display = 'flex';
      gR.style.transform = `translate(${dx.toFixed(1)}px, -2px)`;
      gC.style.transform = `translate(${(-dx).toFixed(1)}px, 2px)`;
    } else {
      gR.style.display = 'none';
      gC.style.display = 'none';
    }
  };
  return obj;
}

/** Tarjeta partida en 3 porciones iguales (Beat 06 — herencia). */
export function crearTarjetaPartida(padre) {
  const html = `<svg width="560" height="320" viewBox="0 0 560 320" style="display:block;overflow:visible;font-family:${FUENTE}">
    <g class="p0">
      <rect x="6" y="10" width="174" height="300" rx="22" fill="${C.pAmarillo}" stroke="${C.tinta}" stroke-width="7"/>
      <rect x="6" y="10" width="174" height="72" rx="18" fill="${C.pAzul}" stroke="${C.tinta}" stroke-width="7"/>
      <text x="93" y="180" text-anchor="middle" font-size="48" font-weight="900" fill="${C.pAzul}">1/3</text>
    </g>
    <g class="p1">
      <rect x="193" y="10" width="174" height="300" rx="22" fill="${C.pAmarillo}" stroke="${C.tinta}" stroke-width="7"/>
      <rect x="193" y="10" width="174" height="72" rx="18" fill="${C.pAzul}" stroke="${C.tinta}" stroke-width="7"/>
      <text x="280" y="180" text-anchor="middle" font-size="48" font-weight="900" fill="${C.pAzul}">1/3</text>
    </g>
    <g class="p2">
      <rect x="380" y="10" width="174" height="300" rx="22" fill="${C.pAmarillo}" stroke="${C.tinta}" stroke-width="7"/>
      <rect x="380" y="10" width="174" height="72" rx="18" fill="${C.pAzul}" stroke="${C.tinta}" stroke-width="7"/>
      <text x="467" y="180" text-anchor="middle" font-size="48" font-weight="900" fill="${C.pAzul}">1/3</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 560, 320);
  const p0 = obj.el.querySelector('.p0');
  const p1 = obj.el.querySelector('.p1');
  const p2 = obj.el.querySelector('.p2');
  obj.separar = (q) => {
    const d = lim(q) * 34;
    p0.setAttribute('transform', `translate(${(-d).toFixed(1)} ${(d * 0.15).toFixed(1)}) rotate(${(-lim(q) * 5).toFixed(2)} 93 160)`);
    p1.setAttribute('transform', `translate(0 ${(-d * 0.25).toFixed(1)})`);
    p2.setAttribute('transform', `translate(${d.toFixed(1)} ${(d * 0.15).toFixed(1)}) rotate(${(lim(q) * 5).toFixed(2)} 467 160)`);
  };
  return obj;
}

/** Ficha de familiar (HIJO, CÓNYUGE, HERMANO) con insignia ? / ✗ (Beat 07). */
export function crearFichaFamiliar(padre, { rol = 'HIJO', color = C.naranja } = {}) {
  const html = `<svg width="196" height="254" viewBox="0 0 196 254" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="14" width="184" height="234" rx="24" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="6"/>
    <circle cx="98" cy="82" r="30" fill="${color}" stroke="${C.tinta}" stroke-width="5"/>
    <path d="M52 174 V146 Q52 116 98 116 Q144 116 144 146 V174 Z" fill="${color}" stroke="${C.tinta}" stroke-width="5"/>
    <rect x="20" y="186" width="156" height="44" rx="12" fill="${C.tinta}"/>
    <text x="98" y="216" text-anchor="middle" font-size="22" font-weight="900" fill="#FFFFFF">${rol}</text>
    <g class="badge">
      <circle cx="164" cy="30" r="26" fill="${C.violeta}" stroke="${C.tinta}" stroke-width="5" class="badge-bg"/>
      <text x="164" y="40" text-anchor="middle" font-size="30" font-weight="900" fill="#FFFFFF" class="badge-txt">?</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 196, 254, { sombra: 7 });
  const bg = obj.el.querySelector('.badge-bg');
  const txt = obj.el.querySelector('.badge-txt');
  obj.ponerInsignia = (simbolo, fondo) => {
    if (txt) txt.textContent = simbolo;
    if (bg) bg.setAttribute('fill', fondo);
  };
  return obj;
}

/** Carpeta de documentos (Beat 08). */
export function crearCarpetaDocs(padre, { etiqueta = 'TRÁMITE' } = {}) {
  const html = `<svg width="440" height="310" viewBox="0 0 440 310" style="display:block;overflow:visible;font-family:${FUENTE}">
    <path d="M24 54 H164 L194 22 H408 A20 20 0 0 1 428 42 V284 A20 20 0 0 1 408 304 H32 A20 20 0 0 1 12 284 V74 A20 20 0 0 1 24 54 Z" fill="#FFB84D" stroke="${C.tinta}" stroke-width="7" stroke-linejoin="round"/>
    <rect x="12" y="106" width="416" height="198" rx="22" fill="${C.naranja}" stroke="${C.tinta}" stroke-width="7"/>
    <rect x="82" y="168" width="276" height="62" rx="14" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="5"/>
    <text x="220" y="210" text-anchor="middle" font-size="30" font-weight="900" fill="${C.tinta}">${etiqueta}</text>
  </svg>`;
  return objeto(padre, html, 440, 310);
}

/** Hoja de documento con esquina doblada, líneas y firma animable (múltiples beats). */
export function crearDocumento(padre, { titulo = 'DOCUMENTO', sub = '', acento = C.verde, conFirmas = 0 } = {}) {
  const firmasSvg =
    conFirmas > 0
      ? Array.from({ length: conFirmas })
          .map((_, i) => {
            const y = 178 + i * 38;
            return `<line x1="36" y1="${y + 18}" x2="216" y2="${y + 18}" stroke="#CBD5E1" stroke-width="3"/>
              <path class="firma-${i}" d="M44 ${y + 12} Q76 ${y - 8} 102 ${y + 10} T158 ${y + 6} T206 ${y + 10}" fill="none" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round" stroke-dasharray="220" stroke-dashoffset="220"/>`;
          })
          .join('')
      : `<rect x="34" y="114" width="184" height="14" rx="7" fill="#CBD5E1"/>
         <rect x="34" y="144" width="154" height="14" rx="7" fill="#CBD5E1"/>
         <rect x="34" y="174" width="170" height="14" rx="7" fill="#CBD5E1"/>`;
  const html = `<svg width="260" height="316" viewBox="0 0 260 316" style="display:block;overflow:visible;font-family:${FUENTE}">
    <path d="M20 8 H194 L252 66 V296 A14 14 0 0 1 238 310 H20 A14 14 0 0 1 6 296 V22 A14 14 0 0 1 20 8 Z" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
    <polygon points="194,8 252,66 194,66" fill="#E2E8F0" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
    <rect x="24" y="30" width="156" height="44" rx="10" fill="${acento}" stroke="${C.tinta}" stroke-width="4"/>
    <text x="102" y="59" text-anchor="middle" font-size="20" font-weight="900" fill="${acento === C.violeta || acento === C.rojo ? '#FFFFFF' : C.tinta}">${titulo}</text>
    ${sub ? `<text x="34" y="100" font-size="16" font-weight="800" fill="#475569">${sub}</text>` : ''}
    ${firmasSvg}
  </svg>`;
  const obj = objeto(padre, html, 260, 316, { sombra: 7 });
  obj.ponerFirma = (idx, q) => {
    const f = obj.el.querySelector(`.firma-${idx}`);
    if (f) f.setAttribute('stroke-dashoffset', String((1 - lim(q)) * 220));
  };
  return obj;
}

/** Barra vertical de límite / saldo con línea de corte animable (Beats 08, 09, 10, 11, 20). */
export function crearBarraLimite(padre, { etiqueta = '$1.500', color = C.verde, ancho = 180, alto = 320 } = {}) {
  const html = `<svg width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="14" y="14" width="${ancho - 28}" height="${alto - 68}" rx="20" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="6"/>
    <rect class="relleno" x="22" y="${alto - 62}" width="${ancho - 44}" height="0" rx="12" fill="${color}" stroke="${C.tinta}" stroke-width="4"/>
    <line class="linea-corte" x1="2" y1="${Math.round(alto * 0.42)}" x2="${ancho - 2}" y2="${Math.round(alto * 0.42)}" stroke="${C.rojo}" stroke-width="6" stroke-dasharray="10 7"/>
    <rect x="14" y="${alto - 46}" width="${ancho - 28}" height="40" rx="12" fill="${C.tinta}"/>
    <text x="${ancho / 2}" y="${alto - 19}" text-anchor="middle" font-family="${FUENTE_MONO}" font-size="24" font-weight="800" fill="#FFFFFF">${etiqueta}</text>
  </svg>`;
  const obj = objeto(padre, html, ancho, alto, { sombra: 7 });
  const rell = obj.el.querySelector('.relleno');
  const maxH = alto - 84;
  obj.nivel = (q, col = color) => {
    const h = Math.max(0, lim(q) * maxH);
    rell.setAttribute('y', String(alto - 62 - h));
    rell.setAttribute('height', String(h));
    rell.setAttribute('fill', col);
  };
  return obj;
}

/** Chip blanco con logo real del banco (sin alterar ni recolorear, §1 regla 9). */
export function crearChipBanco(padre, { banco = 'pichincha', nombre = 'PICHINCHA', ancho = 290 } = {}) {
  const html = `<div style="width:${ancho}px;height:82px;box-sizing:border-box;background:#FFFFFF;border:6px solid ${C.tinta};border-radius:42px;display:flex;align-items:center;justify-content:center;gap:14px;padding:0 22px;position:relative;font-family:${FUENTE}">
    <img src="${urlLogo(banco)}" alt="${nombre}" style="max-height:44px;max-width:${ancho - 86}px;object-fit:contain;display:block">
    <div class="check" style="position:absolute;right:-14px;top:-14px;width:44px;height:44px;border-radius:50%;background:${C.verde};border:5px solid ${C.tinta};display:none;align-items:center;justify-content:center;font-weight:900;font-size:26px;color:${C.tinta}">✓</div>
  </div>`;
  const obj = objeto(padre, html, ancho, 82, { sombra: 6 });
  const chk = obj.el.querySelector('.check');
  obj.marcar = (si) => {
    if (chk) chk.style.display = si ? 'flex' : 'none';
  };
  return obj;
}

/** Sello circular / ovalado de goma (PROHIBIDO, HERENCIA, HEREDERO, POSESIÓN EFECTIVA, POD, etc.). */
export function crearSelloCircular(padre, { texto = 'HERENCIA', color = C.rojo, ancho = 360 } = {}) {
  const fs = texto.length > 13 ? 28 : texto.length > 9 ? 34 : 42;
  const html = `<svg width="${ancho}" height="126" viewBox="0 0 ${ancho} 126" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="6" width="${ancho - 12}" height="114" rx="22" fill="#FFFFFF" stroke="${color}" stroke-width="9"/>
    <rect x="18" y="18" width="${ancho - 36}" height="90" rx="14" fill="none" stroke="${color}" stroke-width="4" stroke-dasharray="10 6"/>
    <text x="${ancho / 2}" y="76" text-anchor="middle" font-size="${fs}" font-weight="900" letter-spacing="1.5" fill="${color}">${texto}</text>
  </svg>`;
  return objeto(padre, html, ancho, 126, { sombra: 7 });
}

/** Sello de goma de notario con mango de madera (Beats 09, 20). */
export function crearNotarioSello(padre) {
  const html = `<svg width="210" height="230" viewBox="0 0 210 230" style="display:block;overflow:visible">
    <path d="M84 96 C62 34 80 12 105 12 C130 12 148 34 126 96 Z" fill="${C.naranja}" stroke="${C.tinta}" stroke-width="7" stroke-linejoin="round"/>
    <rect x="38" y="96" width="134" height="44" rx="14" fill="${C.violeta}" stroke="${C.tinta}" stroke-width="7"/>
    <rect x="18" y="140" width="174" height="40" rx="10" fill="${C.tinta}"/>
    <rect x="28" y="180" width="154" height="18" rx="6" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5"/>
  </svg>`;
  return objeto(padre, html, 210, 230, { sombra: 7 });
}

/** Ventanilla de agencia bancaria (Beats 11, 23). */
export function crearAgencia(padre, { letrero = 'AGENCIA · EN PERSONA' } = {}) {
  const html = `<svg width="480" height="330" viewBox="0 0 480 330" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="14" y="14" width="452" height="302" rx="28" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="7"/>
    <rect x="36" y="34" width="408" height="54" rx="14" fill="${C.tinta}"/>
    <text x="240" y="70" text-anchor="middle" font-size="25" font-weight="900" letter-spacing="1.5" fill="#FFFFFF">${letrero}</text>
    <rect x="44" y="106" width="392" height="130" rx="14" fill="#DCEEFF" stroke="${C.tinta}" stroke-width="6"/>
    <line x1="80" y1="126" x2="128" y2="174" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" opacity=".7"/>
    <line x1="112" y1="126" x2="144" y2="158" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" opacity=".7"/>
    <rect x="176" y="210" width="128" height="24" rx="10" fill="${C.tinta}"/>
    <rect x="24" y="236" width="432" height="62" rx="14" fill="#F1F5F9" stroke="${C.tinta}" stroke-width="6"/>
  </svg>`;
  return objeto(padre, html, 480, 330);
}

/** Calendario con anillas, número de año y opción de telaraña/polvo (Beats 12, 14, 21). */
export function crearCalendario(padre, { mes = 'AÑO', num = '1', colorCab = C.rojo, telarana = false } = {}) {
  const tela = telarana
    ? `<g opacity="0.55" stroke="${C.tinta}" stroke-width="3" fill="none">
         <path d="M220 44 L170 94 M220 44 L152 60 M220 44 L204 112"/>
         <path d="M188 52 Q196 70 212 76 M168 62 Q184 86 208 94"/>
       </g>`
    : '';
  const html = `<svg width="240" height="260" viewBox="0 0 240 260" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="10" y="28" width="220" height="220" rx="24" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="7"/>
    <path d="M10 52 A24 24 0 0 1 34 28 H206 A24 24 0 0 1 230 52 V92 H10 Z" fill="${colorCab}" stroke="${C.tinta}" stroke-width="7"/>
    <rect x="46" y="10" width="22" height="42" rx="10" fill="${C.tinta}"/>
    <rect x="172" y="10" width="22" height="42" rx="10" fill="${C.tinta}"/>
    <text x="120" y="72" text-anchor="middle" font-size="26" font-weight="900" letter-spacing="2" fill="#FFFFFF" class="cal-mes">${mes}</text>
    <text x="120" y="196" text-anchor="middle" font-family="${FUENTE_MONO}" font-size="92" font-weight="800" fill="${C.tinta}" class="cal-num">${num}</text>
    ${tela}
  </svg>`;
  const obj = objeto(padre, html, 240, 260, { sombra: 7 });
  const elNum = obj.el.querySelector('.cal-num');
  obj.ponerNumero = (v) => {
    if (elNum) elNum.textContent = String(v);
  };
  return obj;
}

/** Mazo de la ley (Beats 13, 23). */
export function crearMazoLey(padre) {
  const html = `<svg width="240" height="210" viewBox="0 0 240 210" style="display:block;overflow:visible">
    <g transform="rotate(-30 120 105)">
      <rect x="110" y="88" width="118" height="26" rx="12" fill="${C.naranja}" stroke="${C.tinta}" stroke-width="7"/>
      <rect x="42" y="42" width="96" height="118" rx="18" fill="${C.violeta}" stroke="${C.tinta}" stroke-width="7"/>
      <rect x="30" y="34" width="120" height="24" rx="10" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="6"/>
      <rect x="30" y="144" width="120" height="24" rx="10" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="6"/>
    </g>
  </svg>`;
  return objeto(padre, html, 240, 210, { sombra: 7 });
}

/** Bolsa de dinero "UTILIDADES" (Beat 13). */
export function crearBolsaDinero(padre, { etiqueta = 'UTILIDADES' } = {}) {
  const html = `<svg width="230" height="250" viewBox="0 0 230 250" style="display:block;overflow:visible;font-family:${FUENTE}">
    <path d="M76 26 L154 26 L138 66 L92 66 Z" fill="${C.verde}" stroke="${C.tinta}" stroke-width="7" stroke-linejoin="round"/>
    <path d="M46 130 C30 200 54 238 115 238 C176 238 200 200 184 130 C176 92 152 68 115 68 C78 68 54 92 46 130 Z" fill="${C.verde}" stroke="${C.tinta}" stroke-width="7"/>
    <rect x="78" y="56" width="74" height="22" rx="10" fill="${C.naranja}" stroke="${C.tinta}" stroke-width="6"/>
    <text x="115" y="152" text-anchor="middle" font-size="66" font-weight="900" fill="${C.tinta}">$</text>
    <rect x="26" y="176" width="178" height="40" rx="12" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="5"/>
    <text x="115" y="204" text-anchor="middle" font-size="22" font-weight="900" fill="${C.tinta}">${etiqueta}</text>
  </svg>`;
  return objeto(padre, html, 230, 250, { sombra: 7 });
}

/** Reloj de arena con nivel de arena animable (Beats 15, 21). */
export function crearRelojArena(padre, { etiqueta = '5 AÑOS', colorArena = C.violeta } = {}) {
  const html = `<svg width="220" height="310" viewBox="0 0 220 310" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="20" y="12" width="180" height="26" rx="12" fill="${C.tinta}"/>
    <rect x="20" y="232" width="180" height="26" rx="12" fill="${C.tinta}"/>
    <path d="M40 38 H180 L122 135 L180 232 H40 L98 135 Z" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="7" stroke-linejoin="round"/>
    <polygon class="arena-sup" points="54,48 166,48 110,128" fill="${colorArena}"/>
    <polygon class="arena-inf" points="110,224 54,224 166,224" fill="${colorArena}"/>
    <line class="chorro" x1="110" y1="135" x2="110" y2="224" stroke="${colorArena}" stroke-width="6" stroke-linecap="round"/>
    <rect x="20" y="266" width="180" height="40" rx="12" fill="${colorArena}" stroke="${C.tinta}" stroke-width="5"/>
    <text x="110" y="294" text-anchor="middle" font-size="24" font-weight="900" fill="#FFFFFF">${etiqueta}</text>
  </svg>`;
  const obj = objeto(padre, html, 220, 310, { sombra: 7 });
  const sup = obj.el.querySelector('.arena-sup');
  const inf = obj.el.querySelector('.arena-inf');
  const ch = obj.el.querySelector('.chorro');
  obj.arena = (q) => {
    const t = lim(q);
    const yTop = mezcla(48, 122, t);
    const wTop = mezcla(56, 4, t);
    sup.setAttribute('points', `${(110 - wTop).toFixed(1)},${yTop.toFixed(1)} ${(110 + wTop).toFixed(1)},${yTop.toFixed(1)} 110,128`);
    const yBot = mezcla(224, 162, t);
    const wBot = mezcla(6, 56, t);
    inf.setAttribute('points', `110,${yBot.toFixed(1)} ${(110 - wBot).toFixed(1)},224 ${(110 + wBot).toFixed(1)},224`);
    ch.setAttribute('opacity', t > 0.03 && t < 0.97 ? '1' : '0');
  };
  return obj;
}

/** Lupa con vidrio y etiqueta opcional (Beats 18, 23). */
export function crearLupa(padre, { etiqueta = '' } = {}) {
  const html = `<svg width="220" height="220" viewBox="0 0 220 220" style="display:block;overflow:visible;font-family:${FUENTE}">
    <line x1="142" y1="142" x2="204" y2="204" stroke="${C.tinta}" stroke-width="26" stroke-linecap="round"/>
    <line x1="142" y1="142" x2="204" y2="204" stroke="${C.naranja}" stroke-width="12" stroke-linecap="round"/>
    <circle cx="94" cy="94" r="74" fill="rgba(169,216,255,0.55)" stroke="${C.tinta}" stroke-width="12"/>
    <path d="M54 68 A48 48 0 0 1 106 42" fill="none" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round"/>
    ${etiqueta ? `<rect x="26" y="76" width="136" height="36" rx="10" fill="${C.tinta}"/><text x="94" y="102" text-anchor="middle" font-size="20" font-weight="900" fill="#FFFFFF">${etiqueta}</text>` : ''}
  </svg>`;
  return objeto(padre, html, 220, 220, { sombra: 6 });
}

/** Mapa de puntos estilizado (mexico | eeuu | latam) con pines animables (Beats 22, 24, 25). */
export function crearMapaRegion(padre, { region = 'mexico', colorPuntos = C.violeta } = {}) {
  const PUNTOS = {
    mexico: [
      [80,70],[110,76],[140,86],[170,96],[200,104],[230,116],[104,104],[136,114],[168,124],[202,134],[234,144],[266,154],
      [152,148],[186,158],[220,168],[254,178],[288,184],[320,176],[344,162],[204,192],[238,200],[272,204],[306,196],[346,184],
    ],
    eeuu: [
      [56,74],[90,70],[124,68],[158,68],[192,70],[226,74],[260,78],[294,76],[328,70],[360,64],
      [52,108],[86,106],[120,104],[154,104],[188,106],[222,108],[256,110],[290,108],[324,102],[352,96],
      [64,142],[98,142],[132,142],[166,144],[200,144],[234,146],[268,144],[302,138],[332,134],
      [114,178],[148,180],[182,184],[216,182],[250,178],[284,176],[312,188],[318,214],
    ],
    latam: [
      [110,36],[138,44],[166,54],[194,64],[148,74],[176,84],[204,92],[232,96],[260,104],
      [172,114],[202,118],[232,122],[262,128],[292,136],[192,146],[222,150],[252,154],[282,162],[308,172],
      [204,178],[234,182],[264,188],[290,196],[214,210],[244,216],[272,222],[220,242],[246,248],[226,274],
    ],
  };
  const pts = PUNTOS[region] || PUNTOS.latam;
  const dots = pts
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${colorPuntos}" stroke="${C.tinta}" stroke-width="3.5"/>`)
    .join('');
  const titulo = region === 'mexico' ? 'MÉXICO' : region === 'eeuu' ? 'ESTADOS UNIDOS' : 'LATINOAMÉRICA';
  const html = `<svg width="420" height="310" viewBox="0 0 420 310" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="8" y="8" width="404" height="294" rx="28" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="7"/>
    ${dots}
    <rect x="24" y="246" width="230" height="40" rx="12" fill="${C.tinta}"/>
    <text x="139" y="274" text-anchor="middle" font-size="21" font-weight="900" letter-spacing="1.5" fill="#FFFFFF">${titulo}</text>
  </svg>`;
  return objeto(padre, html, 420, 310);
}

/** Pin de mapa con color personalizable. */
export function crearPin(padre, { color = C.rojo } = {}) {
  const html = `<svg width="68" height="88" viewBox="0 0 68 88" style="display:block;overflow:visible">
    <path d="M34 82 C34 82 60 52 60 32 A26 26 0 1 0 8 32 C8 52 34 82 34 82 Z" fill="${color}" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
    <circle cx="34" cy="32" r="10" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="5"/>
  </svg>`;
  return objeto(padre, html, 68, 88, { sombra: 5 });
}

/** Barra de búsqueda con escritura máquina de escribir T5 y cursor parpadeante (Beat 25). */
export function crearBarraBusqueda(padre, { texto = 'fallecimiento del titular' } = {}) {
  const html = `<div style="width:580px;height:86px;box-sizing:border-box;background:#FFFFFF;border:7px solid ${C.tinta};border-radius:44px;display:flex;align-items:center;padding:0 26px;gap:16px;font-family:${FUENTE_MONO}">
    <svg width="36" height="36" viewBox="0 0 36 36" style="flex-shrink:0"><circle cx="15" cy="15" r="10" fill="none" stroke="${C.tinta}" stroke-width="5"/><line x1="22" y1="22" x2="32" y2="32" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round"/></svg>
    <div style="font-size:26px;font-weight:800;color:${C.tinta};white-space:nowrap;display:flex;align-items:center">
      <span class="txt-busq"></span>
      <span class="cur-busq" style="display:inline-block;width:4px;height:30px;background:${C.violeta};margin-left:4px"></span>
    </div>
  </div>`;
  const obj = objeto(padre, html, 580, 86, { sombra: 7 });
  const elTxt = obj.el.querySelector('.txt-busq');
  const elCur = obj.el.querySelector('.cur-busq');
  obj.escribir = (tSeg, tIni, tFin) => {
    const q = lim((tSeg - tIni) / Math.max(0.1, tFin - tIni));
    const n = Math.floor(q * texto.length);
    elTxt.textContent = texto.slice(0, n);
    const parpadeo = tSeg < tFin ? 1 : Math.floor(tSeg * 4) % 2;
    elCur.style.opacity = String(parpadeo);
  };
  return obj;
}

/** Llave POD (Beat 24). */
export function crearLlave(padre) {
  const html = `<svg width="210" height="100" viewBox="0 0 210 100" style="display:block;overflow:visible">
    <circle cx="48" cy="50" r="34" fill="${C.pAmarillo}" stroke="${C.tinta}" stroke-width="7"/>
    <circle cx="44" cy="50" r="12" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="5"/>
    <path d="M80 40 H196 V60 H176 V78 H158 V60 H140 V74 H122 V60 H80 Z" fill="${C.pAmarillo}" stroke="${C.tinta}" stroke-width="7" stroke-linejoin="round"/>
  </svg>`;
  return objeto(padre, html, 210, 100, { sombra: 6 });
}

/** Ticket final en dos mitades que se rasgan (Beat 27). */
export function crearTicketRoto(padre) {
  const html = `<svg width="460" height="200" viewBox="0 0 460 200" style="display:block;overflow:visible;font-family:${FUENTE}">
    <g class="mitad-i">
      <path d="M22 10 H230 L220 42 L232 74 L218 106 L232 138 L220 170 L230 190 H22 A14 14 0 0 1 8 176 V24 A14 14 0 0 1 22 10 Z" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="7" stroke-linejoin="round"/>
      <text x="118" y="88" text-anchor="middle" font-size="24" font-weight="900" fill="${C.tinta}">TU TURNO</text>
      <text x="118" y="148" text-anchor="middle" font-size="56" font-weight="900" fill="${C.verde}">✓</text>
    </g>
    <g class="mitad-d">
      <path d="M230 10 H438 A14 14 0 0 1 452 24 V176 A14 14 0 0 1 438 190 H230 L220 170 L232 138 L218 106 L232 74 L220 42 Z" fill="${C.verde}" stroke="${C.tinta}" stroke-width="7" stroke-linejoin="round"/>
      <text x="342" y="114" text-anchor="middle" font-size="34" font-weight="900" fill="${C.tinta}">LISTO</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 460, 200, { sombra: 7 });
  const mI = obj.el.querySelector('.mitad-i');
  const mD = obj.el.querySelector('.mitad-d');
  obj.rasgar = (q) => {
    const t = lim(q);
    mI.setAttribute('transform', `translate(${(-t * 48).toFixed(1)} ${(t * 14).toFixed(1)}) rotate(${(-t * 9).toFixed(2)} 120 100)`);
    mD.setAttribute('transform', `translate(${(t * 48).toFixed(1)} ${(t * 14).toFixed(1)}) rotate(${(t * 9).toFixed(2)} 340 100)`);
  };
  return obj;
}
