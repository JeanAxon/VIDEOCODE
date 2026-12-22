// Catálogo de 12 props cotidianos con acabado cel-shading 2D, rim light y sombras tintadas (@libreria/papel2d/propsEstudio.js).
// 100 % determinista; todos devuelven objeto posicionable con `.poner({ x, y, s, sx, sy, r, op })`.
import { objeto, C } from './papel2d.js';
import { obtenerPaletaEmocion, generarTonosCel } from './acabado2d.js';

export const PROPS_ESTUDIO = Object.freeze([
  'auto_urbano',
  'celular_pro',
  'laptop_pro',
  'casa_moderna',
  'contrato_legal',
  'billetera_monedas',
  'llave_casa',
  'caja_paquete',
  'bolsa_compras',
  'reloj_pared',
  'semaforo',
  'pastilla_salud',
]);

function resolverPal(paleta) {
  return obtenerPaletaEmocion(paleta || 'cotidiano_calido');
}

function gradDefs(id, hexBase, pal) {
  const t = generarTonosCel(hexBase, { tinteSombra: pal.sombraTinte, tinteLuz: pal.luzClave });
  return {
    t,
    defs: `<linearGradient id="${id}" x1="12%" y1="8%" x2="88%" y2="92%">
      <stop offset="0%" stop-color="${t.luz}"/>
      <stop offset="46%" stop-color="${t.base}"/>
      <stop offset="100%" stop-color="${t.sombra}"/>
    </linearGradient>`,
  };
}

/** 1. Auto urbano cel-shaded con ruedas animables y reflejo de parabrisas. */
export function crearAutoUrbano(padre, { color = '#D95D39', paleta = null, id = 'auto' } = {}) {
  const pal = resolverPal(paleta);
  const { t, defs } = gradDefs(`g-${id}`, color, pal);
  const html = `<svg viewBox="0 0 360 190" width="360" height="190">
    <defs>${defs}</defs>
    <ellipse cx="180" cy="170" rx="146" ry="14" fill="${pal.sombraTinte}" opacity="0.26"/>
    <path d="M 46 116 L 78 62 Q 94 42 126 42 L 228 42 Q 258 42 276 66 L 314 106 Q 332 114 332 134 L 332 148 Q 332 158 318 158 L 42 158 Q 28 158 28 144 L 28 130 Q 28 118 46 116 Z"
      fill="url(#g-${id})" stroke="${pal.borde}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M 98 54 L 232 54" stroke="${pal.luzBorde}" stroke-width="4" stroke-linecap="round" opacity="0.75"/>
    <path d="M 94 104 L 114 60 L 176 60 L 176 104 Z" fill="#A9D8F5" stroke="${pal.borde}" stroke-width="5"/>
    <path d="M 190 104 L 190 60 L 246 60 L 274 104 Z" fill="#BCE3FA" stroke="${pal.borde}" stroke-width="5"/>
    <path d="M 118 68 L 136 96" stroke="#FFFFFF" stroke-width="5" opacity="0.65" stroke-linecap="round"/>
    <rect x="304" y="114" width="22" height="16" rx="6" fill="${pal.luzClave}" stroke="${pal.borde}" stroke-width="4"/>
    <rect x="30" y="116" width="18" height="16" rx="5" fill="${pal.alerta}" stroke="${pal.borde}" stroke-width="4"/>
    <g data-rueda="1" transform="translate(96 154)">
      <circle r="28" fill="${pal.borde}"/>
      <circle r="15" fill="${pal.superficieLuz}"/>
      <line x1="-12" y1="0" x2="12" y2="0" stroke="${pal.borde}" stroke-width="4"/>
    </g>
    <g data-rueda="2" transform="translate(264 154)">
      <circle r="28" fill="${pal.borde}"/>
      <circle r="15" fill="${pal.superficieLuz}"/>
      <line x1="-12" y1="0" x2="12" y2="0" stroke="${pal.borde}" stroke-width="4"/>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 360, 190, { sombra: 0 });
  const r1 = obj.el.querySelector('[data-rueda="1"]');
  const r2 = obj.el.querySelector('[data-rueda="2"]');
  obj.girarRuedas = (grados = 0) => {
    if (r1) r1.setAttribute('transform', `translate(96 154) rotate(${grados.toFixed(1)})`);
    if (r2) r2.setAttribute('transform', `translate(264 154) rotate(${grados.toFixed(1)})`);
  };
  obj.tonos = t;
  return obj;
}

/** 2. Smartphone moderno con pantalla legible y notificación actualizable. */
export function crearCelularPro(
  padre,
  { titulo = 'ALERTA', subtitulo = '$1,250', acento = null, paleta = null, id = 'cel' } = {}
) {
  const pal = resolverPal(paleta);
  const colAc = acento || pal.acento;
  const { defs } = gradDefs(`g-${id}`, pal.borde, pal);
  const html = `<svg viewBox="0 0 240 420" width="240" height="420">
    <defs>${defs}</defs>
    <rect x="16" y="12" width="208" height="396" rx="34" fill="url(#g-${id})" stroke="${pal.borde}" stroke-width="6"/>
    <rect x="28" y="34" width="184" height="352" rx="22" fill="${pal.superficieLuz}" stroke="${pal.borde}" stroke-width="3"/>
    <rect x="86" y="44" width="68" height="10" rx="5" fill="${pal.borde}"/>
    <rect x="40" y="76" width="160" height="118" rx="16" fill="${colAc}" stroke="${pal.borde}" stroke-width="4"/>
    <text data-tit x="120" y="124" text-anchor="middle" font-size="24" font-weight="900" fill="#FFFFFF">${titulo}</text>
    <text data-sub x="120" y="166" text-anchor="middle" font-size="30" font-weight="900" fill="${pal.luzClave}">${subtitulo}</text>
    <rect x="44" y="216" width="152" height="22" rx="8" fill="${pal.superficieSombra}"/>
    <rect x="44" y="252" width="118" height="22" rx="8" fill="${pal.superficieSombra}" opacity="0.75"/>
    <rect x="44" y="308" width="152" height="48" rx="14" fill="${pal.exito}" stroke="${pal.borde}" stroke-width="4"/>
    <path d="M 46 62 L 84 36" stroke="#FFFFFF" stroke-width="4" opacity="0.45" stroke-linecap="round"/>
  </svg>`;
  const obj = objeto(padre, html, 240, 420, { sombra: 8, colorSombra: pal.sombraTinte });
  obj.fijarTexto = (t1, t2) => {
    const e1 = obj.el.querySelector('[data-tit]');
    const e2 = obj.el.querySelector('[data-sub]');
    if (e1 && t1 !== undefined) e1.textContent = String(t1);
    if (e2 && t2 !== undefined) e2.textContent = String(t2);
  };
  return obj;
}

/** 3. Laptop estilizada con pantalla iluminada y barra de estado animable. */
export function crearLaptopPro(padre, { etiqueta = 'SISTEMA', colorPantalla = null, paleta = null, id = 'lap' } = {}) {
  const pal = resolverPal(paleta);
  const { defs } = gradDefs(`g-${id}`, pal.superficieSombra, pal);
  const colP = colorPantalla || pal.acentoSecundario;
  const html = `<svg viewBox="0 0 340 230" width="340" height="230">
    <defs>${defs}</defs>
    <rect x="44" y="18" width="252" height="152" rx="14" fill="${pal.borde}"/>
    <rect x="58" y="32" width="224" height="124" rx="8" fill="${colP}"/>
    <text x="170" y="88" text-anchor="middle" font-size="24" font-weight="900" fill="#FFFFFF">${etiqueta}</text>
    <rect x="84" y="110" width="172" height="18" rx="9" fill="rgba(0,0,0,0.28)"/>
    <rect data-barra x="84" y="110" width="110" height="18" rx="9" fill="${pal.luzClave}"/>
    <polygon points="18,174 322,174 334,204 6,204" fill="url(#g-${id})" stroke="${pal.borde}" stroke-width="5" stroke-linejoin="round"/>
    <rect x="136" y="182" width="68" height="10" rx="5" fill="${pal.borde}" opacity="0.45"/>
  </svg>`;
  const obj = objeto(padre, html, 340, 230, { sombra: 8, colorSombra: pal.sombraTinte });
  obj.fijarProgreso = (q = 0.65) => {
    const b = obj.el.querySelector('[data-barra]');
    if (b) b.setAttribute('width', (172 * Math.max(0, Math.min(1, q))).toFixed(1));
  };
  return obj;
}

/** 4. Casa moderna cel-shaded con techo, chimenea y ventanas con luz. */
export function crearCasaModerna(padre, { color = '#E8D8C3', colorTecho = null, paleta = null, id = 'casa' } = {}) {
  const pal = resolverPal(paleta);
  const { defs: dP } = gradDefs(`gp-${id}`, color, pal);
  const { defs: dT } = gradDefs(`gt-${id}`, colorTecho || pal.acento, pal);
  const html = `<svg viewBox="0 0 300 260" width="300" height="260">
    <defs>${dP}${dT}</defs>
    <rect x="202" y="34" width="32" height="58" rx="4" fill="${pal.superficieSombra}" stroke="${pal.borde}" stroke-width="5"/>
    <rect x="46" y="112" width="208" height="132" rx="8" fill="url(#gp-${id})" stroke="${pal.borde}" stroke-width="6"/>
    <polygon points="20,122 150,24 280,122" fill="url(#gt-${id})" stroke="${pal.borde}" stroke-width="6" stroke-linejoin="round"/>
    <rect x="122" y="162" width="56" height="82" rx="8" fill="${pal.acentoSombra}" stroke="${pal.borde}" stroke-width="5"/>
    <circle cx="166" cy="204" r="5" fill="${pal.luzClave}"/>
    <rect x="66" y="142" width="42" height="42" rx="6" fill="${pal.luzClave}" stroke="${pal.borde}" stroke-width="4"/>
    <rect x="192" y="142" width="42" height="42" rx="6" fill="${pal.luzClave}" stroke="${pal.borde}" stroke-width="4"/>
  </svg>`;
  return objeto(padre, html, 300, 260, { sombra: 8, colorSombra: pal.sombraTinte });
}

/** 5. Contrato legal cel-shaded con cláusula resaltada y sello dinámico. */
export function crearContratoLegal(
  padre,
  { titulo = 'CONTRATO', sello = 'CLÁUSULA', colorSello = null, paleta = null, id = 'doc' } = {}
) {
  const pal = resolverPal(paleta);
  const { defs } = gradDefs(`g-${id}`, pal.papel, pal);
  const colS = colorSello || pal.alerta;
  const html = `<svg viewBox="0 0 260 320" width="260" height="320">
    <defs>${defs}</defs>
    <path d="M 22 16 L 194 16 L 238 60 L 238 304 L 22 304 Z" fill="url(#g-${id})" stroke="${pal.borde}" stroke-width="6" stroke-linejoin="round"/>
    <polygon points="194,16 194,60 238,60" fill="${pal.superficieSombra}" stroke="${pal.borde}" stroke-width="5" stroke-linejoin="round"/>
    <text x="116" y="72" text-anchor="middle" font-size="22" font-weight="900" fill="${pal.tinta}">${titulo}</text>
    <rect x="44" y="96" width="166" height="14" rx="5" fill="${pal.superficieSombra}"/>
    <rect x="44" y="124" width="144" height="14" rx="5" fill="${pal.superficieSombra}"/>
    <rect x="40" y="152" width="176" height="32" rx="8" fill="${pal.luzBorde}" stroke="${pal.acento}" stroke-width="3"/>
    <rect x="44" y="202" width="128" height="14" rx="5" fill="${pal.superficieSombra}"/>
    <g transform="translate(154 246) rotate(-12)">
      <rect x="-64" y="-22" width="128" height="44" rx="10" fill="none" stroke="${colS}" stroke-width="5"/>
      <text x="0" y="8" text-anchor="middle" font-size="18" font-weight="900" fill="${colS}">${sello}</text>
    </g>
  </svg>`;
  return objeto(padre, html, 260, 320, { sombra: 8, colorSombra: pal.sombraTinte });
}

/** 6. Billetera de cuero cel-shaded con billetes y monedas. */
export function crearBilleteraMonedas(padre, { color = '#8C4A27', paleta = null, id = 'bill' } = {}) {
  const pal = resolverPal(paleta);
  const { defs } = gradDefs(`g-${id}`, color, pal);
  const html = `<svg viewBox="0 0 280 220" width="280" height="220">
    <defs>${defs}</defs>
    <rect x="46" y="24" width="176" height="84" rx="10" fill="${pal.exito}" stroke="${pal.borde}" stroke-width="5" transform="rotate(-7 134 66)"/>
    <rect x="24" y="64" width="224" height="136" rx="22" fill="url(#g-${id})" stroke="${pal.borde}" stroke-width="6"/>
    <rect x="168" y="106" width="88" height="52" rx="14" fill="${pal.acentoSombra}" stroke="${pal.borde}" stroke-width="5"/>
    <circle cx="196" cy="132" r="10" fill="${pal.luzClave}" stroke="${pal.borde}" stroke-width="3"/>
    <circle cx="232" cy="56" r="24" fill="${pal.luzClave}" stroke="${pal.borde}" stroke-width="5"/>
    <text x="232" y="64" text-anchor="middle" font-size="24" font-weight="900" fill="${pal.borde}">$</text>
  </svg>`;
  return objeto(padre, html, 280, 220, { sombra: 8, colorSombra: pal.sombraTinte });
}

/** 7. Llave metálica cel-shaded con brillo especular. */
export function crearLlaveCasa(padre, { color = '#F2B84B', paleta = null, id = 'llave' } = {}) {
  const pal = resolverPal(paleta);
  const { defs } = gradDefs(`g-${id}`, color, pal);
  const html = `<svg viewBox="0 0 280 140" width="280" height="140">
    <defs>${defs}</defs>
    <path d="M 118 56 L 248 56 Q 262 56 262 70 Q 262 84 248 84 L 232 84 L 232 108 L 208 108 L 208 84 L 188 84 L 188 100 L 166 100 L 166 84 L 118 84 Z"
      fill="url(#g-${id})" stroke="${pal.borde}" stroke-width="6" stroke-linejoin="round"/>
    <circle cx="72" cy="70" r="48" fill="url(#g-${id})" stroke="${pal.borde}" stroke-width="6"/>
    <circle cx="62" cy="70" r="16" fill="${pal.fondo}" stroke="${pal.borde}" stroke-width="5"/>
    <path d="M 128 64 L 240 64" stroke="#FFFFFF" stroke-width="4" opacity="0.65" stroke-linecap="round"/>
  </svg>`;
  return objeto(padre, html, 280, 140, { sombra: 6, colorSombra: pal.sombraTinte });
}

/** 8. Caja de envío 3/4 con 3 caras cel-shaded (luz/base/sombra). */
export function crearCajaPaquete(padre, { color = '#D99B66', etiqueta = 'ENVÍO', paleta = null, id = 'caja' } = {}) {
  const pal = resolverPal(paleta);
  const t = generarTonosCel(color, { tinteSombra: pal.sombraTinte, tinteLuz: pal.luzClave });
  const html = `<svg viewBox="0 0 260 250" width="260" height="250">
    <polygon points="130,22 238,72 130,122 22,72" fill="${t.luz}" stroke="${pal.borde}" stroke-width="6" stroke-linejoin="round"/>
    <polygon points="22,72 130,122 130,232 22,182" fill="${t.base}" stroke="${pal.borde}" stroke-width="6" stroke-linejoin="round"/>
    <polygon points="238,72 130,122 130,232 238,182" fill="${t.sombra}" stroke="${pal.borde}" stroke-width="6" stroke-linejoin="round"/>
    <polygon points="74,47 182,97 166,105 58,55" fill="${pal.luzBorde}" opacity="0.88"/>
    <rect x="44" y="130" width="66" height="32" rx="4" fill="${pal.papel}" stroke="${pal.borde}" stroke-width="3" transform="skewY(22)"/>
    <text x="77" y="152" text-anchor="middle" font-size="14" font-weight="900" fill="${pal.tinta}" transform="skewY(22)">${etiqueta}</text>
  </svg>`;
  return objeto(padre, html, 260, 250, { sombra: 8, colorSombra: pal.sombraTinte });
}

/** 9. Bolsa de compras con asas y productos asomando. */
export function crearBolsaCompras(padre, { color = null, paleta = null, id = 'bolsa' } = {}) {
  const pal = resolverPal(paleta);
  const { defs } = gradDefs(`g-${id}`, color || pal.acento, pal);
  const html = `<svg viewBox="0 0 240 270" width="240" height="270">
    <defs>${defs}</defs>
    <path d="M 80 86 C 80 34 160 34 160 86" fill="none" stroke="${pal.borde}" stroke-width="8" stroke-linecap="round"/>
    <rect x="54" y="54" width="46" height="58" rx="8" fill="${pal.exito}" stroke="${pal.borde}" stroke-width="5" transform="rotate(-12 77 83)"/>
    <rect x="132" y="48" width="42" height="64" rx="10" fill="${pal.luzClave}" stroke="${pal.borde}" stroke-width="5" transform="rotate(10 153 80)"/>
    <polygon points="36,88 204,88 218,248 22,248" fill="url(#g-${id})" stroke="${pal.borde}" stroke-width="6" stroke-linejoin="round"/>
    <line x1="48" y1="102" x2="192" y2="102" stroke="${pal.luzBorde}" stroke-width="4" opacity="0.7" stroke-linecap="round"/>
  </svg>`;
  return objeto(padre, html, 240, 270, { sombra: 8, colorSombra: pal.sombraTinte });
}

/** 10. Reloj de pared cel-shaded con manecillas animables. */
export function crearRelojPared(padre, { color = null, paleta = null, id = 'reloj' } = {}) {
  const pal = resolverPal(paleta);
  const { defs } = gradDefs(`g-${id}`, color || pal.acentoSecundario, pal);
  const html = `<svg viewBox="0 0 220 220" width="220" height="220">
    <defs>${defs}</defs>
    <circle cx="110" cy="110" r="96" fill="url(#g-${id})" stroke="${pal.borde}" stroke-width="6"/>
    <circle cx="110" cy="110" r="78" fill="${pal.papel}" stroke="${pal.borde}" stroke-width="4"/>
    <line x1="110" y1="42" x2="110" y2="54" stroke="${pal.borde}" stroke-width="6" stroke-linecap="round"/>
    <line x1="178" y1="110" x2="166" y2="110" stroke="${pal.borde}" stroke-width="6" stroke-linecap="round"/>
    <line x1="110" y1="178" x2="110" y2="166" stroke="${pal.borde}" stroke-width="6" stroke-linecap="round"/>
    <line x1="42" y1="110" x2="54" y2="110" stroke="${pal.borde}" stroke-width="6" stroke-linecap="round"/>
    <line data-hora x1="110" y1="110" x2="110" y2="68" stroke="${pal.borde}" stroke-width="8" stroke-linecap="round"/>
    <line data-min x1="110" y1="110" x2="152" y2="110" stroke="${pal.alerta}" stroke-width="6" stroke-linecap="round"/>
    <circle cx="110" cy="110" r="8" fill="${pal.borde}"/>
  </svg>`;
  const obj = objeto(padre, html, 220, 220, { sombra: 8, colorSombra: pal.sombraTinte });
  obj.fijarMinutos = (min = 15) => {
    const m = obj.el.querySelector('[data-min]');
    const h = obj.el.querySelector('[data-hora]');
    if (m) m.setAttribute('transform', `rotate(${(min * 6).toFixed(1)} 110 110)`);
    if (h) h.setAttribute('transform', `rotate(${(min * 0.5).toFixed(1)} 110 110)`);
  };
  return obj;
}

/** 11. Semáforo urbano con encendido dinámico de luces. */
export function crearSemaforo(padre, { activo = 'rojo', paleta = null, id = 'sem' } = {}) {
  const pal = resolverPal(paleta);
  const { defs } = gradDefs(`g-${id}`, pal.borde, pal);
  const html = `<svg viewBox="0 0 150 320" width="150" height="320">
    <defs>${defs}</defs>
    <rect x="64" y="256" width="22" height="58" fill="${pal.borde}"/>
    <rect x="24" y="16" width="102" height="248" rx="26" fill="url(#g-${id})" stroke="${pal.borde}" stroke-width="6"/>
    <circle data-luz="rojo" cx="75" cy="70" r="28" fill="${C.rojo}" opacity="0.22"/>
    <circle data-luz="amarillo" cx="75" cy="140" r="28" fill="${C.amarillo}" opacity="0.22"/>
    <circle data-luz="verde" cx="75" cy="210" r="28" fill="${C.verde}" opacity="0.22"/>
  </svg>`;
  const obj = objeto(padre, html, 150, 320, { sombra: 8, colorSombra: pal.sombraTinte });
  obj.encender = (estado = 'rojo') => {
    for (const k of ['rojo', 'amarillo', 'verde']) {
      const c = obj.el.querySelector(`[data-luz="${k}"]`);
      if (c) c.setAttribute('opacity', k === estado ? '1' : '0.22');
    }
  };
  obj.encender(activo);
  return obj;
}

/** 12. Frasco médico / salud cel-shaded con cruz diegética. */
export function crearPastillaSalud(padre, { etiqueta = 'RX', color = null, paleta = null, id = 'med' } = {}) {
  const pal = resolverPal(paleta);
  const { defs } = gradDefs(`g-${id}`, color || pal.acento, pal);
  const html = `<svg viewBox="0 0 200 260" width="200" height="260">
    <defs>${defs}</defs>
    <rect x="52" y="18" width="96" height="36" rx="10" fill="${pal.superficieLuz}" stroke="${pal.borde}" stroke-width="6"/>
    <rect x="34" y="52" width="132" height="190" rx="22" fill="url(#g-${id})" stroke="${pal.borde}" stroke-width="6"/>
    <rect x="44" y="96" width="112" height="96" rx="10" fill="${pal.papel}" stroke="${pal.borde}" stroke-width="4"/>
    <rect x="92" y="112" width="16" height="44" rx="4" fill="${pal.alerta}"/>
    <rect x="78" y="126" width="44" height="16" rx="4" fill="${pal.alerta}"/>
    <text x="100" y="182" text-anchor="middle" font-size="18" font-weight="900" fill="${pal.tinta}">${etiqueta}</text>
  </svg>`;
  return objeto(padre, html, 200, 260, { sombra: 8, colorSombra: pal.sombraTinte });
}

/**
 * Despachador único de props de estudio con acabado cel-shading 2D.
 * Tipos: `PROPS_ESTUDIO` (12 props cotidianos).
 */
export function crearPropEstudio(padre, tipo = 'contrato_legal', opciones = {}) {
  const mapa = {
    auto_urbano: crearAutoUrbano,
    celular_pro: crearCelularPro,
    laptop_pro: crearLaptopPro,
    casa_moderna: crearCasaModerna,
    contrato_legal: crearContratoLegal,
    billetera_monedas: crearBilleteraMonedas,
    llave_casa: crearLlaveCasa,
    caja_paquete: crearCajaPaquete,
    bolsa_compras: crearBolsaCompras,
    reloj_pared: crearRelojPared,
    semaforo: crearSemaforo,
    pastilla_salud: crearPastillaSalud,
  };
  const fn = mapa[tipo] || crearContratoLegal;
  return fn(padre, opciones);
}
