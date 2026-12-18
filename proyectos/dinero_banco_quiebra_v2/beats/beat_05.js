// Beat 05 — «TRAMPA 1: NO ES UN BANCO» · Acto 2 (Apps fintech → intermediario roto → FDIC no responde).
import {
  armarBeat, C, objeto, FUENTE, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/quiebraV2.js';
import {
  crearTelefonoApp, crearBancoUSA, crearEscudoFDIC, crearSelloImpacto, crearCristalesHielo,
} from '../utileria/componentesUsa.js';

/** Caja de empresa intermediaria con grieta/rayo rojo (210×170). */
function crearCajaIntermediario(padre) {
  const html = `<svg width="210" height="170" viewBox="0 0 210 170" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="10" y="14" width="190" height="142" rx="20" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="10" y="14" width="190" height="46" rx="18" fill="${C.ambar}" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="10" y="42" width="190" height="18" fill="${C.ambar}"/>
    <line x1="10" y1="60" x2="200" y2="60" stroke="${C.tinta}" stroke-width="4.5"/>
    <text x="105" y="45" text-anchor="middle" font-weight="900" font-size="19" fill="${C.blanco}">INTERMEDIARIO</text>
    <!-- Engranaje simple -->
    <circle cx="105" cy="108" r="24" fill="${C.grisClaro}" stroke="${C.tinta}" stroke-width="5"/>
    <circle cx="105" cy="108" r="9" fill="${C.tinta}"/>
    <!-- Rayo de quiebra -->
    <g class="int-roto" opacity="0">
      <path d="M112 18 L86 84 L118 96 L90 156" fill="none" stroke="${C.tinta}" stroke-width="11" stroke-linecap="round"/>
      <path d="M112 18 L86 84 L118 96 L90 156" fill="none" stroke="${C.rojo}" stroke-width="5.5" stroke-linecap="round"/>
      <rect x="34" y="88" width="142" height="38" rx="10" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4.5"/>
      <text x="105" y="114" text-anchor="middle" font-weight="900" font-size="21" fill="${C.blanco}">QUIEBRA</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 210, 170, { sombra: 8 });
  const roto = obj.el.querySelector('.int-roto');
  obj.ponerRoto = (q) => { if (roto) roto.setAttribute('opacity', lim(q).toFixed(3)); };
  return obj;
}

export const beat05 = armarBeat(5, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tQuiebra = palabra('quiebra', 0, 7.32);
    const closeup = t < tQuiebra - 0.18
      ? { tIni: tBomba, tFin: tQuiebra - 0.20, orig: [360, 560], zoom: 1.13, vuelta: true }
      : { tIni: tQuiebra, tFin: duracion - 0.30, orig: [360, 580], zoom: 1.16, vuelta: true };
    return {
      closeup,
      punch: [
        { t: tBomba, amp: 0.08 },
        { t: tQuiebra, amp: 0.085 },
        { t: palabra('fdic', 0, 8.96), amp: 0.06 },
      ],
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 105, acento: C.rojo });
    const hielo = crearCristalesHielo(capas.medio, { n: 6, semilla: 52 });
    const flechas = objeto(
      capas.medio,
      `<svg width="520" height="80" viewBox="0 0 520 80" style="display:block">
        <path d="M90 40 H195" stroke="${C.tinta}" stroke-width="10" stroke-linecap="round" stroke-dasharray="14 10"/>
        <path d="M325 40 H430" stroke="${C.tinta}" stroke-width="10" stroke-linecap="round" stroke-dasharray="14 10"/>
      </svg>`,
      520, 80, { sombra: 0 }
    );
    const tel = crearTelefonoApp(capas.heroe, { titulo: 'APP POPULAR', saldo: '$14,000', badge: 'APP MÓVIL' });
    const selloNo = crearSelloImpacto(capas.frente, { texto: 'NO ES BANCO', color: C.rojo, textoColor: C.blanco });
    const interm = crearCajaIntermediario(capas.heroe);
    const bancoSocio = crearBancoUSA(capas.heroe, { letrero: 'BANCO SOCIO', colorTecho: C.verde });
    const escudo = crearEscudoFDIC(capas.frente, { etiqueta: 'FDIC', monto: 'NO ACTIVA', color: C.azul });
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 8 });
    return { decor, hielo, flechas, tel, selloNo, interm, bancoSocio, escudo, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tInterm = palabra('intermediarias', 0, 5.90);
    const tQuiebra = palabra('quiebra', 0, 7.32);
    const tFdic = palabra('fdic', 0, 8.96);

    o.decor.actualizar(t);
    o.hielo.actualizar(t, { op: 0.45 });

    const qEnt = tramo(t, 0.0, 0.45, ease.out);
    const qSelloNo = tramo(t, tBomba - 0.12, tBomba + 0.30, ease.back);
    const qCadena = tramo(t, tInterm - 0.25, tInterm + 0.42, ease.inOut);
    const qRoto = tramo(t, tQuiebra - 0.08, tQuiebra + 0.35, ease.out);
    const qFdic = tramo(t, tFdic - 0.12, tFdic + 0.36, ease.back);

    // Fase 1: App gigante al centro + sello "NO ES BANCO"; Fase 2: cadena de 3 arriba (y: 506) despejando FDIC abajo
    o.tel.poner({
      x: mezcla(360, 144, qCadena),
      y: mezcla(572, 514, qCadena) + Math.sin(t * 2.1) * 4,
      s: mezcla(0.92, 0.54, qCadena) * qEnt,
      r: mezcla(0, -3, qCadena),
      op: 1,
    });

    o.selloNo.poner({
      x: mezcla(360, 144, qCadena),
      y: mezcla(570, 398, qCadena),
      s: mezcla(0.98, 0.60, qCadena) * lim(qSelloNo),
      r: -9,
      op: lim(qSelloNo * 1.4),
    });

    o.flechas.poner({ x: 360, y: 514, op: lim(qCadena * 0.9) });

    // Bloque central: INTERMEDIARIO que se parte en "quiebra"
    const sacInt = t >= tQuiebra && t < tQuiebra + 0.45 ? Math.sin((t - tQuiebra) * 45) * Math.exp(-(t - tQuiebra) * 4.8) * 9 : 0;
    o.interm.ponerRoto(qRoto);
    o.interm.poner({
      x: 360 + sacInt,
      y: 514 + Math.cos(t * 2.4) * 4,
      s: 0.45 + 0.46 * qCadena,
      r: qRoto * -3,
      op: lim(qCadena * 1.3),
    });

    // Bloque derecho: BANCO SOCIO (intacto)
    o.bancoSocio.ponerCartel('INTACTO', C.verde, qRoto);
    o.bancoSocio.poner({
      x: mezcla(660, 574, qCadena),
      y: 514 + Math.sin(t * 2.0 + 1) * 4,
      s: 0.38 + 0.28 * qCadena,
      op: lim(qCadena * 1.3),
    });

    // Escudo FDIC rebota abajo limpio (y: 724) sin tocar la cadena
    o.escudo.ponerGrieta(qFdic);
    o.escudo.ponerSub('NO APLICA AQUÍ');
    o.escudo.poner({
      x: 360,
      y: mezcla(768, 722, qFdic) + Math.sin(t * 3.5) * 3,
      s: 0.30 + 0.27 * lim(qFdic),
      r: 3 * Math.sin(t * 3),
      op: lim(qFdic * 1.4),
    });

    o.anillo.poner(t, tQuiebra, { x: 360, y: 514, r0: 36, r1: 220, dur: 0.45 });
  },
});
