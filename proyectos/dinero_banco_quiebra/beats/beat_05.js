// Beat 05 — «LA FILA DEL CAJERO» · Acto 2 Fila (durazno frío).
import {
  armarBeat, C, objeto, FUENTE, FUENTE_MONO, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/quiebra.js';
import {
  crearCajero, crearFilaMarcas, crearGloboPregunta, montarDonCarlos, montarPersonaFam,
} from '../utileria/componentesBanco.js';

/** Ranura vacía / billetera sin billetes sobre la base del cajero ("cajero vacío"). 270×104. */
function crearRanuraVacia(padre) {
  const html = `<svg width="270" height="104" viewBox="0 0 270 104" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="6" width="258" height="92" rx="18" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
    <!-- Ranura + bandeja vacía a la izquierda (x: 20..104) -->
    <rect x="22" y="22" width="78" height="16" rx="6" fill="${C.tinta}"/>
    <rect x="28" y="34" width="66" height="48" rx="10" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="4.5"/>
    <text x="61" y="68" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="28" fill="${C.rojo}">$0</text>
    <!-- Texto derecha (x: 118..252, margen >= 16px) -->
    <text x="184" y="47" text-anchor="middle" font-weight="900" font-size="23" fill="${C.tinta}">CAJERO</text>
    <text x="184" y="79" text-anchor="middle" font-weight="900" font-size="28" fill="${C.rojo}">VACÍO</text>
  </svg>`;
  return objeto(padre, html, 270, 104, { sombra: 6 });
}

/** Marco luminoso de enfoque alrededor del letrero SIN RED ("Todos miran el letrero"). 292×132. */
function crearMarcoLetrero(padre) {
  const html = `<svg width="292" height="132" viewBox="0 0 292 132" style="display:block;overflow:visible">
    <path d="M10 38 V10 H44 M248 10 H282 V38 M282 94 V122 H248 M44 122 H10 V94"
      fill="none" stroke="${C.tinta}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M10 38 V10 H44 M248 10 H282 V38 M282 94 V122 H248 M44 122 H10 V94"
      fill="none" stroke="${C.oroRealce}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
  return objeto(padre, html, 292, 132, { sombra: 0 });
}

/** Cinta superior "¿MI PLATA?" sobre la fila ("mi plata, ¿dónde está?"). 260×64. */
function crearBannerMiPlata(padre) {
  const html = `<svg width="260" height="64" viewBox="0 0 260 64" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="6" width="248" height="52" rx="16" fill="${C.papel}" stroke="${C.violeta}" stroke-width="6"/>
    <text x="130" y="42" text-anchor="middle" font-weight="900" font-size="29" fill="${C.violeta}">¿MI PLATA?</text>
  </svg>`;
  return objeto(padre, html, 260, 64, { sombra: 6 });
}

export const beat05 = armarBeat(5, {
  fxImpacto: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tCajero = palabra('cajero', 0, 2.14);
    const tVacio = palabra('vacio', 0, 2.48);
    const tMiran = palabra('miran', 0, 3.50);
    const tPreguntan = palabra('preguntan', 0, 4.84);
    const tDonde = palabra('donde', 0, 6.56);
    // Closeup 1 al cajero vacío en "cajero vacío", Closeup 2 a Don Carlos y cajero en "preguntan / dónde está"
    const closeup = t < tPreguntan - 0.10
      ? { tIni: tCajero - 0.05, tFin: tMiran + 0.55, orig: [498, 555], zoom: 1.15, vuelta: true }
      : { tIni: tPreguntan, tFin: duracion - 0.36, orig: [365, 560], zoom: 1.16, vuelta: true };
    return {
      closeup,
      punch: [
        { t: tBomba, amp: 0.055 },
        { t: tVacio, amp: 0.055 },
        { t: tDonde, amp: 0.06 },
      ],
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 55, acento: C.rojo });
    const marcas = crearFilaMarcas(capas.medio);
    const cajero = crearCajero(capas.medio, { mensaje: 'BANCO' });
    const persona3 = montarPersonaFam(capas.medio, { color: C.verde, bufanda: true });
    const persona2 = montarPersonaFam(capas.heroe, { color: C.azul, bufanda: false });
    const carlos = montarDonCarlos(capas.heroe);
    const ranuraVacia = crearRanuraVacia(capas.heroe);
    const marcoLetrero = crearMarcoLetrero(capas.frente);
    const globo1 = crearGloboPregunta(capas.frente, { fondo: C.violeta, color: C.blanco, texto: '?' });
    const globo2 = crearGloboPregunta(capas.frente, { fondo: C.rojo, color: C.blanco, texto: '?' });
    const globo3 = crearGloboPregunta(capas.frente, { fondo: C.ambar, color: C.tinta, texto: '?' });
    const bannerPlata = crearBannerMiPlata(capas.frente);
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 7 });
    return {
      decor, marcas, cajero, persona3, persona2, carlos, ranuraVacia,
      marcoLetrero, globo1, globo2, globo3, bannerPlata, anillo,
    };
  },
  render(o, t, { palabra, tBomba }) {
    const tFila = palabra('fila', 0, 1.12);
    const tLarga = palabra('larga', 0, 1.42);
    const tCajero = palabra('cajero', 0, 2.14);
    const tVacio = palabra('vacio', 0, 2.48);
    const tMiran = palabra('miran', 0, 3.50);
    const tLetrero = palabra('letrero', 0, 4.02);
    const tPreguntan = palabra('preguntan', 0, 4.84);
    const tPlata = palabra('plata', 0, 6.24);
    const tDonde = palabra('donde', 0, 6.56);

    o.decor.actualizar(t);

    // 1) CAJERO: visible desde inicio, pasa a SIN RED + alarma en "cajero vacío"
    const qEnt = tramo(t, 0.0, 0.45, ease.out);
    const esVacio = t >= tCajero;
    const dtVac = Math.max(0, t - tVacio);
    const sacudidaCaj = t >= tVacio ? Math.sin(dtVac * 26) * Math.exp(-dtVac * 2.4) * 5 : 0;

    o.cajero.poner({
      x: 506 + sacudidaCaj,
      y: 552 + Math.sin(t * 2) * 3.5,
      s: 0.72 * qEnt,
      r: 1.2 + sacudidaCaj * 0.3,
    });
    const alarmaOn = esVacio ? 0.35 + 0.55 * Math.abs(Math.sin(t * 9.5)) : 0;
    o.cajero.alarma(alarmaOn);
    o.cajero.ponerMensaje(esVacio ? 'SIN RED' : 'BANCO', esVacio ? C.rojo : C.azulClaro);

    // Ranura vacía / bandeja $0 en la base del cajero al decir "vacío"
    const qVacio = tramo(t, tVacio - 0.12, tVacio + 0.34, ease.back);
    o.ranuraVacia.poner({
      x: 506,
      y: mezcla(775, 728, qVacio) + Math.sin(t * 3.2) * 3,
      s: 0.90 * qVacio,
      r: -2,
      op: qVacio,
    });

    // Marco luminoso sobre la pantalla SIN RED en "Todos miran el letrero"
    const qLetrero = tramo(t, tMiran - 0.05, tMiran + 0.35, ease.out)
      * (1 - 0.35 * tramo(t, tPreguntan + 0.3, tPreguntan + 0.8, ease.out));
    const pulsoLet = 1 + 0.06 * Math.sin(Math.max(0, t - tLetrero) * 8);
    o.marcoLetrero.poner({
      x: 506,
      y: 492,
      s: 0.86 * pulsoLet,
      op: qLetrero,
    });

    // 2) FILA LARGA DE 3 PERSONAS + marcas en el suelo
    const qMarcas = tramo(t, 0.25, tFila + 0.35, ease.out);
    o.marcas.poner({ x: 204, y: 782, s: 0.76 * qMarcas, op: qMarcas });
    o.marcas.pulsar(t);

    const qCar = tramo(t, 0.15, tFila + 0.20, ease.out);
    const qP2 = tramo(t, tFila - 0.25, tFila + 0.45, ease.out);
    const qP3 = tramo(t, tLarga - 0.20, tLarga + 0.50, ease.out);
    const giraLetrero = tramo(t, tMiran - 0.10, tMiran + 0.32, ease.out);
    const modoFila = t >= tVacio ? 'alerta' : t >= tBomba ? 'duda' : 'neutral';

    // Persona 3 (atrás en la fila, verde)
    const paso3 = qP3 < 0.98 ? Math.abs(Math.sin(t * 10 + 1.8)) * 7 : 0;
    o.persona3.poner({
      x: mezcla(-40, 92, qP3),
      y: 696 - paso3 + Math.sin(t * 2.5 + 2) * 3.5,
      s: 0.64,
      op: qP3,
    });
    o.persona3.gesto({ giro: -14 * giraLetrero, senalar: giraLetrero * 0.65, modo: modoFila });

    // Persona 2 (medio en la fila, azul)
    const paso2 = qP2 < 0.98 ? Math.abs(Math.sin(t * 10 + 0.9)) * 7 : 0;
    o.persona2.poner({
      x: mezcla(-20, 188, qP2),
      y: 686 - paso2 + Math.sin(t * 2.7 + 1) * 3.5,
      s: 0.68,
      op: qP2,
    });
    o.persona2.gesto({ giro: -15 * giraLetrero, senalar: giraLetrero * 0.8, modo: modoFila });

    // Don Carlos (primero frente al cajero, ámbar)
    const paso1 = qCar < 0.98 ? Math.abs(Math.sin(t * 10)) * 7 : 0;
    o.carlos.poner({
      x: mezcla(30, 286, qCar),
      y: 676 - paso1 + Math.sin(t * 2.9) * 3.5,
      s: 0.72,
    });
    o.carlos.gesto({ giro: -16 * giraLetrero, senalar: lim(giraLetrero + (t >= tPreguntan ? 0.2 : 0)), modo: modoFila });

    // 3) 3 GLOBOS "?" EN CASCADA sobre cada persona al decir "preguntan / ¿dónde está?"
    const qDonde = tramo(t, tDonde - 0.15, tDonde + 0.25, ease.back);
    const boostDonde = 1 + 0.16 * qDonde;

    const qG1 = tramo(t, tPreguntan - 0.08, tPreguntan + 0.30, ease.back);
    const qG2 = tramo(t, tPreguntan + 0.22, tPreguntan + 0.58, ease.back);
    const qG3 = tramo(t, tPreguntan + 0.52, tPreguntan + 0.88, ease.back);

    o.globo1.poner({
      x: 286,
      y: 502 + Math.sin(t * 4.5) * 6,
      s: 0.52 * qG1 * boostDonde,
      r: Math.sin(t * 3.2) * 5,
      op: qG1,
    });
    o.globo2.poner({
      x: 188,
      y: 522 + Math.sin(t * 4.5 + 1.1) * 6,
      s: 0.48 * qG2 * boostDonde,
      r: Math.sin(t * 3.2 + 1.2) * 5,
      op: qG2,
    });
    o.globo3.poner({
      x: 92,
      y: 542 + Math.sin(t * 4.5 + 2.2) * 6,
      s: 0.44 * qG3 * boostDonde,
      r: Math.sin(t * 3.2 + 2.4) * 5,
      op: qG3,
    });

    // Banner "¿MI PLATA?" en "mi plata, ¿dónde está?"
    const qPlata = tramo(t, tPlata - 0.10, tPlata + 0.32, ease.back);
    o.bannerPlata.poner({
      x: 214,
      y: mezcla(430, 404, qPlata) + Math.sin(t * 4) * 3,
      s: 0.94 * qPlata * (1 + 0.06 * qDonde),
      r: -2.5,
      op: qPlata,
    });

    o.anillo.poner(t, tBomba, { x: 286, y: 620, r0: 55, r1: 215, dur: 0.34, col: C.rojo });
  },
});
