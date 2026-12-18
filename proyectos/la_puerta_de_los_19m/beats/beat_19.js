// Beat 19 — "NO ES EL FINAL" · Acto 5 Cierre Inspirador.
// Acción narrativa multi-fase:
// Fase A: Puerta roja se cierra con sacudida, luego se inclina físicamente 90° cayendo como base sólida
//         de cimientos dorados y levantando polvo y chispas al golpear el suelo.
// Fase B/C ("construir tu propio edificio"): crearEdificioArticulado levanta las 6 plantas piso por piso
//           mientras una grúa/flecha ascendente dorada sube acompañando la construcción y las ventanas
//           se iluminan una tras otra hasta coronar el techo.
import {
  crearBeat, C, crearDecorCollage, crearParticulasEditorial, animarParticulas,
  crearEdificioArticulado, objeto, ease, tramo, mezcla, lim, FUENTE_MONO,
} from '../utileria/puerta.js';
import { crearAnillo, crearParticulas, crearRayas } from '@libreria/papel2d/index.js';

function crearPuertaCimiento(padre) {
  const html = `<svg width="160" height="240" viewBox="0 0 160 240" style="display:block">
    <rect x="8" y="8" width="144" height="224" rx="14" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="6"/>
    <rect x="24" y="28" width="112" height="82" rx="8" fill="#E5534B" stroke="${C.tinta}" stroke-width="4"/>
    <rect x="24" y="128" width="112" height="84" rx="8" fill="#E5534B" stroke="${C.tinta}" stroke-width="4"/>
    <circle cx="128" cy="122" r="8" fill="${C.oro}" stroke="${C.tinta}" stroke-width="3"/>
    <rect class="losa-oro" x="8" y="8" width="144" height="224" rx="14" fill="${C.oro}" stroke="${C.tinta}" stroke-width="6" opacity="0"/>
  </svg>`;
  const obj = objeto(padre, html, 160, 240, { sombra: 8 });
  const losa = obj.el.querySelector('.losa-oro');
  obj.dorar = (p) => { if (losa) losa.setAttribute('opacity', lim(p).toFixed(2)); };
  return obj;
}

function crearGruaAscendente(padre) {
  const html = `<svg width="108" height="360" viewBox="0 0 108 360" style="display:block;overflow:visible">
    <!-- Riel vertical de medición -->
    <line x1="60" y1="24" x2="60" y2="338" stroke="${C.tinta}" stroke-width="5" stroke-dasharray="10 8" opacity="0.32"/>
    <line class="barra-subida" x1="60" y1="338" x2="60" y2="338" stroke="${C.oro}" stroke-width="10" stroke-linecap="round"/>
    <!-- Cabezal de grúa / flecha ascendente -->
    <g class="cabezal-grua" transform="translate(0 318)">
      <line x1="12" y1="16" x2="54" y2="16" stroke="${C.tinta}" stroke-width="4" stroke-dasharray="5 4"/>
      <polygon points="60,-6 82,22 38,22" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4.5" stroke-linejoin="round"/>
      <rect x="36" y="22" width="48" height="26" rx="7" fill="${C.tinta}"/>
      <text class="txt-piso" x="60" y="40" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="14" fill="${C.amarillo}">P0</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 108, 360, { sombra: 0 });
  const barra = obj.el.querySelector('.barra-subida');
  const cabezal = obj.el.querySelector('.cabezal-grua');
  const txt = obj.el.querySelector('.txt-piso');
  obj.subir = (p) => {
    const q = lim(p);
    const yActual = mezcla(332, 32, q);
    if (barra) barra.setAttribute('y2', yActual.toFixed(1));
    if (cabezal) cabezal.setAttribute('transform', `translate(0 ${(yActual - 14).toFixed(1)})`);
    if (txt) txt.textContent = `P${Math.min(6, Math.max(1, Math.ceil(q * 6)))}`;
  };
  return obj;
}

function crearCoronaTecho(padre) {
  const html = `<svg width="124" height="48" viewBox="0 0 124 48" style="display:block;overflow:visible">
    <polygon points="18,44 30,14 62,28 94,14 106,44" fill="${C.oro}" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="30" cy="12" r="6" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="3"/>
    <circle cx="62" cy="8" r="7" fill="${C.verde}" stroke="${C.tinta}" stroke-width="3"/>
    <circle cx="94" cy="12" r="6" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="3"/>
  </svg>`;
  return objeto(padre, html, 124, 48, { sombra: 6 });
}

export const beat19 = crearBeat(19, {
  fxImpacto: true,
  construir(esc) {
    const { capas } = esc;
    crearDecorCollage(capas.fondo, { acento: C.verdeOsc });
    const particulas = crearParticulasEditorial(capas.fondo, { color: C.oro, n: 10 });

    const rayos = objeto(capas.medio, `<svg width="430" height="430" viewBox="0 0 430 430" style="display:block">
      <circle cx="215" cy="215" r="205" fill="rgba(255,225,77,0.22)"/>
      <circle cx="215" cy="215" r="142" fill="rgba(37,211,102,0.18)"/>
    </svg>`, 430, 430, { sombra: 0 });

    const puertaBase = crearPuertaCimiento(capas.medio);
    const edificio = crearEdificioArticulado(capas.heroe);
    const grua = crearGruaAscendente(capas.heroe);
    const corona = crearCoronaTecho(capas.heroe);

    const anilloPuerta = crearAnillo(capas.frente, { color: C.rojo, grosor: 7 });
    const polvoSuelo = crearParticulas(capas.frente, 16, 'cuadro', { colores: [C.oro, C.amarillo, '#D8C8A8', C.blanco] });
    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 8 });
    const rayas = crearRayas(capas.frente, { cantidad: 10, color: C.verde, grosor: 6 });
    const chispasTecho = crearParticulas(capas.frente, 14, 'chispa', { colores: [C.verde, C.oro, C.amarillo] });

    return {
      particulas, rayos, puertaBase, edificio, grua, corona,
      anilloPuerta, polvoSuelo, anillo, rayas, chispasTecho,
    };
  },
  render(o, t, { tBomba, palabra, duracion }) {
    animarParticulas(o.particulas, t);
    const tCierran = palabra('cierran', 1.26);
    const tEmpujon = palabra('empujon', 4.58);
    const tImpactoSuelo = tEmpujon - 0.24;

    // Fase A: Puerta roja entra, recibe portazo con sacudida amortiguada y cae 90° como cimiento dorado
    const qPIn = tramo(t, 0.08, 0.44, ease.back);
    const dtGolpe = Math.max(0, t - tCierran);
    const sacudida = t >= tCierran && dtGolpe < 0.65
      ? Math.sin(dtGolpe * 52) * Math.exp(-dtGolpe * 8.5) * 11
      : 0;

    const qCaida = tramo(t, tEmpujon - 1.05, tImpactoSuelo, ease.in);
    const qAsentar = tramo(t, tImpactoSuelo, tImpactoSuelo + 0.16, ease.out);
    const reboteSuelo = Math.sin(qAsentar * Math.PI) * -6;
    const qFundir = tramo(t, tImpactoSuelo + 0.12, tEmpujon + 0.35, ease.out);

    o.puertaBase.dorar(tramo(t, tImpactoSuelo - 0.12, tImpactoSuelo + 0.1, ease.out));
    o.puertaBase.poner({
      x: 360 + sacudida,
      y: mezcla(560, 748, qCaida) + reboteSuelo,
      sx: mezcla(1.0, 0.42, qCaida),
      sy: mezcla(1.0, 1.04, qCaida),
      r: mezcla(0, 90, qCaida) + sacudida * 0.45,
      op: qPIn * (1 - qFundir),
    });

    o.anilloPuerta.poner(t, tCierran, { x: 360, y: 560, r0: 45, r1: 195, dur: 0.34, col: C.rojo });
    o.polvoSuelo.poner(t, tImpactoSuelo, {
      origen: { x: 360, y: 752 },
      vel: [140, 320],
      ang: [Math.PI * 1.08, Math.PI * 1.92],
      g: 540,
      vida: 0.65,
      semilla: 19,
    });

    // Fase B/C: Edificio levanta 6 plantas piso por piso + grúa ascendente dorada + corona en el techo
    const pCrec = tramo(t, tImpactoSuelo + 0.08, Math.min(duracion - 0.35, tBomba + 0.42), ease.out);
    const qEdIn = tramo(t, tImpactoSuelo, tImpactoSuelo + 0.2, ease.out);
    const qCorona = tramo(t, tBomba - 0.05, tBomba + 0.3, ease.back);
    const empujeC = tramo(t, tBomba, duracion, ease.out);

    o.edificio.construirPisos(pCrec);
    o.rayos.poner({
      x: 360,
      y: 580,
      s: mezcla(0.45, 1.02, pCrec) + empujeC * 0.06,
      r: (t - tImpactoSuelo) * 18,
      op: pCrec,
    });
    o.edificio.poner({
      x: 360,
      y: 588,
      s: 0.94 + empujeC * 0.04,
      op: qEdIn,
    });

    o.grua.subir(pCrec);
    o.grua.poner({
      x: 572,
      y: 580,
      s: 0.96,
      op: qEdIn,
    });

    o.corona.poner({
      x: 360,
      y: mezcla(425, 386, qCorona),
      s: mezcla(0.4, 0.96, qCorona) + empujeC * 0.05,
      op: qCorona,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 560, r0: 60, r1: 245, dur: 0.42, col: C.verde });
    o.rayas.poner(t, tBomba, { x: 360, y: 404, r0: 55, r1: 195, largo: 34, dur: 0.38, col: C.oro });
    o.chispasTecho.poner(t, tBomba, { origen: { x: 360, y: 404 }, vel: [140, 310], g: 480, vida: 0.68, semilla: 190 });
  },
  camara: (t, { tBomba }) => ({ zoom: [1.0, 1.05], rot: [-0.25, 0.25], punch: [{ t: tBomba, amp: 0.075 }] }),
});
