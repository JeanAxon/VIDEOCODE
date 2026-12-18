// Beat 11 — «EL FERIADO BANCARIO» · Insignia Ecuador -> Marzo 1999 -> Sello FERIADO + zoom -> Depósitos congelados.
import {
  armarBeat, C, FUENTE, FUENTE_MONO, objeto, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim, hash01,
} from '../utileria/quiebra.js';
import { crearTermometro, crearSelloOval } from '../utileria/componentesBanco.js';

function svgCristalHielo(tam) {
  return `<svg width="${tam}" height="${tam}" viewBox="0 0 44 44" style="display:block;overflow:visible">
    <g stroke="${C.tinta}" stroke-width="5.5" stroke-linecap="round">
      <line x1="22" y1="4" x2="22" y2="40"/>
      <line x1="6" y1="13" x2="38" y2="31"/>
      <line x1="38" y1="13" x2="6" y2="31"/>
    </g>
    <g stroke="${C.hielo}" stroke-width="2.8" stroke-linecap="round">
      <line x1="22" y1="4" x2="22" y2="40"/>
      <line x1="6" y1="13" x2="38" y2="31"/>
      <line x1="38" y1="13" x2="6" y2="31"/>
    </g>
    <polygon points="22,13 29,22 22,31 15,22" fill="${C.blanco}" stroke="${C.hieloOsc}" stroke-width="2.5"/>
  </svg>`;
}

export const beat11 = armarBeat(11, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara: (_t, { tBomba, duracion }) => ({
    closeup: {
      tIni: tBomba - 0.12,
      tFin: duracion - 0.32,
      orig: [380, 575],
      zoom: 1.13,
      vuelta: true,
    },
  }),
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 112, acento: C.rojo });

    // 1. Insignia ECUADOR (franjas amarillo/azul/rojo de la paleta cerrada C.* sin clipPath global)
    const insigniaEcuador = objeto(
      capas.medio,
      `<svg width="352" height="162" viewBox="0 0 352 162" style="display:block;overflow:visible">
        <rect x="8" y="8" width="336" height="146" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
        <rect x="16" y="16" width="320" height="44" rx="14" fill="${C.oroRealce}"/>
        <rect x="16" y="42" width="320" height="18" fill="${C.oroRealce}"/>
        <rect x="16" y="60" width="320" height="18" fill="${C.azul}"/>
        <rect x="16" y="78" width="320" height="18" fill="${C.rojo}"/>
        <!-- Emblema oval central minimalista -->
        <ellipse cx="176" cy="58" rx="16" ry="20" fill="${C.papel}" stroke="${C.tinta}" stroke-width="3.5"/>
        <circle cx="176" cy="58" r="7" fill="${C.oro}"/>
        <rect x="8" y="8" width="336" height="146" rx="22" fill="none" stroke="${C.tinta}" stroke-width="6"/>
        <line x1="12" y1="96" x2="340" y2="96" stroke="${C.tinta}" stroke-width="5"/>
        <text x="176" y="138" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="32" letter-spacing="2" fill="${C.tinta}">ECUADOR</text>
      </svg>`,
      352,
      162,
      { sombra: 8 }
    );

    // 2. Calendario MARZO 1999 grande y limpio
    const calendario = objeto(
      capas.heroe,
      `<svg width="308" height="296" viewBox="0 0 308 296" style="display:block;overflow:visible">
        <rect x="18" y="30" width="272" height="250" rx="24" fill="${C.papel}" stroke="${C.tinta}" stroke-width="7"/>
        <rect x="18" y="30" width="272" height="72" rx="20" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="7"/>
        <rect x="18" y="76" width="272" height="26" fill="${C.rojo}"/>
        <line x1="18" y1="102" x2="290" y2="102" stroke="${C.tinta}" stroke-width="6"/>
        <rect x="70" y="10" width="24" height="40" rx="8" fill="${C.tinta}"/>
        <rect x="214" y="10" width="24" height="40" rx="8" fill="${C.tinta}"/>
        <text x="154" y="80" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="34" fill="${C.blanco}">MARZO</text>
        <g class="cal-anio" transform="translate(154 196)">
          <rect x="-112" y="-76" width="224" height="148" rx="16" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="5"/>
          <text x="0" y="26" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="74" fill="${C.tinta}">1999</text>
        </g>
      </svg>`,
      308,
      296,
      { sombra: 9 }
    );

    // 3. Sello FERIADO en frente
    const sello = crearSelloOval(capas.frente, { texto: 'FERIADO', color: C.rojo });

    // 4. Placa de cuenta "$" que se congela literalmente en "se congelaron"
    const placaCuenta = objeto(
      capas.heroe,
      `<svg width="234" height="248" viewBox="0 0 234 248" style="display:block;overflow:visible">
        <rect x="8" y="8" width="218" height="232" rx="24" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
        <rect x="8" y="8" width="218" height="52" rx="20" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6"/>
        <rect x="8" y="38" width="218" height="22" fill="${C.azul}"/>
        <line x1="8" y1="60" x2="226" y2="60" stroke="${C.tinta}" stroke-width="5"/>
        <text x="117" y="44" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="24" fill="${C.blanco}">DEPÓSITOS</text>
        <!-- Moneda cuenta $ -->
        <circle class="pc-mon" cx="117" cy="146" r="56" fill="${C.oro}" stroke="${C.tinta}" stroke-width="6"/>
        <text x="117" y="168" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="62" fill="${C.tinta}">$</text>
        <!-- Capa de hielo literal cubriendo la cuenta -->
        <g class="pc-hielo" opacity="0">
          <rect x="10" y="10" width="214" height="228" rx="22" fill="${C.hielo}" fill-opacity="0.78" stroke="${C.hieloOsc}" stroke-width="6"/>
          <path d="M26 218 L94 42 L138 206 Z" fill="${C.hieloOsc}" opacity="0.34"/>
          <path d="M36 52 Q72 28 118 28" fill="none" stroke="${C.blanco}" stroke-width="8" stroke-linecap="round"/>
          <path d="M188 92 L152 146 L176 190" fill="none" stroke="${C.blanco}" stroke-width="5" stroke-linecap="round"/>
          <rect x="20" y="176" width="194" height="44" rx="12" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4.5"/>
          <text x="117" y="206" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="23" fill="${C.hielo}">CONGELADO</text>
        </g>
      </svg>`,
      234,
      248,
      { sombra: 8 }
    );

    // 5. Termómetro bajando a 0°C + placa 0°C
    const termo = crearTermometro(capas.medio);
    const badgeCero = objeto(
      capas.frente,
      `<svg width="96" height="46" viewBox="0 0 96 46" style="display:block;overflow:visible">
        <rect x="4" y="4" width="88" height="38" rx="12" fill="${C.hielo}" stroke="${C.tinta}" stroke-width="4.5"/>
        <text x="48" y="31" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="24" fill="${C.tinta}">0°C</text>
      </svg>`,
      96,
      46,
      { sombra: 4 }
    );

    // 8 cristales de hielo geométricos SVG en frente (hash01)
    const cristales = Array.from({ length: 8 }, (_, i) => {
      const tam = 28 + Math.round(hash01(111 + i * 13) * 18);
      return { obj: objeto(capas.frente, svgCristalHielo(tam), tam, tam, { sombra: 2 }), i };
    });

    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 8 });
    const anilloHielo = crearAnillo(capas.frente, { color: C.hieloOsc, grosor: 7 });

    return {
      decor,
      insigniaEcuador,
      calendario,
      sello,
      placaCuenta,
      termo,
      badgeCero,
      cristales,
      anillo,
      anilloHielo,
    };
  },
  render(o, t, { palabra, tBomba }) {
    const tEcuador = palabra('ecuador', 0, 0.92);
    const tMarzo = palabra('marzo', 0, 1.82);
    const tNoventa = palabra('noventa', 0, 2.49);
    const tDepositos = palabra('depositos', 0, 5.82);
    const tCong = palabra('congelaron', 0, 6.68);

    o.decor.actualizar(t);

    // 1. Insignia ECUADOR: entra grande al centro, luego sube a contexto sup-izq en "marzo"
    const qEcEnt = tramo(t, 0.12, 0.62, ease.back);
    const dtEc = Math.max(0, t - tEcuador);
    const pulsoEc = t >= tEcuador ? 1 + 0.08 * Math.sin(dtEc * 10) * Math.exp(-dtEc * 2.5) : 1;
    const qEcArriba = tramo(t, tMarzo - 0.18, tMarzo + 0.34, ease.inOut);

    o.insigniaEcuador.poner({
      x: mezcla(360, 198, qEcArriba),
      y: mezcla(518, 412, qEcArriba) + Math.sin(t * 2.2) * 3,
      s: mezcla(1.0, 0.56, qEcArriba) * qEcEnt * pulsoEc,
      r: mezcla(0, -2.5, qEcArriba),
      op: qEcEnt,
    });

    // 2. Calendario MARZO 1999: crece al centro en "marzo", se aparta izq en "depósitos"
    const qCal = tramo(t, tMarzo - 0.14, tMarzo + 0.38, ease.back);
    const qAparta = tramo(t, tDepositos - 0.22, tDepositos + 0.32, ease.inOut);
    const dtB = Math.max(0, t - tBomba);
    const vibra = t >= tBomba ? Math.sin(dtB * 28) * Math.exp(-dtB * 2.4) * 6 : 0;

    const xCal = mezcla(360, 208, qAparta) + vibra;
    const yCal = mezcla(584, 594, qAparta) + Math.sin(t * 2.3) * 4;
    const sCal = mezcla(1.02, 0.70, qAparta) * qCal;
    o.calendario.poner({
      x: xCal,
      y: yCal,
      s: sCal,
      r: -2 + vibra * 0.4,
      op: qCal,
    });
    const elAnio = o.calendario.el.querySelector('.cal-anio');
    if (elAnio) {
      const dtNov = Math.max(0, t - tNoventa);
      const scAnio = t >= tNoventa ? 1 + 0.08 * Math.sin(dtNov * 10) * Math.exp(-dtNov * 2.4) : 1;
      elAnio.setAttribute('transform', `translate(154 196) scale(${scAnio.toFixed(3)})`);
    }

    // 3. Sello FERIADO cae con golpe sobre el calendario
    const qSello = tramo(t, tBomba - 0.08, tBomba + 0.24, ease.back);
    o.sello.poner({
      x: xCal + 2,
      y: yCal + 26,
      s: mezcla(1.42, 0.78, qSello) * mezcla(1.0, 0.72, qAparta),
      r: -10 + Math.sin(t * 3.8) * 2,
      op: qSello,
    });

    // 4. Placa de cuenta $ + Termómetro (entran en "depósitos", se congelan en "congelaron")
    const qDep = tramo(t, tDepositos - 0.16, tDepositos + 0.32, ease.back);
    const qHielo = tramo(t, tCong - 0.14, tCong + 0.45, ease.out);
    const dtCong = Math.max(0, t - tCong);
    const temblorFrio = t >= tCong ? Math.sin(dtCong * 36) * Math.exp(-dtCong * 2.8) * 4 : 0;

    o.placaCuenta.poner({
      x: 438 + temblorFrio,
      y: mezcla(660, 580, qDep) + Math.sin(t * 2.6) * 4,
      s: 0.88 * qDep,
      r: 1.5,
      op: qDep,
    });
    const pcHielo = o.placaCuenta.el.querySelector('.pc-hielo');
    if (pcHielo) pcHielo.style.opacity = String(qHielo.toFixed(3));
    const pcMon = o.placaCuenta.el.querySelector('.pc-mon');
    if (pcMon) pcMon.setAttribute('fill', qHielo > 0.4 ? C.hielo : C.oro);

    // Termómetro bajando de caliente a 0°C
    o.termo.poner({
      x: 594,
      y: mezcla(665, 578, qDep) + Math.sin(t * 2.5) * 3,
      s: 0.64 * qDep,
      op: qDep,
    });
    const nivelTermo = mezcla(0.84, 0.07, qHielo);
    o.termo.nivel(nivelTermo, qHielo > 0.35 ? C.hieloOsc : C.rojo);

    o.badgeCero.poner({
      x: 594,
      y: 734,
      s: 0.92 * qHielo,
      op: qHielo,
    });

    // 8 cristales de hielo geométricos brotando alrededor de la cuenta congelada
    o.cristales.forEach(({ obj, i }) => {
      const ang = hash01(117 + i * 19) * Math.PI * 2 + t * (0.9 + (i % 3) * 0.3);
      const rad = 82 + hash01(131 + i * 11) * 76;
      const cx = lim(455 + Math.cos(ang) * rad * qHielo, 315, 650);
      const cy = lim(575 + Math.sin(ang) * (rad * 0.85) * qHielo, 370, 775);
      obj.poner({
        x: cx,
        y: cy,
        s: (0.72 + hash01(149 + i * 7) * 0.42) * qHielo,
        r: t * (45 + i * 18),
        op: qHielo * 0.92,
      });
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 584, r0: 65, r1: 245, dur: 0.36, col: C.rojo });
    o.anilloHielo.poner(t, tCong, { x: 446, y: 578, r0: 45, r1: 205, dur: 0.40, col: C.hieloOsc });
  },
});
