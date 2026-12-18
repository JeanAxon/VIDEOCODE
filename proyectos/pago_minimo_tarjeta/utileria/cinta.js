// Utilería ilustrada SVG de estudio para «pago_minimo_tarjeta» — Concepto: «La cinta sin fin».
// 100 % determinista (hash01, cero Math.random / Date.now / emojis Unicode).
import { objeto, hash01, mezcla, lim, ease, FUENTE, FUENTE_MONO } from '@libreria/papel2d/index.js';

export const C = {
  carbon: '#15171C',
  papelRecibo: '#F8F7F4',
  rosaAlerta: '#FDE8E8',
  coralTrampa: '#F9C9C9',
  grisMetal: '#E2E7EE',
  azulApp: '#DCECFD',
  mentaSolucion: '#D3F5E1',
  cremaDorado: '#FFF4D2',
  rojo: '#E5372B',
  amarillo: '#FFD23F',
  verde: '#12B45C',
  azulBanco: '#1D4E89',
  dorado: '#E0A43B',
  tinta: '#101828',
  blanco: '#FFFFFF',
};

export const FONDO_BEAT = {
  1: C.carbon,
  2: C.papelRecibo,
  3: C.papelRecibo,
  4: C.papelRecibo,
  5: C.rosaAlerta,
  6: C.rosaAlerta,
  7: C.coralTrampa,
  8: C.coralTrampa,
  9: C.grisMetal,
  10: C.grisMetal,
  11: C.grisMetal,
  12: C.carbon,
  13: C.azulApp,
  14: C.azulApp,
  15: C.azulApp,
  16: C.azulApp,
  17: C.mentaSolucion,
  18: C.mentaSolucion,
  19: C.cremaDorado,
  20: C.cremaDorado,
  21: C.papelRecibo,
  22: C.carbon,
};

export const BOMBAS = {
  1: { palabra: 'AÑOS', texto: 'AÑOS PAGANDO', fondo: C.rojo, color: C.blanco },
  2: { palabra: 'CINTA', texto: 'CINTA HACIA ATRÁS', fondo: C.rojo, color: C.blanco },
  3: { palabra: 'TERCERA', texto: 'LA 3ª CIFRA', fondo: C.amarillo, color: C.tinta },
  4: { palabra: 'MULTA', texto: 'SOLO EVITA MULTA', fondo: C.rojo, color: C.blanco },
  5: { palabra: 'EJEMPLO', texto: 'EJEMPLO: 3% MES', fondo: C.amarillo, color: C.tinta },
  6: { palabra: 'DIEZ', texto: 'SOLO $10 A DEUDA', fondo: C.rojo, color: C.blanco },
  7: { palabra: 'DOBLE', texto: 'MÁS DEL DOBLE', fondo: C.rojo, color: C.blanco },
  8: { palabra: 'CRECE', texto: 'LA DEUDA CRECE', fondo: C.rojo, color: C.blanco },
  9: { palabra: 'PUNTAJE', texto: 'SCORE EN ROJO', fondo: C.rojo, color: C.blanco },
  10: { palabra: 'SATURADO', texto: 'TASA MÁS ALTA', fondo: C.rojo, color: C.blanco },
  11: { palabra: 'PIERDES', texto: 'ADIÓS 0% MSI', fondo: C.rojo, color: C.blanco },
  12: { palabra: 'MÍNIMO', texto: '¿QUIÉN EN CASA?', fondo: C.amarillo, color: C.tinta },
  13: { palabra: 'BOTÓN', texto: 'EL BOTÓN VERDE', fondo: C.verde, color: C.blanco },
  14: { palabra: 'CERO', texto: '$0 INTERÉS', fondo: C.verde, color: C.blanco },
  15: { palabra: 'STATEMENT', texto: 'STATEMENT BALANCE', fondo: C.verde, color: C.blanco },
  16: { palabra: 'CONTADO', texto: 'PAGO DE CONTADO', fondo: C.verde, color: C.blanco },
  17: { palabra: 'CUADRO', texto: 'CUADRO DE AÑOS', fondo: C.dorado, color: C.tinta },
  18: { palabra: 'CAPITAL', texto: 'DIRECTO A CAPITAL', fondo: C.verde, color: C.blanco },
  19: { palabra: 'FIJOS', texto: 'PLAN PAGOS FIJOS', fondo: C.verde, color: C.blanco },
  20: { palabra: 'HERRAMIENTA', texto: 'TÚ GANAS', fondo: C.verde, color: C.blanco },
  21: { palabra: 'EFECTIVO', texto: '¿TE ALCANZA HOY?', fondo: C.dorado, color: C.tinta },
  22: { palabra: 'ESTRÉS', texto: '30 DÍAS vs 3 AÑOS', fondo: C.amarillo, color: C.tinta },
};

export const TITULO = {
  1: { texto: 'EL PAGO MÍNIMO', palabraAcento: 'MÍNIMO', colorAcento: C.amarillo, relleno: C.blanco, trazoColor: C.tinta },
  2: { texto: 'NO ES IR AL DÍA', palabraAcento: 'DÍA', colorAcento: C.rojo },
  3: { texto: 'TRES CIFRAS CLAVE', palabraAcento: 'TRES', colorAcento: C.azulBanco },
  4: { texto: 'PARA QUÉ SIRVE', palabraAcento: 'SIRVE', colorAcento: C.rojo },
  5: { texto: 'EJEMPLO: MIL DÓLARES', palabraAcento: 'EJEMPLO', colorAcento: C.rojo },
  6: { texto: 'ADÓNDE VA TU PAGO', palabraAcento: 'PAGO', colorAcento: C.rojo },
  7: { texto: 'INTERÉS SOBRE INTERÉS', palabraAcento: 'INTERÉS', colorAcento: C.rojo },
  8: { texto: 'SI SIGUES COMPRANDO', palabraAcento: 'COMPRANDO', colorAcento: C.rojo },
  9: { texto: 'USO DE TU LÍNEA', palabraAcento: 'LÍNEA', colorAcento: C.rojo },
  10: { texto: 'CRÉDITOS MÁS CAROS', palabraAcento: 'CAROS', colorAcento: C.rojo },
  11: { texto: 'MESES SIN INTERESES', palabraAcento: 'INTERESES', colorAcento: C.rojo },
  12: { texto: 'LA TRAMPA DEL ALIVIO', palabraAcento: 'ALIVIO', colorAcento: C.amarillo, relleno: C.blanco, trazoColor: C.tinta },
  13: { texto: 'EL BOTÓN CORRECTO', palabraAcento: 'BOTÓN', colorAcento: C.verde },
  14: { texto: 'MÉXICO: SIN INTERESES', palabraAcento: 'MÉXICO', colorAcento: C.verde },
  15: { texto: 'EE. UU.: STATEMENT BALANCE', palabraAcento: 'STATEMENT', colorAcento: C.verde },
  16: { texto: 'LATAM: PAGO DE CONTADO', palabraAcento: 'CONTADO', colorAcento: C.verde },
  17: { texto: 'LA CIFRA 3 ESCONDIDA', palabraAcento: 'CIFRA', colorAcento: C.dorado },
  18: { texto: 'SALIR DE LA CINTA', palabraAcento: 'SALIR', colorAcento: C.verde },
  19: { texto: '¿Y SI NO TE ALCANZA?', palabraAcento: 'ALCANZA', colorAcento: C.azulBanco },
  20: { texto: 'USA LA TARJETA BIEN', palabraAcento: 'BIEN', colorAcento: C.verde },
  21: { texto: 'REGLA DE ORO', palabraAcento: 'ORO', colorAcento: C.dorado },
  22: { texto: 'ROMPE EL MÍNIMO', palabraAcento: 'MÍNIMO', colorAcento: C.amarillo, relleno: C.blanco, trazoColor: C.tinta },
};

export const TRANSICIONES = {
  1: { tipo: 'X1', color: C.rojo, dir: 'der' },
  2: { tipo: 'X2', color: C.blanco },
  3: { tipo: 'X3', color: C.amarillo },
  4: { tipo: 'X4', color: C.rojo },
  5: { tipo: 'X1', color: C.tinta, dir: 'izq' },
  6: { tipo: 'X2', color: C.rojo },
  7: { tipo: 'X3', color: C.tinta },
  8: { tipo: 'X4', color: C.blanco },
  9: { tipo: 'X1', color: C.azulBanco, dir: 'der' },
  10: { tipo: 'X2', color: C.rojo },
  11: { tipo: 'X3', color: C.carbon },
  12: { tipo: 'X1', color: C.azulApp, dir: 'izq' },
  13: { tipo: 'X2', color: C.blanco },
  14: { tipo: 'X3', color: C.verde },
  15: { tipo: 'X4', color: C.azulBanco },
  16: { tipo: 'X1', color: C.mentaSolucion, dir: 'der' },
  17: { tipo: 'X2', color: C.dorado },
  18: { tipo: 'X3', color: C.verde },
  19: { tipo: 'X1', color: C.cremaDorado, dir: 'izq' },
  20: { tipo: 'X4', color: C.blanco },
  21: { tipo: 'X2', color: C.carbon },
};

export function transicionDe(num) {
  if (num === 1) return { entra: null, sale: TRANSICIONES[1] };
  return { entra: TRANSICIONES[num - 1] || null, sale: TRANSICIONES[num] || null };
}

export function titularDe(num) {
  const cfg = TITULO[num];
  return {
    texto: cfg.texto,
    palabraAcento: cfg.palabraAcento,
    colorAcento: cfg.colorAcento,
    relleno: cfg.relleno || C.tinta,
    trazoColor: cfg.trazoColor || C.blanco,
    y: 132,
  };
}

export function bombaDe(num) {
  const cfg = BOMBAS[num];
  return {
    texto: cfg.texto,
    fondo: cfg.fondo,
    color: cfg.color,
    y: 288,
  };
}

// ============================================================================
// FONDO + MEDIO + FRENTE VIVO (4 capas garantizadas y movimiento continuo)
// ============================================================================
export function poblarFondoCinta(capas, estilo = 'cinta', semilla = 1) {
  const oscuro = estilo === 'oscuro' || estilo === 'espejo' || estilo === 'cierre';
  const colorLinea = oscuro ? 'rgba(229,55,43,0.16)' : 'rgba(16,24,40,0.07)';
  const colorAcento = estilo === 'solucion' ? 'rgba(18,180,92,0.16)' : estilo === 'dorado' ? 'rgba(224,164,59,0.20)' : colorLinea;

  // Capa FONDO: franjas o cuadrícula móvil
  const fondoSvg = objeto(
    capas.fondo,
    `<svg width="900" height="1440" viewBox="0 0 900 1440">
      <g data-parte="patron" opacity="0.95">
        ${Array.from({ length: 18 }, (_, i) => {
          const y = i * 88 - 80;
          return estilo === 'cuadricula'
            ? `<line x1="0" y1="${y}" x2="900" y2="${y}" stroke="${colorLinea}" stroke-width="2.5"/>`
            : `<rect x="-80" y="${y}" width="1060" height="32" fill="${i % 2 === 0 ? colorAcento : 'transparent'}" transform="rotate(-14 450 ${y})"/>`;
        }).join('')}
        ${estilo === 'cuadricula'
          ? Array.from({ length: 12 }, (_, i) => `<line x1="${i * 80}" y1="0" x2="${i * 80}" y2="1440" stroke="${colorLinea}" stroke-width="2"/>`).join('')
          : ''}
      </g>
    </svg>`,
    900,
    1440,
    { sombra: 0 }
  );
  fondoSvg.poner({ x: 360, y: 640, s: 1, r: 0, op: 1 });

  // Capa MEDIO: engranaje / reloj / rayos escenográficos
  const medioSvg = objeto(
    capas.medio,
    `<svg width="680" height="680" viewBox="0 0 680 680">
      <g data-parte="rueda" transform="translate(340 340)">
        <circle r="245" fill="none" stroke="${oscuro ? 'rgba(255,210,63,0.14)' : 'rgba(16,24,40,0.08)'}" stroke-width="18" stroke-dasharray="36 24"/>
        <circle r="175" fill="none" stroke="${oscuro ? 'rgba(229,55,43,0.18)' : 'rgba(29,78,137,0.08)'}" stroke-width="8" stroke-dasharray="14 14"/>
        ${Array.from({ length: 12 }, (_, i) => {
          const ang = i * 30;
          return `<line x1="0" y1="-260" x2="0" y2="-290" stroke="${oscuro ? 'rgba(255,255,255,0.12)' : 'rgba(16,24,40,0.09)'}" stroke-width="7" stroke-linecap="round" transform="rotate(${ang})"/>`;
        }).join('')}
      </g>
    </svg>`,
    680,
    680,
    { sombra: 0 }
  );
  medioSvg.poner({ x: 360, y: 580, s: 1, r: 0, op: 1 });

  // Capa FRENTE: 10 partículas deterministas flotantes (monedas/chispas/símbolos)
  const colPart = estilo === 'solucion'
    ? [C.verde, C.amarillo, C.blanco]
    : estilo === 'dorado'
    ? [C.dorado, C.amarillo, C.verde]
    : oscuro
    ? [C.rojo, C.amarillo, C.blanco]
    : [C.rojo, C.azulBanco, C.amarillo];

  const particulas = Array.from({ length: 10 }, (_, i) => {
    const r1 = hash01(semilla * 97 + i * 13 + 3);
    const r2 = hash01(semilla * 53 + i * 29 + 7);
    const r3 = hash01(semilla * 31 + i * 17 + 11);
    const col = colPart[i % colPart.length];
    const tam = 18 + Math.round(r3 * 16);
    const esCirculo = i % 2 === 0;
    const html = esCirculo
      ? `<svg width="${tam}" height="${tam}" viewBox="0 0 32 32"><circle cx="16" cy="16" r="12" fill="${col}" stroke="${C.tinta}" stroke-width="3"/></svg>`
      : `<svg width="${tam}" height="${tam}" viewBox="0 0 32 32"><polygon points="16,2 20,12 30,16 20,20 16,30 12,20 2,16 12,12" fill="${col}" stroke="${C.tinta}" stroke-width="2.5"/></svg>`;
    const obj = objeto(capas.frente, html, tam, tam, { sombra: 0 });
    return {
      obj,
      xBase: i % 2 === 0 ? 44 + r1 * 120 : 540 + r1 * 110,
      yBase: 360 + r2 * 460,
      velY: 22 + r3 * 34,
      fase: r1 * 6.28,
      dir: i % 2 === 0 ? 1 : -1,
    };
  });

  const patronEl = fondoSvg.el.querySelector('[data-parte="patron"]');
  const ruedaEl = medioSvg.el.querySelector('[data-parte="rueda"]');

  return {
    actualizar(t, _dur = 6, impulso = 0) {
      const despl = (t * 28) % 88;
      if (patronEl) patronEl.setAttribute('transform', `translate(0, ${despl.toFixed(1)})`);
      if (ruedaEl) {
        const ang = (t * 14 + impulso * 28) % 360;
        const esc = 1 + impulso * 0.08 + Math.sin(t * 2.2) * 0.015;
        ruedaEl.setAttribute('transform', `translate(340 340) rotate(${ang.toFixed(1)}) scale(${esc.toFixed(3)})`);
      }
      for (let i = 0; i < particulas.length; i++) {
        const p = particulas[i];
        const yCiclo = 355 + (((p.yBase - 355) - t * p.velY) % 485 + 485) % 485;
        const xOsc = p.xBase + Math.sin(t * 1.9 + p.fase) * (14 + impulso * 16) * p.dir;
        const rot = (t * 45 * p.dir + p.fase * 57) % 360;
        p.obj.poner({ x: xOsc, y: yCiclo, s: 0.85 + impulso * 0.25, r: rot, op: 0.55 + Math.sin(t * 2.5 + p.fase) * 0.2 });
      }
    },
  };
}

// ============================================================================
// 1. CINTA CORREDORA CON RODILLOS GIRATORIOS + BILLETE CORRIENDO (B01, B02, B18, B22)
// ============================================================================
export function crearCintaCorredora(padre) {
  const w = 580;
  const h = 420;
  const html = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <!-- Recibo flotante arriba -->
    <g data-parte="etiqueta-arriba" transform="translate(290 54)">
      <rect x="-150" y="-32" width="300" height="62" rx="14" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="4.5"/>
      <rect x="-136" y="-20" width="272" height="38" rx="8" fill="${C.rojo}" data-parte="btn-minimo"/>
      <text x="0" y="7" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="24" fill="${C.blanco}" data-parte="txt-btn">PAGO MÍNIMO</text>
    </g>

    <!-- Palanca de freno verde (oculta salvo al frenar) -->
    <g data-parte="palanca" transform="translate(510 215)" opacity="0">
      <rect x="-16" y="-85" width="32" height="90" rx="10" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4"/>
      <circle cx="0" cy="-92" r="22" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="4"/>
    </g>

    <!-- Billete verde con piernas corriendo -->
    <g data-parte="billete" transform="translate(290 198)">
      <!-- Pierna trasera -->
      <path data-parte="pierna-a" d="M-22 36 L-44 76 L-26 84" fill="none" stroke="${C.tinta}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- Pierna delantera -->
      <path data-parte="pierna-b" d="M22 36 L48 72 L66 66" fill="none" stroke="${C.tinta}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- Cuerpo billete -->
      <rect x="-86" y="-44" width="172" height="86" rx="14" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4.5"/>
      <rect x="-72" y="-32" width="144" height="62" rx="8" fill="#5CE191" stroke="${C.tinta}" stroke-width="2.5"/>
      <circle cx="0" cy="-1" r="25" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="3.5"/>
      <text x="0" y="9" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="30" fill="${C.tinta}">$</text>
      <!-- Ojos de esfuerzo -->
      <circle cx="-44" cy="-10" r="6" fill="${C.tinta}"/>
      <circle cx="-26" cy="-10" r="6" fill="${C.tinta}"/>
      <path d="M-46 8 Q-35 2 -24 8" fill="none" stroke="${C.tinta}" stroke-width="3.5" stroke-linecap="round"/>
      <!-- Gota sudor -->
      <path data-parte="sudor" d="M62 -36 Q72 -24 62 -16 Q52 -24 62 -36 Z" fill="#60A5FA" stroke="${C.tinta}" stroke-width="2.5"/>
    </g>

    <!-- Chispas de fricción -->
    <g data-parte="chispas" opacity="0">
      <polygon points="150,275 166,262 158,284 176,288 152,294 140,282" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="2.5"/>
      <polygon points="118,262 132,254 126,272 138,278 118,278" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="2"/>
    </g>

    <!-- Base y banda de la cinta caminadora -->
    <g transform="translate(0 280)">
      <!-- Sombra base -->
      <rect x="44" y="88" width="492" height="22" rx="11" fill="rgba(16,24,40,0.28)"/>
      <!-- Chasis cinta -->
      <rect data-parte="banda-fondo" x="34" y="0" width="512" height="86" rx="43" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5"/>
      <rect x="52" y="14" width="476" height="58" rx="29" fill="#991B1B" data-parte="banda-interior"/>

      <!-- Flechas que corren hacia atrás (recortadas) -->
      <clipPath id="clip-banda-cinta">
        <rect x="78" y="16" width="424" height="54" rx="26"/>
      </clipPath>
      <g clip-path="url(#clip-banda-cinta)">
        <g data-parte="flechas">
          ${Array.from({ length: 8 }, (_, i) => {
            const x = i * 76 - 40;
            return `<polygon points="${x + 36},26 ${x + 12},43 ${x + 36},60 ${x + 48},60 ${x + 24},43 ${x + 48},26" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="2"/>`;
          }).join('')}
        </g>
      </g>

      <!-- Rodillo izquierdo -->
      <g data-parte="rodillo-izq" transform="translate(77 43)">
        <circle r="32" fill="#CBD5E1" stroke="${C.tinta}" stroke-width="4.5"/>
        <line x1="-22" y1="0" x2="22" y2="0" stroke="${C.tinta}" stroke-width="4.5"/>
        <line x1="0" y1="-22" x2="0" y2="22" stroke="${C.tinta}" stroke-width="4.5"/>
        <circle r="9" fill="${C.tinta}"/>
      </g>
      <!-- Rodillo derecho -->
      <g data-parte="rodillo-der" transform="translate(503 43)">
        <circle r="32" fill="#CBD5E1" stroke="${C.tinta}" stroke-width="4.5"/>
        <line x1="-22" y1="0" x2="22" y2="0" stroke="${C.tinta}" stroke-width="4.5"/>
        <line x1="0" y1="-22" x2="0" y2="22" stroke="${C.tinta}" stroke-width="4.5"/>
        <circle r="9" fill="${C.tinta}"/>
      </g>
    </g>
  </svg>`;

  const obj = objeto(padre, html, w, h, { sombra: 0 });
  const rodIzq = obj.el.querySelector('[data-parte="rodillo-izq"]');
  const rodDer = obj.el.querySelector('[data-parte="rodillo-der"]');
  const flechas = obj.el.querySelector('[data-parte="flechas"]');
  const billete = obj.el.querySelector('[data-parte="billete"]');
  const piernaA = obj.el.querySelector('[data-parte="pierna-a"]');
  const piernaB = obj.el.querySelector('[data-parte="pierna-b"]');
  const chispas = obj.el.querySelector('[data-parte="chispas"]');
  const palanca = obj.el.querySelector('[data-parte="palanca"]');
  const bandaFondo = obj.el.querySelector('[data-parte="banda-fondo"]');
  const bandaInt = obj.el.querySelector('[data-parte="banda-interior"]');
  const btnMin = obj.el.querySelector('[data-parte="btn-minimo"]');
  const txtBtn = obj.el.querySelector('[data-parte="txt-btn"]');

  let velExtra = 0;
  let frenoQ = 0;

  return {
    obj,
    pos(x, y, s = 1, r = 0, op = 1) { obj.poner({ x, y, s, r, op }); },
    op(a) { obj.poner({ op: a }); },
    acelerar(q) { velExtra = lim(q, 0, 1); },
    frenarVerde(q) {
      frenoQ = lim(q, 0, 1);
      if (palanca) {
        palanca.setAttribute('opacity', frenoQ > 0.02 ? '1' : '0');
        palanca.setAttribute('transform', `translate(510 215) rotate(${mezcla(-35, 38, ease.out(frenoQ)).toFixed(1)})`);
      }
      const esVerde = frenoQ > 0.55;
      if (bandaFondo) bandaFondo.setAttribute('fill', esVerde ? C.verde : C.rojo);
      if (bandaInt) bandaInt.setAttribute('fill', esVerde ? '#0B6E38' : '#991B1B');
      if (btnMin) btnMin.setAttribute('fill', esVerde ? C.verde : C.rojo);
      if (txtBtn) txtBtn.textContent = esVerde ? 'CINTA FRENADA' : 'PAGO MÍNIMO';
    },
    rodar(t, velBase = 1) {
      const factorFreno = 1 - ease.out(frenoQ);
      const vel = (velBase + velExtra * 1.45) * factorFreno;
      const ang = -(t * 240 * vel) % 360;
      const despl = -((t * 160 * vel) % 76);
      if (rodIzq) rodIzq.setAttribute('transform', `translate(77 43) rotate(${ang.toFixed(1)})`);
      if (rodDer) rodDer.setAttribute('transform', `translate(503 43) rotate(${ang.toFixed(1)})`);
      if (flechas) flechas.setAttribute('transform', `translate(${despl.toFixed(1)} 0)`);

      // Billete corriendo y patinando
      const paso = Math.sin(t * (10 + velExtra * 8) * Math.max(0.15, factorFreno));
      const salto = Math.abs(paso) * 14 * factorFreno;
      const bx = 290 - velExtra * 42 * factorFreno + Math.sin(t * 3.1) * 8;
      const brot = -4 - velExtra * 8 * factorFreno + paso * 5 * factorFreno;
      if (billete) billete.setAttribute('transform', `translate(${bx.toFixed(1)} ${(196 - salto).toFixed(1)}) rotate(${brot.toFixed(1)})`);
      if (piernaA) piernaA.setAttribute('transform', `rotate(${(paso * 28).toFixed(1)} -22 36)`);
      if (piernaB) piernaB.setAttribute('transform', `rotate(${(-paso * 28).toFixed(1)} 22 36)`);
      if (chispas) chispas.setAttribute('opacity', (velExtra > 0.25 && factorFreno > 0.2 ? 0.65 + Math.abs(paso) * 0.35 : 0).toFixed(2));
    },
  };
}

// ============================================================================
// 2. RECIBO GIGANTE + CANDADO CIFRA #3 + LUPA (B03, B17)
// ============================================================================
export function crearReciboGigante(padre) {
  const w = 520;
  const h = 460;
  const html = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <g data-parte="hoja">
      <!-- Papel recibo con dientes arriba y abajo -->
      <path d="M80 28 L104 12 L128 28 L152 12 L176 28 L200 12 L224 28 L248 12 L272 28 L296 12 L320 28 L344 12 L368 28 L392 12 L416 28 L440 12 L440 426 L416 442 L392 426 L368 442 L344 426 L320 442 L296 426 L272 442 L248 426 L224 442 L200 426 L176 442 L152 426 L128 442 L104 426 L80 442 Z"
        fill="${C.blanco}" stroke="${C.tinta}" stroke-width="5"/>
      <rect x="108" y="48" width="304" height="44" rx="8" fill="${C.azulBanco}"/>
      <text x="260" y="78" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="${C.blanco}">ESTADO DE CUENTA</text>

      <!-- Cifra 1 -->
      <rect x="108" y="110" width="304" height="58" rx="10" fill="#FEF2F2" stroke="${C.tinta}" stroke-width="3"/>
      <circle cx="136" cy="139" r="16" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="2.5"/>
      <text x="136" y="146" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="${C.blanco}">1</text>
      <text x="166" y="147" font-family="${FUENTE}" font-weight="800" font-size="21" fill="${C.tinta}">PAGO MÍNIMO</text>

      <!-- Cifra 2 -->
      <rect x="108" y="182" width="304" height="58" rx="10" fill="#ECFDF5" stroke="${C.tinta}" stroke-width="3"/>
      <circle cx="136" cy="211" r="16" fill="${C.verde}" stroke="${C.tinta}" stroke-width="2.5"/>
      <text x="136" y="218" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="${C.blanco}">2</text>
      <text x="166" y="219" font-family="${FUENTE}" font-weight="800" font-size="21" fill="${C.tinta}">PAGO TOTAL</text>

      <!-- Cifra 3 (cuadro escondido -> se revela en B17) -->
      <g data-parte="cifra3" transform="translate(260 326)">
        <rect x="-152" y="-66" width="304" height="132" rx="14" fill="#FFFBEB" stroke="${C.tinta}" stroke-width="4"/>
        <!-- Contenido revelado -->
        <g data-parte="cuadro-revelado" opacity="0">
          <rect x="-140" y="-54" width="280" height="32" rx="6" fill="${C.dorado}"/>
          <text x="0" y="-32" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="${C.tinta}">SI PAGAS SOLO MÍNIMO</text>
          <!-- Reloj + AÑOS -->
          <circle cx="-86" cy="20" r="24" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="3"/>
          <path d="M-86 8 L-86 20 L-76 26" fill="none" stroke="${C.blanco}" stroke-width="3.5" stroke-linecap="round"/>
          <text x="-50" y="16" font-family="${FUENTE}" font-weight="900" font-size="20" fill="${C.rojo}">AÑOS</text>
          <text x="-50" y="38" font-family="${FUENTE}" font-weight="800" font-size="16" fill="${C.tinta}">EN SALIR</text>
          <!-- Billetes + COSTO -->
          <rect x="40" y="2" width="42" height="32" rx="6" fill="${C.verde}" stroke="${C.tinta}" stroke-width="3"/>
          <text x="61" y="25" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="20" fill="${C.blanco}">$</text>
          <text x="90" y="16" font-family="${FUENTE}" font-weight="900" font-size="18" fill="${C.tinta}">2×–3×</text>
          <text x="90" y="38" font-family="${FUENTE}" font-weight="800" font-size="14" fill="${C.tinta}">COSTO</text>
        </g>

        <!-- Tapa candado ??? -->
        <g data-parte="tapa-candado">
          <rect x="-144" y="-58" width="288" height="116" rx="10" fill="${C.tinta}"/>
          <rect x="-132" y="-14" width="264" height="30" rx="6" fill="${C.rojo}" transform="rotate(-6)"/>
          <text x="0" y="8" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="22" fill="${C.amarillo}" transform="rotate(-6)">3ª CIFRA · ???</text>
          <!-- Candado -->
          <g transform="translate(96 -8)">
            <path d="M-16 -16 V-28 A16 16 0 0 1 16 -28 V-16" fill="none" stroke="${C.amarillo}" stroke-width="6"/>
            <rect x="-22" y="-16" width="44" height="36" rx="8" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="3.5"/>
            <circle cx="0" cy="0" r="5" fill="${C.tinta}"/>
          </g>
        </g>
      </g>
    </g>

    <!-- Llave dorada (B17) -->
    <g data-parte="llave" transform="translate(460 320)" opacity="0">
      <circle cx="0" cy="0" r="22" fill="${C.dorado}" stroke="${C.tinta}" stroke-width="4"/>
      <circle cx="0" cy="0" r="8" fill="${C.mentaSolucion}" stroke="${C.tinta}" stroke-width="3"/>
      <rect x="-62" y="-7" width="44" height="14" rx="4" fill="${C.dorado}" stroke="${C.tinta}" stroke-width="4"/>
      <rect x="-56" y="7" width="10" height="14" fill="${C.dorado}" stroke="${C.tinta}" stroke-width="3"/>
      <rect x="-40" y="7" width="10" height="10" fill="${C.dorado}" stroke="${C.tinta}" stroke-width="3"/>
    </g>

    <!-- Lupa gigante -->
    <g data-parte="lupa" transform="translate(390 315)">
      <line x1="36" y1="36" x2="88" y2="88" stroke="${C.tinta}" stroke-width="18" stroke-linecap="round"/>
      <line x1="36" y1="36" x2="86" y2="86" stroke="${C.azulBanco}" stroke-width="10" stroke-linecap="round"/>
      <circle cx="0" cy="0" r="54" fill="rgba(255,210,63,0.22)" stroke="${C.tinta}" stroke-width="8"/>
      <path d="M-28 -22 A34 34 0 0 1 14 -30" fill="none" stroke="${C.blanco}" stroke-width="6" stroke-linecap="round"/>
    </g>
  </svg>`;

  const obj = objeto(padre, html, w, h, { sombra: 0 });
  const hoja = obj.el.querySelector('[data-parte="hoja"]');
  const cifra3 = obj.el.querySelector('[data-parte="cifra3"]');
  const tapa = obj.el.querySelector('[data-parte="tapa-candado"]');
  const revelado = obj.el.querySelector('[data-parte="cuadro-revelado"]');
  const lupa = obj.el.querySelector('[data-parte="lupa"]');
  const llave = obj.el.querySelector('[data-parte="llave"]');

  return {
    obj,
    pos(x, y, s = 1, r = 0, op = 1) { obj.poner({ x, y, s, r, op }); },
    op(a) { obj.poner({ op: a }); },
    desenrollar(q) {
      const e = ease.out(lim(q, 0, 1));
      if (hoja) hoja.setAttribute('transform', `translate(0 ${(1 - e) * -90}) scale(1 ${(0.55 + e * 0.45).toFixed(3)})`);
    },
    vibrarCifra3(t, intensidad = 1) {
      const vib = Math.sin(t * 26) * 4 * intensidad;
      const esc = 1 + intensidad * 0.14 + Math.sin(t * 6) * 0.03;
      if (cifra3) cifra3.setAttribute('transform', `translate(${(260 + vib).toFixed(1)} 326) scale(${esc.toFixed(3)})`);
      if (lupa) lupa.setAttribute('transform', `translate(${(365 + Math.cos(t * 2.4) * 28).toFixed(1)} ${(318 + Math.sin(t * 2.4) * 18).toFixed(1)}) rotate(${(Math.sin(t * 2) * 8).toFixed(1)})`);
    },
    abrirCandadoYZoom(q, t = 0) {
      const k = lim(q, 0, 1);
      if (llave) {
        llave.setAttribute('opacity', k > 0.05 && k < 0.72 ? '1' : '0');
        llave.setAttribute('transform', `translate(${mezcla(470, 355, ease.out(lim(k * 2, 0, 1))).toFixed(1)} 320) rotate(${(k * 90).toFixed(1)})`);
      }
      const abierto = ease.out(lim((k - 0.35) / 0.45, 0, 1));
      if (tapa) {
        tapa.setAttribute('opacity', (1 - abierto).toFixed(2));
        tapa.setAttribute('transform', `translate(0 ${(abierto * -80).toFixed(1)}) rotate(${(abierto * 18).toFixed(1)})`);
      }
      if (revelado) revelado.setAttribute('opacity', abierto.toFixed(2));
      if (cifra3) {
        const esc = 1 + abierto * 0.24 + Math.sin(t * 3.5) * 0.02;
        cifra3.setAttribute('transform', `translate(260 ${(326 - abierto * 14).toFixed(1)}) scale(${esc.toFixed(3)})`);
      }
      if (lupa) {
        lupa.setAttribute('transform', `translate(${(260 + Math.sin(t * 1.8) * 65).toFixed(1)} ${(310 + Math.cos(t * 2.2) * 12).toFixed(1)}) scale(${(1 + abierto * 0.2).toFixed(2)})`);
      }
    },
  };
}

// ============================================================================
// 3. ESCUDO DIMINUTO VS MONTAÑA ROJA DE DEUDA (B04)
// ============================================================================
export function crearEscudoYMonto(padre) {
  const w = 580;
  const h = 420;
  const html = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <!-- Montaña roja gigante de deuda -->
    <g data-parte="montana" transform="translate(360 365)">
      <polygon points="-210,0 -70,-290 40,-180 120,-315 215,0" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
      <polygon points="-70,-290 -18,-220 40,-180 120,-315 80,-220" fill="#B91C1C" opacity="0.55"/>
      <!-- Grietas -->
      <path d="M-20 -210 L-5 -165 L-26 -130 L-10 -85" fill="none" stroke="${C.tinta}" stroke-width="4" stroke-linecap="round"/>
      <path d="M110 -260 L90 -205 L118 -160" fill="none" stroke="${C.tinta}" stroke-width="4" stroke-linecap="round"/>
      <!-- Símbolo $ gigante -->
      <circle cx="30" cy="-105" r="46" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="4.5"/>
      <text x="30" y="-88" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="52" fill="${C.tinta}">$</text>
      <text x="30" y="-26" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="26" fill="${C.blanco}">DEUDA INTACTA</text>
    </g>

    <!-- Piedritas cayendo -->
    <g data-parte="piedras">
      <circle cx="240" cy="140" r="8" fill="${C.tinta}"/>
      <circle cx="465" cy="120" r="10" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="2.5"/>
      <circle cx="320" cy="95" r="7" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="2"/>
    </g>

    <!-- Escudito pequeño azul a la izquierda -->
    <g data-parte="escudo" transform="translate(116 286)">
      <path d="M0 -68 L56 -46 V10 C56 48 26 70 0 82 C-26 70 -56 48 -56 10 V-46 Z" fill="${C.azulBanco}" stroke="${C.tinta}" stroke-width="4.5"/>
      <text x="0" y="-6" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="${C.blanco}">SIN</text>
      <text x="0" y="18" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="${C.amarillo}">MULTA</text>
    </g>

    <!-- Sello golpeador -->
    <g data-parte="sello" transform="translate(145 148) rotate(-12)" opacity="0">
      <rect x="-112" y="-30" width="224" height="60" rx="10" fill="${C.blanco}" stroke="${C.rojo}" stroke-width="5"/>
      <text x="0" y="8" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="${C.rojo}">SOLO MULTA</text>
    </g>
  </svg>`;

  const obj = objeto(padre, html, w, h, { sombra: 0 });
  const montana = obj.el.querySelector('[data-parte="montana"]');
  const escudo = obj.el.querySelector('[data-parte="escudo"]');
  const sello = obj.el.querySelector('[data-parte="sello"]');
  const piedras = obj.el.querySelector('[data-parte="piedras"]');

  return {
    obj,
    pos(x, y, s = 1, r = 0, op = 1) { obj.poner({ x, y, s, r, op }); },
    op(a) { obj.poner({ op: a }); },
    golpearEscudo(q) {
      const k = lim(q, 0, 1);
      const e = ease.out(k);
      if (sello) {
        sello.setAttribute('opacity', k > 0.02 ? '1' : '0');
        sello.setAttribute('transform', `translate(145 ${mezcla(90, 152, e).toFixed(1)}) rotate(-12) scale(${mezcla(1.5, 1, e).toFixed(2)})`);
      }
      const reb = Math.sin(k * Math.PI) * 14;
      if (escudo) escudo.setAttribute('transform', `translate(116 ${(286 + reb).toFixed(1)}) rotate(${(-reb * 0.6).toFixed(1)})`);
    },
    pesarMontana(t, sacudida = 0) {
      const dx = Math.sin(t * 28) * 6 * sacudida;
      const scY = 1 + Math.sin(t * 2.1) * 0.02;
      if (montana) montana.setAttribute('transform', `translate(${(360 + dx).toFixed(1)} 365) scale(1 ${scY.toFixed(3)})`);
      if (piedras) piedras.setAttribute('transform', `translate(0 ${((t * 70) % 210).toFixed(1)})`);
    },
  };
}

// ============================================================================
// 4. BILLETE $40 PARTIDO CON TIJERA -> $30 EN LLAMAS + $10 A DEUDA (B05, B06)
// ============================================================================
export function crearBilleteTijera(padre) {
  const w = 580;
  const h = 440;
  const html = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <!-- Embudo izquierdo: INTERÉS (BANCO) -->
    <g transform="translate(175 340)">
      <polygon points="-105,-34 105,-34 45,38 -45,38" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4.5" stroke-linejoin="round"/>
      <rect x="-92" y="42" width="184" height="36" rx="8" fill="${C.tinta}"/>
      <text x="0" y="67" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="${C.amarillo}">BANCO: INTERÉS</text>
    </g>

    <!-- Embudo derecho: TU DEUDA -->
    <g transform="translate(445 340)">
      <polygon points="-76,-34 76,-34 32,38 -32,38" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4.5" stroke-linejoin="round"/>
      <rect x="-78" y="42" width="156" height="36" rx="8" fill="${C.tinta}"/>
      <text x="0" y="67" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="${C.blanco}">TU DEUDA</text>
    </g>

    <!-- Mitad grande $30 (se quema y vuela al banco) -->
    <g data-parte="parte-30" transform="translate(230 165)">
      <rect x="-135" y="-58" width="235" height="116" rx="12" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4.5" data-parte="rect-30"/>
      <text x="-18" y="14" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="54" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="2">$30</text>
      <!-- Llamas sobre $30 -->
      <g data-parte="llamas" opacity="0">
        <path d="M-90 -58 Q-70 -122 -42 -66 Q-15 -140 16 -68 Q45 -125 68 -58 Z" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="3.5"/>
        <path d="M-65 -58 Q-45 -102 -20 -64 Q5 -114 28 -64 Q48 -98 55 -58 Z" fill="${C.amarillo}"/>
      </g>
    </g>

    <!-- Tirita chica $10 (cae a tu deuda) -->
    <g data-parte="parte-10" transform="translate(390 165)">
      <rect x="-52" y="-58" width="104" height="116" rx="12" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4.5"/>
      <text x="0" y="12" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="40" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="2">$10</text>
    </g>

    <!-- Tijeras metálicas -->
    <g data-parte="tijeras" transform="translate(335 76)">
      <g data-parte="hoja-a" transform="rotate(-24)">
        <polygon points="0,0 16,-8 18,124 2,130" fill="#E2E8F0" stroke="${C.tinta}" stroke-width="4"/>
        <circle cx="-12" cy="-26" r="18" fill="none" stroke="${C.rojo}" stroke-width="8"/>
      </g>
      <g data-parte="hoja-b" transform="rotate(24)">
        <polygon points="0,0 -16,-8 -18,124 -2,130" fill="#CBD5E1" stroke="${C.tinta}" stroke-width="4"/>
        <circle cx="12" cy="-26" r="18" fill="none" stroke="${C.rojo}" stroke-width="8"/>
      </g>
      <circle cx="0" cy="8" r="8" fill="${C.tinta}"/>
    </g>
  </svg>`;

  const obj = objeto(padre, html, w, h, { sombra: 0 });
  const parte30 = obj.el.querySelector('[data-parte="parte-30"]');
  const rect30 = obj.el.querySelector('[data-parte="rect-30"]');
  const llamas = obj.el.querySelector('[data-parte="llamas"]');
  const parte10 = obj.el.querySelector('[data-parte="parte-10"]');
  const tijeras = obj.el.querySelector('[data-parte="tijeras"]');
  const hojaA = obj.el.querySelector('[data-parte="hoja-a"]');
  const hojaB = obj.el.querySelector('[data-parte="hoja-b"]');

  return {
    obj,
    pos(x, y, s = 1, r = 0, op = 1) { obj.poner({ x, y, s, r, op }); },
    op(a) { obj.poner({ op: a }); },
    cortar(q) {
      const k = lim(q, 0, 1);
      const cierre = ease.out(k);
      const ang = mezcla(28, 3, cierre);
      if (hojaA) hojaA.setAttribute('transform', `rotate(${(-ang).toFixed(1)})`);
      if (hojaB) hojaB.setAttribute('transform', `rotate(${ang.toFixed(1)})`);
      if (tijeras) tijeras.setAttribute('transform', `translate(335 ${mezcla(56, 136, cierre).toFixed(1)})`);
    },
    quemar30(t, q = 1) {
      const k = ease.out(lim(q, 0, 1));
      const x = mezcla(230, 185, k);
      const y = mezcla(165, 226, k) + Math.sin(t * 7) * 5 * k;
      const rot = -k * 12 + Math.sin(t * 9) * 3 * k;
      if (parte30) parte30.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`);
      if (rect30) rect30.setAttribute('fill', k > 0.35 ? C.rojo : C.verde);
      if (llamas) {
        llamas.setAttribute('opacity', k.toFixed(2));
        const scY = 0.85 + Math.abs(Math.sin(t * 14)) * 0.35;
        llamas.setAttribute('transform', `scale(1 ${scY.toFixed(2)})`);
      }
    },
    bajar10(q, t = 0) {
      const k = ease.out(lim(q, 0, 1));
      const x = mezcla(390, 445, k);
      const y = mezcla(165, 248, k) + Math.sin(t * 4) * 4 * k;
      if (parte10) parte10.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(k * 8).toFixed(1)})`);
    },
  };
}

// ============================================================================
// 5. TORRE DE INTERÉS SOBRE INTERÉS + ODÓMETRO DE MESES (B07)
// ============================================================================
export function crearTorreInteres(padre) {
  const w = 560;
  const h = 440;
  const html = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <!-- Regla vertical 1x / 2x -->
    <line x1="88" y1="54" x2="88" y2="395" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round"/>
    <line x1="72" y1="245" x2="495" y2="245" stroke="${C.tinta}" stroke-width="3" stroke-dasharray="10 8" opacity="0.45"/>
    <text x="58" y="252" text-anchor="end" font-family="${FUENTE}" font-weight="900" font-size="22" fill="${C.tinta}">1×</text>
    <line x1="72" y1="108" x2="495" y2="108" stroke="${C.rojo}" stroke-width="4" stroke-dasharray="10 8"/>
    <text x="64" y="116" text-anchor="end" font-family="${FUENTE}" font-weight="900" font-size="26" fill="${C.rojo}">2×</text>

    <!-- Torre de deuda que crece -->
    <g data-parte="torre" transform="translate(230 392)">
      <!-- Bloque base $1,000 -->
      <rect x="-95" y="-145" width="190" height="145" rx="12" fill="${C.azulBanco}" stroke="${C.tinta}" stroke-width="4.5"/>
      <text x="0" y="-65" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="34" fill="${C.blanco}">$1,000</text>
      <text x="0" y="-34" text-anchor="middle" font-family="${FUENTE}" font-weight="800" font-size="16" fill="${C.amarillo}">COMPRA INICIAL</text>

      <!-- Capas rojas de interés apiladas -->
      <g data-parte="capa-1" opacity="0"><rect x="-95" y="-186" width="190" height="38" rx="8" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4"/><text x="0" y="-160" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="${C.blanco}">+ INTERÉS</text></g>
      <g data-parte="capa-2" opacity="0"><rect x="-95" y="-228" width="190" height="38" rx="8" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4"/><text x="0" y="-202" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="${C.blanco}">+ INTERÉS</text></g>
      <g data-parte="capa-3" opacity="0"><rect x="-95" y="-270" width="190" height="38" rx="8" fill="#B91C1C" stroke="${C.tinta}" stroke-width="4"/><text x="0" y="-244" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="${C.amarillo}">+ SOBRE INTERÉS</text></g>
      <g data-parte="capa-4" opacity="0"><rect x="-95" y="-312" width="190" height="38" rx="8" fill="#991B1B" stroke="${C.tinta}" stroke-width="4"/><text x="0" y="-286" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="20" fill="${C.amarillo}">MÁS DEL 2×</text></g>
    </g>

    <!-- Odómetro mecánico de meses a la derecha -->
    <g transform="translate(442 230)">
      <rect x="-82" y="-76" width="164" height="152" rx="18" fill="${C.tinta}" stroke="${C.tinta}" stroke-width="4"/>
      <text x="0" y="-42" text-anchor="middle" font-family="${FUENTE}" font-weight="800" font-size="18" fill="${C.amarillo}">MESES</text>
      <rect x="-64" y="-24" width="128" height="66" rx="10" fill="${C.blanco}"/>
      <text data-parte="mes-num" x="0" y="25" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="44" fill="${C.rojo}">01</text>
      <text x="0" y="64" text-anchor="middle" font-family="${FUENTE}" font-weight="800" font-size="15" fill="${C.blanco}">PAGANDO MÍNIMO</text>
    </g>
  </svg>`;

  const obj = objeto(padre, html, w, h, { sombra: 0 });
  const capas = [1, 2, 3, 4].map((i) => obj.el.querySelector(`[data-parte="capa-${i}"]`));
  const mesNum = obj.el.querySelector('[data-parte="mes-num"]');
  const torre = obj.el.querySelector('[data-parte="torre"]');

  return {
    obj,
    pos(x, y, s = 1, r = 0, op = 1) { obj.poner({ x, y, s, r, op }); },
    op(a) { obj.poner({ op: a }); },
    duplicar(q) {
      const k = lim(q, 0, 1);
      for (let i = 0; i < capas.length; i++) {
        const umbral = i * 0.24;
        const p = ease.out(lim((k - umbral) / 0.24, 0, 1));
        if (capas[i]) {
          capas[i].setAttribute('opacity', p.toFixed(2));
          capas[i].setAttribute('transform', `translate(0 ${((1 - p) * -45).toFixed(1)})`);
        }
      }
      if (torre) torre.setAttribute('transform', `translate(230 392) scale(${(1 + k * 0.04).toFixed(3)})`);
    },
    girarOdometro(t, dur = 6) {
      const mes = Math.min(36, Math.max(1, Math.round(1 + (t / Math.max(1, dur)) * 35)));
      if (mesNum) mesNum.textContent = String(mes).padStart(2, '0');
    },
  };
}

// ============================================================================
// 6. TARJETA + LECTOR POS / CUBO HIELO / LLAVE VERDE (B08, B18, B20)
// ============================================================================
export function crearTarjetaYLector(padre) {
  const w = 560;
  const h = 420;
  const html = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <!-- Tickets saliendo del lector -->
    <g data-parte="tickets">
      <g data-parte="tkt-1" transform="translate(385 110) rotate(8)">
        <rect x="-58" y="-26" width="116" height="52" rx="8" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="3.5"/>
        <text x="0" y="7" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="${C.rojo}">SÚPER +$</text>
      </g>
      <g data-parte="tkt-2" transform="translate(420 200) rotate(-10)">
        <rect x="-64" y="-26" width="128" height="52" rx="8" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="3.5"/>
        <text x="0" y="7" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="${C.rojo}">GASOLINA</text>
      </g>
    </g>

    <!-- Lector POS -->
    <g data-parte="lector" transform="translate(280 285)">
      <rect x="-135" y="-52" width="270" height="128" rx="22" fill="${C.tinta}" stroke="${C.tinta}" stroke-width="4.5"/>
      <rect x="-112" y="-34" width="224" height="44" rx="8" fill="#1E293B"/>
      <text data-parte="pantalla-pos" x="0" y="-5" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="22" fill="${C.amarillo}">CARGO APROBADO</text>
      <rect x="-112" y="24" width="224" height="14" rx="7" fill="${C.rojo}"/>
    </g>

    <!-- Tarjeta de crédito ilustrada -->
    <g data-parte="tarjeta" transform="translate(240 165)">
      <rect data-parte="cuerpo-tarj" x="-136" y="-82" width="272" height="164" rx="18" fill="${C.azulBanco}" stroke="${C.tinta}" stroke-width="5"/>
      <rect x="-136" y="-52" width="272" height="28" fill="${C.tinta}" opacity="0.28"/>
      <!-- Chip dorado -->
      <rect x="-106" y="-8" width="48" height="36" rx="7" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="3"/>
      <line x1="-106" y1="10" x2="-58" y2="10" stroke="${C.tinta}" stroke-width="2.5"/>
      <line x1="-82" y1="-8" x2="-82" y2="28" stroke="${C.tinta}" stroke-width="2.5"/>
      <!-- Líneas número -->
      <rect x="-42" y="18" width="144" height="12" rx="6" fill="${C.blanco}" opacity="0.85"/>
      <rect x="-106" y="46" width="96" height="10" rx="5" fill="${C.blanco}" opacity="0.65"/>
      <!-- Escudo herramienta verde (solo en B20) -->
      <g data-parte="corona" transform="translate(88 -42)" opacity="0">
        <circle r="34" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4"/>
        <path d="M-14 0 L-4 12 L16 -12" fill="none" stroke="${C.blanco}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    </g>

    <!-- Cubo de hielo (para congelar en B18) -->
    <g data-parte="hielo" transform="translate(240 165)" opacity="0">
      <rect x="-152" y="-96" width="304" height="192" rx="22" fill="rgba(186,230,253,0.58)" stroke="#0284C7" stroke-width="5"/>
      <line x1="-120" y1="-70" x2="-60" y2="-10" stroke="${C.blanco}" stroke-width="8" stroke-linecap="round" opacity="0.8"/>
      <line x1="60" y1="30" x2="115" y2="75" stroke="${C.blanco}" stroke-width="7" stroke-linecap="round" opacity="0.7"/>
    </g>
  </svg>`;

  const obj = objeto(padre, html, w, h, { sombra: 0 });
  const tarjeta = obj.el.querySelector('[data-parte="tarjeta"]');
  const cuerpoTarj = obj.el.querySelector('[data-parte="cuerpo-tarj"]');
  const tkt1 = obj.el.querySelector('[data-parte="tkt-1"]');
  const tkt2 = obj.el.querySelector('[data-parte="tkt-2"]');
  const lector = obj.el.querySelector('[data-parte="lector"]');
  const hielo = obj.el.querySelector('[data-parte="hielo"]');
  const corona = obj.el.querySelector('[data-parte="corona"]');
  const pantallaPos = obj.el.querySelector('[data-parte="pantalla-pos"]');

  return {
    obj,
    pos(x, y, s = 1, r = 0, op = 1) { obj.poner({ x, y, s, r, op }); },
    op(a) { obj.poner({ op: a }); },
    deslizar(t) {
      const dx = Math.sin(t * 3.8) * 65;
      const rot = Math.sin(t * 3.8) * 7;
      if (tarjeta) tarjeta.setAttribute('transform', `translate(${(240 + dx).toFixed(1)} 165) rotate(${rot.toFixed(1)})`);
    },
    escupirTickets(t) {
      const c1 = (t * 1.1) % 1;
      const c2 = (t * 1.1 + 0.5) % 1;
      if (tkt1) {
        tkt1.setAttribute('opacity', Math.sin(c1 * Math.PI).toFixed(2));
        tkt1.setAttribute('transform', `translate(${(345 + c1 * 110).toFixed(1)} ${(215 - c1 * 145).toFixed(1)}) rotate(${(c1 * 18).toFixed(1)})`);
      }
      if (tkt2) {
        tkt2.setAttribute('opacity', Math.sin(c2 * Math.PI).toFixed(2));
        tkt2.setAttribute('transform', `translate(${(355 + c2 * 95).toFixed(1)} ${(235 - c2 * 135).toFixed(1)}) rotate(${(-c2 * 16).toFixed(1)})`);
      }
    },
    congelarTarjeta(q) {
      const k = ease.out(lim(q, 0, 1));
      if (hielo) hielo.setAttribute('opacity', k.toFixed(2));
      if (lector) lector.setAttribute('opacity', (1 - k).toFixed(2));
      if (tkt1) tkt1.setAttribute('opacity', '0');
      if (tkt2) tkt2.setAttribute('opacity', '0');
    },
    volverLlaveVerde(q, t = 0) {
      const k = ease.out(lim(q, 0, 1));
      if (cuerpoTarj) cuerpoTarj.setAttribute('fill', k > 0.45 ? C.verde : C.azulBanco);
      if (corona) corona.setAttribute('opacity', k.toFixed(2));
      if (pantallaPos) pantallaPos.textContent = k > 0.45 ? 'LIQUIDADA $0' : 'HERRAMIENTA';
      if (tkt1) tkt1.setAttribute('opacity', '0');
      if (tkt2) tkt2.setAttribute('opacity', '0');
      if (tarjeta) tarjeta.setAttribute('transform', `translate(280 ${(156 + Math.sin(t * 2.8) * 10).toFixed(1)}) rotate(${(Math.sin(t * 2.2) * 4).toFixed(1)})`);
    },
  };
}

// ============================================================================
// 7. VELOCÍMETRO DE SCORE + TANQUE 90% + AUTO/CASA CAROS (B09, B10)
// ============================================================================
export function crearVelocimetroScore(padre, modo = 'score') {
  const w = 560;
  const h = 420;
  const html = modo === 'creditos'
    ? `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <!-- Auto azul -->
      <g transform="translate(155 245)">
        <rect x="-108" y="-32" width="216" height="68" rx="18" fill="${C.azulBanco}" stroke="${C.tinta}" stroke-width="4.5"/>
        <path d="M-72 -32 L-46 -76 H48 L76 -32 Z" fill="#60A5FA" stroke="${C.tinta}" stroke-width="4.5" stroke-linejoin="round"/>
        <circle cx="-62" cy="38" r="24" fill="${C.tinta}" stroke="${C.blanco}" stroke-width="4"/>
        <circle cx="62" cy="38" r="24" fill="${C.tinta}" stroke="${C.blanco}" stroke-width="4"/>
        <g data-parte="tag-auto" transform="translate(0 -122)">
          <rect x="-74" y="-28" width="148" height="52" rx="12" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4"/>
          <text x="0" y="6" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="24" fill="${C.blanco}">AUTO ↑↑</text>
        </g>
      </g>
      <!-- Casa crema -->
      <g transform="translate(415 245)">
        <rect x="-86" y="-42" width="172" height="104" rx="10" fill="${C.cremaDorado}" stroke="${C.tinta}" stroke-width="4.5"/>
        <polygon points="-104,-40 0,-116 104,-40" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4.5" stroke-linejoin="round"/>
        <rect x="-24" y="6" width="48" height="56" rx="6" fill="${C.azulBanco}" stroke="${C.tinta}" stroke-width="3.5"/>
        <g data-parte="tag-casa" transform="translate(0 -150)">
          <rect x="-74" y="-28" width="148" height="52" rx="12" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4"/>
          <text x="0" y="6" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="24" fill="${C.blanco}">CASA ↑↑</text>
        </g>
      </g>
      <!-- Sello SATURADO -->
      <g data-parte="sello-sat" transform="translate(280 358) rotate(-4)" opacity="0">
        <rect x="-152" y="-32" width="304" height="64" rx="12" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="4.5"/>
        <text x="0" y="10" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="28" fill="${C.rojo}">TASA MÁS ALTA</text>
      </g>
    </svg>`
    : `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <!-- Tanque de línea al 90% a la izquierda -->
      <g transform="translate(105 225)">
        <rect x="-52" y="-128" width="104" height="232" rx="18" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="5"/>
        <rect data-parte="liquido" x="-44" y="60" width="88" height="36" rx="10" fill="${C.rojo}"/>
        <text x="0" y="-142" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="20" fill="${C.tinta}">LÍNEA</text>
        <text data-parte="pct-tanque" x="0" y="134" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="28" fill="${C.rojo}">90%</text>
      </g>

      <!-- Velocímetro de Score -->
      <g transform="translate(362 275)">
        <path d="M-148 0 A148 148 0 0 1 148 0" fill="none" stroke="${C.tinta}" stroke-width="34" stroke-linecap="round"/>
        <path d="M-148 0 A148 148 0 0 1 -52 -138" fill="none" stroke="${C.rojo}" stroke-width="24" stroke-linecap="round"/>
        <path d="M-42 -142 A148 148 0 0 1 42 -142" fill="none" stroke="${C.amarillo}" stroke-width="24"/>
        <path d="M52 -138 A148 148 0 0 1 148 0" fill="none" stroke="${C.verde}" stroke-width="24" stroke-linecap="round"/>
        <!-- Aguja física -->
        <g data-parte="aguja" transform="rotate(62)">
          <polygon points="-10,12 0,-132 10,12" fill="${C.tinta}"/>
          <circle r="20" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4"/>
        </g>
        <text x="0" y="54" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="28" fill="${C.tinta}">CREDIT SCORE</text>
      </g>
    </svg>`;

  const obj = objeto(padre, html, w, h, { sombra: 0 });
  const liquido = obj.el.querySelector('[data-parte="liquido"]');
  const pctTanque = obj.el.querySelector('[data-parte="pct-tanque"]');
  const aguja = obj.el.querySelector('[data-parte="aguja"]');
  const tagAuto = obj.el.querySelector('[data-parte="tag-auto"]');
  const tagCasa = obj.el.querySelector('[data-parte="tag-casa"]');
  const selloSat = obj.el.querySelector('[data-parte="sello-sat"]');

  return {
    obj,
    pos(x, y, s = 1, r = 0, op = 1) { obj.poner({ x, y, s, r, op }); },
    op(a) { obj.poner({ op: a }); },
    llenarTanque(q) {
      const k = ease.out(lim(q, 0, 1));
      const hLiq = mezcla(38, 198, k);
      if (liquido) {
        liquido.setAttribute('y', (96 - hLiq).toFixed(1));
        liquido.setAttribute('height', hLiq.toFixed(1));
      }
      if (pctTanque) pctTanque.textContent = `${Math.round(mezcla(20, 92, k))}%`;
    },
    caerAguja(q, t = 0) {
      const k = ease.out(lim(q, 0, 1));
      const temblor = k > 0.7 ? Math.sin(t * 22) * 5 : 0;
      const ang = mezcla(62, -68, k) + temblor;
      if (aguja) aguja.setAttribute('transform', `rotate(${ang.toFixed(1)})`);
    },
    subirPrecios(t, qSello = 0) {
      const sube = ease.out(lim(qSello, 0, 1));
      const osc = Math.sin(t * 4.5) * 8;
      if (tagAuto) tagAuto.setAttribute('transform', `translate(0 ${(mezcla(-108, -148, sube) + osc).toFixed(1)})`);
      if (tagCasa) tagCasa.setAttribute('transform', `translate(0 ${(mezcla(-132, -172, sube) - osc).toFixed(1)})`);
      if (selloSat) {
        selloSat.setAttribute('opacity', sube.toFixed(2));
        selloSat.setAttribute('transform', `translate(280 358) rotate(-4) scale(${mezcla(1.4, 1, sube).toFixed(2)})`);
      }
    },
  };
}

// ============================================================================
// 8. CUPÓN 0% MSI RASGADO + ENGRANAJE ROJO TASA NORMAL (B11)
// ============================================================================
export function crearTicketRasgado(padre) {
  const w = 560;
  const h = 420;
  const html = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <!-- Engranaje rojo detrás -->
    <g data-parte="engranaje" transform="translate(280 210)">
      <circle r="112" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5"/>
      ${Array.from({ length: 12 }, (_, i) => `<rect x="-14" y="-136" width="28" height="32" rx="6" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4" transform="rotate(${i * 30})"/>`).join('')}
      <circle r="74" fill="${C.tinta}"/>
      <text x="0" y="-6" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="24" fill="${C.amarillo}">TASA</text>
      <text x="0" y="24" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="24" fill="${C.blanco}">NORMAL</text>
    </g>

    <!-- Mitad izquierda del cupón 0% MSI -->
    <g data-parte="mitad-izq">
      <path d="M56 122 H284 L268 158 L292 192 L268 232 L288 268 L272 302 H56 Z" fill="${C.verde}" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
      <text x="165" y="205" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="56" fill="${C.blanco}">0%</text>
      <text x="165" y="246" text-anchor="middle" font-family="${FUENTE}" font-weight="800" font-size="22" fill="${C.tinta}">MESES</text>
    </g>

    <!-- Mitad derecha del cupón 0% MSI -->
    <g data-parte="mitad-der">
      <path d="M284 122 H504 V302 H272 L288 268 L268 232 L292 192 L268 158 Z" fill="${C.verde}" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
      <text x="394" y="205" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="40" fill="${C.blanco}">SIN</text>
      <text x="394" y="246" text-anchor="middle" font-family="${FUENTE}" font-weight="800" font-size="22" fill="${C.tinta}">INTERESES</text>
    </g>
  </svg>`;

  const obj = objeto(padre, html, w, h, { sombra: 0 });
  const izq = obj.el.querySelector('[data-parte="mitad-izq"]');
  const der = obj.el.querySelector('[data-parte="mitad-der"]');
  const eng = obj.el.querySelector('[data-parte="engranaje"]');

  return {
    obj,
    pos(x, y, s = 1, r = 0, op = 1) { obj.poner({ x, y, s, r, op }); },
    op(a) { obj.poner({ op: a }); },
    rasgar(q) {
      const k = ease.out(lim(q, 0, 1));
      if (izq) izq.setAttribute('transform', `translate(${(-k * 125).toFixed(1)} ${(k * 52).toFixed(1)}) rotate(${(-k * 22).toFixed(1)} 165 210)`);
      if (der) der.setAttribute('transform', `translate(${(k * 125).toFixed(1)} ${(k * 52).toFixed(1)}) rotate(${(k * 22).toFixed(1)} 394 210)`);
    },
    girarEngranaje(t) {
      if (eng) eng.setAttribute('transform', `translate(280 210) rotate(${((t * 48) % 360).toFixed(1)})`);
    },
  };
}

// ============================================================================
// 9. PERSONAJE CON CELULAR EXPRESIVO (B12 ESPEJO, B19 LLAMADA AL BANCO)
// ============================================================================
export function crearPersonajeCelular(padre, { etiqueta = '', acento = C.azulBanco } = {}) {
  const w = 220;
  const h = 340;
  const html = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <!-- Cono reflector detrás -->
    <polygon data-parte="foco" points="110,0 10,330 210,330" fill="${C.amarillo}" opacity="0"/>
    <g data-parte="cuerpo" transform="translate(110 190)">
      <!-- Hombros -->
      <path d="M-74 118 C-74 44 -46 20 0 20 C46 20 74 44 74 118 Z" fill="${acento}" stroke="${C.tinta}" stroke-width="5"/>
      <!-- Cabeza -->
      <circle cx="0" cy="-34" r="46" fill="#FDE68A" stroke="${C.tinta}" stroke-width="5"/>
      <!-- Ojos -->
      <circle cx="-16" cy="-38" r="6" fill="${C.tinta}"/>
      <circle cx="16" cy="-38" r="6" fill="${C.tinta}"/>
      <!-- Boca cambiante -->
      <path data-parte="boca" d="M-14 -16 Q0 -8 14 -16" fill="none" stroke="${C.tinta}" stroke-width="4.5" stroke-linecap="round"/>
      <!-- Smartphone luminoso -->
      <rect x="-32" y="28" width="64" height="92" rx="10" fill="${C.tinta}" stroke="${C.blanco}" stroke-width="3"/>
      <rect data-parte="pantalla" x="-24" y="38" width="48" height="68" rx="5" fill="#60A5FA"/>
      <text x="0" y="78" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="16" fill="${C.tinta}">MIN</text>
    </g>
    ${etiqueta ? `<rect x="24" y="294" width="172" height="38" rx="10" fill="${C.tinta}" stroke="${C.blanco}" stroke-width="3"/>
    <text x="110" y="320" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="20" fill="${C.amarillo}">${etiqueta}</text>` : ''}
  </svg>`;

  const obj = objeto(padre, html, w, h, { sombra: 0 });
  const cuerpo = obj.el.querySelector('[data-parte="cuerpo"]');
  const boca = obj.el.querySelector('[data-parte="boca"]');
  const foco = obj.el.querySelector('[data-parte="foco"]');
  const pantalla = obj.el.querySelector('[data-parte="pantalla"]');

  return {
    obj,
    pos(x, y, s = 1, r = 0, op = 1) { obj.poner({ x, y, s, r, op }); },
    op(a) { obj.poner({ op: a }); },
    gesto(tipo) {
      if (!boca) return;
      if (tipo === 'alivio') boca.setAttribute('d', 'M-16 -18 Q0 -2 16 -18');
      else if (tipo === 'estres') boca.setAttribute('d', 'M-14 -10 Q0 -24 14 -10');
      else boca.setAttribute('d', 'M-12 -14 H12');
    },
    iluminarFoco(q) {
      const k = lim(q, 0, 1);
      if (foco) foco.setAttribute('opacity', (k * 0.28).toFixed(2));
      if (pantalla) pantalla.setAttribute('fill', k > 0.5 ? C.amarillo : '#60A5FA');
    },
    respirar(t, fase = 0) {
      const dy = Math.sin(t * 2.8 + fase) * 6;
      if (cuerpo) cuerpo.setAttribute('transform', `translate(110 ${(190 + dy).toFixed(1)})`);
    },
  };
}

// ============================================================================
// 10. ESCENAS APP POR PAÍS — 4 COMPOSICIONES DISTINTAS (B13, B14, B15, B16)
// ============================================================================
export function crearEscenaAppPais(padre, pais = 'intro') {
  const w = 580;
  const h = 440;
  let svg = '';

  if (pais === 'mx') {
    svg = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <!-- Cinta tricolor ondeando detrás -->
      <g data-parte="fondo-pais">
        <path d="M20 90 Q160 55 290 90 T560 90 V135 Q420 100 290 135 T20 135 Z" fill="${C.verde}" opacity="0.28"/>
        <path d="M20 135 Q160 100 290 135 T560 135 V180 Q420 145 290 180 T20 180 Z" fill="${C.blanco}" opacity="0.45"/>
        <path d="M20 180 Q160 145 290 180 T560 180 V225 Q420 190 290 225 T20 225 Z" fill="${C.rojo}" opacity="0.25"/>
      </g>
      <!-- Celular gigante inclinado -->
      <g transform="translate(230 232) rotate(-5)">
        <rect x="-126" y="-176" width="252" height="352" rx="28" fill="${C.tinta}" stroke="${C.tinta}" stroke-width="5"/>
        <rect x="-112" y="-154" width="224" height="308" rx="18" fill="${C.blanco}"/>
        <text x="0" y="-118" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="20" fill="${C.azulBanco}">APP MÉXICO</text>
        <!-- Botón rojo tachado -->
        <rect x="-94" y="-92" width="188" height="58" rx="12" fill="#FEE2E2" stroke="${C.rojo}" stroke-width="3"/>
        <text x="0" y="-56" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="${C.rojo}">PAGO MÍNIMO</text>
        <line data-parte="tachon" x1="-88" y1="-84" x2="88" y2="-42" stroke="${C.rojo}" stroke-width="8" stroke-linecap="round"/>
        <!-- Botón verde correcto -->
        <g data-parte="boton-ok">
          <rect x="-94" y="2" width="188" height="96" rx="14" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4"/>
          <text x="0" y="38" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="${C.blanco}">NO GENERAR</text>
          <text x="0" y="68" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="${C.amarillo}">INTERESES</text>
        </g>
      </g>
      <!-- Moneda $0 saltando -->
      <g data-parte="moneda-cero" transform="translate(458 215)">
        <circle r="76" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="5"/>
        <circle r="60" fill="${C.verde}" stroke="${C.tinta}" stroke-width="3.5"/>
        <text x="0" y="18" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="54" fill="${C.blanco}">$0</text>
      </g>
    </svg>`;
  } else if (pais === 'us') {
    svg = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <!-- Interruptor deslizante gigante -->
      <g transform="translate(290 148)">
        <rect data-parte="switch-bg" x="-220" y="-66" width="440" height="132" rx="66" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5"/>
        <text data-parte="switch-txt" x="-44" y="10" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="26" fill="${C.blanco}">MINIMUM</text>
        <circle data-parte="switch-knob" cx="-154" cy="0" r="50" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="5"/>
      </g>
      <!-- Escudo 0% APR + Score verde -->
      <g data-parte="premio-us" transform="translate(290 320)">
        <rect x="-215" y="-56" width="200" height="106" rx="18" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4.5"/>
        <text x="-115" y="-8" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="34" fill="${C.blanco}">0% APR</text>
        <text x="-115" y="26" text-anchor="middle" font-family="${FUENTE}" font-weight="800" font-size="18" fill="${C.amarillo}">SIN INTERÉS</text>
        <rect x="15" y="-56" width="200" height="106" rx="18" fill="${C.azulBanco}" stroke="${C.tinta}" stroke-width="4.5"/>
        <text x="115" y="-8" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="30" fill="${C.amarillo}">SCORE ↑</text>
        <text x="115" y="26" text-anchor="middle" font-family="${FUENTE}" font-weight="800" font-size="18" fill="${C.blanco}">ALTO</text>
      </g>
    </svg>`;
  } else if (pais === 'latam') {
    svg = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <!-- Calendario físico grande -->
      <g transform="translate(260 228)">
        <rect x="-175" y="-158" width="350" height="316" rx="22" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="5"/>
        <rect x="-175" y="-158" width="350" height="72" rx="22" fill="${C.azulBanco}" stroke="${C.tinta}" stroke-width="5"/>
        <text x="0" y="-112" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="26" fill="${C.blanco}">FECHA LÍMITE</text>
        <!-- Cuadrícula días -->
        ${Array.from({ length: 12 }, (_, i) => {
          const col = i % 4;
          const row = Math.floor(i / 4);
          const cx = -112 + col * 74;
          const cy = -44 + row * 62;
          const esDia = i === 9;
          return `<rect x="${cx - 24}" y="${cy - 20}" width="48" height="40" rx="8" fill="${esDia ? C.rojo : '#F1F5F9'}" stroke="${C.tinta}" stroke-width="2.5"/>`;
        }).join('')}
      </g>
      <!-- Sello verde PAGO DE CONTADO -->
      <g data-parte="sello-latam" transform="translate(330 245) rotate(-10)">
        <rect x="-156" y="-44" width="312" height="88" rx="16" fill="${C.verde}" stroke="${C.tinta}" stroke-width="5"/>
        <text x="0" y="12" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="30" fill="${C.blanco}">PAGO DE CONTADO</text>
      </g>
    </svg>`;
  } else {
    // 'intro' B13: smartphone gigante con mano pulsando botón verde
    svg = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <g transform="translate(255 220)">
        <rect x="-132" y="-186" width="264" height="372" rx="30" fill="${C.tinta}" stroke="${C.tinta}" stroke-width="5"/>
        <rect x="-116" y="-162" width="232" height="324" rx="18" fill="${C.blanco}"/>
        <text x="0" y="-122" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="${C.azulBanco}">TU BANCO</text>
        <g data-parte="btn-verde">
          <rect x="-96" y="-82" width="192" height="88" rx="16" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4.5"/>
          <text x="0" y="-28" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="24" fill="${C.blanco}">PAGO TOTAL</text>
        </g>
        <rect x="-96" y="34" width="192" height="72" rx="16" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4" opacity="0.65"/>
        <text x="0" y="79" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="${C.blanco}">MÍNIMO</text>
      </g>
      <!-- Mano / dedo pulsando -->
      <g data-parte="dedo" transform="translate(465 182)">
        <rect x="-78" y="-18" width="94" height="36" rx="18" fill="#FDE68A" stroke="${C.tinta}" stroke-width="4.5"/>
        <circle cx="22" cy="4" r="32" fill="#FDE68A" stroke="${C.tinta}" stroke-width="4.5"/>
      </g>
    </svg>`;
  }

  const obj = objeto(padre, svg, w, h, { sombra: 0 });
  const dedo = obj.el.querySelector('[data-parte="dedo"]');
  const btnVerde = obj.el.querySelector('[data-parte="btn-verde"]');
  const moneda = obj.el.querySelector('[data-parte="moneda-cero"]');
  const switchBg = obj.el.querySelector('[data-parte="switch-bg"]');
  const switchKnob = obj.el.querySelector('[data-parte="switch-knob"]');
  const switchTxt = obj.el.querySelector('[data-parte="switch-txt"]');
  const premioUs = obj.el.querySelector('[data-parte="premio-us"]');
  const selloLatam = obj.el.querySelector('[data-parte="sello-latam"]');

  return {
    obj,
    pos(x, y, s = 1, r = 0, op = 1) { obj.poner({ x, y, s, r, op }); },
    op(a) { obj.poner({ op: a }); },
    animar(t, qGolpe = 0) {
      const k = ease.out(lim(qGolpe, 0, 1));
      if (dedo) dedo.setAttribute('transform', `translate(${mezcla(485, 362, k).toFixed(1)} ${(176 + Math.sin(t * 4) * 5).toFixed(1)})`);
      if (btnVerde) btnVerde.setAttribute('transform', `scale(${(1 + Math.sin(t * 5) * 0.03 * k).toFixed(3)})`);
      if (moneda) moneda.setAttribute('transform', `translate(458 ${(mezcla(340, 195, k) + Math.sin(t * 4.2) * 12).toFixed(1)}) rotate(${(Math.sin(t * 3) * 10).toFixed(1)}) scale(${mezcla(0.4, 1.05, k).toFixed(2)})`);
      if (switchKnob) {
        switchKnob.setAttribute('cx', mezcla(-154, 154, k).toFixed(1));
        if (switchBg) switchBg.setAttribute('fill', k > 0.5 ? C.verde : C.rojo);
        if (switchTxt) {
          switchTxt.textContent = k > 0.5 ? 'STATEMENT BALANCE' : 'MINIMUM PAYMENT';
          switchTxt.setAttribute('x', k > 0.5 ? '-48' : '44');
        }
      }
      if (premioUs) premioUs.setAttribute('transform', `translate(290 ${(320 + Math.sin(t * 3.5) * 6).toFixed(1)}) scale(${mezcla(0.85, 1.04, k).toFixed(2)})`);
      if (selloLatam) selloLatam.setAttribute('transform', `translate(330 245) rotate(${(-10 + Math.sin(t * 3) * 2.5).toFixed(1)}) scale(${mezcla(1.5, 1, k).toFixed(2)})`);
    },
  };
}

// ============================================================================
// 11. BALANZA FÍSICA TARJETA VS EFECTIVO (B21)
// ============================================================================
export function crearBalanzaEfectivo(padre) {
  const w = 560;
  const h = 420;
  const html = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <!-- Poste central -->
    <rect x="266" y="135" width="28" height="232" rx="10" fill="${C.tinta}"/>
    <rect x="176" y="352" width="208" height="30" rx="12" fill="${C.dorado}" stroke="${C.tinta}" stroke-width="4.5"/>

    <!-- Brazo oscilante -->
    <g data-parte="brazo" transform="translate(280 155) rotate(-14)">
      <rect x="-210" y="-12" width="420" height="24" rx="12" fill="${C.dorado}" stroke="${C.tinta}" stroke-width="4.5"/>
      <!-- Plato izquierdo: Tarjeta -->
      <g transform="translate(-172 68)">
        <line x1="0" y1="-68" x2="0" y2="0" stroke="${C.tinta}" stroke-width="4"/>
        <rect x="-78" y="-44" width="156" height="92" rx="12" fill="${C.azulBanco}" stroke="${C.tinta}" stroke-width="4"/>
        <rect x="-56" y="-10" width="32" height="24" rx="5" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="2.5"/>
        <rect x="-88" y="48" width="176" height="16" rx="8" fill="${C.tinta}"/>
      </g>
      <!-- Plato derecho: Fajo de billetes -->
      <g data-parte="efectivo" transform="translate(172 68)">
        <line x1="0" y1="-68" x2="0" y2="0" stroke="${C.tinta}" stroke-width="4"/>
        <rect x="-78" y="-40" width="156" height="86" rx="12" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4"/>
        <circle cx="0" cy="3" r="24" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="3"/>
        <text x="0" y="12" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="30" fill="${C.tinta}">$</text>
        <rect x="-88" y="48" width="176" height="16" rx="8" fill="${C.tinta}"/>
      </g>
    </g>

    <!-- Pivote + check verde -->
    <g data-parte="check" transform="translate(280 155)">
      <circle r="34" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4.5"/>
      <path d="M-14 0 L-4 12 L16 -12" fill="none" stroke="${C.blanco}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
  </svg>`;

  const obj = objeto(padre, html, w, h, { sombra: 0 });
  const brazo = obj.el.querySelector('[data-parte="brazo"]');
  const check = obj.el.querySelector('[data-parte="check"]');

  return {
    obj,
    pos(x, y, s = 1, r = 0, op = 1) { obj.poner({ x, y, s, r, op }); },
    op(a) { obj.poner({ op: a }); },
    balancear(t, qNivel = 0) {
      const k = ease.out(lim(qNivel, 0, 1));
      const angBase = mezcla(-16, 0, k);
      const osc = Math.sin(t * 3.2) * mezcla(5, 1.4, k);
      if (brazo) brazo.setAttribute('transform', `translate(280 155) rotate(${(angBase + osc).toFixed(2)})`);
      if (check) check.setAttribute('transform', `translate(280 155) scale(${(0.75 + k * 0.35 + Math.sin(t * 4) * 0.03).toFixed(3)})`);
    },
  };
}

// ============================================================================
// 12. CIERRE GUARDABLE (30 DÍAS vs 3 AÑOS + 3 PASOS + DEBATE 2 BANDOS) (B22)
// ============================================================================
export function crearCierreGuardable(padre) {
  const w = 590;
  const h = 450;
  const html = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <!-- Contraste superior: 30 DÍAS vs 3 AÑOS -->
    <g data-parte="contraste" transform="translate(295 62)">
      <rect x="-265" y="-44" width="246" height="82" rx="16" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4.5"/>
      <text x="-142" y="-6" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="24" fill="${C.blanco}">PAZ</text>
      <text x="-142" y="24" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="${C.amarillo}">30 DÍAS</text>
      <rect x="19" y="-44" width="246" height="82" rx="16" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4.5"/>
      <text x="142" y="-6" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="24" fill="${C.blanco}">ESTRÉS</text>
      <text x="142" y="24" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="${C.amarillo}">3 AÑOS</text>
    </g>

    <!-- Tarjeta guardable con 3 pasos ilustrados -->
    <g data-parte="pasos" transform="translate(295 232)">
      <rect x="-268" y="-108" width="536" height="212" rx="22" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="5"/>
      <!-- Paso 1 -->
      <g transform="translate(0 -66)">
        <circle cx="-222" cy="0" r="22" fill="${C.verde}" stroke="${C.tinta}" stroke-width="3.5"/>
        <text x="-222" y="8" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="${C.blanco}">1</text>
        <text x="-184" y="8" font-family="${FUENTE}" font-weight="900" font-size="23" fill="${C.tinta}">PAGO TOTAL / STATEMENT</text>
      </g>
      <!-- Paso 2 -->
      <g transform="translate(0 0)">
        <circle cx="-222" cy="0" r="22" fill="${C.azulBanco}" stroke="${C.tinta}" stroke-width="3.5"/>
        <text x="-222" y="8" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="${C.blanco}">2</text>
        <text x="-184" y="8" font-family="${FUENTE}" font-weight="900" font-size="23" fill="${C.tinta}">CONGELA ESA TARJETA</text>
      </g>
      <!-- Paso 3 -->
      <g transform="translate(0 66)">
        <circle cx="-222" cy="0" r="22" fill="${C.dorado}" stroke="${C.tinta}" stroke-width="3.5"/>
        <text x="-222" y="8" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="${C.tinta}">3</text>
        <text x="-184" y="8" font-family="${FUENTE}" font-weight="900" font-size="23" fill="${C.tinta}">ABONA EXTRA AL CAPITAL</text>
      </g>
    </g>

    <!-- Banner pregunta 2 bandos -->
    <g data-parte="pregunta" transform="translate(295 390)">
      <rect x="-268" y="-34" width="536" height="68" rx="16" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="4.5"/>
      <text x="0" y="9" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="24" fill="${C.tinta}">¿TARJETA O PURO EFECTIVO?</text>
    </g>
  </svg>`;

  const obj = objeto(padre, html, w, h, { sombra: 0 });
  const contraste = obj.el.querySelector('[data-parte="contraste"]');
  const pasos = obj.el.querySelector('[data-parte="pasos"]');
  const pregunta = obj.el.querySelector('[data-parte="pregunta"]');

  return {
    obj,
    pos(x, y, s = 1, r = 0, op = 1) { obj.poner({ x, y, s, r, op }); },
    op(a) { obj.poner({ op: a }); },
    animar(t, qPasos = 1, qPreg = 1) {
      const p1 = ease.out(lim(qPasos, 0, 1));
      const p2 = ease.out(lim(qPreg, 0, 1));
      if (contraste) contraste.setAttribute('transform', `translate(295 ${(62 + Math.sin(t * 3) * 4).toFixed(1)})`);
      if (pasos) {
        pasos.setAttribute('opacity', p1.toFixed(2));
        pasos.setAttribute('transform', `translate(295 ${(232 + (1 - p1) * 35).toFixed(1)}) scale(${(0.92 + p1 * 0.08).toFixed(3)})`);
      }
      if (pregunta) {
        pregunta.setAttribute('opacity', p2.toFixed(2));
        pregunta.setAttribute('transform', `translate(295 390) scale(${(0.94 + p2 * 0.06 + Math.sin(t * 5) * 0.025 * p2).toFixed(3)})`);
      }
    },
  };
}
