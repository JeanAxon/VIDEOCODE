// Beat 02 — «NO SE QUEDA TU DINERO» · Acto 1 Giro (crema).
import {
  armarBeat, C, objeto, FUENTE, FUENTE_MONO, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim, SVG_MONEDA,
} from '../utileria/quiebra.js';
import {
  crearMiniBanco, crearEscenaEscudo, crearLluviaMonedas, crearTachon,
} from '../utileria/componentesBanco.js';

/** Billetera de usuario ("TU DINERO") que recibe las monedas que rebotan del banco. 220×170. */
function crearBilleteraTuya(padre) {
  const html = `<svg width="220" height="170" viewBox="0 0 220 170" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="14" y="28" width="192" height="126" rx="22" fill="${C.verde}" stroke="${C.tinta}" stroke-width="7"/>
    <rect x="26" y="40" width="168" height="102" rx="14" fill="${C.verdePapel}" stroke="${C.tinta}" stroke-width="4" stroke-dasharray="10 6"/>
    <!-- Solapa con broche -->
    <rect x="148" y="68" width="60" height="44" rx="14" fill="${C.oro}" stroke="${C.tinta}" stroke-width="6"/>
    <circle cx="168" cy="90" r="8" fill="${C.tinta}"/>
    <!-- Texto a la izquierda (x: 28..142, sin tocar solapa) -->
    <text x="86" y="84" text-anchor="middle" font-weight="900" font-size="24" fill="${C.tinta}">TUYO</text>
    <text x="86" y="114" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="24" fill="${C.verde}">100%</text>
  </svg>`;
  return objeto(padre, html, 220, 170, { sombra: 7 });
}

/** Persiana metálica animada + letrero CERRADO que baja sobre la fachada del banco. 240×176. */
function crearPersianaCierre(padre) {
  const lamas = Array.from({ length: 6 }, (_, i) =>
    `<rect x="14" y="${12 + i * 20}" width="212" height="18" rx="4" fill="${i % 2 ? C.gris : C.azulClaro}" stroke="${C.tinta}" stroke-width="4"/>`
  ).join('');
  const html = `<svg width="240" height="176" viewBox="0 0 240 176" style="display:block;overflow:visible;font-family:${FUENTE}">
    <g class="cortina" transform="translate(0 0) scale(1 0.01)">
      ${lamas}
      <rect x="8" y="128" width="224" height="16" rx="6" fill="${C.tinta}"/>
    </g>
    <g class="cartel" opacity="0" transform="translate(120 82)">
      <rect x="-102" y="-32" width="204" height="64" rx="14" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="6"/>
      <rect x="-92" y="-23" width="184" height="46" rx="9" fill="none" stroke="${C.papel}" stroke-width="3" stroke-dasharray="10 6"/>
      <text x="0" y="11" text-anchor="middle" font-weight="900" font-size="30" fill="${C.blanco}">CERRADO</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 240, 176, { sombra: 5 });
  const elCort = obj.el.querySelector('.cortina');
  const elCart = obj.el.querySelector('.cartel');
  obj.bajar = (qCort, qCart) => {
    const p = Math.max(0.01, lim(qCort));
    const c = lim(qCart);
    if (elCort) elCort.setAttribute('transform', `translate(0 0) scale(1 ${p.toFixed(3)})`);
    if (elCart) {
      elCart.style.opacity = c > 0.01 ? String(c.toFixed(3)) : '0';
      elCart.setAttribute('transform', `translate(120 ${mezcla(34, 82, c).toFixed(1)}) rotate(${mezcla(-14, -5, c).toFixed(1)}) scale(${mezcla(1.3, 1, c).toFixed(3)})`);
    }
  };
  return obj;
}

/** Barra visual de tope/techo del seguro "$32.000" llenándose hasta el límite cubierto. 540×176. */
function crearBarraLimiteSeguro(padre) {
  const html = `<svg width="540" height="176" viewBox="0 0 540 176" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="8" y="8" width="524" height="160" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="7"/>
    <!-- Fila superior: etiqueta izq + placa $32.000 der (margen > 100px) -->
    <text x="28" y="50" text-anchor="start" font-weight="900" font-size="24" fill="${C.tinta}">MONTO LÍMITE</text>
    <g class="placa-tope" transform="translate(432 40)">
      <rect x="-80" y="-24" width="160" height="48" rx="12" fill="${C.azul}" stroke="${C.tinta}" stroke-width="5"/>
      <text x="0" y="10" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="28" fill="${C.blanco}">$32.000</text>
    </g>
    <!-- Riel de barra -->
    <rect x="28" y="78" width="448" height="42" rx="14" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="5"/>
    <rect class="relleno" x="33" y="83" width="6" height="32" rx="10" fill="${C.verde}"/>
    <!-- Línea vertical de techo/tope al final -->
    <line x1="476" y1="68" x2="476" y2="132" stroke="${C.rojo}" stroke-width="6" stroke-dasharray="10 6" stroke-linecap="round"/>
    <!-- Check verde en esquina derecha (x: 486..520, lejos de la barra) -->
    <g class="marca-ok" transform="translate(490 83)" opacity="0">
      <circle cx="15" cy="15" r="18" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4"/>
      <path d="M7 16 L13 22 L24 9" fill="none" stroke="${C.blanco}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <!-- Pie de barra -->
    <text x="32" y="152" text-anchor="start" font-family="${FUENTE_MONO}" font-weight="900" font-size="22" fill="${C.tinta}">$0</text>
    <text class="txt-estado" x="252" y="152" text-anchor="middle" font-weight="900" font-size="22" fill="${C.verde}">LÍMITE CUBIERTO</text>
    <text x="476" y="152" text-anchor="end" font-weight="900" font-size="22" fill="${C.rojo}">TOPE</text>
  </svg>`;
  const obj = objeto(padre, html, 540, 176, { sombra: 8 });
  const elRel = obj.el.querySelector('.relleno');
  const elTop = obj.el.querySelector('.placa-tope');
  const elOk = obj.el.querySelector('.marca-ok');
  const elEst = obj.el.querySelector('.txt-estado');
  obj.llenar = (q, pulsoTope = 0) => {
    const p = lim(q);
    if (elRel) elRel.setAttribute('width', Math.max(8, p * 438).toFixed(1));
    if (elTop) elTop.setAttribute('transform', `translate(432 40) scale(${(1 + pulsoTope * 0.14).toFixed(3)})`);
    if (elOk) elOk.style.opacity = p > 0.88 ? String(lim((p - 0.88) / 0.12).toFixed(3)) : '0';
    if (elEst) elEst.style.opacity = p > 0.35 ? String(lim((p - 0.35) / 0.35).toFixed(3)) : '0';
  };
  return obj;
}

export const beat02 = armarBeat(2, {
  fxImpacto: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tCierra = palabra('cierra', 0, 2.72);
    const tPaga = palabra('paga', 0, 5.20);
    const tLimite = palabra('limite', 0, 6.03);
    // Closeup 1 al escudo en "seguro", Closeup 2 a la barra tope en "paga/límite"
    const closeup = t < tPaga - 0.08
      ? { tIni: tBomba - 0.18, tFin: tPaga - 0.10, orig: [452, 520], zoom: 1.18, vuelta: true }
      : { tIni: tPaga, tFin: duracion - 0.36, orig: [345, 678], zoom: 1.13, vuelta: true };
    return {
      closeup,
      punch: [
        { t: tCierra, amp: 0.045 },
        { t: tBomba, amp: 0.075 },
        { t: tLimite, amp: 0.055 },
      ],
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 22, acento: C.azul });
    const banco = crearMiniBanco(capas.medio, { letrero: 'BANCO', colorTecho: C.azul });
    const persiana = crearPersianaCierre(capas.medio);
    const billetera = crearBilleteraTuya(capas.heroe);
    const tachon = crearTachon(capas.heroe, { tam: 100 });
    const monedasRebote = Array.from({ length: 3 }, () => objeto(capas.frente, SVG_MONEDA(44), 44, 44, { sombra: 4 }));
    const escudo = crearEscenaEscudo(capas.heroe, { etiqueta: 'SEGURO', cifra: '$12.000' });
    const barraLimite = crearBarraLimiteSeguro(capas.heroe);
    const lluvia = crearLluviaMonedas(capas.frente, { n: 7, semilla: 2 });
    const anillo = crearAnillo(capas.frente, { color: C.azul, grosor: 8 });
    return {
      decor, banco, persiana, billetera, tachon, monedasRebote, escudo, barraLimite, lluvia, anillo,
    };
  },
  render(o, t, { palabra, tBomba }) {
    const tNo = palabra('no', 0, 0.78);
    const tCierra = palabra('cierra', 0, 2.72);
    const tPaga = palabra('paga', 0, 5.20);
    const tLimite = palabra('limite', 0, 6.03);

    o.decor.actualizar(t);

    // Transiciones entre las 4 ideas
    const qEnt = tramo(t, 0.0, 0.42, ease.out);
    const qNo = tramo(t, tNo - 0.06, tNo + 0.30, ease.back);
    const qCierra = tramo(t, tCierra - 0.10, tCierra + 0.38, ease.out);
    const qCartel = tramo(t, tCierra + 0.12, tCierra + 0.45, ease.back);
    const qSeguro = tramo(t, tBomba - 0.16, tBomba + 0.34, ease.inOut);
    const qPaga = tramo(t, tPaga - 0.14, tPaga + 0.36, ease.inOut);
    const qBarra = tramo(t, tPaga - 0.08, tPaga + 0.34, ease.back);
    const qLlenado = tramo(t, tPaga + 0.05, tLimite + 0.42, ease.out);

    // 1) MINI-BANCO: protagonista izq en Fase A, recibe persiana CERRADO en "cierra", se repliega arriba-izq en "seguro" y "paga"
    const banX = mezcla(mezcla(210, 174, qSeguro), 166, qPaga);
    const banY = mezcla(mezcla(538, 505, qSeguro), 462, qPaga) + Math.sin(t * 2.1) * 4;
    const banS = mezcla(mezcla(0.92 * qEnt, 0.66, qSeguro), 0.58, qPaga);
    o.banco.poner({ x: banX, y: banY, s: banS, r: mezcla(-2, -3, qCierra) });

    // Persiana metálica + cartel CERRADO exactamente acoplados sobre el banco
    o.persiana.poner({
      x: banX,
      y: banY + 46 * banS,
      s: banS * 0.98,
      r: mezcla(-2, -3, qCierra),
      op: qCierra,
    });
    o.persiana.bajar(qCierra, qCartel);

    // 2) IDEA "no se queda con tu dinero": tachón rojo sobre retención + 3 monedas rebotando hacia billetera TUYO
    const qFase1Vis = qEnt * (1 - tramo(t, tCierra - 0.15, tCierra + 0.25, ease.out));
    o.billetera.poner({
      x: 506,
      y: 548 + Math.sin(t * 2.8) * 5,
      s: 0.94 * qFase1Vis * (1 + 0.06 * qNo),
      r: 2.5,
      op: qFase1Vis,
    });

    const qTachVis = qNo * (1 - tramo(t, tCierra - 0.12, tCierra + 0.2, ease.out));
    o.tachon.poner({
      x: banX + 68,
      y: banY + 24,
      s: 0.62 * qTachVis * (1 + 0.08 * Math.sin(t * 9)),
      r: -10,
      op: qTachVis,
    });

    // 3 monedas rebotando en arco desde el banco hacia la billetera TUYO
    o.monedasRebote.forEach((m, i) => {
      const u = ((t * 1.15 - tNo * 0.6 + i * 0.33) % 1 + 1) % 1;
      const mx = mezcla(banX + 60, 470, u);
      const my = mezcla(banY + 10, 540, u) - Math.sin(u * Math.PI) * 108;
      const opM = qTachVis * Math.sin(u * Math.PI);
      m.poner({ x: mx, y: my, s: 0.95, r: t * 220 + i * 70, op: opM });
    });

    // 3) IDEA "responde un seguro de depósitos": escudo grande con closeup
    const dtB = Math.max(0, t - tBomba);
    const pulsoEsc = t >= tBomba ? 1 + 0.05 * Math.sin(dtB * 6.5) : 1;
    const escX = mezcla(458, 488, qPaga);
    const escY = mezcla(526, 466, qPaga) + Math.sin(t * 2.4 + 1) * 4;
    const escS = mezcla(0.96, 0.66, qPaga) * qSeguro;

    o.escudo.poner({ x: escX, y: escY, s: escS, op: qSeguro });
    o.escudo.animar(qSeguro, pulsoEsc);

    // 4) IDEA "y paga hasta un monto límite": placa + barra visual de tope $32.000
    const dtLim = Math.max(0, t - tLimite);
    const pulsoTope = t >= tLimite ? Math.sin(dtLim * 12) * Math.exp(-dtLim * 2.8) : 0;
    o.barraLimite.poner({
      x: 344,
      y: mezcla(770, 686, qBarra),
      s: 0.95 * qBarra,
      r: mezcla(2.5, 0, qBarra),
      op: qBarra,
    });
    o.barraLimite.llenar(qLlenado, Math.max(0, pulsoTope));

    // Lluvia de monedas protegidas rebotando sobre el escudo desde Fase B hasta el final
    if (t >= tBomba - 0.1) {
      o.lluvia.actualizar(t, {
        xMin: 270, xMax: 610, yMin: 355, alto: 280, vel: 165, escudosY: escY - 45,
      });
    } else {
      o.lluvia.actualizar(t, { xMin: 220, xMax: 580, yMin: 355, alto: 360, vel: 120 });
    }

    o.anillo.poner(t, tBomba, { x: 458, y: 520, r0: 55, r1: 235, dur: 0.36, col: C.azul });
  },
});
