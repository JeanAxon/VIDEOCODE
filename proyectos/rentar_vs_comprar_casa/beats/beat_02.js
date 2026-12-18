// Beat 02 — «NO ES TAN OBVIO» · Acto 1 Gancho (azul-verde v4).
import {
  armarBeat, C, objeto, FUENTE, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/casa.js';
import {
  crearCasaPapel, crearGastoTarjeta, crearSello, crearGlobo, crearDestellosOro,
} from '../utileria/componentesCasa.js';

/** Placa editorial con check verde «MEJOR OPCIÓN». 290×92. */
function crearInsigniaCheck(padre) {
  const html = `<svg width="290" height="92" viewBox="0 0 290 92" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="8" y="8" width="274" height="76" rx="20" fill="${C.verdePapel}" stroke="${C.tinta}" stroke-width="6"/>
    <circle cx="54" cy="46" r="24" fill="${C.verde}" stroke="${C.tinta}" stroke-width="5"/>
    <path d="M43 46 L51 54 L66 37" fill="none" stroke="${C.blanco}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="176" y="54" text-anchor="middle" font-weight="900" font-size="24" fill="${C.tinta}">MEJOR OPCIÓN</text>
  </svg>`;
  return objeto(padre, html, 290, 92, { sombra: 6 });
}

export const beat02 = armarBeat(2, {
  fxImpacto: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tMejor = palabra('mejor', 0, 2.20);
    const tPero = palabra('pero', 0, 3.25);
    const tCostos = palabra('costos', 0, 4.10);
    const closeup = t < tPero - 0.12
      ? { tIni: tMejor - 0.18, tFin: tPero - 0.14, orig: [360, 565], zoom: 1.12, vuelta: true }
      : { tIni: tCostos - 0.12, tFin: duracion - 0.30, orig: [360, 610], zoom: 1.15, vuelta: true };
    return {
      closeup,
      punch: [
        { t: tMejor, amp: 0.045 },
        { t: tPero, amp: 0.055 },
        { t: tBomba, amp: 0.075 },
      ],
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 22, acento: C.rojo });
    const insigniaCheck = crearInsigniaCheck(capas.medio);
    const gastoInteres = crearGastoTarjeta(capas.medio, { titulo: 'INTERÉS', tipo: 'impuesto', color: C.rojo });
    const gastoSeguro = crearGastoTarjeta(capas.medio, { titulo: 'SEGURO', tipo: 'seguro', color: C.ambar });
    const gastoReparar = crearGastoTarjeta(capas.medio, { titulo: 'REPARAR', tipo: 'techo', color: C.violeta });
    const casa = crearCasaPapel(capas.heroe, {
      etiqueta: 'COMPRA',
      colorTecho: C.azul,
      colorMuro: C.papel,
      colorPuerta: C.oro,
    });
    const sello = crearSello(capas.heroe, {
      texto: 'OCULTOS',
      color: C.rojo,
      colorTexto: C.blanco,
    });
    const globo = crearGlobo(capas.frente, {
      texto: '¿SIEMPRE?',
      fondo: C.verde,
      color: C.blanco,
      ancho: 205,
    });
    const lluvia = crearDestellosOro(capas.frente, { n: 5, semilla: 202 });
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 8 });
    return {
      decor, insigniaCheck, gastoInteres, gastoSeguro, gastoReparar,
      casa, sello, globo, lluvia, anillo,
    };
  },
  render(o, t, { palabra, tBomba }) {
    const tMejor = palabra('mejor', 0, 2.20);
    const tPero = palabra('pero', 0, 3.25);
    const tCostos = palabra('costos', 0, 4.10);

    o.decor.actualizar(t);
    o.lluvia.actualizar(t, { xMin: 100, xMax: 620, yMin: 385, alto: 400, vel: 115, op: 0.72 });

    const qEnt = tramo(t, 0.0, 0.42, ease.back);
    const qCheck = tramo(t, tMejor - 0.35, tMejor + 0.15, ease.back);
    const qPero = tramo(t, tPero - 0.08, tPero + 0.36, ease.inOut);
    const qG1 = tramo(t, tCostos - 0.18, tCostos + 0.22, ease.back);
    const qG2 = tramo(t, tCostos + 0.04, tCostos + 0.42, ease.back);
    const qG3 = tramo(t, tCostos + 0.24, tCostos + 0.62, ease.back);
    const qBomba = tramo(t, tBomba - 0.04, tBomba + 0.34, ease.back);
    const qGrieta = tramo(t, tBomba, tBomba + 0.45, ease.out);

    const dtB = Math.max(0, t - tBomba);
    const golpeB = t >= tBomba ? 1 + 0.07 * Math.sin(dtB * 15) * Math.exp(-dtB * 3.0) : 1;

    // 1) Casa editorial: arranca central y se aparta hacia arriba en "pero", agrietándose en tBomba
    const casaY = mezcla(545, 488, qPero) + Math.sin(t * 2.2) * 4;
    const casaS = mezcla(mezcla(0.62, 0.96, qEnt), 0.72, qPero) * golpeB;
    const casaR = (t >= tBomba ? Math.sin(dtB * 22) * Math.exp(-dtB * 2.8) * 4.5 : Math.sin(t * 1.8) * 1.5);
    o.casa.poner({ x: 360, y: casaY, s: casaS, r: casaR, op: lim(qEnt * 1.4) });
    o.casa.agrietar(qGrieta * 0.82);

    // 2) Check verde "MEJOR OPCIÓN" + globo "¿SIEMPRE?" antes de "pero"
    const qCheckVis = qCheck * (1 - qPero);
    o.insigniaCheck.poner({
      x: 360,
      y: mezcla(755, 718, qCheck) + Math.sin(t * 2.8) * 3.5,
      s: 0.96 * qCheckVis,
      r: Math.sin(t * 2.4) * 1.4,
      op: qCheckVis,
    });

    const qGloboVis = tramo(t, 0.30, 0.70, ease.back) * (1 - qPero);
    o.globo.poner({
      x: 505,
      y: 425 + Math.sin(t * 3.5) * 5,
      s: 0.88 * qGloboVis,
      r: 4 + Math.sin(t * 2.7) * 2,
      op: qGloboVis,
    });

    // 3) Tres tarjetas de costos ocultos brotan abajo en cascada
    const pulsoG = (fase) => 1 + 0.035 * Math.sin(t * 4.2 + fase);
    o.gastoInteres.poner({
      x: 165,
      y: mezcla(785, 694, qG1) + Math.sin(t * 2.6) * 4.5,
      s: 0.82 * qG1 * pulsoG(0),
      r: -3.5 + Math.sin(t * 2.1) * 1.8,
      op: qG1,
    });
    o.gastoSeguro.poner({
      x: 360,
      y: mezcla(790, 694, qG2) + Math.sin(t * 2.6 + 1.1) * 4.5,
      s: 0.82 * qG2 * pulsoG(1.4),
      r: Math.sin(t * 2.2 + 0.8) * 1.8,
      op: qG2,
    });
    o.gastoReparar.poner({
      x: 555,
      y: mezcla(785, 694, qG3) + Math.sin(t * 2.6 + 2.2) * 4.5,
      s: 0.82 * qG3 * pulsoG(2.8),
      r: 3.5 + Math.sin(t * 2.1 + 1.6) * 1.8,
      op: qG3,
    });

    // 4) Sello rojo "OCULTOS" estampado en tBomba sobre el borde inferior de la casa
    o.sello.poner({
      x: 360,
      y: 562 + Math.sin(t * 3.0) * 2.5,
      s: 0.86 * qBomba * mezcla(1.30, 1.0, lim(dtB * 4)),
      r: -6 + Math.sin(t * 2.5) * 1.2,
      op: qBomba,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 505, r0: 60, r1: 250, dur: 0.36, col: C.rojo });
  },
});
