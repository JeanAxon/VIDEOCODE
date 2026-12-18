// Beat 13 — «DOBLE ESCUDO FAMILIAR» · Acto 3 Menta (Formulario POD gratis → 2 escudos: Quiebra + Sin Congelar · Cameo Avatar izq).
import {
  armarBeat, C, objeto, FUENTE, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/quiebraV2.js';
import {
  crearEscudoFDIC, crearInsigniaUSA, crearParticulasEscudo,
} from '../utileria/componentesUsa.js';

/** Cabecera dorada de Formulario POD Gratis (360×88). */
function crearBannerFormGratis(padre) {
  const html = `<svg width="368" height="88" viewBox="0 0 368 88" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="6" width="356" height="76" rx="20" fill="${C.oro}" stroke="${C.tinta}" stroke-width="6"/>
    <text x="184" y="40" text-anchor="middle" font-weight="900" font-size="24" fill="${C.tinta}">FORMULARIO POD</text>
    <text x="184" y="68" text-anchor="middle" font-weight="900" font-size="20" fill="${C.blanco}">100 % GRATIS EN TU BANCO</text>
  </svg>`;
  return objeto(padre, html, 368, 88, { sombra: 8 });
}

export const beat13 = armarBeat(13, {
  fxImpacto: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tQuiebra = palabra('quiebras', 0, 5.72);
    const tCongele = palabra('congele', 0, 7.76);
    const closeup = t < tCongele - 0.35
      ? { tIni: tQuiebra - 0.15, tFin: tCongele - 0.38, orig: [290, 620], zoom: 1.14, vuelta: true }
      : { tIni: tCongele - 0.18, tFin: duracion - 0.25, orig: [548, 620], zoom: 1.15, vuelta: true };
    return {
      closeup,
      punch: [
        { t: tBomba, amp: 0.075 },
        { t: tQuiebra, amp: 0.06 },
        { t: tCongele, amp: 0.07 },
      ],
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 113, acento: C.verde });
    const lluvia = crearParticulasEscudo(capas.medio, { n: 7, semilla: 131 });
    const banner = crearBannerFormGratis(capas.heroe);
    const usa = crearInsigniaUSA(capas.heroe, { etiqueta: 'FAMILIA' });
    const escQuiebra = crearEscudoFDIC(capas.heroe, { etiqueta: 'ESCUDO 1', monto: 'QUIEBRAS', color: C.azul });
    const escHielo = crearEscudoFDIC(capas.heroe, { etiqueta: 'ESCUDO 2', monto: 'NO HIELO', color: C.verde });
    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 8 });
    return { decor, lluvia, banner, usa, escQuiebra, escHielo, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tFamilia = palabra('familia', 0, 2.76);
    const tQuiebra = palabra('quiebras', 0, 5.72);
    const tCongele = palabra('congele', 0, 7.76);

    o.decor.actualizar(t);
    o.lluvia.actualizar(t, { xMin: 170, xMax: 630, yMin: 360, alto: 380, vel: 115, op: 0.65 });

    const qEnt = tramo(t, 0.0, 0.42, ease.out);
    const qFam = tramo(t, tFamilia - 0.14, tFamilia + 0.34, ease.back);
    const qEsc1 = tramo(t, tQuiebra - 0.40, tQuiebra + 0.28, ease.back);
    const qEsc2 = tramo(t, tCongele - 0.45, tCongele + 0.28, ease.back);

    // Centrado ligeramente a la derecha (x: 416) para despejar completamente el cameo avatar (x: 84, y: 782)
    o.banner.poner({
      x: 414,
      y: 412 + Math.sin(t * 2.0) * 3,
      s: 0.68 + 0.20 * qEnt,
      r: -1,
      op: 1,
    });

    o.usa.poner({
      x: 414,
      y: 488 + Math.cos(t * 2.2) * 3,
      s: 0.50 + 0.32 * lim(qFam),
      op: lim(qFam * 1.4),
    });

    o.escQuiebra.ponerSub('HASTA $1.25M');
    o.escQuiebra.poner({
      x: 286,
      y: 668 + Math.sin(t * 2.3) * 4,
      s: 0.38 + 0.41 * lim(qEsc1),
      r: -3,
      op: lim(qEsc1 * 1.4),
    });

    o.escHielo.ponerSub('SIN CORTE');
    o.escHielo.poner({
      x: 544,
      y: 668 + Math.cos(t * 2.4) * 4,
      s: 0.38 + 0.41 * lim(qEsc2),
      r: 3,
      op: lim(qEsc2 * 1.4),
    });

    o.anillo.poner(t, tBomba, { x: 414, y: 420, r0: 36, r1: 220, dur: 0.45 });
  },
});
