// Beat 01 — «SI EL BANCO QUIEBRA» · Acto 1 Gancho (crema).
import {
  armarBeat, C, objeto, FUENTE, FUENTE_MONO, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/quiebra.js';
import {
  crearBoveda, crearColchon, crearLluviaMonedas, crearGloboPregunta, crearSelloRojo,
} from '../utileria/componentesBanco.js';

/** Billete heroico propio con moneda y etiqueta "¿TUYO?". 330×195. */
function crearBilletePropio(padre) {
  const html = `<svg width="330" height="195" viewBox="0 0 330 195" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="10" y="14" width="310" height="168" rx="22" fill="${C.verde}" stroke="${C.tinta}" stroke-width="7"/>
    <rect x="24" y="28" width="282" height="140" rx="14" fill="${C.verdePapel}" stroke="${C.tinta}" stroke-width="4.5" stroke-dasharray="12 6"/>
    <!-- Moneda izquierda (x: 42..126) -->
    <circle cx="84" cy="98" r="42" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="6"/>
    <circle cx="84" cy="98" r="30" fill="${C.oro}" stroke="${C.oroBorde}" stroke-width="3"/>
    <text x="84" y="114" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="48" fill="${C.tinta}">$</text>
    <!-- Bloque texto derecha (x: 146..298, margen >= 20px) -->
    <text x="220" y="84" text-anchor="middle" font-weight="900" font-size="25" fill="${C.tinta}">TU DINERO</text>
    <rect x="150" y="102" width="140" height="44" rx="12" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="5"/>
    <text x="220" y="133" text-anchor="middle" font-weight="900" font-size="24" fill="${C.tinta}">¿TUYO?</text>
  </svg>`;
  return objeto(padre, html, 330, 195, { sombra: 8 });
}

/** Medalla VS dinámica con flechas dobles hacia Banco (izq) y Colchón (der). 220×120. */
function crearDueloVS(padre) {
  const html = `<svg width="220" height="120" viewBox="0 0 220 120" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Flecha izquierda hacia Bóveda -->
    <g class="fl-izq" transform="translate(0 0)">
      <path d="M62 60 H20" stroke="${C.tinta}" stroke-width="16" stroke-linecap="round"/>
      <path d="M34 40 L12 60 L34 80" fill="none" stroke="${C.tinta}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M62 60 H20" stroke="${C.azul}" stroke-width="8" stroke-linecap="round"/>
      <path d="M34 40 L12 60 L34 80" fill="none" stroke="${C.azul}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <!-- Flecha derecha hacia Colchón -->
    <g class="fl-der" transform="translate(0 0)">
      <path d="M158 60 H200" stroke="${C.tinta}" stroke-width="16" stroke-linecap="round"/>
      <path d="M186 40 L208 60 L186 80" fill="none" stroke="${C.tinta}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M158 60 H200" stroke="${C.violeta}" stroke-width="8" stroke-linecap="round"/>
      <path d="M186 40 L208 60 L186 80" fill="none" stroke="${C.violeta}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <!-- Medalla VS al centro -->
    <circle cx="110" cy="60" r="38" fill="${C.oro}" stroke="${C.tinta}" stroke-width="7"/>
    <circle cx="110" cy="60" r="29" fill="${C.oroRealce}" stroke="${C.oroBorde}" stroke-width="2.5"/>
    <text x="110" y="71" text-anchor="middle" font-weight="900" font-size="32" fill="${C.tinta}">VS</text>
  </svg>`;
  const obj = objeto(padre, html, 220, 120, { sombra: 6 });
  const flIzq = obj.el.querySelector('.fl-izq');
  const flDer = obj.el.querySelector('.fl-der');
  obj.apuntar = (haciaIzq, haciaDer) => {
    if (flIzq) flIzq.setAttribute('transform', `translate(${(-lim(haciaIzq) * 10).toFixed(1)} 0)`);
    if (flDer) flDer.setAttribute('transform', `translate(${(lim(haciaDer) * 10).toFixed(1)} 0)`);
  };
  return obj;
}

export const beat01 = armarBeat(1, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tDinero = palabra('dinero', 0, 2.04);
    const tTuyo = palabra('tuyo', 0, 3.00);
    const tBanco2 = palabra('banco', 1, 4.34);
    const tColchon = palabra('colchon', 0, 5.38);
    // Dos closeups encadenados limpiamente (vuelta=true y tFin1 <= tIni2)
    const closeup = t < tBanco2 - 0.12
      ? { tIni: tDinero, tFin: tBanco2 - 0.14, orig: [425, 535], zoom: 1.15, vuelta: true }
      : { tIni: tBanco2, tFin: duracion - 0.36, orig: [365, 560], zoom: 1.14, vuelta: true };
    return {
      closeup,
      punch: [
        { t: tBomba, amp: 0.08 },
        { t: tTuyo, amp: 0.05 },
        { t: tColchon, amp: 0.055 },
      ],
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 11, acento: C.oro });
    const colchon = crearColchon(capas.medio);
    const boveda = crearBoveda(capas.heroe, { letrero: 'BANCO' });
    const sello = crearSelloRojo(capas.heroe, { texto: 'QUIEBRA', color: C.rojo });
    const billete = crearBilletePropio(capas.heroe);
    const pregunta = crearGloboPregunta(capas.frente, { fondo: C.violeta, color: C.blanco, texto: '?' });
    const dueloVS = crearDueloVS(capas.frente);
    const lluvia = crearLluviaMonedas(capas.frente, { n: 7, semilla: 1 });
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 8 });
    return { decor, colchon, boveda, sello, billete, pregunta, dueloVS, lluvia, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tDinero = palabra('dinero', 0, 2.04);
    const tTuyo = palabra('tuyo', 0, 3.00);
    const tPero = palabra('pero', 0, 3.78);
    const tBanco2 = palabra('banco', 1, 4.34);
    const tColchon = palabra('colchon', 0, 5.38);

    o.decor.actualizar(t);
    o.lluvia.actualizar(t, { xMin: 110, xMax: 610, yMin: 360, alto: 430, vel: 145 });

    // Progresos por idea narrativa
    const qEnt = tramo(t, 0.0, 0.45, ease.out);
    const qGrieta = tramo(t, tBomba, tBomba + 0.45, ease.out);
    const qSello = tramo(t, tBomba + 0.06, tBomba + 0.42, ease.back);
    const qFaseDinero = tramo(t, tDinero - 0.14, tDinero + 0.34, ease.inOut);
    const qTuyo = tramo(t, tTuyo - 0.12, tTuyo + 0.32, ease.back);
    const qFaseDuelo = tramo(t, tPero - 0.05, tPero + 0.42, ease.inOut);
    const qBanco2 = tramo(t, tBanco2 - 0.08, tBanco2 + 0.30, ease.back);
    const qColchon = tramo(t, tColchon - 0.12, tColchon + 0.36, ease.back);

    // 1) BÓVEDA: arranca grande al centro, se agrieta en "quiebra", se aparta a la izq en "dinero" y duelo
    const dtB = Math.max(0, t - tBomba);
    const golpeB = t >= tBomba ? 1 + 0.08 * Math.sin(dtB * 14) * Math.exp(-dtB * 3.0) : 1;
    const pulsoBanco2 = 1 + 0.08 * Math.sin(lim(qBanco2) * Math.PI) * (1 - qColchon * 0.6);

    const bovX = mezcla(360, 184, qFaseDinero);
    const bovY = mezcla(555, 558, qFaseDinero) + Math.sin(t * 2.2) * 4;
    const bovS = mezcla(mezcla(0.62, 0.78, qEnt), 0.56, qFaseDinero) * golpeB * pulsoBanco2;
    const bovR = (t >= tBomba ? Math.sin(dtB * 22) * Math.exp(-dtB * 2.5) * 4.5 : -1.5)
      + mezcla(0, -2.5, qFaseDuelo);

    o.boveda.poner({ x: bovX, y: bovY, s: bovS, r: bovR });
    o.boveda.agrietar(qGrieta);
    o.boveda.girar(t * 26 + qGrieta * 140);

    // Sello rojo "QUIEBRA" estampado sobre la bóveda (acompaña a la bóveda y se compacta con ella)
    const selloOp = qSello * mezcla(1, 0.88, qFaseDuelo);
    o.sello.poner({
      x: bovX + mezcla(10, 4, qFaseDinero),
      y: bovY + mezcla(105, 86, qFaseDinero),
      s: mezcla(0.84, 0.56, qFaseDinero) * mezcla(1.35, 1, qSello),
      r: -7,
      op: selloOp,
    });

    // 2) IDEA "¿tu dinero sigue siendo tuyo?": billete heroico + signo "?" grande
    const qBilleteVis = qFaseDinero * (1 - qFaseDuelo);
    const dtTuyo = Math.max(0, t - tTuyo);
    const pulsoTuyo = t >= tTuyo ? 1 + 0.06 * Math.sin(dtTuyo * 10) * Math.exp(-dtTuyo * 2.6) : 1;

    o.billete.poner({
      x: mezcla(290, 452, ease.out(qFaseDinero)),
      y: mezcla(620, 590, ease.out(qFaseDinero)) + Math.sin(t * 3.1) * 5,
      s: 0.94 * qBilleteVis * pulsoTuyo,
      r: mezcla(-8, 2.5, qFaseDinero) + Math.sin(t * 2.8) * 1.8,
      op: qBilleteVis,
    });

    const qPregVis = qTuyo * (1 - qFaseDuelo);
    o.pregunta.poner({
      x: 452,
      y: mezcla(510, 434, qTuyo) + Math.sin(t * 4.2) * 6,
      s: 0.76 * qPregVis * (1 + 0.08 * Math.sin(dtTuyo * 7)),
      r: Math.sin(t * 3.4) * 5,
      op: qPregVis,
    });

    // 3) IDEA "Pero entonces, ¿banco o colchón?": colchón sube a la derecha + duelo VS dinámico
    const colY = mezcla(760, 566, qFaseDuelo) + Math.sin(t * 2.6 + 1.1) * 5;
    o.colchon.poner({
      x: mezcla(580, 534, qFaseDuelo),
      y: colY,
      s: 0.74 * qFaseDuelo * (1 + 0.09 * qColchon),
      r: mezcla(5, -3.5, qColchon),
      op: qFaseDuelo,
    });
    o.colchon.levantar(qColchon * (0.68 + 0.32 * Math.sin(t * 5.2)));

    // Flecha/medalla VS dinámica entre bóveda y colchón
    const qVS = tramo(t, tBanco2 - 0.16, tBanco2 + 0.28, ease.back);
    const focoBanco = tramo(t, tBanco2, tBanco2 + 0.32, ease.out) * (1 - tramo(t, tColchon - 0.1, tColchon + 0.15, ease.out));
    const focoColchon = tramo(t, tColchon - 0.08, tColchon + 0.25, ease.out);
    o.dueloVS.poner({
      x: 358,
      y: 562 + Math.sin(t * 3.5) * 4,
      s: 0.92 * qVS * (1 + 0.06 * Math.sin(t * 6)),
      r: -3 * focoBanco + 3 * focoColchon,
      op: qVS,
    });
    o.dueloVS.apuntar(focoBanco, focoColchon);

    // Anillos de énfasis sincronizados
    o.anillo.poner(t, tBomba, { x: 360, y: 555, r0: 70, r1: 255, dur: 0.36, col: C.rojo });
  },
});
