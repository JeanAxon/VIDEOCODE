// Beat 08 — «QUIÉN PAGA: EL SEGURO» · Corporación -> Liquidación forzosa -> $32.000 -> ×1 Persona / ×1 Banco.
import {
  armarBeat, C, FUENTE, FUENTE_MONO, objeto, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim, hash01, SVG_MONEDA,
} from '../utileria/quiebra.js';
import { crearPlacaCifra, crearLluviaMonedas } from '../utileria/componentesBanco.js';

export const beat08 = armarBeat(8, {
  fxImpacto: true,
  camara: (_t, { palabra, duracion }) => {
    const tTreinta = palabra('treinta', 0, 5.54);
    return {
      closeup: {
        tIni: tTreinta - 0.14,
        tFin: duracion - 0.32,
        orig: [360, 595],
        zoom: 1.13,
        vuelta: true,
      },
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 88, acento: C.azul });

    // 1. Sede institucional CORPORACIÓN (Fase A)
    const sede = objeto(
      capas.medio,
      `<svg width="420" height="250" viewBox="0 0 420 250" style="display:block;overflow:visible">
        <polygon points="210,12 24,84 396,84" fill="${C.azul}" stroke="${C.tinta}" stroke-width="7" stroke-linejoin="round"/>
        <circle cx="210" cy="54" r="18" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4.5"/>
        <path d="M202 54 L208 60 L220 46" fill="none" stroke="${C.tinta}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="34" y="84" width="352" height="106" fill="${C.azul}" stroke="${C.tinta}" stroke-width="7"/>
        <rect x="64" y="96" width="44" height="82" rx="6" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="5"/>
        <rect x="188" y="96" width="44" height="82" rx="6" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="5"/>
        <rect x="312" y="96" width="44" height="82" rx="6" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="5"/>
        <rect x="20" y="186" width="380" height="54" rx="14" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
        <text x="210" y="222" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="30" fill="${C.tinta}">CORPORACIÓN</text>
      </svg>`,
      420,
      250,
      { sombra: 8 }
    );

    // 2. Sello oficial LIQUIDACIÓN FORZOSA (Fase B)
    const selloLiq = objeto(
      capas.frente,
      `<svg width="276" height="136" viewBox="0 0 276 136" style="display:block;overflow:visible">
        <rect x="8" y="8" width="260" height="120" rx="20" fill="${C.papel}" stroke="${C.rojo}" stroke-width="8"/>
        <rect x="18" y="18" width="240" height="100" rx="13" fill="none" stroke="${C.rojo}" stroke-width="3.5" stroke-dasharray="10 7"/>
        <text x="138" y="64" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="28" fill="${C.rojo}">LIQUIDACIÓN</text>
        <text x="138" y="98" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="23" fill="${C.tinta}">FORZOSA</text>
      </svg>`,
      276,
      136,
      { sombra: 6 }
    );

    // Flujo de monedas desde la sede al activarse liquidación
    const flujoMonedas = Array.from({ length: 6 }, (_, i) => ({
      obj: objeto(capas.heroe, SVG_MONEDA(34), 34, 34, { sombra: 3 }),
      i,
    }));

    // 3. Placa gigante $32.000 (Fase C + closeup)
    const placa = crearPlacaCifra(capas.heroe, {
      etiqueta: 'COBERTURA MÁXIMA',
      cifra: '$0',
      colorCifra: C.azul,
      fondo: C.papel,
    });

    // 4. Tarjeta × 1 PERSONA (Fase D izq)
    const cardPersona = objeto(
      capas.heroe,
      `<svg width="248" height="122" viewBox="0 0 248 122" style="display:block;overflow:visible">
        <rect class="cp-bg" x="6" y="6" width="236" height="110" rx="20" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
        <g transform="translate(46 61)">
          <circle cx="0" cy="-16" r="14" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4"/>
          <path d="M-22 24 C-22 4 22 4 22 24 Z" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4" stroke-linejoin="round"/>
        </g>
        <text x="90" y="54" text-anchor="start" font-family="${FUENTE_MONO}" font-weight="900" font-size="28" fill="${C.azul}">× 1</text>
        <text x="90" y="88" text-anchor="start" font-family="${FUENTE}" font-weight="900" font-size="25" fill="${C.tinta}">PERSONA</text>
      </svg>`,
      248,
      122,
      { sombra: 7 }
    );

    // 5. Tarjeta × 1 BANCO (Fase D der)
    const cardBanco = objeto(
      capas.heroe,
      `<svg width="248" height="122" viewBox="0 0 248 122" style="display:block;overflow:visible">
        <rect class="cb-bg" x="6" y="6" width="236" height="110" rx="20" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
        <g transform="translate(46 61)">
          <polygon points="0,-24 -24,-8 24,-8" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4" stroke-linejoin="round"/>
          <rect x="-20" y="-8" width="40" height="26" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="4"/>
          <line x1="-8" y1="-8" x2="-8" y2="18" stroke="${C.tinta}" stroke-width="3.5"/>
          <line x1="8" y1="-8" x2="8" y2="18" stroke="${C.tinta}" stroke-width="3.5"/>
          <rect x="-24" y="18" width="48" height="8" rx="3" fill="${C.verde}" stroke="${C.tinta}" stroke-width="3.5"/>
        </g>
        <text x="90" y="54" text-anchor="start" font-family="${FUENTE_MONO}" font-weight="900" font-size="28" fill="${C.verde}">× 1</text>
        <text x="90" y="88" text-anchor="start" font-family="${FUENTE}" font-weight="900" font-size="26" fill="${C.tinta}">BANCO</text>
      </svg>`,
      248,
      122,
      { sombra: 7 }
    );

    const capaLluvia = document.createElement('div');
    Object.assign(capaLluvia.style, {
      position: 'absolute',
      inset: '0',
      pointerEvents: 'none',
      display: 'none',
    });
    capas.frente.appendChild(capaLluvia);
    const lluvia = crearLluviaMonedas(capaLluvia, { n: 6, semilla: 8 });
    const anilloLiq = crearAnillo(capas.frente, { color: C.rojo, grosor: 7 });
    const anillo = crearAnillo(capas.frente, { color: C.azul, grosor: 8 });

    return {
      decor,
      sede,
      selloLiq,
      flujoMonedas,
      placa,
      cardPersona,
      cardBanco,
      capaLluvia,
      lluvia,
      anilloLiq,
      anillo,
    };
  },
  render(o, t, { palabra, tBomba }) {
    const tCorp = palabra('corporacion', 0, 0.60);
    const tLiq = palabra('liquidacion', 0, 2.68);
    const tTreinta = palabra('treinta', 0, 5.54);
    const tPersona = palabra('persona', 0, 7.00);
    const tBanco = palabra('banco', 0, 7.88);

    o.decor.actualizar(t);

    const qEnt = tramo(t, 0.10, 0.65, ease.back);
    const qCorpPulso = 1 + 0.06 * Math.exp(-Math.max(0, t - tCorp) * 4) * (t >= tCorp ? 1 : 0);
    const qLiq = tramo(t, tLiq - 0.10, tLiq + 0.28, ease.back);
    const qSubir = tramo(t, tTreinta - 0.30, tTreinta + 0.22, ease.inOut);
    const qPlaca = tramo(t, tTreinta - 0.25, tTreinta + 0.30, ease.back);
    const qPer = tramo(t, tPersona - 0.14, tPersona + 0.28, ease.back);
    const qBan = tramo(t, tBanco - 0.14, tBanco + 0.26, ease.back);

    // 1. Sede CORPORACIÓN: centro grande -> izq en liquidación -> arriba secundaria en $32.000
    const xSede = mezcla(360, 218, qLiq);
    const ySede = mezcla(518, 448, qSubir) + Math.sin(t * 2.1) * 4;
    const sSede = mezcla(0.96, 0.72, qLiq) * mezcla(1.0, 0.72, qSubir) * qEnt * qCorpPulso;
    o.sede.poner({ x: xSede, y: ySede, s: sSede, op: qEnt });

    // 2. Sello oficial LIQUIDACIÓN FORZOSA
    const ySello = mezcla(496, 448, qSubir) + Math.sin(t * 2.8) * 3;
    const sSello = mezcla(1.38, 0.86, qLiq) * mezcla(1.0, 0.76, qSubir);
    o.selloLiq.poner({
      x: 502,
      y: ySello,
      s: sSello,
      r: -7 + Math.sin(t * 3.4) * 1.8,
      op: qLiq,
    });

    // Flujo de monedas desde la sede hacia abajo/centro al activarse liquidación
    const qFlujo = tramo(t, tLiq + 0.05, tLiq + 0.45, ease.out) * (1 - tramo(t, tPersona - 0.15, tPersona + 0.2, ease.out));
    o.flujoMonedas.forEach(({ obj, i }) => {
      const p = ((t - tLiq) * 0.85 + i / 6 + hash01(81 + i * 7) * 0.12) % 1;
      const u = lim(p < 0 ? p + 1 : p);
      const mx = mezcla(210, 440, u) + Math.sin(u * Math.PI * 2 + i) * 18;
      const my = mezcla(520, 625, u) - Math.sin(u * Math.PI) * 58;
      obj.poner({
        x: lim(mx, 90, 630),
        y: lim(my, 380, 740),
        s: 0.86 * qFlujo,
        r: t * 120 + i * 45,
        op: qFlujo * Math.sin(u * Math.PI),
      });
    });

    // 3. Placa gigante $32.000 con odómetro
    const qOdo = tramo(t, tTreinta - 0.25, tTreinta + 0.65, ease.out);
    const val = Math.round(qOdo * 32) * 1000;
    o.placa.ponerCifra(val === 0 ? '$0' : `$${(val / 1000).toFixed(0)}.000`);

    const dtB = Math.max(0, t - tBomba);
    const pulsoP = t >= tBomba ? 1 + 0.065 * Math.sin(dtB * 9) * Math.exp(-dtB * 1.8) : 1;
    const yPlaca = mezcla(604, 578, qPer) + Math.sin(t * 2.5) * 4;
    const sPlaca = mezcla(1.06, 0.92, qPer) * qPlaca * pulsoP;
    o.placa.poner({
      x: 360,
      y: yPlaca,
      s: sPlaca,
      r: t >= tBomba ? Math.sin(dtB * 4) * 1.6 : 0,
      op: qPlaca,
    });

    // 4. Dos tarjetas abajo: × 1 PERSONA y × 1 BANCO iluminándose en secuencia
    const dtPer = Math.max(0, t - tPersona);
    const pulsoPer = t >= tPersona ? 1 + 0.08 * Math.sin(dtPer * 10) * Math.exp(-dtPer * 2.2) : 1;
    o.cardPersona.poner({
      x: 222,
      y: mezcla(788, 722, qPer) + Math.sin(t * 2.7) * 3,
      s: 0.96 * qPer * pulsoPer,
      r: -1.2,
      op: qPer,
    });
    const cpBg = o.cardPersona.el.querySelector('.cp-bg');
    if (cpBg) {
      cpBg.setAttribute('fill', t >= tPersona ? C.azulClaro : C.papel);
      cpBg.setAttribute('stroke', t >= tPersona ? C.azul : C.tinta);
    }

    const dtBan = Math.max(0, t - tBanco);
    const pulsoBan = t >= tBanco ? 1 + 0.09 * Math.sin(dtBan * 10) * Math.exp(-dtBan * 2.0) : 1;
    o.cardBanco.poner({
      x: 498,
      y: mezcla(788, 722, qBan) + Math.sin(t * 2.7 + 1.2) * 3,
      s: 0.96 * qBan * pulsoBan,
      r: 1.2,
      op: qBan,
    });
    const cbBg = o.cardBanco.el.querySelector('.cb-bg');
    if (cbBg) {
      cbBg.setAttribute('fill', t >= tBanco ? C.verdePapel : C.papel);
      cbBg.setAttribute('stroke', t >= tBanco ? C.verde : C.tinta);
    }

    // Lluvia de monedas desde que aparece $32.000 (100% determinista en cualquier salto de t)
    const qLluvia = tramo(t, tTreinta - 0.12, tTreinta + 0.25, ease.out);
    o.capaLluvia.style.display = qLluvia > 0.01 ? 'block' : 'none';
    o.capaLluvia.style.opacity = String(qLluvia.toFixed(3));
    if (qLluvia > 0.01) {
      o.lluvia.actualizar(t, { xMin: 120, xMax: 610, yMin: 365, alto: 400, vel: 145 });
    }

    o.anilloLiq.poner(t, tLiq, { x: 502, y: 496, r0: 45, r1: 185, dur: 0.34, col: C.rojo });
    o.anillo.poner(t, tBomba, { x: 360, y: 590, r0: 65, r1: 245, dur: 0.38, col: C.azul });
  },
});
