// Beat 03 — «EJEMPLO: DON CARLOS» · Acto 1 Ejemplo ficticio (crema).
import {
  armarBeat, C, objeto, FUENTE, FUENTE_MONO, poblarFondoPapel, crearAnillo,
  crearPegatina, etiquetaVertical, ease, tramo, mezcla, lim,
} from '../utileria/quiebra.js';
import {
  crearTarjetaFria, crearPilaMonedas, crearMiniBanco, montarDonCarlos,
} from '../utileria/componentesBanco.js';

/** Sello oficial violeta "CUENTA FICTICIA" estampado sobre la tarjeta. 296×92. */
function crearSelloFicticia(padre) {
  const html = `<svg width="296" height="92" viewBox="0 0 296 92" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="6" width="284" height="80" rx="16" fill="${C.papel}" fill-opacity="0.95" stroke="${C.violeta}" stroke-width="7"/>
    <rect x="16" y="16" width="264" height="60" rx="10" fill="none" stroke="${C.violeta}" stroke-width="3.5" stroke-dasharray="10 6"/>
    <text x="148" y="56" text-anchor="middle" font-weight="900" font-size="27" fill="${C.violeta}">CUENTA FICTICIA</text>
  </svg>`;
  return objeto(padre, html, 296, 92, { sombra: 5 });
}

/** Gran embudo con 3 montones de ahorro + flechas convergentes concentrando TODO en un solo punto. 390×215. */
function crearEmbudoConcentracion(padre) {
  const html = `<svg width="390" height="215" viewBox="0 0 390 215" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Tres montones de monedas entrando por arriba -->
    <g class="pila-izq" transform="translate(0 0)">
      <circle cx="72" cy="34" r="22" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="72" y="42" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="24" fill="${C.tinta}">$</text>
      <path d="M96 42 L134 72" stroke="${C.rojo}" stroke-width="7" stroke-linecap="round"/>
    </g>
    <g class="pila-cen" transform="translate(0 0)">
      <circle cx="195" cy="24" r="24" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="195" y="33" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="26" fill="${C.tinta}">$</text>
      <path d="M195 50 L195 74" stroke="${C.rojo}" stroke-width="7" stroke-linecap="round"/>
    </g>
    <g class="pila-der" transform="translate(0 0)">
      <circle cx="318" cy="34" r="22" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="318" y="42" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="24" fill="${C.tinta}">$</text>
      <path d="M294 42 L256 72" stroke="${C.rojo}" stroke-width="7" stroke-linecap="round"/>
    </g>
    <!-- Cuerpo del embudo -->
    <polygon points="44,76 346,76 232,164 232,196 158,196 158,164" fill="${C.ambar}" stroke="${C.tinta}" stroke-width="7" stroke-linejoin="round"/>
    <rect x="34" y="64" width="322" height="22" rx="10" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="6"/>
    <!-- Etiqueta clara dentro del cono -->
    <text x="195" y="126" text-anchor="middle" font-weight="900" font-size="25" fill="${C.blanco}">TODO SU AHORRO</text>
    <!-- Flecha de salida hacia el único banco -->
    <path class="fl-sal" d="M195 166 V206 M178 190 L195 208 L212 190" fill="none" stroke="${C.tinta}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
  const obj = objeto(padre, html, 390, 215, { sombra: 6 });
  const pIzq = obj.el.querySelector('.pila-izq');
  const pCen = obj.el.querySelector('.pila-cen');
  const pDer = obj.el.querySelector('.pila-der');
  obj.fluir = (t, q) => {
    const p = lim(q);
    const cic = (t * 1.8) % 1;
    const dy = Math.sin(cic * Math.PI) * 12 * p;
    const dx = Math.sin(cic * Math.PI) * 14 * p;
    if (pIzq) pIzq.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`);
    if (pCen) pCen.setAttribute('transform', `translate(0 ${(dy * 1.2).toFixed(1)})`);
    if (pDer) pDer.setAttribute('transform', `translate(${(-dx).toFixed(1)} ${dy.toFixed(1)})`);
  };
  return obj;
}

/** Insignia de concentración de riesgo "100% EN 1 SOLO BANCO". 300×56. */
function crearInsigniaUnBanco(padre) {
  const html = `<svg width="300" height="56" viewBox="0 0 300 56" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="4" y="4" width="292" height="48" rx="14" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5"/>
    <text x="150" y="36" text-anchor="middle" font-weight="900" font-size="24" fill="${C.blanco}">100% EN 1 BANCO</text>
  </svg>`;
  return objeto(padre, html, 300, 56, { sombra: 5 });
}

export const beat03 = armarBeat(3, {
  camara(t, { palabra, tBomba, duracion }) {
    const tFicticia = palabra('ficticia', 0, 4.62);
    const tGuarda = palabra('guarda', 0, 5.72);
    const tSolo = palabra('solo', 0, 7.18);
    const closeup = t < tGuarda - 0.10
      ? { tIni: tFicticia - 0.45, tFin: tGuarda - 0.12, orig: [418, 492], zoom: 1.15, vuelta: true }
      : { tIni: tGuarda + 0.08, tFin: duracion - 0.36, orig: [422, 608], zoom: 1.15, vuelta: true };
    return {
      closeup,
      punch: [
        { t: palabra('doce', 0, 1.60), amp: 0.04 },
        { t: tBomba, amp: 0.065 },
        { t: tSolo, amp: 0.06 },
      ],
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 33, acento: C.violeta });
    const pila = crearPilaMonedas(capas.medio, { max: 7 });
    const tarjeta = crearTarjetaFria(capas.heroe, { banco: 'BANCO EJEMPLO', saldo: '$0', etiqueta: 'FICTICIO' });
    const selloFic = crearSelloFicticia(capas.frente);
    const embudo = crearEmbudoConcentracion(capas.heroe);
    const bancoUnico = crearMiniBanco(capas.heroe, { letrero: '1 SOLO BANCO', colorTecho: C.rojo });
    const badgeUnico = crearInsigniaUnBanco(capas.frente);
    const carlos = montarDonCarlos(capas.heroe, { etiqueta: 'CARLOS' });
    const etq = crearPegatina(capas.frente, { fs: 26, relleno: '6px 14px', radio: 12, borde: 5 });
    const anillo = crearAnillo(capas.frente, { color: C.violeta, grosor: 7 });
    return {
      decor, pila, tarjeta, selloFic, embudo, bancoUnico, badgeUnico, carlos, etq, anillo,
    };
  },
  render(o, t, { palabra, tBomba }) {
    const tDoce = palabra('doce', 0, 1.60);
    const tFicticia = palabra('ficticia', 0, 4.62);
    const tGuarda = palabra('guarda', 0, 5.72);
    const tSolo = palabra('solo', 0, 7.18);

    o.decor.actualizar(t);

    // Progresos por idea
    const qEnt = tramo(t, 0.0, 0.48, ease.out);
    const qCont = tramo(t, tDoce, tDoce + 1.15, ease.out);
    const qFic = tramo(t, tFicticia - 0.14, tFicticia + 0.30, ease.back);
    const qConc = tramo(t, tGuarda - 0.14, tGuarda + 0.42, ease.inOut);
    const qSolo = tramo(t, tSolo - 0.12, tSolo + 0.32, ease.back);

    // 1) CONTADOR $0 -> $12.000 en la tarjeta de Don Carlos
    const monto = Math.round(qCont * 24) * 500;
    const txtSaldo = monto === 0
      ? '$0'
      : `$${Math.floor(monto / 1000)}.${String(monto % 1000).padStart(3, '0')}`;
    o.tarjeta.ponerSaldo(txtSaldo);

    // Tarjeta: protagoniza Fase A/B y se aparta a plano secundario arriba-izq en "Guarda todo"
    const dtB = Math.max(0, t - tBomba);
    const latido = t >= tBomba && qConc < 0.5 ? 1 + 0.04 * Math.sin(dtB * 7) : 1;
    const tarX = mezcla(414, 148, qConc);
    const tarY = mezcla(498, 418, qConc) + Math.sin(t * 2.2) * 4;
    const tarS = mezcla(0.72 * qEnt * latido, 0.32, qConc);
    o.tarjeta.poner({ x: tarX, y: tarY, s: tarS, r: mezcla(-1.5, -5, qConc), op: mezcla(1, 0.85, qConc) });

    // Pila de monedas a la derecha durante contador -> se funde hacia el embudo en Fase C
    const qPilaOp = qEnt * (1 - qConc);
    o.pila.poner({
      x: mezcla(580, 440, qConc),
      y: mezcla(688, 520, qConc),
      s: 0.74 * qPilaOp,
      op: qPilaOp,
    });
    o.pila.nivel(lim(0.12 + qCont * 0.88));

    // 2) IDEA "una cuenta ficticia": sello grande CUENTA FICTICIA + etiqueta vertical
    const qSelloVis = qFic * (1 - qConc * 0.85);
    o.selloFic.poner({
      x: mezcla(430, 148, qConc),
      y: mezcla(632, 482, qConc),
      s: mezcla(0.96, 0.46, qConc) * mezcla(1.35, 1, qFic),
      r: -5,
      op: qSelloVis,
    });

    etiquetaVertical(o.etq, {
      texto: 'EJEMPLO',
      fondo: C.violeta,
      color: C.blanco,
      x: 72,
      y: 525,
      s: 0.84,
      op: qFic * (1 - qConc),
    });

    // 3) DON CARLOS: entra por la izq, celebra sus $12.000 y luego señala preocupado la concentración
    const qCar = tramo(t, 0.08, 0.56, ease.out);
    o.carlos.poner({
      x: mezcla(65, mezcla(162, 134, qConc), qCar),
      y: mezcla(675, 672, qConc) + Math.sin(t * 2.8) * 4,
      s: mezcla(0.84, 0.76, qConc),
    });
    o.carlos.gesto({
      giro: qConc > 0.3 ? -12 : mezcla(0, -6, qCont),
      senalar: qConc > 0.2 ? 0.9 : qCont * 0.65,
      modo: qConc > 0.35 ? 'alerta' : qCont > 0.5 ? 'feliz' : 'neutral',
    });

    // 4) IDEA "Guarda todo su ahorro en un solo banco": embudo + 3 pilas -> 1 SOLO BANCO
    const dtSolo = Math.max(0, t - tSolo);
    const vibraBanco = t >= tSolo ? Math.sin(dtSolo * 28) * Math.exp(-dtSolo * 2.2) * 4.5 : 0;

    o.embudo.poner({
      x: 452,
      y: mezcla(390, 474, qConc),
      s: 0.88 * qConc,
      op: qConc,
    });
    o.embudo.fluir(t, qConc);

    o.bancoUnico.poner({
      x: 452 + vibraBanco,
      y: mezcla(765, 670, qConc),
      s: 0.68 * qConc * (1 + 0.07 * Math.sin(lim(qSolo) * Math.PI)),
      r: vibraBanco * 0.5,
      op: qConc,
    });

    o.badgeUnico.poner({
      x: 452,
      y: mezcla(812, 774, qSolo),
      s: 0.90 * qSolo,
      r: -1.5,
      op: qSolo,
    });

    o.anillo.poner(t, tBomba, { x: 418, y: 505, r0: 60, r1: 235, dur: 0.36, col: C.violeta });
  },
});
