// Utilería SVG articulada y fondos vivos para «transferencia_equivocada»
// Estética: Correo Bancario Editorial (buzón metálico, sobres con billetes, llave dorada, sellos, app, QR).
// 100 % determinista (hash01 + funciones puras de t), cero emojis Unicode, cero Math.random/Date.now.
import { objeto, hash01, lim } from '@libreria/papel2d/index.js';

export const PALETA = Object.freeze({
  tinta: '#131826',
  portada: '#2E548A',
  kraft: '#F4DFB8',
  salmon: '#FBD2C9',
  coral: '#F9BAAE',
  aceroClaro: '#C8DDF5',
  azulOficio: '#BFE0FA',
  cremaArchivo: '#F7E7C6',
  menta: '#BCECD1',
  cremaDorado: '#FFE7A3',
  rojo: '#E63946',
  rojoOscuro: '#B91C1C',
  ambar: '#FFB703',
  dorado: '#E09F3E',
  azul: '#1E40AF',
  azulClaro: '#3B82F6',
  verde: '#16A34A',
  verdeClaro: '#22C55E',
  acero: '#2B3A55',
  aceroMedio: '#475569',
  gris: '#64748B',
  blanco: '#FFFFFF',
  papel: '#FFFDF8',
});

// Tabla única de transiciones emparejadas (sin X5; beat_01 con entra: null para portada limpia en Frame 0).
const SALIDAS = [
  { tipo: 'X1', color: PALETA.rojo, dir: 1 },
  { tipo: 'X2', color: PALETA.tinta, dir: -1 },
  { tipo: 'X3', color: PALETA.ambar, dir: 1 },
  { tipo: 'X4', color: PALETA.acero, dir: -1 },
  { tipo: 'X1', color: PALETA.rojoOscuro, dir: -1 },
  { tipo: 'X2', color: PALETA.tinta, dir: 1 },
  { tipo: 'X3', color: PALETA.rojo, dir: -1 },
  { tipo: 'X4', color: PALETA.aceroMedio, dir: 1 },
  { tipo: 'X1', color: PALETA.azul, dir: 1 },
  { tipo: 'X2', color: PALETA.tinta, dir: -1 },
  { tipo: 'X3', color: PALETA.rojo, dir: 1 },
  { tipo: 'X4', color: PALETA.dorado, dir: -1 },
  { tipo: 'X1', color: PALETA.azul, dir: -1 },
  { tipo: 'X2', color: PALETA.azulClaro, dir: 1 },
  { tipo: 'X3', color: PALETA.dorado, dir: -1 },
  { tipo: 'X4', color: PALETA.verde, dir: 1 },
  { tipo: 'X1', color: PALETA.verde, dir: -1 },
  { tipo: 'X2', color: PALETA.ambar, dir: 1 },
  { tipo: 'X3', color: PALETA.verdeClaro, dir: -1 },
  { tipo: 'X4', color: PALETA.dorado, dir: 1 },
  null,
];

export const TRANSICIONES = Array.from({ length: 21 }, (_, idx) => ({
  entra: idx === 0 ? null : SALIDAS[idx - 1],
  sale: SALIDAS[idx],
}));

export function transicionDeBeat(numero1Based) {
  return TRANSICIONES[Math.max(0, Math.min(20, numero1Based - 1))];
}

/**
 * Fondo vivo determinista en capas.fondo (partículas y tramas con movimiento continuo).
 * Tipos: 'nocturno' | 'correo' | 'alerta' | 'frio' | 'oficio' | 'menta'
 */
export function poblarFondoActo(capaFondo, tipo = 'correo', semilla = 11) {
  const configs = {
    nocturno: { color: '#24314D', acento: PALETA.ambar, opBase: 0.24 },
    correo: { color: '#D6C6AE', acento: PALETA.dorado, opBase: 0.34 },
    alerta: { color: '#E8A8A0', acento: PALETA.rojo, opBase: 0.3 },
    frio: { color: '#B8C6D9', acento: PALETA.azul, opBase: 0.32 },
    oficio: { color: '#B3CCE8', acento: PALETA.azulClaro, opBase: 0.32 },
    menta: { color: '#A5DCBE', acento: PALETA.verde, opBase: 0.34 },
  };
  const cfg = configs[tipo] || configs.correo;
  const piezas = [];
  const total = 14;

  for (let i = 0; i < total; i += 1) {
    const h1 = hash01(semilla * 31 + i * 7 + 1);
    const h2 = hash01(semilla * 31 + i * 11 + 3);
    const h3 = hash01(semilla * 31 + i * 13 + 5);
    const esSobre = i % 3 === 0;
    const esAnillo = i % 3 === 1;
    const col = i % 4 === 0 ? cfg.acento : cfg.color;
    const tam = Math.round(36 + h3 * 52);
    const svg = esSobre
      ? `<svg viewBox="0 0 64 46" width="${tam}" height="${Math.round(tam * 0.72)}">
           <rect x="3" y="3" width="58" height="40" rx="6" fill="none" stroke="${col}" stroke-width="4"/>
           <path d="M5 7 L32 27 L59 7" fill="none" stroke="${col}" stroke-width="4" stroke-linecap="round"/>
         </svg>`
      : esAnillo
        ? `<svg viewBox="0 0 60 60" width="${tam}" height="${tam}">
             <circle cx="30" cy="30" r="22" fill="none" stroke="${col}" stroke-width="5" stroke-dasharray="14 10"/>
           </svg>`
        : `<svg viewBox="0 0 50 50" width="${tam}" height="${tam}">
             <rect x="8" y="8" width="34" height="34" rx="8" fill="${col}" opacity="0.55"/>
           </svg>`;
    const obj = objeto(capaFondo, svg, tam, tam, { sombra: 0 });
    piezas.push({
      obj,
      x0: 40 + h1 * 640,
      y0: 70 + h2 * 1080,
      ampX: 16 + h3 * 28,
      ampY: 18 + h1 * 32,
      vel: 0.65 + h2 * 1.05,
      fase: h3 * Math.PI * 2,
      rotVel: (h1 > 0.5 ? 1 : -1) * (8 + h2 * 16),
      op: cfg.opBase * (0.65 + h3 * 0.55),
    });
  }

  return {
    actualizar(t) {
      for (const p of piezas) {
        const x = p.x0 + Math.sin(t * p.vel + p.fase) * p.ampX;
        const y = p.y0 + Math.cos(t * p.vel * 0.85 + p.fase) * p.ampY;
        const r = p.rotVel * t;
        const s = 0.92 + 0.1 * Math.sin(t * p.vel * 1.4 + p.fase);
        p.obj.poner({ x, y, s, r, op: p.op });
      }
    },
  };
}

/**
 * Halo y anillos vivos en capas.medio que respiran y pulsan en tBomba.
 */
export function poblarMedioDecor(capaMedio, { color = PALETA.ambar, x = 360, y = 590, radio = 230 } = {}) {
  const tam = radio * 2 + 40;
  const halo = objeto(
    capaMedio,
    `<svg viewBox="0 0 ${tam} ${tam}" width="${tam}" height="${tam}">
       <circle cx="${tam / 2}" cy="${tam / 2}" r="${radio}" fill="${color}" opacity="0.16"/>
       <circle cx="${tam / 2}" cy="${tam / 2}" r="${Math.round(radio * 0.82)}" fill="none" stroke="${color}" stroke-width="5" stroke-dasharray="18 14" opacity="0.5"/>
     </svg>`,
    tam,
    tam,
    { sombra: 0 }
  );
  return {
    halo,
    actualizar(t, tBomba = 3.0) {
      const pulsoB = Math.exp(-Math.pow((t - tBomba) / 0.35, 2));
      const s = 0.96 + 0.05 * Math.sin(t * 2.1) + pulsoB * 0.14;
      halo.poner({ x, y, s, r: t * 9, op: 0.85 });
    },
  };
}

/**
 * Buzón metálico articulado con ranura, puerta, cerrojos y candado animables.
 */
export function crearBuzon(
  padre,
  { colorCuerpo = PALETA.acero, colorPuerta = '#3B4D6B', etiqueta = 'CUENTA', fantasma = false } = {}
) {
  const trazo = PALETA.tinta;
  const dash = fantasma ? 'stroke-dasharray="12 9"' : '';
  const opFill = fantasma ? '0.28' : '1';
  const html = `
    <svg viewBox="0 0 320 340" width="320" height="340">
      <!-- Poste metálico -->
      <rect x="136" y="255" width="48" height="80" rx="8" fill="${PALETA.aceroMedio}" fill-opacity="${opFill}" stroke="${trazo}" stroke-width="5" ${dash}/>
      <!-- Cuerpo principal del buzón -->
      <path d="M46 130 C46 58, 274 58, 274 130 L274 260 C274 270, 266 278, 256 278 L64 278 C54 278, 46 270, 46 260 Z"
            fill="${colorCuerpo}" fill-opacity="${opFill}" stroke="${trazo}" stroke-width="6" ${dash}/>
      <!-- Puerta frontal -->
      <g class="buzon-puerta">
        <rect x="68" y="138" width="184" height="118" rx="14" fill="${colorPuerta}" fill-opacity="${opFill}" stroke="${trazo}" stroke-width="5" ${dash}/>
        <!-- Ranura de sobres -->
        <rect x="92" y="156" width="136" height="18" rx="9" fill="${trazo}"/>
        <!-- Placa etiqueta -->
        <rect x="94" y="192" width="132" height="38" rx="8" fill="${PALETA.papel}" stroke="${trazo}" stroke-width="4"/>
        <text x="160" y="218" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="22" fill="${trazo}">${etiqueta}</text>
      </g>
      <!-- Banderita lateral -->
      <g class="buzon-bandera">
        <rect x="274" y="148" width="14" height="72" rx="6" fill="${PALETA.rojo}" stroke="${trazo}" stroke-width="4"/>
        <rect x="274" y="136" width="36" height="24" rx="5" fill="${PALETA.rojo}" stroke="${trazo}" stroke-width="4"/>
      </g>
      <!-- Doble cerrojo extra (oculto por defecto) -->
      <g class="buzon-cerrojos" opacity="0">
        <rect x="52" y="168" width="216" height="16" rx="6" fill="${PALETA.rojo}" stroke="${trazo}" stroke-width="4"/>
        <rect x="52" y="216" width="216" height="16" rx="6" fill="${PALETA.rojo}" stroke="${trazo}" stroke-width="4"/>
      </g>
      <!-- Candado frontal -->
      <g class="buzon-candado" opacity="0">
        <path d="M138 228 L138 206 C138 190, 182 190, 182 206 L182 228" fill="none" stroke="${PALETA.dorado}" stroke-width="10" stroke-linecap="round"/>
        <path d="M138 228 L138 206 C138 190, 182 190, 182 206 L182 228" fill="none" stroke="${trazo}" stroke-width="3.5" stroke-linecap="round"/>
        <rect x="122" y="224" width="76" height="62" rx="12" fill="${PALETA.ambar}" stroke="${trazo}" stroke-width="5"/>
        <circle cx="160" cy="250" r="8" fill="${trazo}"/>
        <rect x="156" y="254" width="8" height="18" rx="3" fill="${trazo}"/>
      </g>
    </svg>`;
  const obj = objeto(padre, html, 320, 340, { sombra: fantasma ? 0 : 10, colorSombra: trazo });
  const elCerrojos = obj.el.querySelector('.buzon-cerrojos');
  const elCandado = obj.el.querySelector('.buzon-candado');
  const elBandera = obj.el.querySelector('.buzon-bandera');

  return {
    obj,
    actualizar({ x = 360, y = 600, s = 1, r = 0, op = 1, cerrojos = 0, candado = 0, bandera = 0 } = {}) {
      obj.poner({ x, y, s, r, op });
      if (elCerrojos) elCerrojos.setAttribute('opacity', String(lim(cerrojos, 0, 1)));
      if (elCandado) elCandado.setAttribute('opacity', String(lim(candado, 0, 1)));
      if (elBandera) elBandera.setAttribute('transform', `rotate(${(-bandera * 65).toFixed(1)} 281 214)`);
    },
  };
}

/**
 * Sobre bancario con billete verde asomando.
 */
export function crearSobreBilletes(padre, { monto = '$500', colorSobre = PALETA.papel, colorSello = PALETA.rojo } = {}) {
  const trazo = PALETA.tinta;
  const html = `
    <svg viewBox="0 0 240 180" width="240" height="180">
      <g class="sobre-billete">
        <rect x="44" y="18" width="152" height="84" rx="10" fill="${PALETA.verde}" stroke="${trazo}" stroke-width="5"/>
        <rect x="56" y="28" width="128" height="64" rx="6" fill="none" stroke="${PALETA.menta}" stroke-width="3" stroke-dasharray="8 6"/>
        <text x="120" y="70" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="34" fill="${PALETA.blanco}">${monto}</text>
      </g>
      <rect x="20" y="56" width="200" height="110" rx="14" fill="${colorSobre}" stroke="${trazo}" stroke-width="6"/>
      <path d="M24 62 L120 122 L216 62" fill="none" stroke="${trazo}" stroke-width="5.5" stroke-linejoin="round"/>
      <circle cx="120" cy="118" r="18" fill="${colorSello}" stroke="${trazo}" stroke-width="4"/>
    </svg>`;
  const obj = objeto(padre, html, 240, 180, { sombra: 8, colorSombra: trazo });
  const elBillete = obj.el.querySelector('.sobre-billete');
  return {
    obj,
    actualizar({ x = 360, y = 560, s = 1, r = 0, op = 1, billeteSal = 0 } = {}) {
      obj.poner({ x, y, s, r, op });
      if (elBillete) elBillete.setAttribute('transform', `translate(0, ${(-billeteSal * 26).toFixed(1)})`);
    },
  };
}

/**
 * Llave dorada articulada.
 */
export function crearLlaveDorada(padre, { color = PALETA.ambar } = {}) {
  const trazo = PALETA.tinta;
  const html = `
    <svg viewBox="0 0 220 110" width="220" height="110">
      <circle cx="52" cy="55" r="34" fill="${color}" stroke="${trazo}" stroke-width="6"/>
      <circle cx="52" cy="55" r="13" fill="${PALETA.papel}" stroke="${trazo}" stroke-width="5"/>
      <rect x="82" y="44" width="118" height="22" rx="8" fill="${color}" stroke="${trazo}" stroke-width="6"/>
      <rect x="148" y="62" width="16" height="28" rx="4" fill="${color}" stroke="${trazo}" stroke-width="5"/>
      <rect x="176" y="62" width="16" height="36" rx="4" fill="${color}" stroke="${trazo}" stroke-width="5"/>
    </svg>`;
  const obj = objeto(padre, html, 220, 110, { sombra: 7, colorSombra: trazo });
  return {
    obj,
    actualizar({ x = 360, y = 560, s = 1, r = 0, op = 1 } = {}) {
      obj.poner({ x, y, s, r, op });
    },
  };
}

/**
 * Teléfono con pantalla bancaria legible (tipografía grande y limpia, cero texto diminuto).
 */
export function crearCelularApp(
  padre,
  { titulo = 'APP BANCO', linea1 = 'ENVIAR $500', linea2 = 'CUENTA ****492', boton = 'ENVIAR', colorBoton = PALETA.verde } = {}
) {
  const trazo = PALETA.tinta;
  const html = `
    <svg viewBox="0 0 320 440" width="320" height="440">
      <rect x="18" y="14" width="284" height="412" rx="34" fill="${trazo}" stroke="${trazo}" stroke-width="6"/>
      <rect x="34" y="34" width="252" height="372" rx="22" fill="${PALETA.papel}"/>
      <rect x="116" y="44" width="88" height="10" rx="5" fill="${trazo}"/>
      <rect x="52" y="72" width="216" height="42" rx="10" fill="${PALETA.azulOficio}" stroke="${trazo}" stroke-width="4"/>
      <text x="160" y="101" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="22" fill="${trazo}">${titulo}</text>
      <text x="160" y="176" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="30" fill="${trazo}">${linea1}</text>
      <text x="160" y="224" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="22" fill="${PALETA.aceroMedio}">${linea2}</text>
      <g class="cel-boton">
        <rect x="58" y="286" width="204" height="72" rx="18" fill="${colorBoton}" stroke="${trazo}" stroke-width="5"/>
        <text x="160" y="332" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="30" fill="${PALETA.blanco}">${boton}</text>
      </g>
    </svg>`;
  const obj = objeto(padre, html, 320, 440, { sombra: 10, colorSombra: trazo });
  const elBoton = obj.el.querySelector('.cel-boton');
  return {
    obj,
    actualizar({ x = 360, y = 600, s = 1, r = 0, op = 1, escalaBoton = 1 } = {}) {
      obj.poner({ x, y, s, r, op });
      if (elBoton) {
        elBoton.setAttribute(
          'transform',
          `translate(160 322) scale(${escalaBoton.toFixed(3)}) translate(-160 -322)`
        );
      }
    },
  };
}

/**
 * Comprobante bancario con borde dentado.
 */
export function crearComprobante(
  padre,
  { folio = 'FOLIO #8492', monto = '$500.00', hora = '10:42 AM', colorAcento = PALETA.azul } = {}
) {
  const trazo = PALETA.tinta;
  const html = `
    <svg viewBox="0 0 280 340" width="280" height="340">
      <path d="M24 20 L256 20 L256 308 L236 324 L216 308 L196 324 L176 308 L156 324 L136 308 L116 324 L96 308 L76 324 L56 308 L36 324 L24 308 Z"
            fill="${PALETA.papel}" stroke="${trazo}" stroke-width="6" stroke-linejoin="round"/>
      <rect x="44" y="42" width="192" height="44" rx="8" fill="${colorAcento}" stroke="${trazo}" stroke-width="4"/>
      <text x="140" y="72" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="22" fill="${PALETA.blanco}">COMPROBANTE</text>
      <text x="140" y="138" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="24" fill="${trazo}">${folio}</text>
      <line x1="48" y1="162" x2="232" y2="162" stroke="${trazo}" stroke-width="3" stroke-dasharray="8 6"/>
      <text x="140" y="218" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="40" fill="${PALETA.verde}">${monto}</text>
      <text x="140" y="266" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="22" fill="${PALETA.aceroMedio}">${hora}</text>
    </svg>`;
  const obj = objeto(padre, html, 280, 340, { sombra: 9, colorSombra: trazo });
  return {
    obj,
    actualizar({ x = 360, y = 600, s = 1, r = 0, op = 1 } = {}) {
      obj.poner({ x, y, s, r, op });
    },
  };
}

/**
 * Sello de impacto grueso (ACREDITADA, PROHIBIDO, DELITO, VERIFICADO, etc.).
 */
export function crearSelloImpacto(padre, { texto = 'SELLADO', color = PALETA.rojo, ancho = 360 } = {}) {
  const trazo = PALETA.tinta;
  const html = `
    <svg viewBox="0 0 ${ancho} 112" width="${ancho}" height="112">
      <rect x="8" y="8" width="${ancho - 16}" height="96" rx="18" fill="${PALETA.papel}" fill-opacity="0.96" stroke="${color}" stroke-width="8"/>
      <rect x="18" y="18" width="${ancho - 36}" height="76" rx="12" fill="none" stroke="${color}" stroke-width="3.5" stroke-dasharray="10 6"/>
      <text x="${ancho / 2}" y="70" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="40" fill="${color}">${texto}</text>
    </svg>`;
  const obj = objeto(padre, html, ancho, 112, { sombra: 7, colorSombra: trazo });
  return {
    obj,
    actualizar({ x = 360, y = 590, s = 1, r = -8, op = 1 } = {}) {
      obj.poner({ x, y, s, r, op });
    },
  };
}

/**
 * Medallón numerado (1, 2, 3, 4) para el Acto 4 de pasos numerados.
 */
export function crearMedallonPaso(padre, { numero = '1', etiqueta = 'PASO', color = PALETA.azul } = {}) {
  const trazo = PALETA.tinta;
  const html = `
    <svg viewBox="0 0 180 180" width="180" height="180">
      <circle cx="90" cy="90" r="76" fill="${color}" stroke="${trazo}" stroke-width="7"/>
      <circle cx="90" cy="90" r="60" fill="${PALETA.papel}" stroke="${trazo}" stroke-width="4"/>
      <text x="90" y="102" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="68" fill="${color}">${numero}</text>
      <rect x="34" y="128" width="112" height="32" rx="10" fill="${PALETA.ambar}" stroke="${trazo}" stroke-width="4"/>
      <text x="90" y="150" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="18" fill="${trazo}">${etiqueta}</text>
    </svg>`;
  const obj = objeto(padre, html, 180, 180, { sombra: 8, colorSombra: trazo });
  return {
    obj,
    actualizar({ x = 160, y = 450, s = 1, r = 0, op = 1 } = {}) {
      obj.poner({ x, y, s, r, op });
    },
  };
}

/**
 * Escudo protector de prevención.
 */
export function crearEscudo(padre, { texto = '10 SEG', color = PALETA.verde } = {}) {
  const trazo = PALETA.tinta;
  const html = `
    <svg viewBox="0 0 260 300" width="260" height="300">
      <path d="M130 18 L236 58 L224 174 C216 232, 172 268, 130 286 C88 268, 44 232, 36 174 L24 58 Z"
            fill="${color}" stroke="${trazo}" stroke-width="7" stroke-linejoin="round"/>
      <path d="M130 40 L212 72 L202 168 C196 212, 162 242, 130 258 C98 242, 64 212, 58 168 L48 72 Z"
            fill="${PALETA.menta}" stroke="${trazo}" stroke-width="4"/>
      <path d="M84 148 L116 182 L180 110" fill="none" stroke="${color}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="64" y="200" width="132" height="38" rx="10" fill="${PALETA.tinta}"/>
      <text x="130" y="226" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="22" fill="${PALETA.ambar}">${texto}</text>
    </svg>`;
  const obj = objeto(padre, html, 260, 300, { sombra: 9, colorSombra: trazo });
  return {
    obj,
    actualizar({ x = 360, y = 590, s = 1, r = 0, op = 1 } = {}) {
      obj.poner({ x, y, s, r, op });
    },
  };
}

/**
 * Balanza legal articulada (brazo y platillos se inclinan con `angulo`).
 */
export function crearBalanza(padre, { color = PALETA.dorado } = {}) {
  const trazo = PALETA.tinta;
  const html = `
    <svg viewBox="0 0 320 280" width="320" height="280">
      <rect x="148" y="48" width="24" height="190" rx="8" fill="${color}" stroke="${trazo}" stroke-width="5"/>
      <rect x="86" y="232" width="148" height="28" rx="10" fill="${PALETA.acero}" stroke="${trazo}" stroke-width="5"/>
      <g class="balanza-brazo">
        <rect x="44" y="64" width="232" height="16" rx="8" fill="${color}" stroke="${trazo}" stroke-width="5"/>
        <circle cx="160" cy="72" r="14" fill="${PALETA.ambar}" stroke="${trazo}" stroke-width="5"/>
        <line x1="66" y1="80" x2="66" y2="156" stroke="${trazo}" stroke-width="4"/>
        <path d="M26 156 L106 156 C100 184, 32 184, 26 156 Z" fill="${PALETA.ambar}" stroke="${trazo}" stroke-width="5"/>
        <line x1="254" y1="80" x2="254" y2="156" stroke="${trazo}" stroke-width="4"/>
        <path d="M214 156 L294 156 C288 184, 220 184, 214 156 Z" fill="${PALETA.azulClaro}" stroke="${trazo}" stroke-width="5"/>
      </g>
    </svg>`;
  const obj = objeto(padre, html, 320, 280, { sombra: 8, colorSombra: trazo });
  const elBrazo = obj.el.querySelector('.balanza-brazo');
  return {
    obj,
    actualizar({ x = 360, y = 600, s = 1, r = 0, op = 1, angulo = 0 } = {}) {
      obj.poner({ x, y, s, r, op });
      if (elBrazo) elBrazo.setAttribute('transform', `rotate(${angulo.toFixed(2)} 160 72)`);
    },
  };
}

/**
 * Escáner QR con haz láser animado.
 */
export function crearEscanerQR(padre, { colorMarco = PALETA.verde } = {}) {
  const trazo = PALETA.tinta;
  const html = `
    <svg viewBox="0 0 280 280" width="280" height="280">
      <rect x="26" y="26" width="228" height="228" rx="22" fill="${PALETA.papel}" stroke="${trazo}" stroke-width="6"/>
      <!-- Esquinas de escáner -->
      <path d="M16 74 L16 16 L74 16 M206 16 L264 16 L264 74 M16 206 L16 264 L74 264 M206 264 L264 264 L264 206"
            fill="none" stroke="${colorMarco}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- Módulos QR limpios -->
      <rect x="54" y="54" width="52" height="52" rx="6" fill="none" stroke="${trazo}" stroke-width="9"/>
      <rect x="70" y="70" width="20" height="20" fill="${trazo}"/>
      <rect x="174" y="54" width="52" height="52" rx="6" fill="none" stroke="${trazo}" stroke-width="9"/>
      <rect x="190" y="70" width="20" height="20" fill="${trazo}"/>
      <rect x="54" y="174" width="52" height="52" rx="6" fill="none" stroke="${trazo}" stroke-width="9"/>
      <rect x="70" y="190" width="20" height="20" fill="${trazo}"/>
      <rect x="128" y="128" width="24" height="24" rx="4" fill="${trazo}"/>
      <rect x="166" y="140" width="22" height="22" rx="4" fill="${trazo}"/>
      <rect x="196" y="176" width="26" height="26" rx="4" fill="${trazo}"/>
      <rect x="136" y="180" width="24" height="40" rx="4" fill="${trazo}"/>
      <!-- Haz láser -->
      <line class="qr-laser" x1="36" y1="60" x2="244" y2="60" stroke="${PALETA.verdeClaro}" stroke-width="7" stroke-linecap="round"/>
    </svg>`;
  const obj = objeto(padre, html, 280, 280, { sombra: 9, colorSombra: trazo });
  const elLaser = obj.el.querySelector('.qr-laser');
  return {
    obj,
    actualizar({ x = 360, y = 590, s = 1, r = 0, op = 1, faseLaser = 0 } = {}) {
      obj.poner({ x, y, s, r, op });
      if (elLaser) {
        const yL = 50 + (0.5 + 0.5 * Math.sin(faseLaser)) * 180;
        elLaser.setAttribute('y1', yL.toFixed(1));
        elLaser.setAttribute('y2', yL.toFixed(1));
      }
    },
  };
}

/**
 * Cronómetro circular articulado con aguja giratoria.
 */
export function crearCronometro(padre, { texto = '24:00', color = PALETA.rojo } = {}) {
  const trazo = PALETA.tinta;
  const html = `
    <svg viewBox="0 0 240 260" width="240" height="260">
      <rect x="96" y="12" width="48" height="22" rx="8" fill="${color}" stroke="${trazo}" stroke-width="5"/>
      <circle cx="120" cy="144" r="96" fill="${PALETA.papel}" stroke="${trazo}" stroke-width="7"/>
      <circle cx="120" cy="144" r="78" fill="none" stroke="${color}" stroke-width="5" stroke-dasharray="10 10"/>
      <g class="crono-aguja">
        <line x1="120" y1="144" x2="120" y2="78" stroke="${color}" stroke-width="8" stroke-linecap="round"/>
      </g>
      <circle cx="120" cy="144" r="10" fill="${trazo}"/>
      <rect x="58" y="170" width="124" height="36" rx="10" fill="${trazo}"/>
      <text x="120" y="195" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="22" fill="${PALETA.ambar}">${texto}</text>
    </svg>`;
  const obj = objeto(padre, html, 240, 260, { sombra: 8, colorSombra: trazo });
  const elAguja = obj.el.querySelector('.crono-aguja');
  return {
    obj,
    actualizar({ x = 360, y = 590, s = 1, r = 0, op = 1, anguloAguja = 0 } = {}) {
      obj.poner({ x, y, s, r, op });
      if (elAguja) elAguja.setAttribute('transform', `rotate(${anguloAguja.toFixed(1)} 120 144)`);
    },
  };
}
