// Beat 01 — «¿COMPRAR O RENTAR?» · Acto 1 Gancho (azul-verde v4).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/casa.js';
import {
  crearCasaPapel, crearBalanzaCasa, crearLlaveCadena, crearMaletaViaje,
  crearSello, crearGlobo, crearLluviaMonedas,
} from '../utileria/componentesCasa.js';

export const beat01 = armarBeat(1, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tComprar = palabra('comprarla', 0, 1.85);
    const tRentar = palabra('rentarla', 0, 2.55);
    const tPero = palabra('pero', 0, 4.30);
    const closeup = t < tPero - 0.12
      ? { tIni: tComprar - 0.10, tFin: tPero - 0.14, orig: [360, 575], zoom: 1.13, vuelta: true }
      : { tIni: tPero, tFin: duracion - 0.30, orig: [360, 565], zoom: 1.16, vuelta: true };
    return {
      closeup,
      punch: [
        { t: tComprar, amp: 0.045 },
        { t: tRentar, amp: 0.045 },
        { t: tBomba, amp: 0.085 },
      ],
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 11, acento: C.oro });
    const balanza = crearBalanzaCasa(capas.medio, {
      izqTexto: 'COMPRA',
      derTexto: 'RENTA',
      colorIzq: C.azul,
      colorDer: C.verde,
    });
    const casa = crearCasaPapel(capas.heroe, {
      etiqueta: 'TU CASA',
      colorTecho: C.azul,
      colorMuro: C.papel,
      colorPuerta: C.oro,
    });
    const llave = crearLlaveCadena(capas.heroe, {
      textoPesa: 'COMPRA',
      colorPesa: C.azul,
    });
    const maleta = crearMaletaViaje(capas.heroe, { etiqueta: 'RENTA' });
    const sello = crearSello(capas.heroe, {
      texto: 'CAMBIA TODO',
      color: C.oro,
      colorTexto: C.tinta,
    });
    const globo = crearGlobo(capas.frente, {
      texto: '¿RENTABLE?',
      fondo: C.violeta,
      color: C.blanco,
      ancho: 215,
    });
    const lluvia = crearLluviaMonedas(capas.frente, { n: 6, semilla: 101 });
    const anillo = crearAnillo(capas.frente, { color: C.oro, grosor: 8 });
    return { decor, balanza, casa, llave, maleta, sello, globo, lluvia, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tComprar = palabra('comprarla', 0, 1.85);
    const tRentar = palabra('rentarla', 0, 2.55);
    const tPero = palabra('pero', 0, 4.30);

    o.decor.actualizar(t);
    const velMonedas = t >= tBomba ? 155 : 105;
    o.lluvia.actualizar(t, { xMin: 105, xMax: 615, yMin: 385, alto: 400, vel: velMonedas, op: 0.80 });

    const qEnt = tramo(t, 0.0, 0.44, ease.back);
    const qDuelo = tramo(t, tComprar - 0.16, tComprar + 0.34, ease.inOut);
    const qRenta = tramo(t, tRentar - 0.12, tRentar + 0.32, ease.back);
    const qPero = tramo(t, tPero - 0.10, tPero + 0.36, ease.inOut);
    const qBomba = tramo(t, tBomba - 0.04, tBomba + 0.34, ease.back);

    const dtB = Math.max(0, t - tBomba);
    const golpeB = t >= tBomba ? 1 + 0.08 * Math.sin(dtB * 14) * Math.exp(-dtB * 2.8) : 1;

    // 1) Casa editorial: arranca heroica al centro, se repliega arriba durante el duelo y pulsa en tBomba
    const casaY = mezcla(570, 470, qDuelo) + Math.sin(t * 2.3) * 4;
    const casaS = mezcla(mezcla(0.60, 0.98, qEnt), 0.56, qDuelo) * golpeB;
    const casaR = Math.sin(t * 1.9) * 1.6 + (t >= tBomba ? Math.sin(dtB * 20) * Math.exp(-dtB * 3.0) * 4 : 0);
    o.casa.poner({ x: 360, y: casaY, s: casaS, r: casaR, op: lim(qEnt * 1.4) });

    // Globo "¿RENTABLE?" aparece arriba de la casa y se repliega al entrar el duelo
    const qGlobo = tramo(t, 0.32, 0.72, ease.back) * (1 - qDuelo);
    o.globo.poner({
      x: 500,
      y: mezcla(465, 425, qGlobo) + Math.sin(t * 3.8) * 5,
      s: 0.90 * qGlobo,
      r: 3 + Math.sin(t * 2.6) * 2.5,
      op: qGlobo,
    });

    // 2) Balanza comparativa COMPRA vs RENTA en capas.medio
    const balS = 0.92 * qDuelo * (1 + 0.04 * qBomba);
    const balY = mezcla(745, 678, qDuelo) + Math.sin(t * 2.1 + 0.7) * 3.5;
    const angCompra = -11 * qDuelo * (1 - qRenta * 0.85);
    const angRenta = 10 * qRenta * (1 - qPero * 0.7);
    const angFinal = qPero * (Math.sin(t * 3.6) * 6.5 - 8 * qBomba * Math.exp(-dtB * 1.2) + Math.sin(t * 2.4) * 3.5);
    o.balanza.poner({ x: 360, y: balY, s: balS, r: Math.sin(t * 1.7) * 0.8, op: qDuelo });
    o.balanza.inclinar(angCompra + angRenta + angFinal);

    // 3) Props laterales del duelo: Llave (COMPRA izq) y Maleta (RENTA der)
    const propCompS = 0.54 * qDuelo * mezcla(1, 0.86, qBomba);
    o.llave.poner({
      x: mezcla(115, 162, qDuelo),
      y: 552 + Math.sin(t * 2.5) * 5,
      s: propCompS,
      r: -4 + Math.sin(t * 2.2) * 2.2,
      op: qDuelo,
    });
    o.llave.balancear(Math.sin(t * 3.4) * 7);

    const propRentS = 0.56 * qRenta * mezcla(1, 0.86, qBomba);
    o.maleta.poner({
      x: mezcla(605, 558, qRenta),
      y: 562 + Math.sin(t * 2.7 + 1.2) * 5,
      s: propRentS,
      r: 4 + Math.sin(t * 2.3 + 0.9) * 2.2,
      op: qRenta,
    });

    // 4) Sello "CAMBIA TODO" en tBomba sobre el centro del duelo
    o.sello.poner({
      x: 360,
      y: mezcla(515, 560, qBomba) + Math.sin(t * 3.0) * 3,
      s: 0.94 * qBomba * mezcla(1.32, 1.0, lim(dtB * 4)),
      r: -5 + Math.sin(t * 2.8) * 1.4,
      op: qBomba,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 560, r0: 65, r1: 260, dur: 0.38, col: C.oro });
  },
});
