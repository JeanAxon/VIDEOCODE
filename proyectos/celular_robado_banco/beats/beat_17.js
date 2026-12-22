// beat_17 — «CANDADO 4: LÍMITE Y HUELLA» · Acto 4: deslizador baja tope diario + escáner biométrico sella la app.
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
  sombraPapel,
  textoSvg,
  svgEl,
  dibujarHuellaBiometrica,
  montarBeatPlanoSecuencia,
} from '../utileria/escenaCelular.js';

function armarDeslizadorLimite(padre) {
  const g = grupoPapel(padre, 360, 475);
  sombraPapel(g, -255, -72, 510, 144, 22, 7, 9);
  svgEl('rect', { x: -255, y: -72, width: 510, height: 144, rx: 22, fill: '#0C241D', stroke: C_CEL.verde, 'stroke-width': 5 }, g);
  textoSvg(g, 'LÍMITE DIARIO', { x: -222, y: -26, fs: 21, color: C_CEL.grisClaro, ancla: 'start' });
  const txtMonto = textoSvg(g, '$5,000', { x: 222, y: -22, fs: 32, color: C_CEL.rojo, ancla: 'end', fuente: 'JetBrains Mono, monospace' });

  // Pista del deslizador
  svgEl('rect', { x: -220, y: 16, width: 440, height: 20, rx: 10, fill: '#071511' }, g);
  const barra = svgEl('rect', { x: -220, y: 16, width: 440, height: 20, rx: 10, fill: C_CEL.rojo }, g);
  const perilla = svgEl('circle', { cx: 220, cy: 26, r: 22, fill: C_CEL.papel, stroke: C_CEL.tinta, 'stroke-width': 5 }, g);
  return { g, txtMonto, barra, perilla };
}

export const beat17 = montarBeatPlanoSecuencia({
  numero: 17,
  anclas: ANCLAS,
  fondo: PALETA_POR_BEAT[17].fondo,
  velos: { color: C_CEL.esmeraldaFondo, opacidadSup: 0.90, opacidadInf: 0.86 },
  titular: {
    texto: 'CANDADO 4: LÍMITE Y HUELLA',
    palabraAcento: 'LÍMITE Y HUELLA',
    colorAcento: C_CEL.verde,
    relleno: C_CEL.blanco,
    trazoColor: '#04100C',
  },
  bomba: {
    texto: 'DOBLE BARRERA',
    fondo: C_CEL.verde,
    color: C_CEL.tinta,
  },
  transicion: transicionBeatNumero(17),
  camara(t, { tBomba }) {
    return {
      zoom: [1.0, 1.07],
      rot: [0.3, -0.3],
      punch: [{ t: tBomba, amp: 0.08 }],
    };
  },
  construir({ capas, ctx }) {
    const amb = poblarFondoCelular(capas, 17, { semilla: 1717 });

    const desl = armarDeslizadorLimite(capas.heroe);

    // Escáner biométrico de huella abajo
    const gHuella = grupoPapel(capas.frente, 360, 680);
    const huella = dibujarHuellaBiometrica(gHuella, { color: C_CEL.verde, s: 1.02 });
    textoSvg(gHuella, 'HUELLA / ROSTRO OBLIGATORIO', { x: 0, y: 126, fs: 21, color: C_CEL.verdeClaro });

    const anillo = crearAnillo(capas.heroe, { color: C_CEL.verde, grosor: 7 });
    const fx = crearFXPantalla(null, { ctx });
    return { amb, desl, gHuella, huella, anillo, fx };
  },
  render(o, t) {
    o.amb.animar(t);
    const resp = respirarSutil(t, 2.3, 1);

    const qIn = llegadaConPeso(tramo(t, 0.08, 0.65, ease.lineal), 0.14);
    ponerGrupo(o.desl.g, {
      x: 360,
      y: mezcla(380, 468, qIn) + resp * 4,
      s: mezcla(0.75, 0.98, qIn),
      op: tramo(t, 0.02, 0.22, ease.out),
    });

    // El límite baja físicamente de $5,000 a $200 entre t = 1.4 s y 3.8 s
    const qBaja = tramo(t, 1.4, 3.8, ease.inOut);
    const monto = Math.round(mezcla(5000, 200, qBaja));
    const anchoB = Math.max(44, mezcla(440, 44, qBaja));
    const col = qBaja > 0.6 ? C_CEL.verde : C_CEL.rojo;
    o.desl.txtMonto.textContent = `$${monto.toLocaleString('en-US')}`;
    o.desl.txtMonto.setAttribute('fill', col);
    o.desl.barra.setAttribute('width', anchoB.toFixed(1));
    o.desl.barra.setAttribute('fill', col);
    o.desl.perilla.setAttribute('cx', (-220 + anchoB).toFixed(1));

    const qH = llegadaConPeso(tramo(t, 4.1, 4.75, ease.lineal), 0.16);
    ponerGrupo(o.gHuella, {
      x: 360,
      y: mezcla(835, 676, qH) - resp * 4,
      s: mezcla(0.55, 0.98, qH),
      op: tramo(t, 4.05, 4.28, ease.out),
    });

    // Haz biométrico escaneando arriba y abajo en Fase C
    const hazY = Math.sin(t * 4.4) * 68;
    o.huella.haz.setAttribute('y', (hazY - 4).toFixed(1));

    o.anillo.poner(t, 5.8, { x: 360, y: 676, r0: 55, r1: 245, dur: 0.5, col: C_CEL.verde });
    o.fx.lineasImpacto(tramo(t, 5.8, 6.15, ease.out), { color: C_CEL.verde, opacidadMax: 0.34 });
  },
});
