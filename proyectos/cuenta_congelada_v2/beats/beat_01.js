// Beat 01 — «CUENTA CONGELADA» · Gancho: tarjeta bancaria + hielo + candado y llave bloqueada.
import {
  armarBeat, C, objeto, poblarFondoPapel, crearAnillo, FUENTE, FUENTE_MONO,
  ease, tramo, mezcla, lim,
} from '../utileria/congelada.js';
import {
  crearCuentaCongeladaProp, crearCandadoHielo, crearLlaveAcceso, crearLluviaHielo, SVG_X, SVG_MONEDA,
} from '../utileria/componentesHielo.js';

export const beat01 = armarBeat(1, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tDinero = palabra('dinero', 0, 3.50);
    const tNadie = palabra('nadie', 0, 4.78);
    const closeup = t < tNadie - 0.1
      ? { tIni: tBomba, tFin: tNadie - 0.12, orig: [360, 560], zoom: 1.11, vuelta: true }
      : { tIni: tNadie, tFin: duracion - 0.28, orig: [360, 575], zoom: 1.09, vuelta: true };
    return {
      closeup,
      punch: [
        { t: tBomba, amp: 0.08 },
        { t: tDinero, amp: 0.045 },
        { t: tNadie, amp: 0.06 },
      ],
    };
  },
  construir({ capas }) {
    const decor = poblarFondoPapel(capas, { semilla: 11, acento: C.azul });

    // Escenografía en capas.medio: banco estilizado en silueta editorial detrás de la cuenta
    const bancoFondo = objeto(
      capas.medio,
      `<svg width="460" height="270" viewBox="0 0 460 270" style="display:block;overflow:visible">
        <polygon points="230,12 24,88 436,88" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round"/>
        <rect x="44" y="88" width="372" height="140" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
        <rect x="78" y="102" width="42" height="112" rx="6" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="4.5"/>
        <rect x="209" y="102" width="42" height="112" rx="6" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="4.5"/>
        <rect x="340" y="102" width="42" height="112" rx="6" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="4.5"/>
        <rect x="24" y="226" width="412" height="32" rx="10" fill="${C.hielo}" stroke="${C.tinta}" stroke-width="5"/>
      </svg>`,
      460, 270, { sombra: 4 }
    );

    const cuenta = crearCuentaCongeladaProp(capas.heroe, { etiqueta: 'TU BANCO', saldo: '$12,450' });
    const candado = crearCandadoHielo(capas.heroe, { color: C.oro });
    const llave = crearLlaveAcceso(capas.frente, { etiqueta: 'SIN ACCESO' });

    const badgeDinero = objeto(
      capas.frente,
      `<svg width="210" height="72" viewBox="0 0 210 72" style="display:block;overflow:visible;font-family:${FUENTE}">
        <rect x="4" y="4" width="202" height="64" rx="16" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="5.5"/>
        <g transform="translate(22 18)">${SVG_MONEDA(36)}</g>
        <text x="128" y="44" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="24" fill="${C.tinta}">AHÍ SIGUE</text>
      </svg>`,
      210, 72, { sombra: 5 }
    );

    const tachaLlave = objeto(capas.frente, SVG_X(C.rojo, 74), 74, 74, { sombra: 4 });
    const lluvia = crearLluviaHielo(capas.frente, { n: 9, semilla: 101, tipo: 'hielo' });
    const anillo = crearAnillo(capas.frente, { color: C.hieloOsc, grosor: 8 });

    return { decor, bancoFondo, cuenta, candado, llave, badgeDinero, tachaLlave, lluvia, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tCuenta = palabra('cuenta', 0, 1.46);
    const tDinero = palabra('dinero', 0, 3.50);
    const tPero = palabra('pero', 0, 4.68);
    const tNadie = palabra('nadie', 0, 4.78);

    o.decor.actualizar(t);
    o.lluvia.actualizar(t, { xMin: 60, xMax: 650, yMin: 350, alto: 450, vel: 115 });

    // Frame 0 legible al 100% desde t = 0
    const qEnt = tramo(t, 0.0, 0.35, ease.out);
    const qHielo = tramo(t, tCuenta, tBomba + 0.30, ease.out);
    const qCandado = tramo(t, tBomba - 0.12, tBomba + 0.32, ease.back);
    const qDinero = tramo(t, tDinero - 0.10, tDinero + 0.30, ease.back);
    const qNadie = tramo(t, tPero - 0.08, tNadie + 0.32, ease.back);

    o.bancoFondo.poner({
      x: 360,
      y: 550 + Math.sin(t * 1.4) * 4,
      s: mezcla(0.92, 0.98, qEnt),
      op: 0.55 * qEnt,
    });

    const dtB = Math.max(0, t - tBomba);
    const golpe = t >= tBomba ? 1 + 0.07 * Math.sin(dtB * 14) * Math.exp(-dtB * 3.0) : 1;
    const vibra = t >= tBomba && t < tBomba + 0.55 ? Math.sin(dtB * 48) * Math.exp(-dtB * 5.0) * 5 : 0;

    o.cuenta.poner({
      x: 360 + vibra + Math.sin(t * 1.8) * 3,
      y: 530 + Math.sin(t * 2.3) * 5,
      s: mezcla(0.95, 1.02, qEnt) * golpe,
      r: Math.sin(t * 1.7) * 1.4,
      op: 1,
    });
    o.cuenta.congelar(qHielo);

    // Candado sobre el rincón inferior derecho de la tarjeta
    o.candado.poner({
      x: 506,
      y: 618 + Math.sin(t * 2.8) * 4,
      s: mezcla(0.68, 0.82, qCandado),
      r: mezcla(-10, 4, qCandado) + Math.sin(t * 3.2) * 2.5,
      op: lim(0.55 + 0.45 * qCandado),
    });
    o.candado.cerrar(tramo(t, tBomba, tBomba + 0.35, ease.out));

    // Badge de dinero intacto ("AHÍ SIGUE")
    o.badgeDinero.poner({
      x: 205,
      y: mezcla(745, 706, qDinero) + Math.sin(t * 3.4) * 5,
      s: 0.96 * qDinero,
      r: -3 + Math.sin(t * 2.4) * 2,
      op: qDinero,
    });

    // Llave + tacha roja ("pero nadie puede tocarlo")
    const dtN = Math.max(0, t - tNadie);
    const pulsoTacha = t >= tNadie ? 1 + 0.09 * Math.sin(dtN * 9) * Math.exp(-dtN * 2.2) : 1;
    o.llave.poner({
      x: 432,
      y: 724 + Math.sin(t * 3.1 + 1) * 5,
      s: 0.96 * (0.4 + 0.6 * qEnt),
      r: mezcla(-6, -12, qNadie) + Math.sin(t * 2.7) * 3,
      op: 1,
    });
    o.tachaLlave.poner({
      x: 436,
      y: 722 + Math.sin(t * 3.1 + 1) * 5,
      s: qNadie * pulsoTacha,
      r: Math.sin(t * 4.5) * 4,
      op: qNadie,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 530, r0: 75, r1: 260, dur: 0.38, col: C.hieloOsc });
  },
});
