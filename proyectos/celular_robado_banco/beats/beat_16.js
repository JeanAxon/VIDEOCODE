// beat_16 — «CANDADO 3: CORREO APARTE» · Acto 4: muro blindado separa el celular del correo bancario guardado en caja fuerte.
import {
  ease,
  tramo,
  mezcla,
  llegadaConPeso,
  respirarSutil,
  crearAnillo,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_CEL,
  PALETA_POR_BEAT,
  transicionBeatNumero,
  poblarFondoCelular,
  grupoPapel,
  ponerGrupo,
  textoSvg,
  svgEl,
  dibujarSmartphone,
  dibujarSobreCorreo,
  dibujarCajaFuerte,
  montarBeatPlanoSecuencia,
} from '../utileria/escenaCelular.js';

export const beat16 = montarBeatPlanoSecuencia({
  numero: 16,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[16].fondo,
  velos: { color: C_CEL.esmeraldaFondo, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: 'CANDADO 3: CORREO APARTE',
    palabraAcento: 'CORREO APARTE',
    colorAcento: C_CEL.cian,
    relleno: C_CEL.blanco,
    trazoColor: '#04100C',
  },
  bomba: {
    texto: 'EL MÁS FUERTE',
    fondo: C_CEL.cian,
    color: C_CEL.tinta,
  },
  transicion: transicionBeatNumero(16),
  camara(t, { tBomba }) {
    return {
      zoom: [1.0, 1.07],
      rot: [-0.3, 0.4],
      punch: [{ t: tBomba, amp: 0.08 }],
    };
  },
  construir({ capas }) {
    const amb = poblarFondoCelular(capas, 16, { semilla: 1616 });

    // Smartphone a la izquierda
    const gTel = grupoPapel(capas.heroe, 178, 600);
    dibujarSmartphone(gTel, { ancho: 178, alto: 312, estado: 'bloqueado', bordeColor: C_CEL.grisClaro });
    textoSvg(gTel, 'SIN CORREO', { x: 0, y: 192, fs: 20, color: C_CEL.grisClaro });

    // Muro blindado vertical al centro
    const gMuro = grupoPapel(capas.medio, 355, 595);
    svgEl('rect', { x: -16, y: -185, width: 32, height: 370, rx: 14, fill: C_CEL.verde, stroke: C_CEL.papel, 'stroke-width': 5 }, gMuro);
    for (let i = -140; i <= 140; i += 56) {
      svgEl('line', { x1: -10, y1: i, x2: 10, y2: i + 20, stroke: C_CEL.tinta, 'stroke-width': 4 }, gMuro);
    }

    // Caja fuerte a la derecha guardando el correo bancario exclusivo
    const gCaja = grupoPapel(capas.heroe, 535, 620);
    const caja = dibujarCajaFuerte(gCaja, { color: C_CEL.esmeraldaSuave, borde: C_CEL.cian, s: 0.94 });
    textoSvg(gCaja, 'CORREO BANCO', { x: 0, y: 148, fs: 21, color: C_CEL.cianClaro });

    // Sobre bancario viajando hacia la caja fuerte
    const gSobre = grupoPapel(capas.frente, 220, 560);
    dibujarSobreCorreo(gSobre, { color: C_CEL.papel, acento: C_CEL.cian, etiqueta: 'VIP', s: 0.72 });

    const anillo = crearAnillo(capas.heroe, { color: C_CEL.cian, grosor: 7 });
    return { amb, gTel, gMuro, gCaja, caja, gSobre, anillo };
  },
  render(o, t, { tBomba }) {
    o.amb.animar(t);
    const resp = respirarSutil(t, 2.3, 1);

    const qIn = llegadaConPeso(tramo(t, 0.08, 0.65, ease.lineal), 0.14);
    ponerGrupo(o.gTel, {
      x: mezcla(60, 178, qIn),
      y: 598 + resp * 5,
      s: mezcla(0.8, 0.96, qIn),
      op: tramo(t, 0.02, 0.22, ease.out),
    });

    const qCaja = llegadaConPeso(tramo(t, 1.2, 1.85, ease.lineal), 0.14);
    ponerGrupo(o.gCaja, {
      x: mezcla(690, 535, qCaja),
      y: 604 - resp * 5,
      s: mezcla(0.65, 0.96, qCaja),
      op: tramo(t, 1.15, 1.4, ease.out),
    });

    // El sobre sale del celular y se resguarda sobre la caja fuerte (t = 2.0 -> 3.8 s)
    const qViaje = tramo(t, 1.9, 3.6, ease.inOut);
    ponerGrupo(o.gSobre, {
      x: mezcla(188, 535, qViaje) + Math.sin(t * 3.0) * 5,
      y: 520 - Math.sin(qViaje * Math.PI) * 95 + Math.cos(t * 2.5) * 5,
      s: mezcla(0.75, 0.88, qViaje),
      r: mezcla(-10, 4, qViaje),
      op: tramo(t, 1.6, 1.9, ease.out),
    });

    // Muro cae al centro en t = 3.9 s aislando ambos lados
    const qMuro = llegadaConPeso(tramo(t, 3.8, 4.4, ease.lineal), 0.16);
    ponerGrupo(o.gMuro, {
      x: 356,
      y: mezcla(260, 595, qMuro),
      s: mezcla(0.5, 1.0, qMuro),
      op: tramo(t, 3.75, 3.95, ease.out),
    });

    const angVol = tramo(t, 4.2, 6.6, ease.inOut) * 340;
    o.caja.volante.setAttribute('transform', `rotate(${angVol.toFixed(1)})`);

    o.anillo.poner(t, tBomba, { x: 535, y: 604, r0: 55, r1: 245, dur: 0.5, col: C_CEL.cian });
  },
});
