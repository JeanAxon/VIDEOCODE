// beat_08 — «LA TRAMPA DEL CHIP» · Acto 3: celular bloqueado -> chip SIM vuela en arco -> otro celular recibe SMS.
import {
  ease,
  tramo,
  mezcla,
  llegadaConPeso,
  respirarSutil,
  crearAnillo,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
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
  dibujarCandadoEscudo,
  dibujarTarjetaSim,
  dibujarTarjetaAlerta,
  montarBeatPlanoSecuencia,
} from '../utileria/escenaCelular.js';

export const beat08 = montarBeatPlanoSecuencia({
  numero: 8,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[8].fondo,
  velos: { color: C_CEL.borgonaFondo, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: 'LA TRAMPA DEL CHIP',
    palabraAcento: 'DEL CHIP',
    colorAcento: C_CEL.oro,
    relleno: C_CEL.blanco,
    trazoColor: '#0A050A',
  },
  bomba: {
    texto: 'CHIP EN OTRO EQUIPO',
    fondo: C_CEL.oro,
    color: C_CEL.tinta,
  },
  transicion: transicionBeatNumero(8),
  camara(t, { tBomba }) {
    return {
      zoom: [1.0, 1.07],
      rot: [-0.4, 0.5],
      punch: [{ t: tBomba, amp: 0.08 }],
    };
  },
  construir({ capas, ctx }) {
    const amb = poblarFondoCelular(capas, 8, { semilla: 808 });

    // Arco de vuelo del chip SIM en capa medio
    const gArco = grupoPapel(capas.medio, 360, 560);
    svgEl('path', {
      d: 'M -165 20 Q 0 -185 165 20',
      fill: 'none',
      stroke: C_CEL.oro,
      'stroke-width': 6,
      'stroke-dasharray': '14 10',
      'stroke-linecap': 'round',
    }, gArco);

    // Tu teléfono bloqueado (izquierda)
    const gTel1 = grupoPapel(capas.heroe, 185, 600);
    dibujarSmartphone(gTel1, { ancho: 178, alto: 310, estado: 'bloqueado', bordeColor: C_CEL.grisClaro });
    const gCand = svgEl('g', { transform: 'translate(0, 48)' }, gTel1);
    dibujarCandadoEscudo(gCand, { color: C_CEL.verde, s: 0.68, abierto: false });
    textoSvg(gTel1, 'TU EQUIPO', { x: 0, y: 192, fs: 21, color: C_CEL.grisClaro });

    // Teléfono del ladrón (derecha)
    const gTel2 = grupoPapel(capas.heroe, 535, 600);
    dibujarSmartphone(gTel2, { ancho: 178, alto: 310, estado: 'correo', bordeColor: C_CEL.carmesi });
    textoSvg(gTel2, 'OTRO EQUIPO', { x: 0, y: 192, fs: 21, color: C_CEL.carmesi });

    // Tarjeta SIM dorada volando en arco
    const gSim = grupoPapel(capas.frente, 185, 580);
    dibujarTarjetaSim(gSim, { color: C_CEL.oro, s: 0.85, bloqueada: false });

    // Alerta SMS llegando al equipo ajeno
    const gSms = grupoPapel(capas.frente, 360, 760);
    dibujarTarjetaAlerta(gSms, { titulo: 'SMS RECIBIDO', valor: 'CÓDIGO: 814 205', color: C_CEL.carmesi, ancho: 410 });

    const anillo = crearAnillo(capas.heroe, { color: C_CEL.oro, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, gArco, gTel1, gTel2, gSim, gSms, anillo, fx };
  },
  render(o, t) {
    o.amb.animar(t);
    const resp = respirarSutil(t, 2.3, 1);

    const qIn = llegadaConPeso(tramo(t, 0.08, 0.65, ease.lineal), 0.14);
    ponerGrupo(o.gTel1, {
      x: mezcla(60, 184, qIn),
      y: 590 + resp * 5,
      s: mezcla(0.8, 0.96, qIn),
      r: -4 + Math.sin(t * 2.0) * 1.5,
      op: tramo(t, 0.02, 0.22, ease.out),
    });

    const qT2 = llegadaConPeso(tramo(t, 3.3, 4.0, ease.lineal), 0.14);
    ponerGrupo(o.gTel2, {
      x: mezcla(680, 536, qT2),
      y: 590 - resp * 5,
      s: mezcla(0.8, 0.96, qT2),
      r: 4 + Math.cos(t * 2.2) * 1.5,
      op: tramo(t, 3.25, 3.50, ease.out),
    });

    // Vuelo parabólico real de la tarjeta SIM entre t = 2.6 s y 5.4 s
    const qVuelo = tramo(t, 2.55, 5.25, ease.inOut);
    const simX = mezcla(205, 520, qVuelo);
    const simY = 580 - Math.sin(qVuelo * Math.PI) * 185;
    ponerGrupo(o.gArco, { x: 360, y: 560, op: tramo(t, 2.4, 3.2, ease.out) });
    ponerGrupo(o.gSim, {
      x: simX + (qVuelo >= 1 ? Math.sin(t * 4) * 5 : 0),
      y: simY + (qVuelo >= 1 ? Math.cos(t * 3.5) * 5 : 0),
      s: 0.78 + Math.sin(qVuelo * Math.PI) * 0.34,
      r: mezcla(-18, 12, qVuelo) + Math.sin(t * 4) * 4,
      op: tramo(t, 2.35, 2.65, ease.out),
    });

    const tSms = 6.2;
    const qSms = llegadaConPeso(tramo(t, tSms, tSms + 0.55, ease.lineal), 0.15);
    ponerGrupo(o.gSms, {
      x: 360 + Math.sin(t * 4.5) * 4,
      y: mezcla(865, 764, qSms),
      s: mezcla(0.6, 0.96, qSms),
      op: tramo(t, tSms, tSms + 0.2, ease.out),
    });

    o.anillo.poner(t, 5.25, { x: 536, y: 585, r0: 45, r1: 235, dur: 0.5, col: C_CEL.oro });
    o.fx.lineasImpacto(tramo(t, 5.25, 5.60, ease.out), { color: C_CEL.oro, opacidadMax: 0.34 });
  },
});
