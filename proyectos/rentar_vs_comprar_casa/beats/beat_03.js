// Beat 03 — «EJEMPLO: LUIS Y ANA» · Acto 1 Gancho (azul-verde v4).
import {
  armarBeat, C, objeto, FUENTE, FUENTE_MONO, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/casa.js';
import {
  crearPersonajeTarjeta, crearCasaPapel, crearSello, crearGlobo, crearLluviaMonedas,
} from '../utileria/componentesCasa.js';

/** Barra/insignia editorial «20% AHORRADO» con progreso animable. 460×118. */
function crearInsigniaAhorro(padre) {
  const html = `<svg width="460" height="118" viewBox="0 0 460 118" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="8" y="8" width="444" height="102" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
    <text x="230" y="42" text-anchor="middle" font-weight="900" font-size="24" fill="${C.tinta}">20% AHORRADO CADA UNO</text>
    <rect x="28" y="56" width="404" height="36" rx="12" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="4.5"/>
    <rect class="ah-fill" x="28" y="56" width="120" height="36" rx="11" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4.5"/>
    <text x="230" y="82" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="22" fill="${C.tinta}">20% ENTRADA</text>
  </svg>`;
  const obj = objeto(padre, html, 460, 118, { sombra: 6 });
  const fill = obj.el.querySelector('.ah-fill');
  obj.llenar = (p) => {
    const w = Math.round(40 + 185 * lim(p));
    if (fill) fill.setAttribute('width', String(w));
  };
  return obj;
}

export const beat03 = armarBeat(3, {
  fxImpacto: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tLuis = palabra('luis', 0, 1.90);
    const tDiferente = palabra('diferente', 0, 4.30);
    const tVeinte = palabra('veinte', 0, 5.90);
    const closeup = t < tDiferente - 0.14
      ? { tIni: tLuis - 0.12, tFin: tDiferente - 0.16, orig: [360, 580], zoom: 1.12, vuelta: true }
      : { tIni: tVeinte - 0.18, tFin: duracion - 0.30, orig: [360, 610], zoom: 1.15, vuelta: true };
    return {
      closeup,
      punch: [
        { t: tBomba, amp: 0.065 },
        { t: tDiferente, amp: 0.05 },
        { t: tVeinte, amp: 0.065 },
      ],
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 33, acento: C.violeta });
    const casa = crearCasaPapel(capas.medio, {
      etiqueta: 'SUS SUEÑOS',
      colorTecho: C.oro,
      colorMuro: C.papel,
      colorPuerta: C.azul,
    });
    const insigniaAhorro = crearInsigniaAhorro(capas.medio);
    const luis = crearPersonajeTarjeta(capas.heroe, {
      nombre: 'LUIS',
      rol: 'IGUAL',
      color: C.azul,
      esMujer: false,
    });
    const ana = crearPersonajeTarjeta(capas.heroe, {
      nombre: 'ANA',
      rol: 'IGUAL',
      color: C.verde,
      esMujer: true,
    });
    const sello = crearSello(capas.heroe, {
      texto: 'EJEMPLO',
      color: C.violeta,
      colorTexto: C.blanco,
    });
    const globo = crearGlobo(capas.frente, {
      texto: 'MISMO INICIO',
      fondo: C.oro,
      color: C.tinta,
      ancho: 230,
    });
    const lluvia = crearLluviaMonedas(capas.frente, { n: 8, semilla: 303 });
    const anillo = crearAnillo(capas.frente, { color: C.violeta, grosor: 8 });
    return { decor, casa, insigniaAhorro, luis, ana, sello, globo, lluvia, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tLuis = palabra('luis', 0, 1.90);
    const tAna = palabra('ana', 0, 2.35);
    const tDiferente = palabra('diferente', 0, 4.30);
    const tAhorro = palabra('ahorro', 0, 5.45);
    const tVeinte = palabra('veinte', 0, 5.90);

    o.decor.actualizar(t);
    const qMonedas = tramo(t, tAhorro - 0.25, tVeinte + 0.25, ease.out);
    o.lluvia.actualizar(t, {
      xMin: 95,
      xMax: 625,
      yMin: 385,
      alto: 405,
      vel: mezcla(90, 165, qMonedas),
      op: mezcla(0.35, 0.90, qMonedas),
    });

    const qSello = tramo(t, tBomba - 0.05, tBomba + 0.30, ease.back);
    const qLuis = tramo(t, tLuis - 0.20, tLuis + 0.26, ease.back);
    const qAna = tramo(t, tAna - 0.16, tAna + 0.28, ease.back);
    const qDif = tramo(t, tDiferente - 0.12, tDiferente + 0.34, ease.inOut);
    const qCasa = tramo(t, tAhorro - 0.14, tAhorro + 0.36, ease.inOut);
    const qVeinte = tramo(t, tVeinte - 0.12, tVeinte + 0.38, ease.back);

    const dtB = Math.max(0, t - tBomba);

    // 1) Sello EJEMPLO en tBomba ("ficticio"), luego se repliega suavemente arriba
    const selloS = mezcla(0.98, 0.64, qLuis) * qSello * (1 - qCasa * 0.85);
    o.sello.poner({
      x: 360,
      y: mezcla(545, 422, qLuis) + Math.sin(t * 2.6) * 3,
      s: selloS * mezcla(1.25, 1.0, lim(dtB * 4)),
      r: -5 + Math.sin(t * 2.1) * 1.4,
      op: qSello * (1 - qCasa * 0.9),
    });

    // 2) Tarjetas de LUIS y ANA: entran juntas, se diferencian, y se repliegan a los lados para la casa
    o.luis.fijarRol(t >= tDiferente ? 'COMPRA' : 'IGUAL');
    o.ana.fijarRol(t >= tDiferente ? 'RENTA' : 'IGUAL');

    const luisX = mezcla(mezcla(220, 195, qDif), 146, qCasa);
    const anaX = mezcla(mezcla(500, 525, qDif), 574, qCasa);
    const persY = mezcla(590, 505, qCasa) + Math.sin(t * 2.3) * 4;
    const persS = mezcla(0.88, 0.56, qCasa);

    o.luis.poner({
      x: luisX,
      y: persY,
      s: persS * qLuis,
      r: mezcla(-2, -5.5, qDif) + Math.sin(t * 2.0) * 1.4,
      op: qLuis,
    });
    o.ana.poner({
      x: anaX,
      y: persY + Math.sin(t * 2.3 + 1.0) * 4,
      s: persS * qAna,
      r: mezcla(2, 5.5, qDif) + Math.sin(t * 2.0 + 1.2) * 1.4,
      op: qAna,
    });

    // Globo "MISMO INICIO" entre ambos antes de que entre la casa
    const qGloboVis = qAna * (1 - qDif);
    o.globo.poner({
      x: 360,
      y: 742 + Math.sin(t * 3.4) * 4,
      s: 0.90 * qGloboVis,
      r: Math.sin(t * 2.8) * 1.8,
      op: qGloboVis,
    });

    // 3) Casa de sus sueños entra al centro-arriba + insignia 20% AHORRADO abajo
    o.casa.poner({
      x: 360,
      y: mezcla(580, 512, qCasa) + Math.sin(t * 2.5) * 4.5,
      s: 0.72 * qCasa * (1 + 0.04 * Math.sin(t * 4.0)),
      r: Math.sin(t * 1.9) * 1.5,
      op: qCasa,
    });

    o.insigniaAhorro.poner({
      x: 360,
      y: mezcla(785, 712, qVeinte) + Math.sin(t * 2.7 + 0.5) * 3.5,
      s: 0.96 * qVeinte,
      r: Math.sin(t * 2.2) * 1.0,
      op: qVeinte,
    });
    o.insigniaAhorro.llenar(qVeinte * (0.92 + 0.08 * Math.sin(t * 4.8)));

    o.anillo.poner(t, tBomba, { x: 360, y: 545, r0: 60, r1: 240, dur: 0.36, col: C.violeta });
  },
});
