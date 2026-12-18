// Beat 07 — «MITO: LO PIERDES TODO» · Acto 2 Mito -> Banco privado -> Escudo -> Monto vigente.
import {
  armarBeat, C, FUENTE, FUENTE_MONO, objeto, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim, hash01, SVG_MONEDA,
} from '../utileria/quiebra.js';
import { crearSelloOval } from '../utileria/componentesBanco.js';

export const beat07 = armarBeat(7, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara: (_t, { palabra, duracion }) => {
    const tMonto = palabra('monto', 0, 6.86);
    return {
      closeup: {
        tIni: tMonto - 0.18,
        tFin: duracion - 0.32,
        orig: [365, 610],
        zoom: 1.14,
        vuelta: true,
      },
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 77, acento: C.rojo });

    // 1. Bloque gris del mito "$0" agrietado (Fase A)
    const bloqueMito = objeto(
      capas.heroe,
      `<svg width="340" height="260" viewBox="0 0 340 260" style="display:block;overflow:visible">
        <rect x="12" y="14" width="316" height="232" rx="28" fill="${C.gris}" stroke="${C.tinta}" stroke-width="7"/>
        <rect x="12" y="14" width="316" height="58" rx="24" fill="${C.tinta}"/>
        <rect x="12" y="46" width="316" height="26" fill="${C.tinta}"/>
        <text x="170" y="54" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="26" fill="${C.papel}">EL MITO DICE</text>
        <circle cx="170" cy="156" r="64" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
        <text x="170" y="178" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="64" fill="${C.rojo}">$0</text>
        <path class="mito-grieta" d="M62 84 L106 138 L82 184 L124 236 M278 90 L236 146 L262 192 L222 238"
          fill="none" stroke="${C.tinta}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"
          stroke-dasharray="280" stroke-dashoffset="280"/>
      </svg>`,
      340,
      260,
      { sombra: 8 }
    );

    // Sello FALSO sobre el bloque del mito
    const selloFalso = crearSelloOval(capas.frente, { texto: 'FALSO', color: C.rojo });

    // 2. Mini-banco "BANCO PRIVADO" con check azul limpio (Fase B)
    const bancoPrivado = objeto(
      capas.medio,
      `<svg width="310" height="245" viewBox="0 0 310 245" style="display:block;overflow:visible">
        <polygon points="155,14 24,84 286,84" fill="${C.azul}" stroke="${C.tinta}" stroke-width="7" stroke-linejoin="round"/>
        <circle cx="155" cy="54" r="16" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4"/>
        <text x="155" y="61" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="22" fill="${C.tinta}">$</text>
        <rect x="26" y="84" width="258" height="40" rx="8" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
        <text x="155" y="112" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="24" fill="${C.tinta}">BANCO PRIVADO</text>
        <rect x="38" y="124" width="234" height="86" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="6"/>
        <rect x="58" y="134" width="36" height="66" rx="5" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5"/>
        <rect x="137" y="134" width="36" height="66" rx="5" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5"/>
        <rect x="216" y="134" width="36" height="66" rx="5" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5"/>
        <rect x="20" y="210" width="270" height="24" rx="8" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6"/>
        <!-- Badge circular con check azul separado -->
        <g class="bp-check" transform="translate(268 42)">
          <circle cx="0" cy="0" r="28" fill="${C.azul}" stroke="${C.tinta}" stroke-width="5"/>
          <path d="M-12 2 L-3 11 L13 -10" fill="none" stroke="${C.blanco}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
      </svg>`,
      310,
      245,
      { sombra: 8 }
    );

    // Flecha conectora animada entre BANCO PRIVADO y ESCUDO
    const flecha = objeto(
      capas.medio,
      `<svg width="110" height="60" viewBox="0 0 110 60" style="display:block;overflow:visible">
        <path class="fl-linea" d="M8 30 H82" fill="none" stroke="${C.azul}" stroke-width="9" stroke-linecap="round" stroke-dasharray="14 10"/>
        <polygon points="74,12 104,30 74,48" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4" stroke-linejoin="round"/>
      </svg>`,
      110,
      60,
      { sombra: 0 }
    );

    // 3. Escudo grande protegiendo monedas doradas (Fase C)
    const escudoMonedas = objeto(
      capas.heroe,
      `<svg width="310" height="260" viewBox="0 0 310 260" style="display:block;overflow:visible">
        <!-- Base de depósitos -->
        <rect x="20" y="172" width="270" height="72" rx="18" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
        <g transform="translate(56 144)">
          <circle cx="24" cy="24" r="26" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5"/>
          <text x="24" y="33" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="28" fill="${C.tinta}">$</text>
        </g>
        <g transform="translate(131 136)">
          <circle cx="24" cy="24" r="28" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="5"/>
          <text x="24" y="34" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="30" fill="${C.tinta}">$</text>
        </g>
        <g transform="translate(206 144)">
          <circle cx="24" cy="24" r="26" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5"/>
          <text x="24" y="33" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="28" fill="${C.tinta}">$</text>
        </g>
        <text x="155" y="232" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="24" fill="${C.azul}">DEPÓSITOS</text>
        <!-- Escudo protector animado -->
        <g class="esc-cuerpo" transform="translate(155 86)">
          <path d="M0 -74 L74 -44 V10 C74 52 38 80 0 94 C-38 80 -74 52 -74 10 V-44 Z"
            fill="${C.azul}" stroke="${C.tinta}" stroke-width="7" stroke-linejoin="round"/>
          <path d="M0 -54 L52 -32 V8 C52 38 26 58 0 70 C-26 58 -52 38 -52 8 V-32 Z"
            fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="4"/>
          <text x="0" y="14" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="24" fill="${C.tinta}">SEGURO</text>
        </g>
      </svg>`,
      310,
      260,
      { sombra: 8 }
    );

    // 4. Barra de cobertura llena + placa MONTO VIGENTE (Fase D + closeup)
    const barraMonto = objeto(
      capas.heroe,
      `<svg width="510" height="148" viewBox="0 0 510 148" style="display:block;overflow:visible">
        <rect x="8" y="8" width="494" height="132" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
        <!-- Placa superior MONTO VIGENTE + check verde -->
        <rect x="24" y="22" width="276" height="44" rx="12" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4"/>
        <text x="162" y="52" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="24" fill="${C.blanco}">MONTO VIGENTE</text>
        <g class="bm-badge" transform="translate(402 44)">
          <rect x="-86" y="-22" width="172" height="44" rx="12" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4"/>
          <text x="0" y="8" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="${C.blanco}">CUBIERTO</text>
        </g>
        <!-- Barra de progreso -->
        <rect x="24" y="82" width="462" height="40" rx="16" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="5"/>
        <rect class="bm-fill" x="28" y="86" width="20" height="32" rx="12" fill="${C.verde}"/>
        <line x1="178" y1="84" x2="178" y2="120" stroke="${C.tinta}" stroke-width="3" stroke-dasharray="5 5" opacity="0.45"/>
        <line x1="332" y1="84" x2="332" y2="120" stroke="${C.tinta}" stroke-width="3" stroke-dasharray="5 5" opacity="0.45"/>
      </svg>`,
      510,
      148,
      { sombra: 8 }
    );

    // 5 monedas protectoras flotantes en frente (hash01)
    const chispas = Array.from({ length: 5 }, (_, i) => ({
      obj: objeto(capas.frente, SVG_MONEDA(30), 30, 30, { sombra: 3 }),
      i,
    }));

    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 8 });
    const anilloEsc = crearAnillo(capas.frente, { color: C.azul, grosor: 7 });

    return {
      decor,
      bloqueMito,
      selloFalso,
      bancoPrivado,
      flecha,
      escudoMonedas,
      barraMonto,
      chispas,
      anillo,
      anilloEsc,
    };
  },
  render(o, t, { palabra, tBomba }) {
    const tPierdes = palabra('pierdes', 0, 1.64);
    const tBanco = palabra('banco', 0, 4.10);
    const tSeguro = palabra('seguro', 0, 5.02);
    const tDepositos = palabra('depositos', 0, 5.80);
    const tMonto = palabra('monto', 0, 6.86);

    o.decor.actualizar(t);

    const qEnt = tramo(t, 0.12, 0.68, ease.back);
    const qGrieta = tramo(t, tPierdes - 0.1, tPierdes + 0.55, ease.out);
    const dtB = Math.max(0, t - tBomba);
    const vibra = t >= tBomba ? Math.sin(dtB * 24) * Math.exp(-dtB * 2.4) * 6 : 0;

    // Transiciones entre planos
    const qApartaMito = tramo(t, tBanco - 0.22, tBanco + 0.35, ease.inOut);
    const qSaleMito = tramo(t, tSeguro - 0.12, tSeguro + 0.35, ease.out);
    const qBanco = tramo(t, tBanco - 0.16, tBanco + 0.34, ease.back);
    const qAcomodaBanco = tramo(t, tSeguro - 0.16, tSeguro + 0.38, ease.inOut);
    const qEscudo = tramo(t, tSeguro - 0.12, tSeguro + 0.38, ease.back);
    const qBarra = tramo(t, tMonto - 0.18, tMonto + 0.38, ease.back);
    const qLlena = tramo(t, tMonto + 0.05, tMonto + 0.95, ease.out);

    // 1. Bloque gris del mito: protagonista en Fase A, se aparta a izq en Fase B, sale al entrar Escudo
    const opMito = qEnt * (1 - qSaleMito);
    const xMito = mezcla(360, 155, qApartaMito) + vibra;
    const yMito = mezcla(545, 488, qApartaMito) + Math.sin(t * 2.4) * 5;
    const sMito = mezcla(1.0, 0.48, qApartaMito) * qEnt;
    o.bloqueMito.poner({
      x: xMito,
      y: yMito,
      s: sMito,
      r: mezcla(-2, -9, qApartaMito) + vibra * 0.5,
      op: opMito,
    });
    const elGri = o.bloqueMito.el.querySelector('.mito-grieta');
    if (elGri) elGri.setAttribute('stroke-dashoffset', String((280 * (1 - qGrieta)).toFixed(1)));

    // Sello FALSO acompaña al bloque del mito
    const qSello = tramo(t, tBomba - 0.08, tBomba + 0.24, ease.back);
    o.selloFalso.poner({
      x: xMito + 4,
      y: yMito + 12,
      s: mezcla(1.42, 0.78, qSello) * mezcla(1.0, 0.52, qApartaMito),
      r: -12 + Math.sin(t * 4) * 2,
      op: qSello * (1 - qSaleMito),
    });

    // 2. Mini-banco "BANCO PRIVADO": entra der en "banco privado", pasa a izq en "seguro cubre"
    const xBanco = mezcla(450, 194, qAcomodaBanco);
    const yBanco = mezcla(514, 506, qAcomodaBanco) + Math.sin(t * 2.5 + 1) * 5;
    const sBanco = mezcla(0.92, 0.75, qAcomodaBanco) * qBanco;
    o.bancoPrivado.poner({
      x: xBanco,
      y: yBanco,
      s: sBanco,
      r: mezcla(2.5, -2, qAcomodaBanco),
      op: qBanco,
    });
    const bpChk = o.bancoPrivado.el.querySelector('.bp-check');
    if (bpChk) {
      const scChk = 1 + 0.12 * Math.sin(Math.max(0, t - tBanco) * 7) * Math.exp(-Math.max(0, t - tBanco) * 1.4);
      bpChk.setAttribute('transform', `translate(268 42) scale(${scChk.toFixed(3)})`);
    }

    // Flecha conectora BANCO -> ESCUDO
    o.flecha.poner({
      x: 344,
      y: 506,
      s: 0.62 * qEscudo,
      op: qEscudo * 0.92,
    });

    // 3. Escudo grande protegiendo monedas
    const dtDep = Math.max(0, t - tDepositos);
    const pulsoEsc = 1 + 0.055 * Math.sin(Math.max(0, t - tSeguro) * 6);
    o.escudoMonedas.poner({
      x: 502,
      y: mezcla(680, 506, qEscudo) + Math.sin(t * 2.7) * 5,
      s: 0.88 * qEscudo * (1 + 0.05 * Math.exp(-dtDep * 4) * (t >= tDepositos ? 1 : 0)),
      r: Math.sin(t * 2.2) * 1.6,
      op: qEscudo,
    });
    const elEsc = o.escudoMonedas.el.querySelector('.esc-cuerpo');
    if (elEsc) {
      elEsc.setAttribute('transform', `translate(155 ${mezcla(34, 86, qEscudo).toFixed(1)}) scale(${pulsoEsc.toFixed(3)})`);
    }

    // 4. Barra de cobertura llena + placa MONTO VIGENTE
    o.barraMonto.poner({
      x: 365,
      y: mezcla(795, 718, qBarra) + Math.sin(t * 2.4) * 3,
      s: 0.96 * qBarra,
      op: qBarra,
    });
    const bmFill = o.barraMonto.el.querySelector('.bm-fill');
    if (bmFill) bmFill.setAttribute('width', String(mezcla(24, 454, qLlena).toFixed(1)));
    const bmBadge = o.barraMonto.el.querySelector('.bm-badge');
    if (bmBadge) {
      const qOk = tramo(t, tMonto + 0.55, tMonto + 0.95, ease.back);
      bmBadge.setAttribute('transform', `translate(402 44) scale(${mezcla(0.75, 1, qOk).toFixed(3)})`);
      bmBadge.style.opacity = String(lim(0.35 + 0.65 * qOk).toFixed(3));
    }

    // Monedas protectoras suaves alrededor del escudo desde "depósitos"
    const qChis = tramo(t, tDepositos - 0.1, tDepositos + 0.4, ease.out);
    o.chispas.forEach(({ obj, i }) => {
      const ang = hash01(71 + i * 13) * Math.PI * 2 + t * (1.2 + i * 0.25);
      const rad = 118 + hash01(79 + i * 17) * 34;
      const cx = lim(490 + Math.cos(ang) * rad, 340, 645);
      const cy = lim(492 + Math.sin(ang) * (rad * 0.65), 368, 615);
      obj.poner({ x: cx, y: cy, s: 0.72 * qChis, r: t * 70 + i * 40, op: qChis * 0.85 });
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 545, r0: 60, r1: 235, dur: 0.35, col: C.rojo });
    o.anilloEsc.poner(t, tSeguro, { x: 492, y: 492, r0: 55, r1: 205, dur: 0.36, col: C.azul });
  },
});
