// Beat 01 — «SI TU BANCO EN EE. UU. QUIEBRA» · Acto 1 Gancho (Frame 0 magnético, loop abierto).
import {
  armarBeat, C, objeto, FUENTE, FUENTE_MONO, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/quiebraV2.js';
import {
  crearEscudoFDIC, crearInsigniaUSA, crearSelloImpacto, crearLluviaMonedas,
} from '../utileria/componentesUsa.js';

/** Tarjeta de trampa legal "$0 CUBIERTO" con alerta visual fuerte (250×250). */
function crearTarjetaTrampaCero(padre) {
  const html = `<svg width="250" height="250" viewBox="0 0 250 250" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="10" y="10" width="230" height="230" rx="26" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="7"/>
    <rect x="10" y="10" width="230" height="62" rx="24" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="10" y="50" width="230" height="22" fill="${C.rojo}"/>
    <line x1="10" y1="72" x2="240" y2="72" stroke="${C.tinta}" stroke-width="5"/>
    <text x="125" y="51" text-anchor="middle" font-weight="900" font-size="25" fill="${C.blanco}">TRAMPA LEGAL</text>
    <text x="125" y="156" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="68" fill="${C.rojo}">$0</text>
    <rect x="34" y="182" width="182" height="40" rx="12" fill="${C.rojoClaro}" stroke="${C.rojo}" stroke-width="4"/>
    <text x="125" y="210" text-anchor="middle" font-weight="900" font-size="22" fill="${C.rojo}">SIN COBERTURA</text>
  </svg>`;
  return objeto(padre, html, 250, 250, { sombra: 10 });
}

export const beat01 = armarBeat(1, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tQuiebra = palabra('quiebra', 0, 1.44);
    const tCero = palabra('cero', 0, 6.32);
    const closeup = t < tBomba - 0.1
      ? { tIni: tQuiebra, tFin: tBomba - 0.14, orig: [390, 540], zoom: 1.12, vuelta: true }
      : { tIni: tBomba, tFin: duracion - 0.25, orig: [485, 560], zoom: 1.15, vuelta: true };
    return {
      closeup,
      punch: [
        { t: tQuiebra, amp: 0.06 },
        { t: tBomba, amp: 0.085 },
        { t: tCero, amp: 0.06 },
      ],
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 101, acento: C.rojo });
    const lluvia = crearLluviaMonedas(capas.medio, { n: 6, semilla: 11 });
    const usa = crearInsigniaUSA(capas.heroe, { etiqueta: 'EE. UU.' });
    const escudo = crearEscudoFDIC(capas.heroe, { etiqueta: 'FDIC', monto: '$250,000', color: C.azul });
    const trampa = crearTarjetaTrampaCero(capas.heroe);
    const sello = crearSelloImpacto(capas.frente, { texto: 'PAGA $0', color: C.rojo, textoColor: C.blanco });
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 8 });
    return { decor, lluvia, usa, escudo, trampa, sello, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tQuiebra = palabra('quiebra', 0, 1.44);
    const tSeguro = palabra('seguro', 0, 2.90);
    const tPero = palabra('pero', 0, 4.62);
    const tCero = palabra('cero', 0, 6.32);

    o.decor.actualizar(t);
    o.lluvia.actualizar(t, { xMin: 140, xMax: 610, yMin: 360, alto: 400, vel: 120, op: 0.72 });

    const qGrieta = tramo(t, tQuiebra, tQuiebra + 0.36, ease.out);
    const qSeguro = tramo(t, tSeguro, tSeguro + 0.40, ease.inOut);
    const qFaseTrampa = tramo(t, tPero - 0.06, tPero + 0.42, ease.inOut);
    const qTrampaPop = tramo(t, tBomba - 0.14, tBomba + 0.30, ease.back);
    const qSello = tramo(t, tCero - 0.18, tCero + 0.24, ease.back);

    // Frame 0 ya muestra USA + Escudo FDIC $250,000 al 100 % (portada magnética!)
    o.usa.poner({
      x: mezcla(390, 245, qFaseTrampa),
      y: 382 + Math.sin(t * 2.4) * 3,
      s: mezcla(1.04, 0.88, qFaseTrampa),
      r: -2 + Math.sin(t * 1.8) * 1.2,
      op: 1,
    });

    // Grieta en "quiebra", se sana brevemente en "seguro", vuelve a tensionarse en "pero"
    const grietaActiva = lim(qGrieta * (1 - qSeguro * 0.72) + qFaseTrampa * 0.65);
    o.escudo.ponerGrieta(grietaActiva);

    const dtQ = Math.max(0, t - tQuiebra);
    const sacQ = t >= tQuiebra && t < tSeguro ? Math.sin(dtQ * 38) * Math.exp(-dtQ * 4.2) * 8 : 0;
    o.escudo.poner({
      x: mezcla(390, 256, qFaseTrampa) + sacQ,
      y: mezcla(568, 566, qFaseTrampa) + Math.sin(t * 2.2) * 5,
      s: mezcla(1.04, 0.80, qFaseTrampa) * (1 + 0.04 * Math.sin(qSeguro * Math.PI)),
      r: mezcla(-1.5, -4.5, qFaseTrampa) + Math.sin(t * 1.9) * 1.4,
      op: 1,
    });

    // Tarjeta de Trampa Legal "$0" entra fuerte al lado derecho (despejando cameo avatar izquierdo)
    o.trampa.poner({
      x: mezcla(620, 502, qFaseTrampa),
      y: 558 + Math.cos(t * 2.6) * 5,
      s: 0.45 + 0.50 * lim(qTrampaPop),
      r: 3 + Math.sin(t * 2.3) * 1.8,
      op: lim(qFaseTrampa * 1.3),
    });

    // Sello "PAGA $0" remata en "cero"
    o.sello.poner({
      x: 500,
      y: 696,
      s: 0.42 + 0.42 * lim(qSello),
      r: -9 + Math.sin(t * 4) * 1.5,
      op: lim(qSello * 1.4),
    });

    o.anillo.poner(t, tBomba, { x: 500, y: 560, r0: 36, r1: 220, dur: 0.45 });
  },
});
