// Beat 21 — «LA CASA TE COMPRA A TI» · Acto 6 (estándar v4 Papel 2D Cinético).
// Barra roja pasando de 30% a 60% -> se repliega y entra casa roja agrietada + llave-cadena + sello LA CASA TE COMPRÓ.
import {
  armarBeat, C, objeto, FUENTE, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim, hash01,
} from '../utileria/casa.js';
import { crearBarraApilada, crearCasaPapel, crearLlaveCadena } from '../utileria/componentesCasa.js';

function crearSombraPeso(padre) {
  const html = `<svg width="440" height="60" viewBox="0 0 440 60" style="display:block">
    <ellipse cx="220" cy="30" rx="195" ry="20" fill="${C.rojo}" opacity="0.22"/>
  </svg>`;
  return objeto(padre, html, 440, 60, { sombra: 0 });
}

function crearInsigniaCintaGrande(padre, texto, color = C.rojo) {
  const html = `<svg width="450" height="90" viewBox="0 0 450 90" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="8" y="8" width="434" height="74" rx="18" fill="${color}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="16" y="16" width="418" height="58" rx="12" fill="none" stroke="${C.blanco}" stroke-width="3" stroke-dasharray="10 6" opacity="0.9"/>
    <text x="225" y="55" text-anchor="middle" font-weight="900" font-size="28" fill="${C.blanco}">${texto}</text>
  </svg>`;
  return objeto(padre, html, 450, 90, { sombra: 7 });
}

export const beat21 = armarBeat(21, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara(t, { tBomba, duracion }) {
    return {
      closeup: {
        tIni: Math.max(0.4, tBomba - 0.1),
        tFin: Math.min(duracion - 0.18, tBomba + 1.5),
        orig: [360, 595],
        zoom: 1.15,
        vuelta: true,
      },
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 21, acento: C.rojo });
    const barra = crearBarraApilada(capas.medio, {
      titulo: 'PAGO EXCEDIDO',
      izqLabel: '60% VIVIENDA',
      derLabel: '40% RESTO',
      colorIzq: C.rojo,
      colorDer: C.gris,
    });
    const sombra = crearSombraPeso(capas.medio);
    const casa = crearCasaPapel(capas.heroe, {
      etiqueta: 'HIPOTECA',
      colorTecho: C.rojo,
      colorMuro: C.durazno,
      colorPuerta: C.tinta,
    });
    const cadena = crearLlaveCadena(capas.heroe, { textoPesa: 'CADENA', colorPesa: C.rojo });
    const sello = crearInsigniaCintaGrande(capas.frente, 'LA CASA TE COMPRÓ', C.rojo);
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 9 });
    return { fondo, barra, sombra, casa, cadena, sello, anillo };
  },
  render(o, t, { palabra, tBomba, duracion }) {
    o.fondo.actualizar(t);

    const tSupera = palabra('supera', 0, duracion * 0.14);
    const tCompro = palabra('compro', 0, Math.min(duracion - 0.95, tBomba + 1.05));

    // Sub-momento 1 y 2: Barra roja cruza de 30% a 60%, luego se repliega arriba al entrar la cadena
    const qSube = tramo(t, tSupera - 0.05, tSupera + 0.72, ease.inOut);
    const qRepl = tramo(t, tBomba - 0.30, tBomba + 0.18, ease.inOut);
    const vibr = qSube > 0.45 && qRepl < 0.8 ? Math.sin(t * 28) * 3.5 * (1 - qRepl) : 0;
    o.barra.proporcion(mezcla(0.30, 0.62, qSube) + Math.sin(t * 3.2) * 0.015);
    o.barra.poner({
      x: 360 + vibr,
      y: mezcla(555, 424, qRepl) + Math.cos(t * 2.1) * 3,
      s: mezcla(1.0, 0.64, qRepl),
      r: mezcla(0, -1.8, qRepl),
      op: mezcla(1.0, 0.48, qRepl),
    });

    // Sub-momento 3: En tBomba ("cadena"), entra casa roja agrietada + llave-cadena pesando
    const qCasa = tramo(t, tBomba - 0.24, tBomba + 0.20, ease.back);
    const qCad = tramo(t, tBomba - 0.06, tBomba + 0.26, ease.rebote);
    const qGrieta = tramo(t, tBomba - 0.02, tBomba + 0.35, ease.out);
    const pesoHundir = qCad * 14;
    o.casa.agrietar(qGrieta);
    o.casa.poner({
      x: 278 + Math.sin(t * 2.0 + hash01(21)) * 3,
      y: mezcla(770, 588, qCasa) + pesoHundir + Math.sin(t * 2.6) * 3,
      s: mezcla(0.55, 0.94, qCasa) * (1 - qCad * 0.03 + Math.sin(t * 3.4) * 0.014),
      r: -2.2 * qCad + Math.sin(t * 2.3) * 1.1,
      op: lim(qCasa * 1.25),
    });

    o.sombra.poner({
      x: 360,
      y: 718,
      s: 0.95 + 0.08 * qCad + Math.sin(t * 2.6) * 0.03,
      op: lim(qCasa * 0.95),
    });

    const angPendulo = Math.sin(t * 3.6) * 11 * qCad;
    o.cadena.balancear(angPendulo);
    o.cadena.poner({
      x: 484 + Math.sin(t * 1.8) * 4,
      y: mezcla(350, 584, qCad) + Math.cos(t * 2.5) * 5,
      s: mezcla(0.75, 0.92, qCad),
      r: -5 + Math.sin(t * 2.8) * 3.2,
      op: lim(qCad * 1.3),
    });

    o.anillo.poner(t, tBomba, { x: 370, y: 585, r0: 45, r1: 245, dur: 0.46, col: C.rojo });

    // Sub-momento 4: Sello LA CASA TE COMPRÓ en "compro"
    const qSello = tramo(t, tCompro - 0.05, tCompro + 0.28, ease.back);
    o.sello.poner({
      x: 360,
      y: mezcla(820, 748, qSello) + Math.sin(t * 2.4) * 3,
      s: mezcla(1.42, 0.96, qSello) * (1 + 0.025 * Math.sin(t * 4.0)),
      r: mezcla(8, -2.0, qSello) + Math.sin(t * 2.1) * 1.2,
      op: lim(qSello * 1.25),
    });
  },
});
